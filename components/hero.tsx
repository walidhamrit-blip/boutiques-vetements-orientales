"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { formatPrice, type Product } from "@/lib/products";
import { useReducedMotion } from "./use-reduced-motion";

export function Hero({ product, onProduct, onNavigate }: { product: Product; onProduct: () => void; onNavigate: (id: string) => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "35%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, reduceMotion ? 1 : 0.25]);

  const line = (children: React.ReactNode, delay: number, className = "") => (
    <span className={`hero-line ${className}`}>
      <motion.span
        initial={reduceMotion ? { opacity: 1 } : { y: "115%" }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );

  return (
    <section className="hero" ref={ref} id="accueil">
      <motion.div className="hero__media" style={{ y: imageY }}>
        <motion.div
          className="hero__image-wrap"
          initial={reduceMotion ? { opacity: 1 } : { scale: 1.12, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src="/images/boutique/hero.jpg"
            alt="Création Olfa, abaya noire aux finitions dorées"
            fill
            priority
            sizes="100vw"
            className="hero__image"
          />
        </motion.div>
      </motion.div>
      <div className="hero__veil" />
      <div className="hero__grain" />
      <motion.div className="hero__content page-shell" style={{ y: contentY, opacity }}>
        <motion.p
          className="hero__eyebrow"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.8 }}
        >
          <span /> Maison de création · Tripoli
        </motion.p>
        <h1>
          {line("L’élégance,", 0.28)}
          {line("à votre image.", 0.4, "hero-line--italic")}
        </h1>
        <motion.p
          className="hero__description"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.9 }}
        >
          Des pièces d’exception, imaginées pour révéler<br className="desktop-only" /> ce que vous avez de plus singulier.
        </motion.p>
        <motion.div
          className="hero__actions"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.9 }}
        >
          <button className="button button--gold magnetic" onClick={() => onNavigate("collection")}>
            <span>Découvrir la collection</span><ArrowUpRight size={18} />
          </button>
          <button className="text-link text-link--light" onClick={() => onNavigate("savoir-faire")}>
            Notre savoir-faire <span>↗</span>
          </button>
        </motion.div>
      </motion.div>

      <motion.button
        className="hero__product"
        onClick={onProduct}
        initial={{ opacity: 0, x: 35 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.15, duration: 0.9 }}
        whileHover={{ y: -5 }}
      >
        <span className="hero__product-index">01</span>
        <span className="hero__product-copy">
          <small>La pièce signature</small>
          <strong>{product.name}</strong>
          <span>{formatPrice(product.price)}</span>
        </span>
        <span className="hero__product-arrow"><ArrowUpRight size={20} /></span>
      </motion.button>

      <motion.button
        className="hero__scroll"
        onClick={() => onNavigate("maison")}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        aria-label="Faire défiler vers le bas"
      >
        <span>Défiler pour découvrir</span>
        <motion.i animate={reduceMotion ? {} : { y: [0, 7, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <ArrowDown size={15} />
        </motion.i>
      </motion.button>
      <div className="hero__edition">COLLECTION PRIVATIVE <span>—</span> 2026</div>
    </section>
  );
}

export function Marquee() {
  const reduceMotion = useReducedMotion();
  const items = ["Haute création", "Éditions limitées", "Finitions d’exception", "Tripoli · Libye"];
  const content = [...items, ...items, ...items, ...items];

  return (
    <div className="marquee" aria-label="Haute création, éditions limitées, finitions d’exception, Tripoli Libye">
      <motion.div
        className="marquee__track"
        animate={reduceMotion ? {} : { x: ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        {content.map((item, index) => (
          <span key={`${item}-${index}`}>{item}<i>✦</i></span>
        ))}
      </motion.div>
    </div>
  );
}
