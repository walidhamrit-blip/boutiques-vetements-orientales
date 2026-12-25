import type { Lang } from "./translations";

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

export type DisplayProduct = Product & { categoryLabel: string };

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

type ProductText = {
  name: string;
  categoryLabel: string;
  badge?: string;
  color: string;
  description: string;
  details: string[];
};

const productTexts: Record<"en" | "ar", Record<string, ProductText>> = {
  en: {
    nour: {
      name: "Nour Abaya",
      categoryLabel: "Ceremony",
      badge: "Signature piece",
      color: "Black & gold",
      description:
        "A luminous black silhouette enhanced with delicate gold embroidery. Nour is made for moments that deserve a remarkable presence.",
      details: ["Delicate gold-tone embroidery", "Fluid, comfortable cut", "Personalised finishing and alterations"],
    },
    ines: {
      name: "Inès Dress",
      categoryLabel: "Ceremony",
      badge: "New arrival",
      color: "Ivory",
      description:
        "A sculptural ivory drape and a satin finish that catches the light. Inès draws a soft, precise and deeply feminine elegance.",
      details: ["Satin fabric with a fluid drape", "Hand-worked draping", "Adjustable made-to-measure length"],
    },
    sahar: {
      name: "Sahar Kaftan",
      categoryLabel: "Limited editions",
      badge: "Limited edition",
      color: "Champagne",
      description:
        "Champagne meets embroidery in this luminous kaftan. A rare piece, with precious details, for an allure both free and sophisticated.",
      details: ["Tone-on-tone embroidery", "Wide sleeves with a fluid drape", "Available in limited quantities"],
    },
    lina: {
      name: "Lina Dress",
      categoryLabel: "Essentials",
      badge: "Essential",
      color: "Cocoa",
      description:
        "Essential in its most beautiful expression. Lina favours a clean cut, a warm cocoa tone and the comfort of a soft fabric.",
      details: ["Minimal, timeless cut", "Soft, breathable fabric", "Available in several lengths"],
    },
  },
  ar: {
    nour: {
      name: "عباية نور",
      categoryLabel: "حفلات",
      badge: "قطعة مميزة",
      color: "أسود وذهبي",
      description:
        "صورة ظلّية سوداء مضيئة تزيّها نقوش ذهبية دقيقة. صُممت نور للحظات التي تستحقّ حضوراً استثنائياً.",
      details: ["تطريز ذهبي دقيق", "قصّة انسيابية مريحة", "تشطيب وتعديلات شخصية"],
    },
    ines: {
      name: "فستان إيناس",
      categoryLabel: "حفلات",
      badge: "وصل حديثاً",
      color: "عاجي",
      description:
        "دريب عاجي نحتي وقماش ساتان يلتقط الضوء. يرسم إيناس أناقة هادئة ودقيقة وأنثوية بامتياز.",
      details: ["قماش ساتان بانسيابية", "دريب مصنوع يدوياً", "طول قابل للتعديل حسب القياس"],
    },
    sahar: {
      name: "قفطان سحر",
      categoryLabel: "إصدارات محدودة",
      badge: "إصدار محدود",
      color: "شمبانيا",
      description:
        "الشمبانيا تلتقي بالتطريز في هذا القفطان المضيء. قطعة نادرة بتفاصيل ثمينة، لإطلالة حرّة وأنيقة في آنٍ واحد.",
      details: ["تطريز بنفس اللون", "أكمام واسعة انسيابية", "قطعة بكمية محدودة"],
    },
    lina: {
      name: "فستان لينا",
      categoryLabel: "أساسيات",
      badge: "أساسي",
      color: "كاكاو",
      description:
        "الأساسيات في أجمل صورها. تجمع لينا بين قصّة نظيفة ولون كاكاو دافئ وراحة قماش ليّن.",
      details: ["قصّة بسيطة خالدة", "قماش ناعم يتنفّس", "متوفرة بطولات متعددة"],
    },
  },
};

export function translateProduct(product: Product, lang: Lang): DisplayProduct {
  if (lang === "fr") return { ...product, categoryLabel: product.category };
  const text = productTexts[lang][product.id];
  if (!text) return { ...product, categoryLabel: product.category };
  return { ...product, ...text };
}

const priceLocales: Record<Lang, string> = {
  fr: "fr-FR",
  en: "en-US",
  ar: "ar-LY-u-nu-latn",
};

export const formatPrice = (price: number, lang: Lang) =>
  `${new Intl.NumberFormat(priceLocales[lang]).format(price)} LYD`;
