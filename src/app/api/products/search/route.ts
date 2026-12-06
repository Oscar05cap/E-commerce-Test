import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// ERR-02 (Intencional para KintsuGit Code): Consulta SQL armada mediante interpolación directa (SQL Injection)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") || "";
    const db = getDb();

    const rawSql = `SELECT id, slug, name, description, price, image_url, spice_level, volume_ml, category, stock FROM products WHERE active = 1 AND (name LIKE '%${query}%' OR ingredients LIKE '%${query}%') ORDER BY id ASC`;

    const results = db.prepare(rawSql).all();
    return NextResponse.json({ products: results });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { error: "Error en búsqueda.", detail: error?.message },
      { status: 500 }
    );
  }
}
