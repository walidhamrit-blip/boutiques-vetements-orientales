# Olfa Création

Boutique vitrine luxe créée avec **Next.js**, **React**, **Framer Motion** et **TypeScript**. L’interface est en français, responsive et pensée pour une maison de création basée à Tripoli.

## Lancer le projet

```bash
npm install
npm run dev
```

Le site est disponible sur `http://localhost:3000` en local. Dans l’aperçu Arena, le serveur écoute sur `0.0.0.0`.

```bash
npm run typecheck   # Vérification TypeScript
npm run build       # Build de production
npm run start       # Serveur de production
```

## Remplacer les visuels temporaires

Les images actuelles sont des **visuels de maquette générés**, pas les photos réelles de la boutique. Déposez vos photos dans :

```text
public/images/boutique/
```

Conservez les noms de fichiers existants pour remplacer une image sans modifier le code. Le guide détaillé, avec les formats conseillés, se trouve dans [`public/images/boutique/LISEZ-MOI.md`](public/images/boutique/LISEZ-MOI.md).

Exemples :

- `hero.jpg` : image principale de l’accueil ;
- `boutique-facade.jpg`, `boutique-interieur.jpg`, `boutique-detail.jpg` : galerie de la vraie boutique ;
- `produit-*.jpg` : photos des créations ;
- `savoir-faire.jpg` : photo de l’atelier.

## Personnaliser le contenu

- Produits, catégories, descriptions et prix : `lib/products.ts`
- Galerie et coordonnées : `lib/site.ts`
- Textes des sections : `components/experience-sections.tsx` et `components/hero.tsx`
- Couleurs, typographie et responsive : `app/globals.css`

Les noms, prix et textes commerciaux actuels sont des contenus de démonstration à valider avant publication.

## Sélections et rendez-vous

Le panier et les favoris sont conservés dans le navigateur. Les boutons d’envoi préparent un e-mail avec le récapitulatif dans la messagerie de la visiteuse ou du visiteur ; il n’y a pas encore de paiement en ligne ni de backend de commande.

Configurez la véritable adresse de réception dans `.env.local` :

```bash
NEXT_PUBLIC_CONTACT_EMAIL=votre-adresse@example.com
```

Redémarrez le serveur après modification. Voir `.env.example`.

## Animations

Framer Motion gère les entrées de sections, la parallaxe, les filtres, les fiches produit, le panier, la recherche, la galerie et le menu mobile. Le composant `MotionConfig` et les styles `prefers-reduced-motion` réduisent les mouvements selon les préférences du système.
