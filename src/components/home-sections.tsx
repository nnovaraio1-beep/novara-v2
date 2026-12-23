import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Check, Share2, Palette, Film, Globe, ShoppingCart, Cpu, ShieldCheck, Layers3, Languages, Target } from "lucide-react";
import { PROJECTS, projTitle, projSummary } from "@/data/portfolio";
import { Reveal, SectionHeading } from "./reveal";
import { ServiceCard } from "./service-card";
import { getPublicServices } from "@/server/service-catalog";
import { socialTiers } from "@/data/packages";
import { formatPrice } from "@/lib/pricing";

const CAPS = [
  { key: "social", Icon: Share2, href: "/social-media" }, { key: "branding", Icon: Palette, href: "/services/branding" }, { key: "video", Icon: Film, href: "/services/ai-video-production" },
  { key: "web", Icon: Globe, href: "/services/web-development" }, { key: "ecommerce", Icon: ShoppingCart, href: "/services/ecommerce" }, { key: "software", Icon: Cpu, href: "/services/software-development" },
] as const;

export async function FeaturedWork() {
  const locale = await getLocale();
  const ar = locale === "ar";
  const t = await getTranslations("portfolio");
  const work = [PROJECTS[1], PROJECTS[0], PROJECTS[2]];
  return (
    <section id="featured-work" className="nv-work container-x section">
      <div className="nv-section-top">
        <div><p className="nv-eyebrow">{ar ? "أعمال مختارة" : "SELECTED WORK"}</p><h2 className="t-section">{ar ? "الإبداع عندما يصبح واقعاً." : "Ideas brought to life."}</h2><p className="nv-section-note">{ar ? "تصوّرات إبداعية توضّح أسلوبنا في بناء العلامات والتجارب الرقمية." : "Concept projects showcasing our approach to brands and digital experiences."}</p></div>
        <Link href="/portfolio" className="btn nv-outline btn-md">{ar ? "استكشف الأعمال" : "Explore the portfolio"}<ArrowUpRight className="size-4 flip-rtl" aria-hidden /></Link>
      </div>
      <div className="nv-work-grid">
        {work.map((p, i) => <Link href={`/portfolio/${p.slug}`} className={`nv-work-card nv-work-${i}`} key={p.slug}>
          <Image src={p.image} alt={projTitle(p, locale)} fill unoptimized sizes="(max-width: 768px) 100vw, 55vw" className="nv-work-img" />
          <div className="nv-work-shade" /><div className="nv-work-label">{t("conceptBadge")}</div>
          <div className="nv-work-info"><div><h3>{projTitle(p, locale)}</h3><p>{projSummary(p, locale)}</p></div><span className="nv-work-arrow"><ArrowUpRight className="size-5 flip-rtl" aria-hidden /></span></div>
        </Link>)}
      </div>
    </section>
  );
}

export async function Capabilities() {
  const t = await getTranslations("capabilities");
  return (
    <section className="nv-capabilities" aria-label={t("title")}>
      <ul className="container-x nv-capability-list">
        {CAPS.map(({ key, Icon, href }) => (
          <li key={key}><Link href={href}><Icon className="size-5 shrink-0" aria-hidden /><span>{t(key)}</span><ArrowUpRight className="size-3.5 nv-cap-arrow flip-rtl" aria-hidden /></Link></li>
        ))}
      </ul>
    </section>
  );
}

export async function FeaturedServices() {
  const t = await getTranslations("featuredServices");
  const featured = (await getPublicServices()).filter((s) => s.feature).slice(0, 6);
  return (
    <section className="container-x section nv-featured-services">
      <SectionHeading eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
      <div className="nv-service-grid mt-12 grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
        {featured.map((s, i) => <ServiceCard key={s.slug} service={s} index={i} />)}
      </div>
      <Reveal className="mt-14 text-center"><Link href="/services" className="btn btn-secondary btn-lg group">{t("viewAll")}<ArrowRight className="flip-rtl size-4 transition-transform group-hover:translate-x-1" aria-hidden /></Link></Reveal>
    </section>
  );
}

