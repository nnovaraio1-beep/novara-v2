"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 1, y: reduce ? 0 : 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, lead, center = false }: {
  eyebrow: string; title: string; lead?: string; center?: boolean;
}) {
  return (
    <Reveal className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className="t-label text-[var(--color-brand-light)]">{eyebrow}</p>
      <h2 className="t-section mt-5 font-[family-name:var(--font-display)]">{title}</h2>
      {lead && <p className="t-body mt-5 text-[var(--color-text-muted)]">{lead}</p>}
    </Reveal>
  );
}
