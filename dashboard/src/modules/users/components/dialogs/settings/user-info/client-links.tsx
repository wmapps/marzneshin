import { useRef, type FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import QRCode from "react-qr-code";
import { Download, FileText, QrCodeIcon, SquareCode } from "lucide-react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    Button,
    CopyToClipboardButton,
} from "@marzneshin/common/components";
import { getSubscriptionLink } from "@marzneshin/common/utils";
import type { UserType } from "@marzneshin/modules/users";

export interface ClientLinksProps {
    entity: UserType;
}

interface ParsedLinks {
    all: string[];
    reality: string;
    hysteria2: string;
}

const parseLinks = (text: string): ParsedLinks => {
    const all = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .filter((line) => line.includes("://"));
    const reality = all.find((l) => l.startsWith("vless://")) ?? "";
    const hysteria2 =
        all.find((l) => l.startsWith("hysteria2://") || l.startsWith("hy2://")) ?? "";
    return { all, reality, hysteria2 };
};

const useClientLinks = (entity: UserType) => {
    const base = getSubscriptionLink(entity.subscription_url);
    return useQuery({
        queryKey: ["client-links", entity.username, entity.subscription_url],
        queryFn: async (): Promise<ParsedLinks> => {
            // Subscription-token auth is in the URL path; use the native fetch, not the
            // admin fetcher (which prefixes /api/ and injects the admin Bearer). The panel
            // sends a global CORS "*" header, so an absolute subscription prefix works too.
            const res = await window.fetch(`${base}/links`, {
                headers: { Accept: "text/plain" },
            });
            if (!res.ok) {
                throw new Error(`links request failed: ${res.status}`);
            }
            // A revoked key / auth wall may answer 200 with an HTML page instead of links;
            // treat that as an error rather than silently showing the empty state.
            const contentType = res.headers.get("content-type") ?? "";
            if (contentType.includes("text/html")) {
                throw new Error("unexpected HTML response for links");
            }
            return parseLinks(await res.text());
        },
        enabled: Boolean(entity.subscription_url),
    });
};

// Localized strings for the end-user handout, resolved from i18n in the component so the
// document follows whatever language the panel is currently set to (en, fa, ru, ar, ...).
interface DocStrings {
    title: string;
    for: string;
    step1_title: string;
    step1_item: string;
    step2_title: string;
    step2_hint: string;
    reality_title: string;
    primary_title: string;
    fallback_title: string;
    fallback_hint: string;
    step3_title: string;
    step3_item1: string;
    step3_item2: string;
    note: string;
}

interface DocData {
    username: string;
    primary: string;
    primaryIsReality: boolean;
    fallback: string;
    qrSvg: string;
    s: DocStrings;
    lang: string;
    dir: "ltr" | "rtl";
}

// Escape for both text content and double-quoted HTML attributes.
const escapeHtml = (str: string) =>
    str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

const buildDocument = ({
    username,
    primary,
    primaryIsReality,
    fallback,
    qrSvg,
    s,
    lang,
    dir,
}: DocData) => {
    const primaryTitle = primaryIsReality ? s.reality_title : s.primary_title;
    const fallbackBlock = fallback
        ? `<h2>${escapeHtml(s.fallback_title)}</h2>
       <p>${escapeHtml(s.fallback_hint)}</p>
       <pre>${escapeHtml(fallback)}</pre>`
        : "";
    return `<!doctype html>
<html lang="${escapeHtml(lang)}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(s.title)} - ${escapeHtml(username)}</title>
<style>
  body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; margin: 0; padding: 32px; color: #111; }
  .wrap { max-width: 720px; margin: 0 auto; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 16px; margin: 24px 0 8px; }
  .sub { color: #666; margin: 0 0 24px; }
  .qr { text-align: center; margin: 24px 0; }
  .qr svg { width: 240px; height: 240px; }
  pre { background: #f4f4f5; border: 1px solid #e4e4e7; border-radius: 8px; padding: 12px;
        white-space: pre-wrap; word-break: break-all; font-size: 12px; }
  ol { line-height: 1.6; padding-inline-start: 20px; }
  .note { font-size: 12px; color: #666; border-top: 1px solid #e4e4e7; margin-top: 24px; padding-top: 12px; }
</style>
</head>
<body>
<div class="wrap">
  <h1>${escapeHtml(s.title)}</h1>
  <p class="sub">${escapeHtml(s.for)}: <strong>${escapeHtml(username)}</strong></p>

  <h2>${escapeHtml(s.step1_title)}</h2>
  <ol><li>${escapeHtml(s.step1_item)}</li></ol>

  <h2>${escapeHtml(s.step2_title)}</h2>
  <div class="qr">${qrSvg}</div>
  <p>${escapeHtml(s.step2_hint)}</p>

  <h2>${escapeHtml(primaryTitle)}</h2>
  <pre>${escapeHtml(primary)}</pre>
  ${fallbackBlock}

  <h2>${escapeHtml(s.step3_title)}</h2>
  <ol>
    <li>${escapeHtml(s.step3_item1)}</li>
    <li>${escapeHtml(s.step3_item2)}</li>
  </ol>

  <p class="note">${escapeHtml(s.note)}</p>
</div>
</body>
</html>`;
};

