"use client";

import Image from "next/image";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Expand, Gem, MessageCircle, Minus, Plus, Ruler } from "lucide-react";
import { useRef, useState } from "react";
import { galleryImages } from "@/lib/site";
import { Reveal, SectionIntro } from "./reveal";
import { useReducedMotion } from "./use-reduced-motion";

export function Manifesto() {
  return (
    <section className="manifesto section page-shell" id="maison">
      <div className="manifesto__number">01 <span>/</span> LA MAISON</div>
      <div className="manifesto__grid">
        <Reveal>
          <h2>Le luxe ne se montre pas.<br /><em>Il se ressent.</em></h2>
        </Reveal>
        <Reveal delay={0.12} className="manifesto__copy">
          <p>Chez Olfa Création, nous croyons en une élégance qui ne crie pas. Elle réside dans une coupe juste, une matière choisie, un détail que l’on remarque seulement de près.</p>
          <p>Chaque pièce est une rencontre entre votre personnalité et le geste de celles qui la façonnent.</p>
          <span className="signature">Olfa <i>—</i> Fondatrice</span>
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
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", reduceMotion ? "-12%" : "12%"]);

  return (
    <section className="cinematic-banner" ref={ref}>
      <motion.div className="cinematic-banner__media" style={{ y }}>
        <Image src="/images/boutique/boutique-interieur.jpg" alt="L’univers de la boutique Olfa Création" fill sizes="100vw" />
      </motion.div>
      <div className="cinematic-banner__overlay" />
      <div className="cinematic-banner__content page-shell">
        <Reveal><p className="eyebrow eyebrow--light"><span />L’expérience Olfa</p></Reveal>
        <Reveal delay={0.1}><h2>Entrez dans<br /><em>notre univers.</em></h2></Reveal>
        <Reveal delay={0.2}>
          <button className="button button--outline-light" onClick={() => onNavigate("boutique")}>
            Découvrir la maison <ArrowUpRight size={18} />
          </button>
        </Reveal>
      </div>
      <span className="cinematic-banner__side">UNE PARENTHÈSE RIEN QU’À VOUS</span>
    </section>
  );
}

const expertise = [
  {
    title: "L’écoute",
    text: "Tout commence par une conversation. Vos envies, votre morphologie, l’occasion et votre façon de vous sentir belle guident chaque décision.",
  },
  {
    title: "La matière",
    text: "Nous sélectionnons des tissus pour leur tombé, leur toucher et leur capacité à traverser le temps sans perdre leur éclat.",
  },
  {
    title: "La main",
    text: "Coupe, assemblage, broderie et finitions : le geste humain donne à chaque création sa précision et son caractère unique.",
  },
];

export function Craftsmanship() {
  const [active, setActive] = useState(0);

  return (
    <section className="craftsmanship section" id="savoir-faire">
      <div className="page-shell craftsmanship__grid">
        <Reveal className="craftsmanship__visual" y={60}>
          <div className="craftsmanship__image">
            <Image src="/images/boutique/savoir-faire.jpg" alt="Travail minutieux des finitions dans l’atelier Olfa" fill sizes="(max-width: 800px) 100vw, 50vw" />
          </div>
          <div className="craftsmanship__caption"><span>Le geste Olfa</span><span>Précision · Patience · Passion</span></div>
        </Reveal>
        <div className="craftsmanship__content">
          <SectionIntro
            light
            eyebrow="Le savoir-faire · 02"
            title={<>Le geste juste.<br /><em>La matière rare.</em></>}
            text="Derrière chaque pièce, il y a du temps. Celui de l’écoute, de l’essai et du détail bien fait."
          />
          <div className="expertise-list">
            {expertise.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.08}>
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
  return (
    <section className="boutique section page-shell" id="boutique">
      <div className="boutique__heading">
        <SectionIntro
          eyebrow="La boutique · 03"
          title={<>Un écrin à<br /><em>votre image.</em></>}
          text="Poussez la porte, prenez le temps. Ici, chaque création est présentée comme une œuvre et chaque visite comme une parenthèse."
        />
        <Reveal delay={0.15} className="boutique__heading-aside">
          <span>Tripoli · Libye</span>
          <p>Visite privée<br />sur rendez-vous</p>
        </Reveal>
      </div>
      <div className="gallery-grid">
        {galleryImages.map((image, index) => (
          <Reveal key={image.src} className={`gallery-item gallery-item--${index + 1}`} delay={index * 0.1} y={55}>
            <button onClick={() => onOpen(index)} aria-label={`Agrandir : ${image.title}`}>
              <Image src={image.src} alt={image.alt} fill sizes="(max-width: 800px) 100vw, 60vw" />
              <span className="gallery-item__overlay" />
              <span className="gallery-item__expand"><Expand size={19} /></span>
              <span className="gallery-item__caption"><small>0{index + 1}</small><strong>{image.title}</strong><span>{image.subtitle}</span></span>
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Services() {
  const services = [
    { icon: MessageCircle, number: "01", title: "Conseil personnalisé", text: "Une écoute attentive pour trouver la pièce qui vous correspond vraiment." },
    { icon: Ruler, number: "02", title: "Coupe sur mesure", text: "Des ajustements pensés pour votre morphologie et votre aisance." },
    { icon: Gem, number: "03", title: "Service privé", text: "Une expérience confidentielle, sur rendez-vous, pour prendre le temps de choisir." },
  ];

  return (
    <section className="services page-shell">
      {services.map((service, index) => (
        <Reveal key={service.title} delay={index * 0.1} className="service-item">
          <service.icon size={25} strokeWidth={1.2} />
          <span><small>{service.number}</small><strong>{service.title}</strong><p>{service.text}</p></span>
        </Reveal>
      ))}
    </section>
  );
}

export function ContactCta({ onAppointment }: { onAppointment: () => void }) {
  return (
    <section className="contact-cta" id="contact">
      <div className="contact-cta__ornament" aria-hidden="true">O</div>
      <div className="page-shell contact-cta__inner">
        <Reveal><p className="eyebrow eyebrow--light"><span />À vous de jouer</p></Reveal>
        <Reveal delay={0.08}><h2>Et si votre prochaine<br /><em>pièce préférée</em> commençait ici ?</h2></Reveal>
        <Reveal delay={0.16}>
          <p>Parlons de vos envies, de votre événement ou simplement de cette idée que vous avez en tête.</p>
          <button className="button button--gold" onClick={onAppointment}>Prendre rendez-vous <ArrowUpRight size={18} /></button>
        </Reveal>
      </div>
    </section>
  );
}
