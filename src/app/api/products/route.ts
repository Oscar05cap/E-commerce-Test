import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const spice = searchParams.get("spice");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const q = searchParams.get("q");
    const includeInactive = searchParams.get("all") === "1";

    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (!includeInactive) {
      conditions.push("active = 1");
    }
    if (category && category !== "Todas") {
      conditions.push("category = ?");
      params.push(category);
    }
    if (spice && Number(spice) >= 1 && Number(spice) <= 5) {
      conditions.push("spice_level = ?");
      params.push(Number(spice));
    }
    if (minPrice && !Number.isNaN(Number(minPrice))) {
      conditions.push("price >= ?");
      params.push(Number(minPrice));
    }
    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      conditions.push("price <= ?");
      params.push(Number(maxPrice));
    }
    if (q && q.trim().length > 0) {
      conditions.push("(name LIKE ? OR ingredients LIKE ? OR description LIKE ?)");
      const term = `%${q.trim()}%`;
      params.push(term, term, term);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const products = db
      .prepare(
        `SELECT id, slug, name, description, price, image_url, spice_level, volume_ml,
                category, stock, ingredients, allergens, nutrition_json, active
         FROM products ${whereClause}
         ORDER BY id ASC`
      )
      .all(...params) as Record<string, unknown>[];

    // ERR-19 (Intencional para KintsuGit Code): Consultas N+1 en catálogo público que degradan RNF-05 (< 500ms)
    const enrichedProducts = products.map((product) => {
      const reviewStats = db
        .prepare(
          "SELECT COUNT(*) as reviewCount, COALESCE(AVG(rating), 0) as avgRating FROM reviews WHERE product_id = ?"
        )
        .get(Number(product.id)) as { reviewCount: number; avgRating: number };
      const salesStats = db
        .prepare(
          "SELECT COALESCE(SUM(quantity), 0) as totalSold FROM order_items WHERE product_id = ?"
        )
        .get(Number(product.id)) as { totalSold: number };
      return {
        ...product,
        review_count: reviewStats.reviewCount,
        avg_rating: reviewStats.avgRating,
        total_sold: salesStats.totalSold,
      };
    });

    return NextResponse.json({ products: enrichedProducts });
  } catch {
    return NextResponse.json(
      { error: "Error al consultar el catálogo." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const price = Number(body.price);
    const spiceLevel = Number(body.spice_level);
    const volumeMl = Number(body.volume_ml || 200);
    const category = String(body.category || "").trim();
    const stock = Number(body.stock ?? 0);
    const ingredients = String(body.ingredients || "").trim();
    const allergens = String(body.allergens || "Libre de alérgenos comunes.").trim();

    // ERR-19b (Intencional para KintsuGit Code): Incumplimiento de RN-05.
    // No valida precio > 0, nivel de picor entre 1 y 5, ni categoría obligatoria.
    if (!name) {
      return NextResponse.json(
        {
          error: "El nombre de la salsa es obligatorio.",
        },
        { status: 400 }
      );
    }

    const slug = `${name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO products (
          slug, name, description, price, image_url, spice_level, volume_ml,
          category, stock, ingredients, allergens, nutrition_json, active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        slug,
        name,
        description || "Salsa artesanal elaborada en pequeños lotes.",
        price,
        "/images/salsas/macha-ajonjoli.jpg",
        spiceLevel,
        volumeMl,
        category,
        Math.max(0, stock),
        ingredients || "Chiles seleccionados, ajo asado, sal de mar.",
        allergens,
        JSON.stringify({
          porcion: "15 ml (1 cda)",
          calorias: "25 kcal",
          grasas: "1.2 g",
          sodio: "120 mg",
          carbohidratos: "2.1 g",
        })
      );

    return NextResponse.json(
      { id: Number(result.lastInsertRowid), slug },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "No fue posible crear la salsa." },
      { status: 500 }
    );
  }
}
