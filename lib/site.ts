export const siteConfig = {
  name: "Olfa Création",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@olfa-creation.com",
  city: "Tripoli, Libye",
};

export const galleryImages = [
  {
    src: "/images/boutique/boutique-facade.jpg",
    alt: "Façade de la boutique Olfa Création",
    title: "L’arrivée",
    subtitle: "Une façade qui donne le ton",
  },
  {
    src: "/images/boutique/boutique-interieur.jpg",
    alt: "Intérieur de la boutique Olfa Création",
    title: "L’atmosphère",
    subtitle: "Un écrin de calme et de lumière",
  },
  {
    src: "/images/boutique/boutique-detail.jpg",
    alt: "Détail des créations dans la boutique",
    title: "Le détail",
    subtitle: "Chaque matière raconte une intention",
  },
];
