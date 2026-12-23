"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Heart, Plus } from "lucide-react";
import { formatPrice, type Category, type Product } from "@/lib/products";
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
  const filters: CollectionFilter[] = ["Tous", "Cérémonie", "Essentiels", "Éditions limitées"];
  if (favoriteCount > 0 || filter === "Favoris") filters.push("Favoris");

  return (
    <section className="collection section page-shell" id="collection">
      <div className="collection__heading">
        <div>
          <Reveal><p className="eyebrow"><span />La collection · 01</p></Reveal>
          <Reveal delay={0.08}><h2>Des pièces qui<br /><em>vous ressemblent.</em></h2></Reveal>
        </div>
        <Reveal delay={0.15} className="collection__heading-note">
          <p>Entre héritage et modernité, chaque création est pensée comme une signature. Choisissez celle qui dira votre histoire.</p>
          <span>{products.length.toString().padStart(2, "0")} créations</span>
        </Reveal>
      </div>

      <Reveal className="collection__filters" delay={0.1}>
        <div role="group" aria-label="Filtrer la collection">
          {filters.map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => onFilter(item)}
              aria-pressed={filter === item}
            >
              {item}{item === "Favoris" && <span> {favoriteCount}</span>}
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
          <h3>Votre liste est encore vide</h3>
          <p>Touchez le cœur d’une création pour la retrouver ici.</p>
          <button className="text-link" onClick={() => onFilter("Tous")}>Découvrir toute la collection <ArrowUpRight size={16} /></button>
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
        <button className="product-card__image-button" onClick={onOpen} aria-label={`Découvrir ${product.name}`}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw"
            className="product-card__image"
          />
        </button>
        <div className="product-card__shade" />
        {product.badge && <span className="product-card__badge">{product.badge}</span>}
        <button
          className={`product-card__heart ${favorite ? "is-favorite" : ""}`}
          onClick={onFavorite}
          aria-label={favorite ? `Retirer ${product.name} des favoris` : `Ajouter ${product.name} aux favoris`}
        >
          <Heart size={18} fill={favorite ? "currentColor" : "none"} strokeWidth={1.4} />
        </button>
        <button className="product-card__quick" onClick={onOpen}>
          <span>Découvrir la pièce</span><Plus size={17} />
        </button>
      </div>
      <button className="product-card__info" onClick={onOpen}>
        <span>
          <small>{product.category} · {product.color}</small>
          <strong>{product.name}</strong>
        </span>
        <span className="product-card__price">{formatPrice(product.price)}<ArrowUpRight size={15} /></span>
      </button>
    </motion.article>
  );
}
