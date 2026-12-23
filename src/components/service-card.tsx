"use client";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowRight, Clock } from "lucide-react";
import { formatPrice } from "@/lib/pricing";
import type { Service } from "@/data/services";

export function ServiceCard({ service, index = 0 }: { service: Service; index?: number }) {
  const t = useTranslations("services");
  const locale = useLocale();
  const title = locale === "ar" ? service.titleAr : service.titleEn;
  const summary = locale === "ar" ? service.valueAr : service.valueEn;
  const timeline = locale === "ar" ? service.timelineAr : service.timelineEn;

  return (
    <article className="card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[var(--color-border-strong)]">
      <Link href={`/services/${service.slug}`} className="relative block">
        <div className="ratio-16-10 relative overflow-hidden">
          <Image unoptimized={service.image.startsWith("https:") || service.image.startsWith("/api/media/")} src={service.image} alt={title} fill loading={index < 3 ? "eager" : "lazy"}
            sizes="(max-width:768px) 100vw, (max-width:1280px) 50vw, 420px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-elev)] via-transparent to-transparent" />
          <span className="absolute start-4 top-4 rounded-full border border-white/12 bg-black/50 px-3 py-1.5 text-[13px] text-[var(--color-brand-light)] backdrop-blur">{service.category}</span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-7">
        <h3 className="text-[22px] font-bold leading-snug"><Link href={`/services/${service.slug}`} className="hover:text-[var(--color-brand-light)]">{title}</Link></h3>
        <p className="clamp-2 mt-2.5 min-h-[44px] text-[14.5px] text-[var(--color-text-muted)]">{summary}</p>
        <div className="mt-6 flex items-end justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
          <div>
            <p className="t-label text-[var(--color-text-dim)]">{t("from")}</p>
            <p className="mt-1 text-[24px] font-extrabold text-[var(--color-brand-light)]">{formatPrice(service.price, locale, service.billingType)}</p>
          </div>
          <p className="flex shrink-0 items-center gap-1.5 text-[13px] text-[var(--color-text-dim)]"><Clock className="size-3.5" aria-hidden />{timeline}</p>
        </div>
        <Link href={`/services/${service.slug}`} className="btn btn-ghost group/l mt-6 self-start p-0 text-[15px]">
          {t("viewDetails")}<ArrowRight className="flip-rtl size-4 transition-transform group-hover/l:translate-x-1" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
