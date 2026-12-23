"use client";

import { ArrowUp, ArrowUpRight, Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { Logo } from "./logo";

export function Footer({ onNavigate, onHome }: { onNavigate: (id: string) => void; onHome: () => void }) {
  return (
    <footer className="footer">
      <div className="page-shell">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo onClick={onHome} />
            <p>L’élégance à votre image.<br />Créée avec intention à Tripoli.</p>
          </div>
          <div className="footer__column">
            <small>Explorez</small>
            <button onClick={() => onNavigate("collection")}>La collection</button>
            <button onClick={() => onNavigate("savoir-faire")}>Le savoir-faire</button>
            <button onClick={() => onNavigate("boutique")}>La boutique</button>
          </div>
          <div className="footer__column">
            <small>Nous trouver</small>
            <span><MapPin size={15} />{siteConfig.city}</span>
            <a href={`mailto:${siteConfig.email}`}><Mail size={15} />{siteConfig.email}</a>
            <span className="footer__appointment">Visites sur rendez-vous <ArrowUpRight size={14} /></span>
          </div>
          <button className="footer__back" onClick={onHome} aria-label="Retour en haut"><ArrowUp size={20} /><span>Retour en haut</span></button>
        </div>
        <div className="footer__bottom">
          <span>© 2026 Olfa Création. Tous droits réservés.</span>
          <span>Beauté · Singularité · Intention</span>
        </div>
      </div>
    </footer>
  );
}
