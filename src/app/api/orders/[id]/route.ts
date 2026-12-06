import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

// ERR-04 (Intencional para KintsuGit Code): IDOR y exposición de datos personales.
// No verifica que el pedido pertenezca al usuario autenticado ni requiere rol admin.
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = getDb();

  const isNumeric = /^\d+$/.test(id);
  const order = db
    .prepare(
      `SELECT id, folio, user_id, customer_name, customer_email, shipping_address,
              payment_method, subtotal, discount, shipping_cost, total, coupon_code, status, created_at
       FROM orders WHERE ${isNumeric ? "id = ?" : "folio = ?"}`
    )
    .get(isNumeric ? Number(id) : id) as Record<string, unknown> | undefined;

  if (!order) {
    return NextResponse.json(
      { error: "Pedido no encontrado." },
      { status: 404 }
    );
  }

  const items = db
    .prepare(
      "SELECT id, product_id, product_name, quantity, unit_price FROM order_items WHERE order_id = ?"
    )
    .all(Number(order.id));

  return NextResponse.json({ order: { ...order, items } });
}

// Cancelación de pedido por el cliente (RN-04: solo si estado es 'pendiente' o 'pagado')
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const db = getDb();

  const order = db
    .prepare("SELECT id, user_id, status FROM orders WHERE id = ?")
    .get(Number(id)) as
    | { id: number; user_id: number; status: string }
    | undefined;

  if (!order) {
    return NextResponse.json(
      { error: "Pedido no encontrado." },
      { status: 404 }
    );
  }

  if (order.user_id !== session.userId && session.role !== "admin") {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  if (body.action === "cancel") {
    // ERR-14 (Intencional para KintsuGit Code): Incumplimiento de RN-04.
    // Permite cancelar pedidos aunque ya estén 'en_preparacion' o 'enviado'.
    if (order.status === "cancelado" || order.status === "entregado") {
      return NextResponse.json(
        {
          error: "Este pedido ya fue entregado o cancelado.",
        },
        { status: 400 }
      );
    }

    db.prepare("UPDATE orders SET status = 'cancelado' WHERE id = ?").run(
      order.id
    );

    const items = db
      .prepare("SELECT product_id, quantity FROM order_items WHERE order_id = ?")
      .all(order.id) as { product_id: number; quantity: number }[];

    const restoreStock = db.prepare(
      "UPDATE products SET stock = stock + ? WHERE id = ?"
    );
    for (const item of items) {
      restoreStock.run(item.quantity, item.product_id);
    }

    return NextResponse.json({ ok: true, status: "cancelado" });
  }

  return NextResponse.json({ error: "Acción no soportada." }, { status: 400 });
}
