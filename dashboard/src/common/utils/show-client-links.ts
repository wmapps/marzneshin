import { useCallback, useEffect, useState } from "react";

const KEY = "marzneshin.showClientLinks";
// Same-document writes do not fire the native "storage" event, so a custom event keeps
// multiple useShowClientLinks() instances in the same tab in sync too.
const EVENT = "marzneshin:show-client-links-changed";

// Default true: the tab is shown unless the admin explicitly turns it off (only possible while
// subscription is active - see the settings widget / user dialog gating).
const read = (): boolean => {
    try {
        return localStorage.getItem(KEY) !== "false";
    } catch {
        return true;
    }
};

export const useShowClientLinks = (): [boolean, (value: boolean) => void] => {
    const [value, setValue] = useState<boolean>(read);

    useEffect(() => {
        const sync = () => setValue(read());
        const onStorage = (e: StorageEvent) => {
            if (e.key === KEY) sync();
        };
        window.addEventListener("storage", onStorage);
        window.addEventListener(EVENT, sync);
        return () => {
            window.removeEventListener("storage", onStorage);
            window.removeEventListener(EVENT, sync);
        };
    }, []);

    const set = useCallback((next: boolean) => {
        try {
            localStorage.setItem(KEY, next ? "true" : "false");
        } catch {
            /* ignore storage errors (private mode etc.) */
        }
        setValue(next);
        window.dispatchEvent(new Event(EVENT));
    }, []);

    return [value, set];
};
