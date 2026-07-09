import {
    ScrollArea,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
    Awaiting,
    SettingsInfoSkeleton,
    SettingsDialogProps,
    SettingsDialog,
} from "@marzneshin/common/components";
import {
    UserServicesTable,
    UserNodesUsageWidget,
    type UserType,
} from "@marzneshin/modules/users";
import { type FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSubscriptionStatus, useShowClientLinks } from "@marzneshin/common/utils";
import {
    SubscriptionActions,
    QRCodeSection,
    UserInfoTable,
    ClientLinksSection,
} from "./user-info";

interface UsersSettingsDialogProps extends SettingsDialogProps {
    entity: UserType | null;
    onClose: () => void;
    isPending: boolean;
}

export const UsersSettingsDialog: FC<UsersSettingsDialogProps> = ({
    onOpenChange,
    open,
    entity,
    onClose,
    isPending,
}) => {
    const { t } = useTranslation();
    // Client Links tab: always available while subscription is not a working public endpoint;
    // once subscription is active it is shown only if the admin kept the preference on.
    const { isActive: subscriptionActive } = useSubscriptionStatus(entity?.subscription_url);
    const [showClientLinks] = useShowClientLinks();
    const clientLinksVisible = !subscriptionActive || showClientLinks;

    // Controlled tab value so that if the currently-open client-links tab becomes hidden
    // (subscription resolves to active with the preference off), we fall back to "info"
    // instead of leaving a blank panel with no selected trigger.
    const [tab, setTab] = useState("info");
    useEffect(() => {
        if (!clientLinksVisible && tab === "client-links") setTab("info");
    }, [clientLinksVisible, tab]);

    return (
        <SettingsDialog open={open} onClose={onClose} onOpenChange={onOpenChange}>
            <Awaiting
                Component={
                    entity ? (
                        <ScrollArea className="flex flex-col gap-4 h-full">
                            <Tabs value={tab} onValueChange={setTab} className="w-full h-fit">
                                <TabsList className="w-full bg-accent">
                                    <TabsTrigger className="w-full" value="info">
                                        {t("user_info")}
                                    </TabsTrigger>
                                    <TabsTrigger className="w-full" value="services">
                                        {t("services")}
                                    </TabsTrigger>
                                    <TabsTrigger className="w-full" value="subscription">
                                        {t("subscription")}
                                    </TabsTrigger>
                                    {clientLinksVisible && (
                                        <TabsTrigger className="w-full" value="client-links">
                                            {t("page.users.settings.client_links.tab")}
                                        </TabsTrigger>
                                    )}
                                    <TabsTrigger className="w-full" value="nodes-usage">
                                        {t("page.users.nodes-usage")}
                                    </TabsTrigger>
                                </TabsList>
                                <TabsContent
                                    value="info"
                                    className="flex flex-col gap-2 w-full h-full"
                                >
                                    <UserInfoTable user={entity} />
                                </TabsContent>
                                <TabsContent value="services">
                                    <UserServicesTable user={entity} />
                                </TabsContent>
                                <TabsContent value="subscription">
                                    <QRCodeSection entity={entity} />
                                    <SubscriptionActions entity={entity} />
                                </TabsContent>
                                {clientLinksVisible && (
                                    <TabsContent value="client-links">
                                        <ClientLinksSection entity={entity} />
                                    </TabsContent>
                                )}
                                <TabsContent value="nodes-usage">
                                    <UserNodesUsageWidget user={entity} />
                                </TabsContent>
                            </Tabs>
                        </ScrollArea>
                    ) : (
                        <div>Not Found</div>
                    )
                }
                Skeleton={<SettingsInfoSkeleton />}
                isFetching={isPending}
            />
        </SettingsDialog>
    );
};
