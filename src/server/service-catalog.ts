import { databaseConfigured, db } from "@/server/db";
import { SERVICES, SERVICE_GROUPS, groupTitles, type Service, type ServiceGroup } from "@/data/services";
import { cache } from "react";

const defaults = new Map(SERVICES.map(s => [s.slug, s]));
const validGroup = (s: string | null): s is ServiceGroup => SERVICE_GROUPS.some(g => g === s);
const strings = (v: unknown, fallback: string[]) => Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : fallback;

export function serviceImagePath(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const path = value.startsWith("url:") ? value.slice(4) : value;
  if (/^\/api\/media\/service-images\/[a-f0-9-]{36}$/.test(path)) return path;
  if (/^\/images\/[a-zA-Z0-9_/.\-]+$/.test(path) && !path.includes("..")) return path;
  try { const u = new URL(path); if (u.protocol === "https:" && !u.username && !u.password && u.port === "") return u.href; } catch {}
  return undefined;
}

// Once seeded, the DB is authoritative, including drafts and archived records.
// No static fallback for a failed database query or deleted service.
export const getPublicServices = cache(async (): Promise<Service[]> => {
  if (!databaseConfigured()) return SERVICES;
  const rows = await db.service.findMany({ orderBy: [{ order: "asc" }, { slug: "asc" }] });
  return rows.filter(r => r.status === "published" && !r.deletedAt).map(r => {
    const base = defaults.get(r.slug);
    const group = validGroup(r.categoryKey) ? r.categoryKey : base?.group ?? "web";
    const billingType = r.billingType === "monthly" || r.billingType === "custom" ? r.billingType : "once";
    const storedImage = serviceImagePath(r.imageId);
    // Migrate only the old bundled defaults; preserve custom/admin-uploaded or external images.
    const legacyImage = r.slug === "digital-brief" ? "/images/services/graphic-design.webp"
      : r.slug === "whatsapp-order-page" || r.slug === "website-audit" ? "/images/services/web-development.webp"
      : r.slug === "ai-product-photography" ? "/images/services/ai-solutions.webp"
      : `/images/services/${r.slug}.webp`;
    const image = base && (!storedImage || storedImage === legacyImage || storedImage === `/images/services-v2/${r.slug}.webp` || storedImage === `/images/services-v3/${r.slug}.webp`) ? base.image : storedImage ?? "/images/services-v4/web-development.webp";
    return {
      id: r.id, slug: r.slug, group, category: groupTitles[group].en,
      image,
      titleEn: r.titleEn, titleAr: r.titleAr,
      valueEn: r.valueEn || r.descriptionEn, valueAr: r.valueAr || r.descriptionAr,
      descriptionEn: r.descriptionEn, descriptionAr: r.descriptionAr,
      price: r.priceFils === null ? null : r.priceFils / 1000, currency: "JOD", billingType,
      timelineEn: r.timelineEn ?? "", timelineAr: r.timelineAr ?? "",
      bestForEn: base?.bestForEn ?? "", bestForAr: base?.bestForAr ?? "",
      featuresEn: strings(r.featuresEn, base?.featuresEn ?? []), featuresAr: strings(r.featuresAr, base?.featuresAr ?? []),
      processEn: base?.processEn ?? [], processAr: base?.processAr ?? [],
      feature: r.featured, purchasable: r.purchasable,
    };
  });
});
export async function getPublicService(slug: string) { return (await getPublicServices()).find(s => s.slug === slug); }
