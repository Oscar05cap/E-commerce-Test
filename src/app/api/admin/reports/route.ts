import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }

  const db = getDb();

  const summary = db
    .prepare(
      `SELECT
         COUNT(*) as totalOrders,
         COALESCE(SUM(CASE WHEN status != 'cancelado' THEN total ELSE 0 END), 0) as totalRevenue
       FROM orders`
    )
    .get() as { totalOrders: number; totalRevenue: number };

  const topProducts = db
    .prepare(
      `SELECT oi.product_id, oi.product_name, SUM(oi.quantity) as unitsSold,
              SUM(oi.quantity * oi.unit_price) as revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status != 'cancelado'
       GROUP BY oi.product_id, oi.product_name
       ORDER BY unitsSold DESC
       LIMIT 5`
    )
    .all();

  // RN-06: Alerta de reabastecimiento cuando stock <= 5
  const lowStockProducts = db
    .prepare(
      `SELECT id, name, category, stock, price
       FROM products
       WHERE active = 1 AND stock <= 5
       ORDER BY stock ASC`
    )
    .all();

  return NextResponse.json({
    totalOrders: summary.totalOrders,
    totalRevenue: summary.totalRevenue,
    topProducts,
    lowStockProducts,
  });
}
