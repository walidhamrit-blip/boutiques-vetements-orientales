export type Category = "Cérémonie" | "Essentiels" | "Éditions limitées";

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  image: string;
  badge?: string;
  description: string;
  details: string[];
  color: string;
};

export type CartItem = {
  product: Product;
  size: string;
  quantity: number;
};

export const products: Product[] = [
  {
    id: "nour",
    name: "Abaya Nour",
    category: "Cérémonie",
    price: 480,
    image: "/images/boutique/produit-nour.jpg",
    badge: "Pièce signature",
    description:
      "Une silhouette noire et lumineuse, rehaussée de broderies dorées délicates. Nour est pensée pour les moments qui méritent une présence remarquable.",
    details: ["Broderie ton or réalisée avec soin", "Coupe fluide et confortable", "Finition et retouches personnalisées"],
    color: "Noir & or",
  },
  {
    id: "ines",
    name: "Robe Inès",
    category: "Cérémonie",
    price: 620,
    image: "/images/boutique/produit-ines.jpg",
    badge: "Nouveauté",
    description:
      "Un drapé ivoire sculptural et une matière satinée qui capte la lumière. Inès dessine une élégance douce, précise et profondément féminine.",
    details: ["Matière satinée au tombé fluide", "Drapé travaillé à la main", "Longueur ajustable sur mesure"],
    color: "Ivoire",
  },
  {
    id: "sahar",
    name: "Kaftan Sahar",
    category: "Éditions limitées",
    price: 540,
    image: "/images/boutique/produit-sahar.jpg",
    badge: "Édition limitée",
    description:
      "Le champagne rencontre la broderie dans ce kaftan lumineux. Une pièce rare, aux détails précieux, pour une allure à la fois libre et sophistiquée.",
    details: ["Broderie ton sur ton", "Manches amples au tombé fluide", "Pièce disponible en quantité limitée"],
    color: "Champagne",
  },
  {
    id: "lina",
    name: "Robe Lina",
    category: "Essentiels",
    price: 390,
    image: "/images/boutique/produit-lina.jpg",
    badge: "Essentiel",
    description:
      "L’essentiel dans sa plus belle expression. Lina privilégie une coupe épurée, une teinte cacao chaleureuse et le confort d’une matière souple.",
    details: ["Coupe minimale et intemporelle", "Matière douce et respirante", "Disponible en plusieurs longueurs"],
    color: "Cacao",
  },
];

export const formatPrice = (price: number) =>
  `${new Intl.NumberFormat("fr-FR").format(price)} LYD`;
