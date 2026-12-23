import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Hero } from "@/components/hero";
import { Capabilities, FeaturedWork, FeaturedServices, FeaturedPackages, WhyNovara, Process, Faq, ContactCta } from "@/components/home-sections";
import { PromoBanner } from "@/components/service-price";
export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <Hero />
      <Capabilities />
      <div className="container-x"><PromoBanner locale={locale} /></div>
      <FeaturedWork />
      <FeaturedServices />
      <FeaturedPackages />
      <WhyNovara />
      <Process />
      <Faq />
      <ContactCta />
    </>
  );
}