export async function FeaturedPackages() {
  const t = await getTranslations("featuredPackages");
  const locale = await getLocale();
  const tiers = socialTiers();
  return (
    <section className="container-x section">
      <SectionHeading eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} />
      <div className="mt-16 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-4">
        {tiers.map((p) => (
          <article key={p.slug} className={`relative flex h-full flex-col rounded-[var(--radius-lg)] border bg-[var(--color-bg-elev)] p-7 ${p.popular ? "border-[var(--color-brand)]/60" : "border-[var(--border-hairline)]"}`}>
            {p.popular && <span className="absolute -top-3 start-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-[var(--color-brand)] to-[var(--color-brand-2)] px-4 py-1.5 text-[13px] font-semibold text-white">{t("popular")}</span>}
            <h3 className="text-[22px] font-bold">{locale === "ar" ? p.titleAr : p.titleEn}</h3>
            <p className="clamp-2 mt-2 min-h-[44px] text-[14px] text-[var(--color-text-dim)]">{locale === "ar" ? p.bestForAr : p.bestForEn}</p>
            <p className="mt-6 font-[family-name:var(--font-display)] text-[32px] font-extrabold leading-none">{formatPrice(p.price, locale, p.billingType)}</p>
            <ul className="mt-6 flex-1 space-y-2.5 border-t border-[var(--border-hairline)] pt-6">
              {(locale === "ar" ? p.featuresAr : p.featuresEn).slice(0, 5).map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[14px] text-[var(--color-text-muted)]"><Check className="mt-1 size-3.5 shrink-0 text-[var(--color-brand-light)]" aria-hidden />{f}</li>
              ))}
            </ul>
            <Link href={`/store/${p.slug}`} className={`btn btn-md mt-7 w-full ${p.popular ? "btn-primary" : "btn-secondary"}`}>{t("choose")}</Link>
          </article>
        ))}
      </div>
      <Reveal className="mt-12 text-center"><Link href="/store" className="btn btn-ghost group p-0">{t("viewAll")}<ArrowRight className="flip-rtl size-4 transition-transform group-hover:translate-x-1" aria-hidden /></Link></Reveal>
    </section>
  );
}

export async function WhyNovara() {
  const t = await getTranslations("why");
  return (
    <section className="nv-why section">
      <div className="container-x">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="t-label text-[var(--color-brand-light)]">{t("eyebrow")}</p>
          <h2 className="t-section mt-5 font-[family-name:var(--font-display)] text-[var(--color-text)]">{t("title")}</h2>
        </Reveal>
        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {(["a", "b", "c", "d"] as const).map((k, i) => (
            <Reveal key={k} delay={i * 0.06}><div className="nv-why-card h-full p-8">{(() => { const Icon = [Layers3, Languages, Target, ShieldCheck][i]; return <Icon className="size-7 text-[var(--color-brand-light)]" aria-hidden />; })()}<h3 className="mt-7 text-[20px] font-bold">{t(`${k}.title`)}</h3><p className="mt-3 text-[15px] leading-relaxed text-[var(--color-text-muted)]">{t(`${k}.body`)}</p></div></Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function Process() {
  const t = await getTranslations("process");
  return (
    <section className="container-x section">
      <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
      <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {(["discover", "design", "build", "handover"] as const).map((k, i) => (
          <Reveal key={k} delay={i * 0.06}><div className="card h-full p-8"><span className="font-[family-name:var(--font-mono)] text-[13px] text-[var(--color-brand-light)]">{String(i + 1).padStart(2, "0")}</span><h3 className="mt-4 text-[19px] font-bold">{t(`${k}.title`)}</h3><p className="mt-3 text-[15px] leading-relaxed text-[var(--color-text-muted)]">{t(`${k}.body`)}</p></div></Reveal>
        ))}
      </div>
    </section>
  );
}

export async function Faq() {
  const t = await getTranslations("faq");
  return (
    <section id="faq" className="container-x section">
      <SectionHeading eyebrow={t("eyebrow")} title={t("title")} center />
      <div className="mx-auto mt-14 max-w-3xl divide-y divide-[var(--border-hairline)] rounded-[var(--radius-lg)] border border-[var(--border-hairline)]">
        {(["a", "b", "c", "d"] as const).map((k) => (
          <details key={k} className="group p-6"><summary className="cursor-pointer list-none text-[17px] font-semibold">{t(`${k}.q`)}</summary><p className="mt-3 leading-relaxed text-[var(--color-text-muted)]">{t(`${k}.a`)}</p></details>
        ))}
      </div>
    </section>
  );
}

export async function ContactCta() {
  const t = await getTranslations("cta");
  return (
    <section className="container-x section">
      <Reveal>
        <div className="nv-cta relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-elev)] px-8 py-20 text-center lg:px-16">
          <div className="grid-bg absolute inset-0 opacity-60" aria-hidden />
          <div className="animate-drift absolute -top-40 start-1/2 size-[520px] -translate-x-1/2 rounded-full bg-[var(--color-brand)]/16 blur-[130px]" aria-hidden />
          <div className="relative">
            <h2 className="t-section mx-auto max-w-3xl font-[family-name:var(--font-display)]">{t("title")}</h2>
            <p className="mx-auto mt-6 max-w-xl text-[var(--color-text-muted)]">{t("subtitle")}</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href="/contact" className="btn btn-primary btn-lg group">{t("primary")}<ArrowRight className="flip-rtl size-4 transition-transform group-hover:translate-x-1" aria-hidden /></Link>
              <Link href="/store" className="btn btn-secondary btn-lg">{t("secondary")}</Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
