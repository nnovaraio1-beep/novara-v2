import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { isLocale } from "@/i18n/routing";
import { CartProvider } from "@/lib/cart";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HtmlLang } from "@/components/html-lang";

export default async function LocaleLayout({
  children, params,
}: { children: ReactNode; params: Promise<{ locale: string }> }) {
  // Opt this tree into request-time rendering so Next.js can read the
  // nonce-bearing CSP inserted by middleware.
  await headers();
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <HtmlLang locale={locale} />
      <CartProvider>
        <div className="nv-site-shell" lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[var(--color-brand)] focus:px-4 focus:py-2 focus:text-white">
          {locale === "ar" ? "تخطَّ إلى المحتوى" : "Skip to content"}
        </a>
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
        </div>
      </CartProvider>
    </NextIntlClientProvider>
  );
}
