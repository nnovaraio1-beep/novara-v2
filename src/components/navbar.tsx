"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";
import { CartButton } from "./cart-button";
import { Menu, X, ArrowRight, User } from "lucide-react";

const NAV = [
  { key: "services", href: "/services" },
  { key: "social", href: "/social-media" },
  { key: "store", href: "/store" },
  { key: "portfolio", href: "/portfolio" },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
] as const;

export function Navbar() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className={`nv-header sticky top-0 z-50 ${scrolled && !open ? "nv-header-scrolled" : ""}`}>
      <nav className="container-x nv-nav" aria-label={t("mainNav")}>
        <div className="nv-nav-left">
          <Link href="/" aria-label={t("home")} className="shrink-0">
            <Image src="/brand/novara-logo.png" alt="NOVARA" width={320} height={76} priority className="nv-logo" sizes="280px" />
          </Link>
          <ul className="nv-nav-links">
            {NAV.map(({ key, href }) => (
              <li key={key}>
                <Link href={href} aria-current={active(href) ? "page" : undefined}
                  className={`nv-nav-link ${active(href) ? "nv-active" : ""}`}>
                  {t(key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="nv-nav-actions">
          <div className="nv-language"><LanguageSwitcher /></div>
          <Link href="/login" aria-label={t("signIn")} className="nv-account">
            <User className="size-5" aria-hidden />
          </Link>
          <CartButton />
          <Link href="/contact" className="btn btn-primary btn-md group nv-nav-cta">
            {t("cta")}
            <ArrowRight className="flip-rtl size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <button onClick={() => setOpen(true)} aria-label={t("openMenu")} aria-expanded={open}
            className="nv-menu-button">
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </nav>

      {open && (
        <div className="nv-mobile-menu fixed inset-0 z-[100] flex flex-col" style={{ backgroundColor: "#040711" }}>
          <div className="container-x flex h-20 items-center justify-between">
            <Image src="/brand/novara-logo.png" alt="NOVARA" width={320} height={76} className="h-11 w-auto lg:h-[64px]" />
            <button onClick={() => setOpen(false)} aria-label={t("closeMenu")} className="grid size-11 place-items-center rounded-xl border border-[var(--border-hairline)] text-[var(--color-text-muted)]">
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <ul className="container-x flex flex-1 flex-col gap-1 overflow-y-auto pt-6">
            {NAV.map(({ key, href }) => (
              <li key={key}><Link href={href} className="block border-b border-[var(--border-hairline)] py-5 text-2xl font-semibold">{t(key)}</Link></li>
            ))}
            <li><Link href="/login" className="block border-b border-[var(--border-hairline)] py-5 text-2xl font-semibold">{t("signIn")}</Link></li>
          </ul>
          <div className="container-x flex flex-col gap-4 pb-10 pt-6">
            <LanguageSwitcher />
            <Link href="/contact" className="btn btn-primary btn-lg w-full">{t("cta")}</Link>
          </div>
        </div>
      )}
    </header>
  );
}
