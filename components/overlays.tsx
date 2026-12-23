"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Heart, Mail, Minus, Plus, Search, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatPrice, products, type CartItem, type Product } from "@/lib/products";
import { galleryImages, siteConfig } from "@/lib/site";

const overlayMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export function ProductModal({ product, onClose, onAdd, favorite, onFavorite }: {
  product: Product | null;
  onClose: () => void;
  onAdd: (product: Product, size: string) => void;
  favorite: boolean;
  onFavorite: () => void;
}) {
  const [size, setSize] = useState("38");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  useEffect(() => {
    setSize("38");
    setSizeGuideOpen(false);
  }, [product?.id]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div className="overlay product-overlay" {...overlayMotion} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            initial={{ opacity: 0, y: 45, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <button className="overlay-close product-modal__close" onClick={onClose} aria-label="Fermer"><X size={21} /></button>
            <div className="product-modal__media">
              <Image key={product.image} src={product.image} alt={product.name} fill sizes="(max-width: 750px) 100vw, 50vw" />
              <span>{product.badge}</span>
            </div>
            <div className="product-modal__content">
              <p className="eyebrow"><span />{product.category}</p>
              <div className="product-modal__title">
                <div><h2>{product.name}</h2><p>{product.color}</p></div>
                <button className={favorite ? "is-favorite" : ""} onClick={onFavorite} aria-label="Ajouter aux favoris"><Heart size={21} fill={favorite ? "currentColor" : "none"} /></button>
              </div>
              <strong className="product-modal__price">{formatPrice(product.price)}</strong>
              <p className="product-modal__description">{product.description}</p>
              <ul className="product-modal__details">
                {product.details.map((detail) => <li key={detail}><Check size={14} />{detail}</li>)}
              </ul>
              <div className="size-selector">
                <div><span>Choisir la taille</span><button onClick={() => setSizeGuideOpen((open) => !open)} aria-expanded={sizeGuideOpen}>Guide des tailles</button></div>
                <div className="size-selector__options">
                  {["36", "38", "40", "42", "44", "Sur mesure"].map((item) => (
                    <button key={item} className={size === item ? "active" : ""} onClick={() => setSize(item)}>{item}</button>
                  ))}
                </div>
                <AnimatePresence initial={false}>
                  {sizeGuideOpen && (
                    <motion.div className="size-guide" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <div className="size-guide__row size-guide__head"><span>Taille</span><span>Poitrine</span><span>Taille</span><span>Hanches</span></div>
                      {[["36", "84 cm", "66 cm", "90 cm"], ["38", "88 cm", "70 cm", "94 cm"], ["40", "92 cm", "74 cm", "98 cm"], ["42", "96 cm", "78 cm", "102 cm"], ["44", "100 cm", "82 cm", "106 cm"]].map((row) => (
                        <div className="size-guide__row" key={row[0]}>{row.map((cell) => <span key={cell}>{cell}</span>)}</div>
                      ))}
                      <p>Mesures indicatives du vêtement. Pour une coupe parfaite, choisissez « Sur mesure » : nous vous guiderons lors de votre rendez-vous.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button className="button button--dark product-modal__add" onClick={() => onAdd(product, size)}>
                <ShoppingBag size={17} /> Ajouter à ma sélection <span>{formatPrice(product.price)}</span>
              </button>
              <p className="product-modal__note">Un doute sur la taille ? Choisissez « Sur mesure », nous affinerons ensemble les détails.</p>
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
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  const sendSelection = () => {
    const lines = items.map((item) => `• ${item.product.name} — Taille ${item.size} — Qté ${item.quantity} — ${formatPrice(item.product.price * item.quantity)}`).join("\n");
    const body = `Bonjour Olfa Création,\n\nJe souhaite confirmer la disponibilité de ma sélection :\n\n${lines}\n\nTotal indicatif : ${formatPrice(total)}\n\nMerci de me recontacter pour finaliser ma commande.`;
    window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent("Ma sélection Olfa Création")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay drawer-overlay" {...overlayMotion} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.aside
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Ma sélection"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="cart-drawer__header"><div><p className="eyebrow"><span />Votre choix</p><h2>Ma sélection <small>{count}</small></h2></div><button className="overlay-close" onClick={onClose} aria-label="Fermer"><X /></button></div>
            {items.length === 0 ? (
              <div className="cart-drawer__empty"><ShoppingBag size={38} strokeWidth={1} /><h3>Votre sélection vous attend</h3><p>Découvrez nos créations et ajoutez celles qui vous ressemblent.</p><button className="button button--dark" onClick={onExplore}>Découvrir la collection <ArrowUpRight size={17} /></button></div>
            ) : (
              <>
                <div className="cart-drawer__items">
                  {items.map((item) => (
                    <motion.article layout key={`${item.product.id}-${item.size}`} className="cart-item">
                      <button className="cart-item__image" onClick={() => { onClose(); onProduct(item.product); }}>
                        <Image src={item.product.image} alt={item.product.name} fill sizes="110px" />
                      </button>
                      <div className="cart-item__content">
                        <div><small>{item.product.color}</small><h3>{item.product.name}</h3><span>Taille · {item.size}</span></div>
                        <div className="cart-item__bottom">
                          <div className="quantity"><button onClick={() => onQuantity(item.product.id, item.size, -1)} aria-label="Diminuer"><Minus size={13} /></button><span>{item.quantity}</span><button onClick={() => onQuantity(item.product.id, item.size, 1)} aria-label="Augmenter"><Plus size={13} /></button></div>
                          <strong>{formatPrice(item.product.price * item.quantity)}</strong>
                        </div>
                      </div>
                      <button className="cart-item__remove" onClick={() => onRemove(item.product.id, item.size)} aria-label={`Retirer ${item.product.name}`}><Trash2 size={15} /></button>
                    </motion.article>
                  ))}
                </div>
                <div className="cart-drawer__footer">
                  <div className="cart-drawer__total"><span>Total indicatif<small>Livraison confirmée avec la boutique</small></span><strong>{formatPrice(total)}</strong></div>
                  <button className="button button--gold" onClick={sendSelection}><Mail size={17} /> Envoyer ma sélection <ArrowUpRight size={17} /></button>
                  <p>Votre messagerie s’ouvrira avec le récapitulatif. La commande sera confirmée après échange avec la boutique.</p>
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
  const [query, setQuery] = useState("");
  useEffect(() => { if (!open) setQuery(""); }, [open]);
  const results = useMemo(() => products.filter((product) => `${product.name} ${product.category} ${product.color}`.toLowerCase().includes(query.toLowerCase())), [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="search-overlay" {...overlayMotion}>
          <motion.div className="search-overlay__inner page-shell" initial={{ y: 35 }} animate={{ y: 0 }} exit={{ y: 25 }} transition={{ duration: 0.45 }}>
            <div className="search-overlay__top"><span>Rechercher dans la maison</span><button className="overlay-close" onClick={onClose} aria-label="Fermer"><X /></button></div>
            <div className="search-overlay__field"><Search size={28} strokeWidth={1} /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Une pièce, une couleur, une envie…" aria-label="Votre recherche" />{query && <button onClick={() => setQuery("")}>Effacer</button>}</div>
            <div className="search-overlay__results">
              <p>{query ? `${results.length} résultat${results.length > 1 ? "s" : ""}` : "Suggestions pour vous"}</p>
              {results.map((product) => (
                <button key={product.id} onClick={() => { onClose(); onProduct(product); }}>
                  <span className="search-result__image"><Image src={product.image} alt="" fill sizes="80px" /></span>
                  <span><small>{product.category}</small><strong>{product.name}</strong></span>
                  <span>{formatPrice(product.price)}</span><ArrowUpRight size={19} />
                </button>
              ))}
              {results.length === 0 && <div className="search-overlay__none">Aucune création ne correspond à « {query} ».<br />Essayez “noir”, “ivoire” ou “cérémonie”.</div>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Lightbox({ index, onClose, onChange }: { index: number | null; onClose: () => void; onChange: (index: number) => void }) {
  const image = index === null ? null : galleryImages[index];
  const change = (direction: number) => {
    if (index === null) return;
    onChange((index + direction + galleryImages.length) % galleryImages.length);
  };

  return (
    <AnimatePresence>
      {image && index !== null && (
        <motion.div className="lightbox" {...overlayMotion} role="dialog" aria-modal="true" aria-label={image.title}>
          <div className="lightbox__top"><span>0{index + 1} / 0{galleryImages.length} — La boutique Olfa</span><button className="overlay-close" onClick={onClose} aria-label="Fermer"><X /></button></div>
          <motion.div key={image.src} className="lightbox__image" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }}><Image src={image.src} alt={image.alt} fill sizes="100vw" /></motion.div>
          <div className="lightbox__bottom"><div><small>{image.title}</small><p>{image.subtitle}</p></div><div><button onClick={() => change(-1)} aria-label="Image précédente"><ArrowLeft /></button><button onClick={() => change(1)} aria-label="Image suivante"><ArrowRight /></button></div></div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AppointmentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  useEffect(() => { if (!open) setSent(false); }, [open]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = `Bonjour Olfa Création,\n\nJe souhaiterais prendre rendez-vous.\n\nNom : ${data.get("name")}\nTéléphone : ${data.get("phone")}\nDate souhaitée : ${data.get("date")}\nObjet : ${data.get("subject")}\n\n${data.get("message")}`;
    setSent(true);
    window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent("Demande de rendez-vous — Olfa Création")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay appointment-overlay" {...overlayMotion} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div className="appointment-modal" role="dialog" aria-modal="true" aria-label="Prendre rendez-vous" initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 25 }} transition={{ duration: 0.45 }}>
            <button className="overlay-close" onClick={onClose} aria-label="Fermer"><X /></button>
            <p className="eyebrow"><span />Un moment rien qu’à vous</p>
            <h2>Parlons de <em>vos envies.</em></h2>
            <p className="appointment-modal__intro">Laissez-nous quelques détails. Votre messagerie s’ouvrira avec votre demande prête à envoyer.</p>
            <form onSubmit={submit}>
              <div className="form-row"><label>Votre nom<input name="name" required placeholder="Nom et prénom" /></label><label>Votre téléphone<input name="phone" type="tel" required placeholder="+218 …" /></label></div>
              <div className="form-row"><label>Date souhaitée<input name="date" type="date" required /></label><label>Objet du rendez-vous<select name="subject" defaultValue="Découvrir la collection"><option>Découvrir la collection</option><option>Création sur mesure</option><option>Essayage et retouches</option><option>Visite privée</option></select></label></div>
              <label>Votre message<textarea name="message" rows={3} placeholder="Parlez-nous de votre événement, de vos envies…" /></label>
              <button className="button button--dark" type="submit">Préparer ma demande <ArrowUpRight size={17} /></button>
              {sent && <p className="form-confirmation" role="status"><Check size={15} />Votre demande est prête dans votre messagerie.</p>}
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
