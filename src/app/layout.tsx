import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const display = localFont({
  src: "../fuentes/Gambarino-Regular.woff2",
  variable: "--fuente-display",
  display: "swap",
});

const texto = localFont({
  src: [
    { path: "../fuentes/GeneralSans-Regular.woff2", weight: "400" },
    { path: "../fuentes/GeneralSans-Medium.woff2", weight: "500" },
  ],
  variable: "--fuente-texto",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITIO_URL ?? "http://localhost:3000"),
  title: { default: "INMOIT · Inmobiliaria en Valencia", template: "%s · INMOIT" },
  description:
    "Compra y vende tu casa en Valencia: pisos en Ruzafa, El Carmen, Cabanyal y más, visitas en el día y tasación al momento.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${texto.variable} antialiased`}>
      <body className="min-h-svh bg-cal text-tinta">{children}</body>
    </html>
  );
}
