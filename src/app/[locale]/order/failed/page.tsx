import { setRequestLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { NOINDEX_METADATA } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import { XCircle } from "lucide-react";

export const metadata = NOINDEX_METADATA;

export default async function OrderFailedPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params; setRequestLocale(locale);
  const t = await getTranslations("orderFailed");
  return (<div className="container-x section"><div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-gradient-to-br from-red-500/5 to-blue-500/5 p-7 text-center sm:p-12"><div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-red-400/25 bg-red-500/10"><XCircle className="size-8 text-red-400" aria-hidden /></div><h1 className="t-section mt-8 font-[family-name:var(--font-display)]">{t("title")}</h1><p className="t-body mt-5 text-[var(--color-text-muted)]">{t("lead")}</p><p className="mt-4 text-[15px] text-[var(--color-text-dim)]">{t("noCharge")}</p><div className="mt-10 flex flex-wrap justify-center gap-4"><Link href="/checkout" className="btn btn-primary btn-lg">{t("retry")}</Link><Link href="/contact" className="btn btn-secondary btn-lg">{t("contact")}</Link></div></div></div>);
}
