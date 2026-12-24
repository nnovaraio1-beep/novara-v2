import { setRequestLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { OrderStatusView } from "@/components/order-status";
import { NOINDEX_METADATA } from "@/lib/seo";
import { ReceiptText } from "lucide-react";

export const metadata = NOINDEX_METADATA;

export default async function OrderSuccessPage({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ order?: string; access?: string; mode?: string }> }) {
  const { locale } = await params; const { order, access, mode } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("orderSuccess");
  return (<div className="container-x section"><div className="mx-auto max-w-2xl"><div className="rounded-3xl border border-white/10 bg-gradient-to-br from-blue-500/10 to-transparent p-7 sm:p-10"><div className="mb-6 inline-flex size-14 items-center justify-center rounded-2xl border border-blue-400/25 bg-blue-500/10 text-blue-300"><ReceiptText className="size-7" aria-hidden /></div><h1 className="t-section font-[family-name:var(--font-display)]">{t("title")}</h1><p className="t-body mt-5 text-[var(--color-text-muted)]">{t("lead")}</p></div><OrderStatusView orderNumber={order ?? null} accessToken={access ?? null} mode={mode ?? null} /></div></div>);
}
