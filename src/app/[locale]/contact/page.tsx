import { setRequestLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { Mail, MessageCircle, MapPin, Clock } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ContactForm } from "@/components/contact-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "contact", "contact");
}

export default async function ContactPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      <section className="nv-corporate-surface nv-contact section-sm"><div className="container-x grid gap-12 lg:grid-cols-[1fr_360px]">
        <ContactForm />
        <aside className="space-y-4">
          {([
            [Mail, t("emailLabel"), "hello@nnovara.io", "mailto:hello@nnovara.io"],
            [MessageCircle, t("whatsappLabel"), "+962 7 96 95 84 87", "https://wa.me/962796958487?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%2C%20%D8%A3%D9%88%D8%AF%20%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20%D8%AE%D8%AF%D9%85%D8%A7%D8%AA%20NOVARA"],
            [MapPin, t("officeLabel"), t("address"), "https://www.google.com/maps/search/?api=1&query=%D9%84%D8%A4%D9%84%D8%A4%D8%A9%20%D8%A7%D9%84%D8%B9%D8%A8%D8%AF%D9%84%D9%8A%2C%20%D8%B4%D8%A7%D8%B1%D8%B9%20%D8%A7%D9%84%D8%A8%D8%A7%D8%B9%D9%88%D9%86%D9%8A%D8%A9%2C%20%D8%B9%D9%85%D9%91%D8%A7%D9%86%2C%20%D8%A7%D9%84%D8%A3%D8%B1%D8%AF%D9%86"],
            [Clock, t("hoursLabel"), t("hours"), null],
          ] as [typeof Mail, string, string, string | null][]).map(([Icon, label, val, href], i) => {
            const I = Icon;
            const inner = (<><span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--color-surface)]"><I className="size-4 text-[var(--color-brand-light)]" aria-hidden /></span><div><p className="t-label text-[var(--color-text-dim)]">{label}</p><p className="mt-1.5 text-[15px]" dir="ltr">{val}</p></div></>);
            return href
              ? (<a key={i} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined} className="card flex items-start gap-4 p-6 transition-colors hover:border-[var(--color-border-strong)]">{inner}</a>)
              : (<div key={i} className="card flex items-start gap-4 p-6">{inner}</div>);
          })}
        </aside>
      </div></section>
    </>
  );
}
