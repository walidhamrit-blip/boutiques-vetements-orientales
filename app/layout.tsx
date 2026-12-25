import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import { AppSettingsProvider } from "../lib/i18n";
import "./globals.css";

// Applies the stored language/theme before first paint so neither the
// direction of the page nor its colours ever flash the wrong way.
const settingsBootstrap = `(function(){try{var l=localStorage.getItem("olfa-lang");if(l==="ar"){document.documentElement.lang="ar";document.documentElement.dir="rtl";}else if(l==="en"){document.documentElement.lang="en";}var t=localStorage.getItem("olfa-theme");document.documentElement.dataset.theme=(t==="dark")?"dark":"light";}catch(e){}})();`;

export const metadata: Metadata = {
  title: "Olfa Création — L’élégance à votre image",
  description:
    "Maison de création à Tripoli. Découvrez des pièces d’exception, des finitions soignées et un service de couture personnalisé.",
  keywords: ["Olfa Création", "couture", "mode", "Tripoli", "abaya", "kaftan", "luxe"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#11100e",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" dir="ltr" data-theme="light">
      <head>
        <script dangerouslySetInnerHTML={{ __html: settingsBootstrap }} />
      </head>
      <body>
        <AppSettingsProvider>{children}</AppSettingsProvider>
      </body>
    </html>
  );
}