export const ClientLinksSection: FC<ClientLinksProps> = ({ entity }) => {
    const { t, i18n } = useTranslation();
    // isLoading (not isPending): a disabled query stays "pending" forever in react-query
    // v5, so isPending would leave the tab stuck on the loading message.
    const { data, isLoading, isError } = useClientLinks(entity);
    const qrRef = useRef<HTMLDivElement>(null);

    const links = data ?? { all: [], reality: "", hysteria2: "" };
    // Prefer the Reality (vless) link; otherwise fall back to whatever the user has.
    const primary = links.reality || links.hysteria2 || links.all[0] || "";
    const primaryIsReality = Boolean(links.reality) && primary === links.reality;
    // Only show a fallback link when it is genuinely different from the primary one.
    const fallback = links.hysteria2 && links.hysteria2 !== primary ? links.hysteria2 : "";
    const hasLinks = links.all.length > 0;

    const serializeQr = (): string => {
        const svg = qrRef.current?.querySelector("svg");
        return svg ? new XMLSerializer().serializeToString(svg) : "";
    };

    const docStrings = (): DocStrings => {
        const d = (k: string) => t(`page.users.settings.client_links.doc.${k}`);
        return {
            title: d("title"),
            for: d("for"),
            step1_title: d("step1_title"),
            step1_item: d("step1_item"),
            step2_title: d("step2_title"),
            step2_hint: d("step2_hint"),
            reality_title: d("reality_title"),
            primary_title: d("primary_title"),
            fallback_title: d("fallback_title"),
            fallback_hint: d("fallback_hint"),
            step3_title: d("step3_title"),
            step3_item1: d("step3_item1"),
            step3_item2: d("step3_item2"),
            note: d("note"),
        };
    };

    const buildDoc = () =>
        buildDocument({
            username: entity.username,
            primary,
            primaryIsReality,
            fallback,
            qrSvg: serializeQr(),
            s: docStrings(),
            lang: i18n.language,
            dir: i18n.dir(i18n.language),
        });

    const handleDownloadHtml = () => {
        const html = buildDoc();
        const blob = new Blob([html], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${entity.username}-vpn-anleitung.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleDownloadPdf = () => {
        const html = buildDoc();
        const win = window.open("", "_blank");
        if (!win) {
            toast.error(t("page.users.settings.client_links.download_pdf_blocked"));
            return;
        }
        win.document.open();
        win.document.write(
            html.replace(
                "</body>",
                "<script>window.onload=function(){setTimeout(function(){window.print();},250);};</script></body>",
            ),
        );
        win.document.close();
    };

    // Resolve copy-button labels up front: CopyToClipboardButton renders copyLabel verbatim
    // in its tooltip (only the button text goes through t()), so raw keys must not be passed.
    const copyProps = {
        successMessage: t("page.users.settings.client_links.copied"),
        copyLabel: t("page.users.settings.client_links.copy"),
        errorLabel: t("page.users.settings.client_links.error"),
        copyIcon: SquareCode,
        className: "w-full",
    };

    return (
        <Card>
            <CardHeader className="flex flex-row justify-between items-center w-full">
                <CardTitle className="flex flex-row gap-4 justify-start items-center">
                    <QrCodeIcon />
                    {t("page.users.settings.client_links.title")}
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 w-full">
                {isLoading && (
                    <p className="text-muted-foreground">
                        {t("page.users.settings.client_links.loading")}
                    </p>
                )}
                {isError && (
                    <p className="text-destructive">
                        {t("page.users.settings.client_links.error_fetch")}
                    </p>
                )}
                {!isLoading && !isError && !hasLinks && (
                    <p className="text-muted-foreground">
                        {t("page.users.settings.client_links.empty")}
                    </p>
                )}

                {!isLoading && !isError && hasLinks && (
                    <>
                        <div
                            ref={qrRef}
                            className="flex flex-col justify-center items-center py-6 w-full"
                        >
                            <QRCode
                                size={150}
                                className="size-2/3 bg-white p-4"
                                value={primary}
                            />
                        </div>

                        <div className="flex flex-col gap-2 w-full">
                            <span className="text-sm font-semibold">
                                {primaryIsReality
                                    ? t("page.users.settings.client_links.reality")
                                    : t("page.users.settings.client_links.primary")}
                            </span>
                            <CopyToClipboardButton text={primary} {...copyProps} />
                            {fallback && (
                                <>
                                    <span className="text-sm font-semibold">
                                        {t("page.users.settings.client_links.hysteria2")}
                                    </span>
                                    <CopyToClipboardButton text={fallback} {...copyProps} />
                                </>
                            )}
                        </div>

                        <div className="flex flex-row gap-2 w-full">
                            <Button
                                variant="secondary"
                                className="w-1/2 gap-2"
                                onClick={handleDownloadHtml}
                            >
                                <Download className="size-4" />
                                {t("page.users.settings.client_links.download_html")}
                            </Button>
                            <Button
                                variant="secondary"
                                className="w-1/2 gap-2"
                                onClick={handleDownloadPdf}
                            >
                                <FileText className="size-4" />
                                {t("page.users.settings.client_links.download_pdf")}
                            </Button>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
};
