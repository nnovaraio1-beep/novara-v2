"use client";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight, Clock } from "lucide-react";
import { formatPrice } from "@/lib/pricing";
import { groupTitles, type Service } from "@/data/services";

export function ServiceCard({ service, index = 0 }: { service: Service; index?: number }) {
  const t = useTranslations("services");
  const locale = useLocale();
  const ar = locale === "ar";
  const title = ar ? service.titleAr : service.titleEn;
  const summary = ar ? service.valueAr : service.valueEn;
  const timeline = ar ? service.timelineAr : service.timelineEn;
  const category = ar ? groupTitles[service.group]?.ar ?? service.category : groupTitles[service.group]?.en ?? service.category;
  const direct = service.image.startsWith("/images/services-v4/") || service.image.startsWith("https:") || service.image.startsWith("/api/media/");

  return (
    <article className="nv-service-card card group">
      <Link href={`/services/${service.slug}`} className="nv-service-link">
        <div className="nv-service-visual">
          <Image unoptimized={direct} src={service.image} alt={title} fill loading={index < 3 ? "eager" : "lazy"}
            sizes="(max-width:768px) 100vw, (max-width:1280px) 50vw, 480px"
            className="nv-service-photo" />
          <div className="nv-service-shade" aria-hidden />
          <span className="nv-service-category">{category}</span>
          <span className="nv-service-corner" aria-hidden><ArrowUpRight className="size-5 flip-rtl" /></span>
        </div>
        <div className="nv-service-content">
          <h3>{title}</h3>
          <p className="nv-service-summary">{summary}</p>
          <div className="nv-service-meta">
            <div className="nv-service-price">
              <span>{t("from")}</span>
              <strong>{formatPrice(service.price, locale, service.billingType)}</strong>
            </div>
            {timeline && <p className="nv-service-timeline"><Clock className="size-4 shrink-0" aria-hidden />{timeline}</p>}
          </div>
          <div className="nv-service-more">{t("viewDetails")}<ArrowUpRight className="size-4 flip-rtl" aria-hidden /></div>
        </div>
      </Link>
    </article>
  );
}
