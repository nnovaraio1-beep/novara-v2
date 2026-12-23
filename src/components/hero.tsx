"use client";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight, ArrowDown, Check } from "lucide-react";

export function Hero() {
  const t = useTranslations("hero");
  const ar = useLocale() === "ar";
  const reduce = useReducedMotion();
  const rise = (d: number) => ({
    initial: { opacity: 1, y: reduce ? 0 : 15 }, animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: d, ease: [0.16, 1, 0.3, 1] as const },
  });
  return (
    <section className="nv-hero">
      <div className="nv-hero-scene" aria-hidden="true">
        <Image src="/images/novara-hero.webp" fill priority unoptimized alt="" sizes="100vw" className="nv-hero-art" />
      </div>
      <div className="nv-hero-film" aria-hidden="true" />
      <div className="container-x nv-hero-inner">
        <div className="nv-hero-content">
          <motion.p {...rise(0)} className="nv-hero-kicker"><span />{t("eyebrow")}</motion.p>
          <motion.h1 {...rise(.05)} className="nv-hero-title">{t("titleA")} <span>{t("titleHighlight")}</span></motion.h1>
          <motion.p {...rise(.12)} className="nv-hero-lead">{t("subtitle")}</motion.p>
          <motion.div {...rise(.18)} className="nv-hero-actions">
            <Link href="/contact" className="btn btn-primary btn-lg group">{t("primary")}<ArrowUpRight className="size-5 flip-rtl" aria-hidden /></Link>
            <Link href="/portfolio" className="btn nv-outline btn-lg">{ar ? "شاهد أعمالنا" : "Explore our work"}<ArrowUpRight className="size-4 flip-rtl" aria-hidden /></Link>
          </motion.div>
          <motion.ul {...rise(.24)} className="nv-hero-trust">
            {(["a", "b"] as const).map(k => <li key={k}><Check className="size-4" aria-hidden />{t(`trust.${k}`)}</li>)}
          </motion.ul>
        </div>
        <a className="nv-discover" href="#featured-work"><span>{ar ? "اكتشف المزيد" : "Discover NOVARA"}</span><ArrowDown className="size-4" aria-hidden /></a>
        <div className="nv-hero-caption" aria-hidden="true"><span className="nv-caption-line" />INNOVATING TOMORROW</div>
      </div>
    </section>
  );
}
