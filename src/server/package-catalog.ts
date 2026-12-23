import { cache } from "react";
import { databaseConfigured, db } from "@/server/db";
import { PACKAGES, type Package } from "@/data/packages";

const defaults = new Map(PACKAGES.map(p => [p.slug, p]));
const strings = (value: unknown, fallback: string[]) => Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : fallback;

// The database becomes authoritative after initial setup. Never resurrect a
// deleted/draft package or charge a stale fallback price on database failure.
export const getPublicPackages = cache(async (): Promise<Package[]> => {
  if (!databaseConfigured()) return PACKAGES;
  const rows = await db.package.findMany({ where: { status: "published", deletedAt: null }, orderBy: [{ order: "asc" }, { slug: "asc" }] });
  return rows.map(r => {
    const base = defaults.get(r.slug);
    const quoteOnly = r.quoteOnly || r.billingType === "custom" || r.priceFils === null;
    const priceFils = r.priceFils !== null && r.salePriceFils !== null && r.salePriceFils < r.priceFils ? r.salePriceFils : r.priceFils;
    return {
      ...base,
      id: r.id, slug: r.slug, category: r.categoryKey,
      image: base?.image ?? PACKAGES.find(p => p.category === r.categoryKey)?.image ?? "/images/services-v4/web-development.webp",
      titleEn: r.titleEn, titleAr: r.titleAr, descriptionEn: r.descriptionEn, descriptionAr: r.descriptionAr,
      bestForEn: r.descriptionEn, bestForAr: r.descriptionAr,
      price: quoteOnly || priceFils === null ? null : priceFils / 1000,
      currency: "JOD",
      billingType: quoteOnly ? "custom" : r.billingType === "monthly" ? "monthly" : "once",
      timelineEn: r.timelineEn ?? "", timelineAr: r.timelineAr ?? "",
      featuresEn: strings(r.featuresEn, base?.featuresEn ?? []), featuresAr: strings(r.featuresAr, base?.featuresAr ?? []),
      platforms: r.platforms ?? undefined, posts: r.posts ?? undefined, stories: r.stories ?? undefined,
      videos: r.aiVideos !== null || r.reels !== null ? (r.aiVideos ?? 0) + (r.reels ?? 0) : undefined,
      popular: r.popular, addToCart: r.addToCart, buyNow: r.buyNow,
    };
  });
});
export const getPublicPackage = async (slug: string) => (await getPublicPackages()).find(p => p.slug === slug);
export const getPublicSocialTiers = async () => (await getPublicPackages()).filter(p => p.category === "social-monthly");
