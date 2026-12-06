"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ShoppingBag, Flame } from "lucide-react";
import { SpiceMeter } from "./SpiceMeter";
import { useCart } from "./CartContext";

export interface ProductItem {
  id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  spice_level: number;
  volume_ml: number;
  category: string;
  stock: number;
}

const CATEGORIES = ["Todas", "Macha", "Habanero", "Chipotle", "Tatemada", "Paquete"];

export function CatalogClient({
  initialProducts,
}: {
  initialProducts: ProductItem[];
}) {
  const { addItem } = useCart();
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [category, setCategory] = useState("Todas");
  const [spice, setSpice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number>(700);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string>("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      try {
        let url = "/api/products?";
        if (searchTerm.trim().length > 0 && category === "Todas" && !spice && maxPrice === 700) {
          url = `/api/products/search?q=${encodeURIComponent(searchTerm.trim())}`;
        } else {
          const params = new URLSearchParams();
          if (category !== "Todas") params.set("category", category);
          if (spice) params.set("spice", String(spice));
          if (maxPrice < 700) params.set("maxPrice", String(maxPrice));
          if (searchTerm.trim()) params.set("q", searchTerm.trim());
          url = `/api/products?${params.toString()}`;
        }

        const res = await fetch(url, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(load, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, spice, maxPrice, searchTerm]);

  function handleAdd(p: ProductItem) {
    const res = addItem({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      image_url: p.image_url,
      volume_ml: p.volume_ml,
      stock: p.stock,
    });
    if (!res.ok && res.error) {
      setFeedback(res.error);
      setTimeout(() => setFeedback(""), 3200);
    }
  }

  return (
    <div id="catalogo" className="space-y-8">
      {/* Barra de filtros */}
      <div className="p-5 rounded-2xl bg-white border border-[#E4DBCE] space-y-4">
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#5C5047] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por salsa o ingrediente (ej. habanero, cacao)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B83B24]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5C5047]">
              <SlidersHorizontal className="w-4 h-4" />
              <span>Picor:</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSpice(null)}
                  className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer transition-colors ${
                    spice === null
                      ? "bg-[#1E1916] text-[#FAF6F0]"
                      : "bg-[#F4ECE1] text-[#5C5047] hover:bg-[#E4DBCE]"
                  }`}
                >
                  Todos
                </button>
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSpice(spice === lvl ? null : lvl)}
                    className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs cursor-pointer transition-colors tabular-nums ${
                      spice === lvl
                        ? "bg-[#B83B24] text-[#FAF6F0]"
                        : "bg-[#F4ECE1] text-[#5C5047] hover:bg-[#E4DBCE]"
                    }`}
                  >
                    {lvl}
                    <Flame className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-[#5C5047]">
              <span>Hasta:</span>
              <input
                type="range"
                min={150}
                max={700}
                step={25}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="accent-[#B83B24] w-24 cursor-pointer"
              />
              <span className="tabular-nums text-[#1E1916] w-16">
                ${maxPrice} MXN
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F1E9DD]">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer ${
                category === cat
                  ? "bg-[#1E1916] text-[#FAF6F0]"
                  : "bg-[#FAF6F0] text-[#5C5047] border border-[#E4DBCE] hover:border-[#1E1916]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-[#FDF2F0] border border-[#B83B24]/30 text-sm text-[#B83B24] font-medium"
        >
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-96 rounded-2xl bg-[#F1E9DD] animate-pulse"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-white border border-[#E4DBCE]">
          <p className="text-[#5C5047] font-medium">
            No encontramos salsas con esos filtros.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("Todas");
              setSpice(null);
              setMaxPrice(700);
              setSearchTerm("");
            }}
            className="mt-3 px-4 py-2 rounded-lg bg-[#1E1916] text-[#FAF6F0] text-sm font-semibold cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const outOfStock = product.stock <= 0;
            return (
              <article
                key={product.id}
                className="group card-hover rounded-2xl bg-white border border-[#E4DBCE] overflow-hidden flex flex-col hover:border-[#C7B8A5]"
              >
                <Link
                  href={`/salsas/${product.slug}`}
                  className="block relative aspect-square bg-[#F4ECE1] overflow-hidden"
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FAF6F0]/95 text-[11px] font-semibold text-[#1E1916] border border-[#E4DBCE]">
                    {product.category}
                  </span>
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <SpiceMeter level={product.spice_level} />
                    <Link href={`/salsas/${product.slug}`}>
                      <h3 className="font-display font-bold text-base text-[#1E1916] leading-snug hover:text-[#B83B24] transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-[#5C5047] line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F1E9DD] flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-base text-[#1E1916] tabular-nums">
                        ${product.price.toFixed(0)} MXN
                      </p>
                      <p className="text-[11px] text-[#5C5047] tabular-nums">
                        {product.volume_ml} ml ·{" "}
                        {outOfStock
                          ? "Agotado"
                          : product.stock <= 5
                          ? `Últimas ${product.stock}`
                          : `${product.stock} disp.`}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleAdd(product)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B83B24] text-[#FAF6F0] text-xs font-semibold hover:bg-[#9A2F1B] active:scale-[0.97] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Agregar</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
