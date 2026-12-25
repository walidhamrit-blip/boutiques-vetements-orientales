"use client";

import Image from "next/image";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Expand, Gem, MessageCircle, Minus, Plus, Ruler } from "lucide-react";
import { useRef, useState } from "react";
import { galleryImages } from "@/lib/site";
import { useApp } from "@/lib/i18n";
import { Reveal, SectionIntro } from "./reveal";
import { useReducedMotion } from "./use-reduced-motion";

export function Manifesto() {
  const { dict } = useApp();
  return (
    <section className="manifesto section page-shell" id="maison">
      <div className="manifesto__number">{dict.manifesto.number} <span>/</span> {dict.manifesto.label}</div>
      <div className="manifesto__grid">
        <Reveal>
          <h2>{dict.manifesto.title1}<br /><em>{dict.manifesto.title2}</em></h2>
        </Reveal>
        <Reveal delay={0.12} className="manifesto__copy">
          <p>{dict.manifesto.p1}</p>
          <p>{dict.manifesto.p2}</p>
          <span className="signature">{dict.manifesto.signatureName} <i>—</i> {dict.manifesto.signatureRole}</span>
        </Reveal>
      </div>
      <Reveal className="manifesto__line" y={0}>
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </Reveal>
    </section>
  );
}

export function CinematicBanner({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { dict } = useApp();
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", reduceMotion ? "-12%" : "12%"]);

  return (
    <section className="cinematic-banner" ref={ref}>
      <motion.div className="cinematic-banner__media" style={{ y }}>
        <Image src="/images/boutique/boutique-interieur.jpg" alt={dict.banner.alt} fill sizes="100vw" />
      </motion.div>
      <div className="cinematic-banner__overlay" />
      <div className="cinematic-banner__content page-shell">
        <Reveal><p className="eyebrow eyebrow--light"><span />{dict.banner.eyebrow}</p></Reveal>
        <Reveal delay={0.1}><h2>{dict.banner.title1}<br /><em>{dict.banner.title2}</em></h2></Reveal>
        <Reveal delay={0.2}>
          <button className="button button--outline-light" onClick={() => onNavigate("boutique")}>
            {dict.banner.cta} <ArrowUpRight size={18} />
          </button>
        </Reveal>
      </div>
      <span className="cinematic-banner__side">{dict.banner.side}</span>
    </section>
  );
}

export function Craftsmanship() {
  const { dict } = useApp();
  const [active, setActive] = useState(0);
  const expertise = dict.craft.expertise;

  return (
    <section className="craftsmanship section" id="savoir-faire">
      <div className="page-shell craftsmanship__grid">
        <Reveal className="craftsmanship__visual" y={60}>
          <div className="craftsmanship__image">
            <Image src="/images/boutique/savoir-faire.jpg" alt={dict.craft.alt} fill sizes="(max-width: 800px) 100vw, 50vw" />
          </div>
          <div className="craftsmanship__caption"><span>{dict.craft.caption}</span><span>{dict.craft.captionValues}</span></div>
        </Reveal>
        <div className="craftsmanship__content">
          <SectionIntro
            light
            eyebrow={dict.craft.eyebrow}
            title={<>{dict.craft.title1}<br /><em>{dict.craft.title2}</em></>}
            text={dict.craft.intro}
          />
          <div className="expertise-list">
            {expertise.map((item, index) => (
              <Reveal key={index} delay={index * 0.08}>
                <div className={`expertise-item ${active === index ? "active" : ""}`}>
                  <button onClick={() => setActive(active === index ? -1 : index)} aria-expanded={active === index}>
                    <small>0{index + 1}</small>
                    <strong>{item.title}</strong>
                    {active === index ? <Minus size={18} /> : <Plus size={18} />}
                  </button>
                  <AnimatePresence initial={false}>
                    {active === index && (
                      <motion.div
                        className="expertise-item__answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                      >
                        <p>{item.text}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function BoutiqueGallery({ onOpen }: { onOpen: (index: number) => void }) {
  const { dict } = useApp();
  return (
    <section className="boutique section page-shell" id="boutique">
      <div className="boutique__heading">
        <SectionIntro
          eyebrow={dict.boutique.eyebrow}
          title={<>{dict.boutique.title1}<br /><em>{dict.boutique.title2}</em></>}
          text={dict.boutique.text}
        />
        <Reveal delay={0.15} className="boutique__heading-aside">
          <span>{dict.boutique.city}</span>
          <p>{dict.boutique.visit1}<br />{dict.boutique.visit2}</p>
        </Reveal>
      </div>
      <div className="gallery-grid">
        {galleryImages.map((image, index) => {
          const caption = dict.boutique.gallery[index];
          return (
            <Reveal key={image.src} className={`gallery-item gallery-item--${index + 1}`} delay={index * 0.1} y={55}>
              <button onClick={() => onOpen(index)} aria-label={dict.boutique.enlarge(caption.title)}>
                <Image src={image.src} alt={caption.alt} fill sizes="(max-width: 800px) 100vw, 60vw" />
                <span className="gallery-item__overlay" />
                <span className="gallery-item__expand"><Expand size={19} /></span>
                <span className="gallery-item__caption"><small>0{index + 1}</small><strong>{caption.title}</strong><span>{caption.subtitle}</span></span>
              </button>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function Services() {
  const { dict } = useApp();
  const services = [
    { icon: MessageCircle, number: "01" },
    { icon: Ruler, number: "02" },
    { icon: Gem, number: "03" },
  ];

  return (
    <section className="services page-shell">
      {services.map((service, index) => {
        const content = dict.services[index];
        return (
          <Reveal key={service.number} delay={index * 0.1} className="service-item">
            <service.icon size={25} strokeWidth={1.2} />
            <span><small>{service.number}</small><strong>{content.title}</strong><p>{content.text}</p></span>
          </Reveal>
        );
      })}
    </section>
  );
}

export function ContactCta({ onAppointment }: { onAppointment: () => void }) {
  const { dict } = useApp();
  return (
    <section className="contact-cta" id="contact">
      <div className="contact-cta__ornament" aria-hidden="true">O</div>
      <div className="page-shell contact-cta__inner">
        <Reveal><p className="eyebrow eyebrow--light"><span />{dict.contact.eyebrow}</p></Reveal>
        <Reveal delay={0.08}><h2>{dict.contact.title1}<br /><em>{dict.contact.title2}</em> {dict.contact.title3}</h2></Reveal>
        <Reveal delay={0.16}>
          <p>{dict.contact.text}</p>
          <button className="button button--gold" onClick={onAppointment}>{dict.contact.cta} <ArrowUpRight size={18} /></button>
        </Reveal>
      </div>
    </section>
  );
}
