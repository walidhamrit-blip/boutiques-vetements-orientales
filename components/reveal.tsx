"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useReducedMotion } from "./use-reduced-motion";

export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 42,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionIntro({
  eyebrow,
  title,
  text,
  light = false,
}: {
  eyebrow: string;
  title: ReactNode;
  text?: string;
  light?: boolean;
}) {
  return (
    <div className={`section-intro ${light ? "section-intro--light" : ""}`}>
      <Reveal>
        <p className="eyebrow"><span />{eyebrow}</p>
      </Reveal>
      <Reveal delay={0.08}>
        <h2>{title}</h2>
      </Reveal>
      {text && (
        <Reveal delay={0.16}>
          <p className="section-intro__text">{text}</p>
        </Reveal>
      )}
    </div>
  );
}
