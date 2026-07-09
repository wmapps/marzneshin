import { useQuery } from "@tanstack/react-query";
import { getSubscriptionLink } from "./subscription-link";

export type SubscriptionReachability =
    | "unknown" // nothing to evaluate (e.g. no users yet) -> never lock, never hide the tab
    | "local" // host is localhost / loopback / RFC1918 -> definitely not publicly reachable
    | "checking" // public host, live probe in flight
    | "reachable" // public host, probe returned real links -> subscription works
    | "unreachable"; // public host, probe failed (CORS / timeout / error / HTML) -> unconfirmed

const LOCAL_IPV4 = /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/;
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

// Only classify IP literals by range; a DNS name like "10.example.com" is public.
const classifyHost = (host: string): "local" | "public" | "unknown" => {
    if (!host) return "unknown";
    const h = host.replace(/^\[|\]$/g, "");
    if (h === "localhost" || h === "::1" || h === "0.0.0.0") return "local";
    if (IPV4.test(h)) return LOCAL_IPV4.test(h) ? "local" : "public";
    return "public";
};

/**
 * Derive whether a user's subscription URL is a working, publicly reachable subscription.
 * Local/relative URLs are classified deterministically (no request); public hosts are probed
 * live (GET {url}/links, 5s timeout, HTML answers rejected) and only marked reachable on real
 * link content. A probe failure yields "unreachable" (not "local") so callers never treat a
 * flaky/CORS-blocked probe as a misconfiguration.
 */
export const useSubscriptionStatus = (subscriptionUrl?: string) => {
    let absolute = "";
    let host = "";
    if (subscriptionUrl) {
        try {
            absolute = getSubscriptionLink(subscriptionUrl);
            host = new URL(absolute).hostname;
        } catch {
            host = "";
        }
    }
    const kind = subscriptionUrl ? classifyHost(host) : "unknown";

    const probe = useQuery({
        queryKey: ["subscription-status", absolute],
        enabled: kind === "public",
        staleTime: 60_000,
        retry: false,
        queryFn: async ({ signal }): Promise<boolean> => {
            // Forward react-query's cancellation signal and add a 5s timeout.
            const controller = new AbortController();
            const onAbort = () => controller.abort();
            if (signal.aborted) controller.abort();
            else signal.addEventListener("abort", onAbort, { once: true });
            const timer = setTimeout(() => controller.abort(), 5000);
            try {
                const res = await window.fetch(`${absolute}/links`, {
                    headers: { Accept: "text/plain" },
                    signal: controller.signal,
                });
                // A revoked key / auth wall may answer 200 with an HTML page; require links.
                const contentType = res.headers.get("content-type") ?? "";
                return res.ok && !contentType.includes("text/html");
            } finally {
                clearTimeout(timer);
                signal.removeEventListener("abort", onAbort);
            }
        },
    });

    let reachability: SubscriptionReachability;
    if (kind === "unknown") reachability = "unknown";
    else if (kind === "local") reachability = "local";
    else if (probe.isLoading) reachability = "checking";
    else reachability = probe.data === true ? "reachable" : "unreachable";

    return {
        reachability,
        // Subscription confirmed working -> the Client Links tab may be hidden.
        isActive: reachability === "reachable",
        // Deterministically not public -> safe to lock the native subscription form.
        isLocalOnly: reachability === "local",
    };
};
