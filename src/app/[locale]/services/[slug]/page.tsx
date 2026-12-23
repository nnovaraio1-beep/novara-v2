import Image from "next/image";
import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { type Locale } from "@/i18n/routing";
import { itemMetadata } from "@/lib/seo";
import { Check, Clock, ArrowUpRight } from "lucide-react";
import { getPublicService, getPublicServices } from "@/server/service-catalog";
import { ServiceBuyButton } from "@/components/service-buy-button";
import { formatPrice } from "@/lib/pricing";
import { groupTitles } from "@/data/services";
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const s = await getPublicService(slug); if (!s) return {};
  return itemMetadata(locale, `services/${slug}`, locale === "ar" ? s.titleAr : s.titleEn, locale === "ar" ? s.valueAr : s.valueEn, s.image);
}

export default async function ServiceDetail({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const s = await getPublicService(slug);
  if (!s) notFound();
  const t = await getTranslations("serviceDetail");
  const ar = locale === "ar";
  const related = (await getPublicServices()).filter((x) => x.group === s.group && x.slug !== s.slug).slice(0, 3);

  return (
    <div>
      <section className="nv-service-detail-head">
        <div className="container-x nv-service-detail-grid">
          <div className="nv-detail-copy">
            <nav aria-label={t("breadcrumb")} className="nv-detail-breadcrumb"><Link href="/services">{t("services")}</Link><span aria-hidden>/</span><span>{ar ? s.titleAr : s.titleEn}</span></nav>
            <p className="nv-eyebrow">{ar ? groupTitles[s.group]?.ar ?? s.category : s.category}</p>
            <h1 className="t-hero">{ar ? s.titleAr : s.titleEn}</h1>
            <p className="t-body mt-6 text-[var(--color-text-muted)]">{ar ? s.valueAr : s.valueEn}</p>
            <Link href="/contact" className="btn btn-primary btn-lg mt-8">{t("requestQuote")}<ArrowUpRight className="size-5 flip-rtl" aria-hidden /></Link>
          </div>
          <div className="nv-detail-art">
            <Image unoptimized={s.image.startsWith("/images/services-v4/") || s.image.startsWith("https:") || s.image.startsWith("/api/media/")} src={s.image} alt={ar ? s.titleAr : s.titleEn} fill priority sizes="(max-width:1024px) 100vw, 55vw" className="object-cover" />
          </div>
        </div>
      </section>
      <div className="nv-corporate-surface py-16 lg:pb-28"><div className="container-x grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
        <div>
          <section><h2 className="t-card font-[family-name:var(--font-display)]">{t("overview")}</h2><p className="t-body mt-5 leading-relaxed text-[var(--color-text-muted)]">{ar ? s.descriptionAr : s.descriptionEn}</p></section>
          <section className="mt-14"><h2 className="t-card font-[family-name:var(--font-display)]">{t("deliverables")}</h2><ul className="mt-6 grid gap-3 sm:grid-cols-2">{(ar ? s.featuresAr : s.featuresEn).map((f) => (<li key={f} className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 text-[15px] text-[var(--color-text-muted)]"><Check className="mt-0.5 size-4 shrink-0 text-[var(--color-brand-light)]" aria-hidden />{f}</li>))}</ul></section>
          <section className="mt-14"><h2 className="t-card font-[family-name:var(--font-display)]">{t("process")}</h2><ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{(ar ? s.processAr : s.processEn).map((p, i) => (<li key={p} className="card p-6"><span className="font-[family-name:var(--font-mono)] text-[13px] text-[var(--color-brand-light)]">{String(i + 1).padStart(2, "0")}</span><p className="mt-3 font-semibold">{p}</p></li>))}</ol></section>
          {related.length > 0 && (<section className="mt-14"><h2 className="t-card font-[family-name:var(--font-display)]">{t("related")}</h2><div className="mt-6 grid gap-6 sm:grid-cols-3">{related.map((r) => (<Link key={r.slug} href={`/services/${r.slug}`} className="card group overflow-hidden"><div className="ratio-16-9 relative overflow-hidden"><Image unoptimized={r.image.startsWith("/images/services-v4/") || r.image.startsWith("https:") || r.image.startsWith("/api/media/")} src={r.image} alt={ar ? r.titleAr : r.titleEn} fill sizes="33vw" loading="lazy" className="object-cover transition-transform duration-700 group-hover:scale-105" /></div><div className="p-5"><p className="font-semibold">{ar ? r.titleAr : r.titleEn}</p></div></Link>))}</div></section>)}
        </div>
        <aside><div className="sticky top-28 glass rounded-[var(--radius-lg)] p-7"><p className="t-label text-[var(--color-text-dim)]">{t("from")}</p><p className="text-[36px] font-extrabold text-[var(--color-brand-light)]">{formatPrice(s.price, locale, s.billingType)}</p><p className="mt-4 flex items-center gap-2 text-[14px] text-[var(--color-text-dim)]"><Clock className="size-4" aria-hidden />{ar ? s.timelineAr : s.timelineEn}</p><div className="mt-7 flex flex-col gap-3"><ServiceBuyButton service={s} /><Link href="/contact" className="btn btn-secondary btn-lg w-full">{t("requestQuote")}</Link><Link href="/store" className="btn btn-secondary btn-md w-full">{t("viewPackages")}</Link></div></div></aside>
      </div></div>
    </div>
  );
}
