"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatPrice, translateProduct, type Product } from "@/lib/products";
import { useApp } from "@/lib/i18n";
import { useReducedMotion } from "./use-reduced-motion";

const SLIDE_DURATION = 6000;

export function Hero({
  products,
  onProduct,
  onNavigate,
}: {
  products: Product[];
  onProduct: (product: Product) => void;
  onNavigate: (id: string) => void;
}) {
  const { lang, dict } = useApp();
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [ready, setReady] = useState(false);
  const paused = hovered || focused;
  const count = products.length;
  const active = products[index];
  const slides = products.map((product, i) => ({
    product,
    display: translateProduct(product, lang),
    image: i === 0 ? "/images/boutique/hero.jpg" : product.image,
  }));
  const activeDisplay = translateProduct(active, lang);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "35%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, reduceMotion ? 1 : 0.25]);

  // Défilement automatique : le compte à rebours reste synchronisé avec la
  // barre de progression CSS (pause au survol et au focus, reprise là où s'est
  // arrêtée la dernière barre).
  const timeoutRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  const remainingRef = useRef(SLIDE_DURATION);

  const clearTimer = () => {
    if (timeoutRef.current === null) return;
    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
  };

  const schedule = (delay: number) => {
    clearTimer();
    startedAtRef.current = Date.now();
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;
      remainingRef.current = SLIDE_DURATION;
      setIndex((current) => (current + 1) % count);
    }, delay);
  };

  const pauseTimer = () => {
    if (timeoutRef.current === null) return;
    const elapsed = Date.now() - startedAtRef.current;
    remainingRef.current = Math.max(0, SLIDE_DURATION - elapsed);
    clearTimer();
  };

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (reduceMotion || paused || count < 2) return;
    schedule(remainingRef.current);
    return clearTimer;
  }, [index, paused, reduceMotion, count]);

  useEffect(() => clearTimer, []);

  const goTo = (next: number) => {
    if (count < 2) return;
    const wrapped = ((next % count) + count) % count;
    if (wrapped === index) return;
    remainingRef.current = SLIDE_DURATION;
    setIndex(wrapped);
  };

  const touchRef = useRef({ x: 0, y: 0 });
  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchRef.current.x;
    const dy = touch.clientY - touchRef.current.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) goTo(index + (dx < 0 ? 1 : -1));
  };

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
    <section
      className="hero"
      ref={ref}
      id="accueil"
      aria-label={dict.hero.aria}
      onFocus={() => { pauseTimer(); setFocused(true); }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <motion.div className="hero__media" style={{ y: imageY }}>
        {slides.map((slide, i) => (
          <div
            key={slide.product.id}
            className={`hero__slide ${i === index && ready ? "is-active" : ""}`}
            aria-hidden={i === index ? undefined : true}
          >
            <Image
              src={slide.image}
              alt={i === index ? `${slide.display.name} — ${slide.display.color}` : ""}
              fill
              priority={i === 0}
              sizes="100vw"
              className="hero__image"
            />
          </div>
        ))}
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
          <span /> {dict.hero.eyebrow}
        </motion.p>
        <h1>
          {line(dict.hero.title1, 0.28)}
          {line(dict.hero.title2, 0.4, "hero-line--italic")}
        </h1>
        <motion.p
          className="hero__description"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.9 }}
        >
          {dict.hero.description1}<br className="desktop-only" /> {dict.hero.description2}
        </motion.p>
        <motion.div
          className="hero__actions"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.9 }}
        >
          <button className="button button--gold magnetic" onClick={() => onNavigate("collection")}>
            <span>{dict.hero.ctaCollection}</span><ArrowUpRight size={18} />
          </button>
          <button className="text-link text-link--light" onClick={() => onNavigate("savoir-faire")}>
            {dict.hero.ctaCraft} <span>↗</span>
          </button>
        </motion.div>
      </motion.div>

      <motion.button
        className="hero__product"
        onClick={() => onProduct(active)}
        onMouseEnter={() => { pauseTimer(); setHovered(true); }}
        onMouseLeave={() => setHovered(false)}
        initial={{ opacity: 0, x: 35 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.15, duration: 0.9 }}
        whileHover={{ y: -5 }}
        aria-label={dict.hero.discoverCard(activeDisplay.name, formatPrice(activeDisplay.price, lang))}
      >
        <motion.span
          key={index}
          className="hero__product-inner"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="hero__product-index">{String(index + 1).padStart(2, "0")}</span>
          <span className="hero__product-copy">
            <small>{activeDisplay.badge ?? activeDisplay.categoryLabel}</small>
            <strong>{activeDisplay.name}</strong>
            <span>{formatPrice(activeDisplay.price, lang)}</span>
          </span>
          <span className="hero__product-arrow"><ArrowUpRight size={20} /></span>
        </motion.span>
      </motion.button>

      <motion.div
        className="hero__controls"
        onMouseEnter={() => { pauseTimer(); setHovered(true); }}
        onMouseLeave={() => setHovered(false)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.55, duration: 0.9 }}
      >
        <button className="hero__arrow" onClick={() => goTo(index - 1)} aria-label={dict.hero.prev}>
          <ChevronLeft size={16} strokeWidth={1.5} />
        </button>
        <div className="hero__dots">
          {slides.map((slide, i) => (
            <button
              key={slide.product.id}
              className={`hero__dot ${i === index && ready ? "is-active" : ""}`}
              onClick={() => goTo(i)}
              aria-label={dict.hero.see(slide.display.name)}
              aria-current={i === index && ready ? "true" : undefined}
            >
              <i />
            </button>
          ))}
        </div>
        <button className="hero__arrow" onClick={() => goTo(index + 1)} aria-label={dict.hero.next}>
          <ChevronRight size={16} strokeWidth={1.5} />
        </button>
      </motion.div>

      <motion.button
        className="hero__scroll"
        onClick={() => onNavigate("maison")}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        aria-label={dict.hero.scrollAria}
      >
        <span>{dict.hero.scroll}</span>
        <motion.i animate={reduceMotion ? {} : { y: [0, 7, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <ArrowDown size={15} />
        </motion.i>
      </motion.button>
      <div className="hero__edition">{dict.hero.edition1} <span>—</span> {dict.hero.edition2}</div>
    </section>
  );
}

export function Marquee() {
  const { dict } = useApp();
  const reduceMotion = useReducedMotion();
  const items = dict.marquee.items;
  const content = [...items, ...items, ...items, ...items];

  return (
    <div className="marquee" aria-label={dict.marquee.aria}>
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
