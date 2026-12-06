import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Inicia sesión para dejar una reseña." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const productId = Number(body.productId);
    const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
    const comment = String(body.comment || "").trim();

    if (!productId || !comment) {
      return NextResponse.json(
        { error: "Escribe un comentario para publicar tu reseña." },
        { status: 400 }
      );
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, comment, verified)
       VALUES (?, ?, ?, ?, ?, 1)`
    ).run(productId, session.userId, session.name, rating, comment);

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "No fue posible guardar la reseña." },
      { status: 500 }
    );
  }
}
