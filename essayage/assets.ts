import cutNour from "../assets/cut-nour.webp";
import cutInes from "../assets/cut-ines.webp";
import cutSahar from "../assets/cut-sahar.webp";
import cutLina from "../assets/cut-lina.webp";
import depthNour from "../assets/depth-nour.png";
import depthInes from "../assets/depth-ines.png";
import depthSahar from "../assets/depth-sahar.png";
import depthLina from "../assets/depth-lina.png";
import photoNour from "../assets/photo-nour.webp";
import photoInes from "../assets/photo-ines.webp";
import photoSahar from "../assets/photo-sahar.webp";
import photoLina from "../assets/photo-lina.webp";
import boutique from "../assets/boutique.webp";
import travertine from "../assets/travertine.webp";

// Next.js renvoie un objet { src } pour les images importées, Vite une chaîne.
const url = (a: string | { src: string }) => (typeof a === "string" ? a : a.src);

export type Look = {
  cut: string;
  depth: string;
  photo: string;
  /** rapport largeur / hauteur de la silhouette détourée */
  ratio: number;
  /** cadrage « détail » : hauteur visée (0 = sol, 1 = tête) et portion visible */
  detail: { y: number; span: number };
  /** position verticale du visage */
  face: number;
};

export const looks: Record<string, Look> = {
  nour: { cut: url(cutNour), depth: url(depthNour), photo: url(photoNour), ratio: 536 / 1287, detail: { y: 0.17, span: 0.4 }, face: 0.88 },
  ines: { cut: url(cutInes), depth: url(depthInes), photo: url(photoInes), ratio: 686 / 1292, detail: { y: 0.6, span: 0.38 }, face: 0.89 },
  sahar: { cut: url(cutSahar), depth: url(depthSahar), photo: url(photoSahar), ratio: 525 / 1313, detail: { y: 0.61, span: 0.38 }, face: 0.88 },
  lina: { cut: url(cutLina), depth: url(depthLina), photo: url(photoLina), ratio: 501 / 1294, detail: { y: 0.6, span: 0.42 }, face: 0.88 },
};

export const BOUTIQUE = url(boutique);
export const TRAVERTINE = url(travertine);
