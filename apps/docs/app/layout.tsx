import type { Metadata, Viewport } from "next";
import { Bangers, Bebas_Neue, Bodoni_Moda, Pacifico, Press_Start_2P, UnifrakturMaguntia } from "next/font/google";
import { THEME_SCRIPT } from "@/components/theme";
import "./globals.css";

const bodoni = Bodoni_Moda({ subsets: ["latin"], weight: ["400", "700", "900"], variable: "--font-bodoni", display: "swap" });
const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--font-pixel", display: "swap" });
const script = Pacifico({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
const condensed = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-condensed", display: "swap" });
const fraktur = UnifrakturMaguntia({ subsets: ["latin"], weight: "400", variable: "--font-fraktur", display: "swap" });
const comic = Bangers({ subsets: ["latin"], weight: "400", variable: "--font-comic", display: "swap" });

const DESCRIPTION =
  "swash is a set of forty-eight text effects for React. Copy the source into your project, own every line, and keep the motion calm.";

export const metadata: Metadata = {
  title: {
    default: "swash — text effects for React",
    template: "%s · swash",
  },
  description: DESCRIPTION,
  applicationName: "swash",
  authors: [{ name: "swash" }],
  keywords: [
    "React text animation",
    "text effects React",
    "typewriter React",
    "text reveal",
    "kinetic typography",
    "WebGL text",
    "swash",
  ],
  openGraph: {
    title: "swash — text effects for React",
    description: DESCRIPTION,
    type: "website",
    siteName: "swash",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "swash — text effects for React",
    description: DESCRIPTION,
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#f8f7f4",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bodoni.variable} ${pixel.variable} ${script.variable} ${condensed.variable} ${fraktur.variable} ${comic.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
