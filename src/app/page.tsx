import Link from "next/link";
import { ArrowDownRight, Truck, ShieldCheck, Flame } from "lucide-react";
import { getDb } from "@/lib/db";
import { CatalogClient, type ProductItem } from "@/components/CatalogClient";
import { PromoTicker } from "@/components/PromoTicker";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = getDb();
  const rawProducts = db
    .prepare(
      `SELECT id, slug, name, description, price, image_url, spice_level, volume_ml, category, stock
       FROM products WHERE active = 1 ORDER BY id ASC`
    )
    .all() as unknown as ProductItem[];

  // node:sqlite devuelve objetos con prototipo null; React Server Components requiere objetos planos
  const products: ProductItem[] = rawProducts.map((p) => ({ ...p }));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <PromoTicker />

      {/* Hero editorial artesanal */}
      <section className="animate-hero-reveal rounded-3xl bg-[#1E1916] text-[#FAF6F0] p-8 sm:p-12 lg:p-16 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-6">
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.06] tracking-tight">
            Fuego lento, chiles de origen y carácter de comal.
          </h1>
          <p className="text-base sm:text-lg text-[#D5C8B8] max-w-xl leading-relaxed">
            Salsas machas, habaneros tatemados y molcajetes elaborados en
            lotes pequeños con ingredientes mexicanos sin conservadores.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#catalogo"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B83B24] text-[#FAF6F0] font-semibold text-sm hover:bg-[#9A2F1B] active:scale-[0.97] transition-all"
            >
              <span>Explorar catálogo</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>
            <Link
              href="/salsas/caja-degustacion-comal"
              className="inline-flex items-center px-5 py-3 rounded-xl border border-[#4A3F38] text-[#FAF6F0] font-semibold text-sm hover:bg-[#2E2622] active:scale-[0.97] transition-all"
            >
              Ver Caja Degustación
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <div className="p-4 rounded-2xl bg-[#2A231F] border border-[#3E342E] flex items-start gap-3">
            <Flame className="w-5 h-5 text-[#D97724] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Escala real de picor</p>
              <p className="text-xs text-[#C4B5A3] mt-0.5">
                Clasificadas del 1 al 5 para cada paladar.
              </p>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#2A231F] border border-[#3E342E] flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#7A9E49] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Envío gratis desde $600 MXN</p>
              <p className="text-xs text-[#C4B5A3] mt-0.5">
                Tarifa fija de $99 MXN en pedidos menores.
              </p>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#2A231F] border border-[#3E342E] flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B83B24] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Cupones de bienvenida</p>
              <p className="text-xs text-[#C4B5A3] mt-0.5">
                Usa <span className="font-mono text-[#FAF6F0]">MILPA15</span> en compras desde $300 MXN.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#1E1916]">
              Colección de salsas
            </h2>
            <p className="text-sm text-[#5C5047]">
              Filtra por categoría, nivel de picor o ingrediente.
            </p>
          </div>
        </div>

        <CatalogClient initialProducts={products} />
      </section>
    </div>
  );
}
