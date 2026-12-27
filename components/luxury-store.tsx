"use client";

import { MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { products, translateProduct, type CartItem, type Product } from "@/lib/products";
import { useApp } from "@/lib/i18n";
import { useReducedMotion } from "./use-reduced-motion";
import { Header, MobileMenu } from "./header";
import { Hero, Marquee } from "./hero";
import { Collection, type CollectionFilter } from "./collection";
import { BoutiqueGallery, CinematicBanner, ContactCta, Craftsmanship, Manifesto, Services } from "./experience-sections";
import { Footer } from "./footer";
import FittingRoom from "@/essayage/FittingRoom";
import { siteConfig } from "@/lib/site";
import { AppointmentModal, CartDrawer, Lightbox, ProductModal, SearchOverlay, Toast } from "./overlays";

export function LuxuryStore() {
  const { lang, dict } = useApp();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [filter, setFilter] = useState<CollectionFilter>("Tous");
  const [toast, setToast] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("olfa-cart");
      const savedFavorites = localStorage.getItem("olfa-favorites");
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
    } catch {
      // The shop remains usable if browser storage is unavailable.
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem("olfa-cart", JSON.stringify(cart));
      localStorage.setItem("olfa-favorites", JSON.stringify(favorites));
    } catch {
      // Ignore storage errors, including private browsing restrictions.
    }
  }, [cart, favorites, storageReady]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 45);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const anyOverlay = Boolean(selectedProduct || cartOpen || searchOpen || menuOpen || appointmentOpen || lightbox !== null);
  useEffect(() => {
    document.body.style.overflow = anyOverlay ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [anyOverlay]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setSelectedProduct(null);
      setCartOpen(false);
      setSearchOpen(false);
      setMenuOpen(false);
      setAppointmentOpen(false);
      setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string) => setToast(message), []);
  const navigate = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [reduceMotion]);
  const home = useCallback(() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }), [reduceMotion]);

  const filteredProducts = useMemo(() => {
    if (filter === "Tous") return products;
    if (filter === "Favoris") return products.filter((product) => favorites.includes(product.id));
    return products.filter((product) => product.category === filter);
  }, [filter, favorites]);

  const toggleFavorite = (id: string) => {
    const exists = favorites.includes(id);
    setFavorites((current) => exists ? current.filter((item) => item !== id) : [...current, id]);
    notify(exists ? dict.toasts.favRemove : dict.toasts.favAdd);
  };

  const addToCart = (product: Product, size: string) => {
    setCart((current) => {
      const existing = current.find((item) => item.product.id === product.id && item.size === size);
      if (existing) return current.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item);
      return [...current, { product, size, quantity: 1 }];
    });
    setSelectedProduct(null);
    setCartOpen(true);
    notify(dict.toasts.added(translateProduct(product, lang).name));
  };

  const updateQuantity = (id: string, size: string, delta: number) => {
    setCart((current) => current
      .map((item) => item.product.id === id && item.size === size ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0));
  };

  const showFavorites = () => {
    setFilter("Favoris");
    window.setTimeout(() => navigate("collection"), 30);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <Header
        scrolled={scrolled}
        cartCount={cartCount}
        favoriteCount={favorites.length}
        menuOpen={menuOpen}
        onMenu={() => setMenuOpen((open) => !open)}
        onCart={() => setCartOpen(true)}
        onSearch={() => setSearchOpen(true)}
        onFavorites={showFavorites}
        onNavigate={navigate}
        onHome={home}
      />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={navigate} onHome={home} />
      <main>
        <Hero products={products} onProduct={setSelectedProduct} onNavigate={navigate} />
        <Marquee />
        <Manifesto />
        <Collection
          products={filteredProducts}
          filter={filter}
          onFilter={setFilter}
          favorites={favorites}
          onFavorite={toggleFavorite}
          onProduct={setSelectedProduct}
          favoriteCount={favorites.length}
        />
        <CinematicBanner onNavigate={navigate} />
        <Craftsmanship />
        <BoutiqueGallery onOpen={setLightbox} />
        <FittingRoom lang={lang} email={siteConfig.email} />
        <Services />
        <ContactCta onAppointment={() => setAppointmentOpen(true)} />
      </main>
      <Footer onNavigate={navigate} onHome={home} />
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAdd={addToCart}
        favorite={selectedProduct ? favorites.includes(selectedProduct.id) : false}
        onFavorite={() => selectedProduct && toggleFavorite(selectedProduct.id)}
      />
      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onQuantity={updateQuantity}
        onRemove={(id, size) => { setCart((current) => current.filter((item) => !(item.product.id === id && item.size === size))); notify(dict.toasts.removed); }}
        onProduct={setSelectedProduct}
        onExplore={() => {
          setCartOpen(false);
          window.setTimeout(() => navigate("collection"), 80);
        }}
      />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} onProduct={setSelectedProduct} />
      <Lightbox index={lightbox} onClose={() => setLightbox(null)} onChange={setLightbox} />
      <AppointmentModal open={appointmentOpen} onClose={() => setAppointmentOpen(false)} />
      <Toast message={toast} />
    </MotionConfig>
  );
}
