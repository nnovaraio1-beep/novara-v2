import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getPublicServices } from "@/server/service-catalog";
export const dynamic = "force-dynamic";
import { getPublicPackages } from "@/server/package-catalog";
import { postSlugs } from "@/data/blog";
import { projectSlugs } from "@/data/portfolio";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nnovara.io";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ["", "services", "store", "social-media", "portfolio", "about", "contact", "blog", "faq", "privacy", "terms", "refund-policy", "delivery-policy"];
  const dynamic = [
    ...(await getPublicServices()).map((s) => `services/${s.slug}`),
    ...(await getPublicPackages()).map(p => `store/${p.slug}`),
    ...postSlugs().map((s) => `blog/${s}`),
    ...projectSlugs().map((s) => `portfolio/${s}`),
  ];
  const all = [...staticPaths, ...dynamic];
  return all.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${BASE}/${locale}${path ? `/${path}` : ""}`,
      lastModified: new Date(),
      alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `${BASE}/${l}${path ? `/${path}` : ""}`])) },
    }))
  );
}
