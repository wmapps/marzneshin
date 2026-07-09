import {
    SectionWidget,
    Badge,
    Switch,
    Label,
    Separator,
} from "@marzneshin/common/components";
import { SubscriptionRulesForm } from "@marzneshin/modules/settings/subscription";
import { useUsersQuery } from "@marzneshin/modules/users";
import { useTranslation } from "react-i18next";
import {
    cn,
    useSubscriptionStatus,
    useShowClientLinks,
} from "@marzneshin/common/utils";

const BADGE_VARIANT = {
    active: "default",
    checking: "secondary",
    inactive: "destructive",
} as const;

export const SubscriptionSettingsWidget = () => {
    const { t } = useTranslation();
    // The live probe needs a real subscription URL (prefix + user key); use the first user's.
    const { data: users } = useUsersQuery({ page: 1, size: 1 });
    const subscriptionUrl = users?.entities?.[0]?.subscription_url;
    const { reachability, isActive, isLocalOnly } = useSubscriptionStatus(subscriptionUrl);
    const [showClientLinks, setShowClientLinks] = useShowClientLinks();

    const badgeStatus = isActive
        ? "active"
        : reachability === "checking"
          ? "checking"
          : "inactive";

    return (
        <SectionWidget
            title={
                <>
                    {t("page.settings.subscription-settings.title")}
                    <Badge variant={BADGE_VARIANT[badgeStatus]}>
                        {t(`page.settings.subscription-settings.status.${badgeStatus}`)}
                    </Badge>
                </>
            }
            description={t("page.settings.subscription-settings.description")}
            content={
                <div className="w-full flex flex-col gap-3">
                    <div className="flex flex-row items-center justify-between w-full">
                        <Label htmlFor="show-client-links" className="text-sm">
                            {t("page.settings.subscription-settings.show-client-links")}
                        </Label>
                        <Switch
                            id="show-client-links"
                            checked={isActive ? showClientLinks : true}
                            disabled={!isActive}
                            onCheckedChange={setShowClientLinks}
                        />
                    </div>
                    <Separator />
                    {isLocalOnly && (
                        <p className="text-sm text-muted-foreground">
                            {t("page.settings.subscription-settings.locked-note")}
                        </p>
                    )}
                    <div
                        className={cn(
                            "w-full",
                            isLocalOnly && "pointer-events-none select-none opacity-50",
                        )}
                        aria-disabled={isLocalOnly}
                    >
                        <SubscriptionRulesForm />
                    </div>
                </div>
            }
        />
    );
};
