"use client";

import { ArrowUp, ArrowUpRight, Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { useApp } from "@/lib/i18n";
import { Logo } from "./logo";

export function Footer({ onNavigate, onHome }: { onNavigate: (id: string) => void; onHome: () => void }) {
  const { dict } = useApp();
  return (
    <footer className="footer">
      <div className="page-shell">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo onClick={onHome} />
            <p>{dict.footer.tagline1}<br />{dict.footer.tagline2}</p>
          </div>
          <div className="footer__column">
            <small>{dict.footer.explore}</small>
            <button onClick={() => onNavigate("collection")}>{dict.footer.collection}</button>
            <button onClick={() => onNavigate("savoir-faire")}>{dict.footer.craft}</button>
            <button onClick={() => onNavigate("boutique")}>{dict.footer.boutique}</button>
          </div>
          <div className="footer__column">
            <small>{dict.footer.find}</small>
            <span><MapPin size={15} />{dict.footer.city}</span>
            <a href={`mailto:${siteConfig.email}`}><Mail size={15} />{siteConfig.email}</a>
            <span className="footer__appointment">{dict.footer.appointment} <ArrowUpRight size={14} /></span>
          </div>
          <button className="footer__back" onClick={onHome} aria-label={dict.footer.backTop}><ArrowUp size={20} /><span>{dict.footer.backTop}</span></button>
        </div>
        <div className="footer__bottom">
          <span>{dict.footer.copyright}</span>
          <span>{dict.footer.values}</span>
        </div>
      </div>
    </footer>
  );
}
