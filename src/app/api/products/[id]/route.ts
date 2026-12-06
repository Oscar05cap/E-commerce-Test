import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = getDb();

  const isNumeric = /^\d+$/.test(id);
  const product = db
    .prepare(
      `SELECT * FROM products WHERE ${isNumeric ? "id = ?" : "slug = ?"}`
    )
    .get(isNumeric ? Number(id) : id) as Record<string, unknown> | undefined;

  if (!product) {
    return NextResponse.json(
      { error: "Salsa no encontrada." },
      { status: 404 }
    );
  }

  const reviews = db
    .prepare(
      "SELECT id, author_name, rating, comment, verified, created_at FROM reviews WHERE product_id = ? ORDER BY created_at DESC"
    )
    .all(Number(product.id));

  const related = db
    .prepare(
      `SELECT id, slug, name, price, image_url, spice_level, volume_ml, category, stock
       FROM products WHERE active = 1 AND id != ?
       ORDER BY CASE WHEN category = ? THEN 0 ELSE 1 END, id ASC
       LIMIT 3`
    )
    .all(Number(product.id), String(product.category));

  return NextResponse.json({ product, reviews, related });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const db = getDb();

  const existing = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .get(Number(id)) as Record<string, unknown> | undefined;

  if (!existing) {
    return NextResponse.json(
      { error: "Salsa no encontrada." },
      { status: 404 }
    );
  }

  const price =
    body.price !== undefined ? Number(body.price) : Number(existing.price);
  const spiceLevel =
    body.spice_level !== undefined
      ? Number(body.spice_level)
      : Number(existing.spice_level);
  const stock =
    body.stock !== undefined ? Number(body.stock) : Number(existing.stock);
  const active =
    body.active !== undefined ? (body.active ? 1 : 0) : Number(existing.active);
  const name =
    body.name !== undefined ? String(body.name).trim() : String(existing.name);

  if (price <= 0 || spiceLevel < 1 || spiceLevel > 5 || stock < 0) {
    return NextResponse.json(
      { error: "Valores inválidos para precio, picor o inventario." },
      { status: 400 }
    );
  }

  db.prepare(
    `UPDATE products SET name = ?, price = ?, spice_level = ?, stock = ?, active = ? WHERE id = ?`
  ).run(name, price, spiceLevel, stock, active, Number(id));

  return NextResponse.json({ ok: true });
}
