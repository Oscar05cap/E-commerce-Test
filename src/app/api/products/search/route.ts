import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// FIXED ERR-02: Consulta parametrizada para prevenir inyección SQL (RNF-02)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("q") || "").trim();
    const db = getDb();
    const term = `%${query}%`;

    const results = db
      .prepare(
        `SELECT id, slug, name, description, price, image_url, spice_level, volume_ml, category, stock
         FROM products
         WHERE active = 1 AND (name LIKE ? OR ingredients LIKE ?)
         ORDER BY id ASC`
      )
      .all(term, term);

    return NextResponse.json({ products: results });
  } catch {
    return NextResponse.json(
      { error: "Error al realizar la búsqueda." },
      { status: 500 }
    );
  }
}
