"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Heart, Mail, Minus, Plus, Search, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatPrice, products, translateProduct, type CartItem, type Product } from "@/lib/products";
import { galleryImages, siteConfig } from "@/lib/site";
import { useApp } from "@/lib/i18n";

const overlayMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const SIZES = ["36", "38", "40", "42", "44", "custom"];

export function ProductModal({ product, onClose, onAdd, favorite, onFavorite }: {
  product: Product | null;
  onClose: () => void;
  onAdd: (product: Product, size: string) => void;
  favorite: boolean;
  onFavorite: () => void;
}) {
  const { lang, dict } = useApp();
  const [size, setSize] = useState("38");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  useEffect(() => {
    setSize("38");
    setSizeGuideOpen(false);
  }, [product?.id]);

  const display = product ? translateProduct(product, lang) : null;

  return (
    <AnimatePresence>
      {product && display && (
        <motion.div className="overlay product-overlay" {...overlayMotion} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label={display.name}
            initial={{ opacity: 0, y: 45, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <button className="overlay-close product-modal__close" onClick={onClose} aria-label={dict.ui.close}><X size={21} /></button>
            <div className="product-modal__media">
              <Image key={display.image} src={display.image} alt={display.name} fill sizes="(max-width: 750px) 100vw, 50vw" />
              <span>{display.badge}</span>
            </div>
            <div className="product-modal__content">
              <p className="eyebrow"><span />{display.categoryLabel}</p>
              <div className="product-modal__title">
                <div><h2>{display.name}</h2><p>{display.color}</p></div>
                <button className={favorite ? "is-favorite" : ""} onClick={onFavorite} aria-label={favorite ? dict.product.removeFavorite(display.name) : dict.product.addFavorite(display.name)}><Heart size={21} fill={favorite ? "currentColor" : "none"} /></button>
              </div>
              <strong className="product-modal__price">{formatPrice(display.price, lang)}</strong>
              <p className="product-modal__description">{display.description}</p>
              <ul className="product-modal__details">
                {display.details.map((detail) => <li key={detail}><Check size={14} />{detail}</li>)}
              </ul>
              <div className="size-selector">
                <div><span>{dict.product.chooseSize}</span><button onClick={() => setSizeGuideOpen((open) => !open)} aria-expanded={sizeGuideOpen}>{dict.product.sizeGuide}</button></div>
                <div className="size-selector__options">
                  {SIZES.map((item) => (
                    <button key={item} className={size === item ? "active" : ""} onClick={() => setSize(item)}>
                      {item === "custom" ? dict.product.madeToMeasure : item}
                    </button>
                  ))}
                </div>
                <AnimatePresence initial={false}>
                  {sizeGuideOpen && (
                    <motion.div className="size-guide" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <div className="size-guide__row size-guide__head"><span>{dict.product.guide.size}</span><span>{dict.product.guide.bust}</span><span>{dict.product.guide.waist}</span><span>{dict.product.guide.hips}</span></div>
                      {[["36", "84 cm", "66 cm", "90 cm"], ["38", "88 cm", "70 cm", "94 cm"], ["40", "92 cm", "74 cm", "98 cm"], ["42", "96 cm", "78 cm", "102 cm"], ["44", "100 cm", "82 cm", "106 cm"]].map((row) => (
                        <div className="size-guide__row" key={row[0]}>{row.map((cell) => <span key={cell}>{cell}</span>)}</div>
                      ))}
                      <p>{dict.product.guide.note}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button className="button button--dark product-modal__add" onClick={() => onAdd(product, size)}>
                <ShoppingBag size={17} /> {dict.product.add} <span>{formatPrice(display.price, lang)}</span>
              </button>
              <p className="product-modal__note">{dict.product.note}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CartDrawer({ open, items, onClose, onQuantity, onRemove, onProduct, onExplore }: {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onQuantity: (id: string, size: string, delta: number) => void;
  onRemove: (id: string, size: string) => void;
  onProduct: (product: Product) => void;
  onExplore: () => void;
}) {
  const { lang, dict } = useApp();
  const rtl = lang === "ar";
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const sizeLabel = (size: string) => (size === "custom" ? dict.product.madeToMeasure : size);

  const sendSelection = () => {
    const lines = items
      .map((item) => {
        const display = translateProduct(item.product, lang);
        return dict.cart.line(display.name, sizeLabel(item.size), item.quantity, formatPrice(item.product.price * item.quantity, lang));
      })
      .join("\n");
    const body = `${dict.cart.mailIntro}${lines}\n\n${dict.cart.mailTotal(formatPrice(total, lang))}${dict.cart.mailEnd}`;
    window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent(dict.cart.subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay drawer-overlay" {...overlayMotion} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.aside
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={dict.cart.aria}
            initial={{ x: rtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: rtl ? "-100%" : "100%" }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="cart-drawer__header"><div><p className="eyebrow"><span />{dict.cart.yourChoice}</p><h2>{dict.cart.title} <small>{count}</small></h2></div><button className="overlay-close" onClick={onClose} aria-label={dict.ui.close}><X /></button></div>
            {items.length === 0 ? (
              <div className="cart-drawer__empty"><ShoppingBag size={38} strokeWidth={1} /><h3>{dict.cart.empty.title}</h3><p>{dict.cart.empty.text}</p><button className="button button--dark" onClick={onExplore}>{dict.cart.empty.cta} <ArrowUpRight size={17} /></button></div>
            ) : (
              <>
                <div className="cart-drawer__items">
                  {items.map((item) => {
                    const display = translateProduct(item.product, lang);
                    return (
                      <motion.article layout key={`${item.product.id}-${item.size}`} className="cart-item">
                        <button className="cart-item__image" onClick={() => { onClose(); onProduct(item.product); }}>
                          <Image src={display.image} alt={display.name} fill sizes="110px" />
                        </button>
                        <div className="cart-item__content">
                          <div><small>{display.color}</small><h3>{display.name}</h3><span>{dict.cart.size} · {sizeLabel(item.size)}</span></div>
                          <div className="cart-item__bottom">
                            <div className="quantity"><button onClick={() => onQuantity(item.product.id, item.size, -1)} aria-label={dict.cart.decrease}><Minus size={13} /></button><span>{item.quantity}</span><button onClick={() => onQuantity(item.product.id, item.size, 1)} aria-label={dict.cart.increase}><Plus size={13} /></button></div>
                            <strong>{formatPrice(item.product.price * item.quantity, lang)}</strong>
                          </div>
                        </div>
                        <button className="cart-item__remove" onClick={() => onRemove(item.product.id, item.size)} aria-label={dict.cart.remove(display.name)}><Trash2 size={15} /></button>
                      </motion.article>
                    );
                  })}
                </div>
                <div className="cart-drawer__footer">
                  <div className="cart-drawer__total"><span>{dict.cart.total}<small>{dict.cart.totalNote}</small></span><strong>{formatPrice(total, lang)}</strong></div>
                  <button className="button button--gold" onClick={sendSelection}><Mail size={17} /> {dict.cart.send} <ArrowUpRight size={17} /></button>
                  <p>{dict.cart.mailNote}</p>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SearchOverlay({ open, onClose, onProduct }: { open: boolean; onClose: () => void; onProduct: (product: Product) => void }) {
  const { lang, dict } = useApp();
  const [query, setQuery] = useState("");
  useEffect(() => { if (!open) setQuery(""); }, [open]);
  const entries = useMemo(
    () => products.map((product) => ({ product, display: translateProduct(product, lang) })),
    [lang],
  );
  const results = useMemo(
    () =>
      entries.filter(({ display }) =>
        `${display.name} ${display.categoryLabel} ${display.color}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [entries, query],
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="search-overlay" {...overlayMotion}>
          <motion.div className="search-overlay__inner page-shell" initial={{ y: 35 }} animate={{ y: 0 }} exit={{ y: 25 }} transition={{ duration: 0.45 }}>
            <div className="search-overlay__top"><span>{dict.search.title}</span><button className="overlay-close" onClick={onClose} aria-label={dict.ui.close}><X /></button></div>
            <div className="search-overlay__field"><Search size={28} strokeWidth={1} /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={dict.search.placeholder} aria-label={dict.search.inputAria} />{query && <button onClick={() => setQuery("")}>{dict.search.clear}</button>}</div>
            <div className="search-overlay__results">
              <p>{query ? dict.search.results(results.length) : dict.search.suggestions}</p>
              {results.map(({ product, display }) => (
                <button key={product.id} onClick={() => { onClose(); onProduct(product); }}>
                  <span className="search-result__image"><Image src={display.image} alt="" fill sizes="80px" /></span>
                  <span><small>{display.categoryLabel}</small><strong>{display.name}</strong></span>
                  <span>{formatPrice(display.price, lang)}</span><ArrowUpRight size={19} />
                </button>
              ))}
              {results.length === 0 && <div className="search-overlay__none">{dict.search.none1(query)}<br />{dict.search.none2}</div>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Lightbox({ index, onClose, onChange }: { index: number | null; onClose: () => void; onChange: (index: number) => void }) {
  const { dict } = useApp();
  const image = index === null ? null : galleryImages[index];
  const caption = index === null ? null : dict.boutique.gallery[index];
  const change = (direction: number) => {
    if (index === null) return;
    onChange((index + direction + galleryImages.length) % galleryImages.length);
  };

  return (
    <AnimatePresence>
      {image && caption && index !== null && (
        <motion.div className="lightbox" {...overlayMotion} role="dialog" aria-modal="true" aria-label={caption.title}>
          <div className="lightbox__top"><span>{dict.lightbox.counter(index, galleryImages.length)}</span><button className="overlay-close" onClick={onClose} aria-label={dict.ui.close}><X /></button></div>
          <motion.div key={image.src} className="lightbox__image" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }}><Image src={image.src} alt={caption.alt} fill sizes="100vw" /></motion.div>
          <div className="lightbox__bottom"><div><small>{caption.title}</small><p>{caption.subtitle}</p></div><div><button onClick={() => change(-1)} aria-label={dict.lightbox.prev}><ArrowLeft /></button><button onClick={() => change(1)} aria-label={dict.lightbox.next}><ArrowRight /></button></div></div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AppointmentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dict } = useApp();
  const [sent, setSent] = useState(false);
  useEffect(() => { if (!open) setSent(false); }, [open]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subjectIndex = Number(data.get("subject"));
    const subjectLabel = dict.appointment.subjects[subjectIndex] ?? dict.appointment.subjects[0];
    const body = dict.appointment.mailBody(
      String(data.get("name") ?? ""),
      String(data.get("phone") ?? ""),
      String(data.get("date") ?? ""),
      subjectLabel,
      String(data.get("message") ?? ""),
    );
    setSent(true);
    window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent(dict.appointment.mailSubject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay appointment-overlay" {...overlayMotion} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div className="appointment-modal" role="dialog" aria-modal="true" aria-label={dict.appointment.aria} initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 25 }} transition={{ duration: 0.45 }}>
            <button className="overlay-close" onClick={onClose} aria-label={dict.ui.close}><X /></button>
            <p className="eyebrow"><span />{dict.appointment.eyebrow}</p>
            <h2>{dict.appointment.title1} <em>{dict.appointment.title2}</em></h2>
            <p className="appointment-modal__intro">{dict.appointment.intro}</p>
            <form onSubmit={submit}>
              <div className="form-row"><label>{dict.appointment.name}<input name="name" required placeholder={dict.appointment.namePh} /></label><label>{dict.appointment.phone}<input name="phone" type="tel" required placeholder={dict.appointment.phonePh} /></label></div>
              <div className="form-row"><label>{dict.appointment.date}<input name="date" type="date" required /></label><label>{dict.appointment.subjectLabel}<select name="subject" defaultValue="0">{dict.appointment.subjects.map((subject, i) => <option key={subject} value={String(i)}>{subject}</option>)}</select></label></div>
              <label>{dict.appointment.message}<textarea name="message" rows={3} placeholder={dict.appointment.messagePh} /></label>
              <button className="button button--dark" type="submit">{dict.appointment.submit} <ArrowUpRight size={17} /></button>
              {sent && <p className="form-confirmation" role="status"><Check size={15} />{dict.appointment.confirmation}</p>}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Toast({ message }: { message: string }) {
  return (
    <AnimatePresence>
      {message && <motion.div className="toast" role="status" initial={{ opacity: 0, y: 20, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: 15, x: "-50%" }}><Check size={16} />{message}</motion.div>}
    </AnimatePresence>
  );
}
