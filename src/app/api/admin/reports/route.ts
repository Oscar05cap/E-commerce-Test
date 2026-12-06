import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// ERR-15 (Intencional para KintsuGit Code): Incumplimiento de RF-06.
// Endpoint de reportes administrativos sin validación de autenticación ni rol 'admin'.
export async function GET() {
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

  // ERR-16 (Intencional para KintsuGit Code): Incumplimiento de RN-06.
  // Alerta de reabastecimiento solo cuando stock <= 1 en lugar de <= 5 unidades.
  const lowStockProducts = db
    .prepare(
      `SELECT id, name, category, stock, price
       FROM products
       WHERE active = 1 AND stock <= 1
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
