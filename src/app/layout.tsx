import type { Metadata } from "next";
import { Bricolage_Grotesque, Source_Sans_3, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";

const displayFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
});

const sansFont = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Brasa & Milpa — Salsas Artesanales Mexicanas",
  description:
    "Salsas machas, de habanero, chipotle y molcajete elaboradas en pequeños lotes en México.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}
    >
      <body className="min-h-screen antialiased flex flex-col">
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[#E4DBCE] bg-[#F4ECE1] py-10 mt-16">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#5C5047]">
              <div>
                <p className="font-display text-base font-bold text-[#1E1916]">
                  Brasa &amp; Milpa
                </p>
                <p className="mt-1">
                  Salsas artesanales en lotes pequeños · Envío gratis en pedidos desde $600 MXN.
                </p>
              </div>
              <p className="font-mono text-xs">
                Taller CDMX · Entorno de prueba KintsuGit Code
              </p>
            </div>
          </footer>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
