import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { config } from "@/data/config";
import { TabTitle } from "@/components/layout/TabTitle";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const display = Space_Grotesk({ variable: "--font-display-face", subsets: ["latin"], weight: ["500", "700"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: {
    default: `${config.brand} · Tapones auditivos reutilizables | ${config.claim}`,
    template: `%s | ${config.brand}`,
  },
  description:
    "Tapones auditivos reutilizables de silicona para dormir, concentrarte, ir a recitales y bajarle el volumen al día a día. 3 cuotas sin interés, 15% OFF con transferencia y 30 días de garantía.",
  applicationName: config.brand,
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: config.brand,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${inter.variable} ${display.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col bg-white text-ink">
        {/* dataLayer disponible desde el primer evento; GTM se carga recién con el consentimiento. */}
        <script dangerouslySetInnerHTML={{ __html: "window.dataLayer=window.dataLayer||[];" }} />
        <TabTitle />
        {children}
      </body>
    </html>
  );
}
