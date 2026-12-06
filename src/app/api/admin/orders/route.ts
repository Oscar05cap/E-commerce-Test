import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

// ERR-09 (Intencional para KintsuGit Code): Patrón de consultas N+1 al listar pedidos con sus ítems y cliente
export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  const db = getDb();
  const orders = db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];

  const enrichedOrders = [];
  for (const order of orders) {
    const items = db
      .prepare(
        "SELECT id, product_id, product_name, quantity, unit_price FROM order_items WHERE order_id = ?"
      )
      .all(Number(order.id));

    const user = db
      .prepare("SELECT id, name, email FROM users WHERE id = ?")
      .get(Number(order.user_id));

    enrichedOrders.push({
      ...order,
      items,
      user,
    });
  }

  return NextResponse.json({ orders: enrichedOrders });
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  const body = await req.json();
  const orderId = Number(body.orderId);
  const status = String(body.status || "");
  const allowed = [
    "pendiente",
    "pagado",
    "en_preparacion",
    "enviado",
    "entregado",
    "cancelado",
  ];

  if (!orderId || !allowed.includes(status)) {
    return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, orderId);
  return NextResponse.json({ ok: true });
}
