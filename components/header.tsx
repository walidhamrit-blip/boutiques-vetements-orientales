"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { Logo } from "./logo";

export function Header({
  scrolled,
  cartCount,
  favoriteCount,
  menuOpen,
  onMenu,
  onCart,
  onSearch,
  onFavorites,
  onNavigate,
  onHome,
}: {
  scrolled: boolean;
  cartCount: number;
  favoriteCount: number;
  menuOpen: boolean;
  onMenu: () => void;
  onCart: () => void;
  onSearch: () => void;
  onFavorites: () => void;
  onNavigate: (id: string) => void;
  onHome: () => void;
}) {
  const links = [
    ["Collection", "collection"],
    ["Savoir-faire", "savoir-faire"],
    ["La boutique", "boutique"],
    ["Contact", "contact"],
  ];

  return (
    <>
      <header className={`site-header ${scrolled ? "site-header--scrolled" : ""}`}>
        <div className="announcement">
          <span>Collection privative</span>
          <i />
          <span>Pièces façonnées avec intention</span>
          <i />
          <span>Tripoli · Libye</span>
        </div>
        <div className="navbar page-shell">
          <Logo onClick={onHome} />
          <nav className="desktop-nav" aria-label="Navigation principale">
            {links.map(([label, id]) => (
              <button key={id} onClick={() => onNavigate(id)}>{label}</button>
            ))}
          </nav>
          <div className="nav-actions">
            <button className="icon-button nav-search" onClick={onSearch} aria-label="Rechercher">
              <Search size={19} strokeWidth={1.5} />
            </button>
            <button className="icon-button nav-favorites" onClick={onFavorites} aria-label={`Voir ${favoriteCount} favori(s)`}>
              <Heart size={19} strokeWidth={1.5} />
              {favoriteCount > 0 && <span className="action-count">{favoriteCount}</span>}
            </button>
            <button className="icon-button" onClick={onCart} aria-label={`Ouvrir le panier, ${cartCount} article(s)`}>
              <ShoppingBag size={19} strokeWidth={1.5} />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    className="action-count"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button className="icon-button menu-toggle" onClick={onMenu} aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

export function MobileMenu({
  open,
  onClose,
  onNavigate,
  onHome,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onHome: () => void;
}) {
  const links = [
    ["01", "Collection", "collection"],
    ["02", "Savoir-faire", "savoir-faire"],
    ["03", "La boutique", "boutique"],
    ["04", "Contact", "contact"],
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="mobile-menu"
          initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
          animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
          exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="mobile-menu__top page-shell">
            <Logo onClick={() => { onHome(); onClose(); }} />
            <button className="icon-button" onClick={onClose} aria-label="Fermer le menu"><X /></button>
          </div>
          <nav className="mobile-menu__links page-shell" aria-label="Navigation mobile">
            {links.map(([number, label, id], index) => (
              <motion.button
                key={id}
                onClick={() => { onNavigate(id); onClose(); }}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 + index * 0.07 }}
              >
                <small>{number}</small><span>{label}</span>
              </motion.button>
            ))}
          </nav>
          <div className="mobile-menu__footer page-shell">
            <span>Tripoli · Libye</span>
            <span>Sur rendez-vous</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
