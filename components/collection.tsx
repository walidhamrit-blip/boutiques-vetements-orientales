"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Heart, Plus } from "lucide-react";
import { formatPrice, translateProduct, type Category, type Product } from "@/lib/products";
import { useApp } from "@/lib/i18n";
import { Reveal } from "./reveal";

export type CollectionFilter = "Tous" | Category | "Favoris";

export function Collection({
  products,
  filter,
  onFilter,
  favorites,
  onFavorite,
  onProduct,
  favoriteCount,
}: {
  products: Product[];
  filter: CollectionFilter;
  onFilter: (filter: CollectionFilter) => void;
  favorites: string[];
  onFavorite: (id: string) => void;
  onProduct: (product: Product) => void;
  favoriteCount: number;
}) {
  const { dict } = useApp();
  const filters: CollectionFilter[] = ["Tous", "Cérémonie", "Essentiels", "Éditions limitées"];
  if (favoriteCount > 0 || filter === "Favoris") filters.push("Favoris");

  return (
    <section className="collection section page-shell" id="collection">
      <div className="collection__heading">
        <div>
          <Reveal><p className="eyebrow"><span />{dict.collection.eyebrow}</p></Reveal>
          <Reveal delay={0.08}><h2>{dict.collection.title1}<br /><em>{dict.collection.title2}</em></h2></Reveal>
        </div>
        <Reveal delay={0.15} className="collection__heading-note">
          <p>{dict.collection.note}</p>
          <span>{dict.collection.count(products.length)}</span>
        </Reveal>
      </div>

      <Reveal className="collection__filters" delay={0.1}>
        <div role="group" aria-label={dict.collection.filtersLabel}>
          {filters.map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => onFilter(item)}
              aria-pressed={filter === item}
            >
              {dict.collection.filters[item]}{item === "Favoris" && <span> {favoriteCount}</span>}
            </button>
          ))}
        </div>
      </Reveal>

      {products.length > 0 ? (
        <motion.div layout className="product-grid">
          <AnimatePresence mode="popLayout">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                favorite={favorites.includes(product.id)}
                onFavorite={() => onFavorite(product.id)}
                onOpen={() => onProduct(product)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div className="collection__empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Heart size={30} strokeWidth={1} />
          <h3>{dict.collection.empty.title}</h3>
          <p>{dict.collection.empty.text}</p>
          <button className="text-link" onClick={() => onFilter("Tous")}>{dict.collection.empty.cta} <ArrowUpRight size={16} /></button>
        </motion.div>
      )}
    </section>
  );
}

function ProductCard({
  product,
  index,
  favorite,
  onFavorite,
  onOpen,
}: {
  product: Product;
  index: number;
  favorite: boolean;
  onFavorite: () => void;
  onOpen: () => void;
}) {
  const { lang, dict } = useApp();
  const display = translateProduct(product, lang);
  return (
    <motion.article
      layout
      className="product-card"
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay: index * 0.07 }}
    >
      <div className="product-card__media">
        <button className="product-card__image-button" onClick={onOpen} aria-label={dict.card.discover(display.name)}>
          <Image
            src={display.image}
            alt={`${display.name} — ${display.color}`}
            fill
            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw"
            className="product-card__image"
          />
        </button>
        <div className="product-card__shade" />
        {display.badge && <span className="product-card__badge">{display.badge}</span>}
        <button
          className={`product-card__heart ${favorite ? "is-favorite" : ""}`}
          onClick={onFavorite}
          aria-label={favorite ? dict.product.removeFavorite(display.name) : dict.product.addFavorite(display.name)}
        >
          <Heart size={18} fill={favorite ? "currentColor" : "none"} strokeWidth={1.4} />
        </button>
        <button className="product-card__quick" onClick={onOpen}>
          <span>{dict.collection.discover}</span><Plus size={17} />
        </button>
      </div>
      <button className="product-card__info" onClick={onOpen}>
        <span>
          <small>{display.categoryLabel} · {display.color}</small>
          <strong>{display.name}</strong>
        </span>
        <span className="product-card__price">{formatPrice(display.price, lang)}<ArrowUpRight size={15} /></span>
      </button>
    </motion.article>
  );
}
