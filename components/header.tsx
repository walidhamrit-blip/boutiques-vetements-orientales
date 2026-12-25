"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, Languages, Menu, Moon, Search, ShoppingBag, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { languages, useApp } from "../lib/i18n";
import { Logo } from "./logo";

function LangMenu() {
  const { lang, setLang, dict } = useApp();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lang-menu" ref={rootRef}>
      <button
        className="icon-button lang-menu__toggle"
        onClick={() => setOpen((value) => !value)}
        aria-label={dict.settings.language}
        aria-expanded={open}
        aria-haspopup="listbox"
        title={dict.settings.language}
      >
        <Languages size={16} strokeWidth={1.5} />
        <span>{lang.toUpperCase()}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="lang-menu__panel"
            role="listbox"
            aria-label={dict.settings.language}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {languages.map((code) => (
              <button
                key={code}
                role="option"
                aria-selected={code === lang}
                className={code === lang ? "is-active" : ""}
                onClick={() => {
                  setLang(code);
                  setOpen(false);
                }}
              >
                <span>{dict.settings.langNames[code]}</span>
                <small>{code.toUpperCase()}</small>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme, dict } = useApp();
  return (
    <button
      className="icon-button nav-theme"
      onClick={toggleTheme}
      aria-label={`${dict.settings.theme} — ${dict.settings.themeToggle}`}
      title={`${dict.settings.theme} — ${dict.settings.themeToggle}`}
    >
      {theme === "light" ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
    </button>
  );
}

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
  const { dict } = useApp();
  const links: [string, string][] = [
    [dict.header.nav.collection, "collection"],
    [dict.header.nav.craft, "savoir-faire"],
    [dict.header.nav.boutique, "boutique"],
    [dict.header.nav.contact, "contact"],
  ];
  const announcement = dict.header.announcement;

  return (
    <>
      <header className={`site-header ${scrolled ? "site-header--scrolled" : ""}`}>
        <div className="announcement">
          <span>{announcement[0]}</span>
          <i />
          <span>{announcement[1]}</span>
          <i />
          <span>{announcement[2]}</span>
        </div>
        <div className="navbar page-shell">
          <Logo onClick={onHome} />
          <nav className="desktop-nav" aria-label="Navigation principale">
            {links.map(([label, id]) => (
              <button key={id} onClick={() => onNavigate(id)}>{label}</button>
            ))}
          </nav>
          <div className="nav-actions">
            <LangMenu />
            <ThemeToggle />
            <button className="icon-button nav-search" onClick={onSearch} aria-label={dict.header.aria.search}>
              <Search size={19} strokeWidth={1.5} />
            </button>
            <button className="icon-button nav-favorites" onClick={onFavorites} aria-label={dict.header.aria.favorites(favoriteCount)}>
              <Heart size={19} strokeWidth={1.5} />
              {favoriteCount > 0 && <span className="action-count">{favoriteCount}</span>}
            </button>
            <button className="icon-button" onClick={onCart} aria-label={dict.header.aria.cart(cartCount)}>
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
            <button className="icon-button menu-toggle" onClick={onMenu} aria-label={menuOpen ? dict.header.aria.closeMenu : dict.header.aria.openMenu}>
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
  const { lang, setLang, theme, toggleTheme, dict } = useApp();
  const links: [string, string, string][] = [
    ["01", dict.header.nav.collection, "collection"],
    ["02", dict.header.nav.craft, "savoir-faire"],
    ["03", dict.header.nav.boutique, "boutique"],
    ["04", dict.header.nav.contact, "contact"],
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
            <button className="icon-button" onClick={onClose} aria-label={dict.header.aria.closeMenu}><X /></button>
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
          <div className="mobile-menu__settings page-shell">
            <div className="mobile-menu__langs" role="group" aria-label={dict.settings.language}>
              {languages.map((code) => (
                <button
                  key={code}
                  className={code === lang ? "is-active" : ""}
                  aria-pressed={code === lang}
                  aria-label={dict.settings.langNames[code]}
                  onClick={() => setLang(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <button className="mobile-menu__theme" onClick={toggleTheme} aria-label={dict.settings.themeToggle} title={dict.settings.themeToggle}>
              {theme === "light" ? <Sun size={15} strokeWidth={1.5} /> : <Moon size={15} strokeWidth={1.5} />}
              <span>{theme === "light" ? dict.settings.themeLight : dict.settings.themeDark}</span>
            </button>
          </div>
          <div className="mobile-menu__footer page-shell">
            <span>{dict.mobileMenu.city}</span>
            <span>{dict.mobileMenu.appointment}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
