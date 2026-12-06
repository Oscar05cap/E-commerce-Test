import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { getDb } from "@/lib/db";
import { SpiceMeter } from "@/components/SpiceMeter";
import { AddToCartButton } from "@/components/AddToCartButton";
import {
  ProductReviews,
  type ReviewItem,
} from "@/components/ProductReviews";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();

  const rawProduct = db
    .prepare("SELECT * FROM products WHERE slug = ?")
    .get(slug) as
    | {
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
        ingredients: string;
        allergens: string;
        nutrition_json: string;
      }
    | undefined;

  if (!rawProduct) {
    notFound();
  }

  const product = { ...rawProduct };

  const rawReviews = db
    .prepare(
      "SELECT id, author_name, rating, comment, verified, created_at FROM reviews WHERE product_id = ? ORDER BY created_at DESC"
    )
    .all(product.id) as unknown as ReviewItem[];
  const reviews: ReviewItem[] = rawReviews.map((r) => ({ ...r }));

  // ERR-12 (Intencional para KintsuGit Code): Incumplimiento de RF-03.
  // Se omitió la tabla nutricional básica y la sección de productos relacionados en el detalle.

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#5C5047] hover:text-[#1E1916]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver al catálogo</span>
      </Link>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#E4DBCE] bg-[#F4ECE1]">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full aspect-square object-cover"
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-[#F1E9DD] text-xs font-semibold text-[#1E1916]">
                {product.category}
              </span>
              <SpiceMeter level={product.spice_level} />
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1916]">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-[#1E1916] tabular-nums">
                ${product.price.toFixed(2)} MXN
              </span>
              <span className="text-sm text-[#5C5047] tabular-nums">
                Frasco de {product.volume_ml} ml ·{" "}
                {product.stock > 0
                  ? `${product.stock} unidades disponibles`
                  : "Agotado"}
              </span>
            </div>
          </div>

          <p className="text-base text-[#5C5047] leading-relaxed max-w-[68ch]">
            {product.description}
          </p>

          <AddToCartButton product={product} />

          <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[#E4DBCE]">
            <div className="p-4 rounded-xl bg-white border border-[#E4DBCE] space-y-1.5">
              <h2 className="font-display font-bold text-sm text-[#1E1916]">
                Ingredientes
              </h2>
              <p className="text-xs text-[#5C5047] leading-relaxed">
                {product.ingredients}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#E4DBCE] space-y-1.5">
              <h2 className="font-display font-bold text-sm text-[#1E1916] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#D97724]" />
                <span>Alérgenos</span>
              </h2>
              <p className="text-xs text-[#5C5047] leading-relaxed">
                {product.allergens}
              </p>
            </div>
          </div>
        </div>
      </div>

      <ProductReviews productId={product.id} initialReviews={reviews} />
    </div>
  );
}
