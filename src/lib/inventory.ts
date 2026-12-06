import { getDb } from "./db";

// FIXED ERR-06: Descuento atómico condicional en una sola sentencia UPDATE (RN-01)
export function checkAndDeductStock(
  productId: number,
  quantity: number
): { ok: boolean; remaining: number; error?: string } {
  const db = getDb();

  const updateRes = db
    .prepare(
      "UPDATE products SET stock = stock - ? WHERE id = ? AND active = 1 AND stock >= ?"
    )
    .run(quantity, productId, quantity);

  const product = db
    .prepare("SELECT id, name, stock FROM products WHERE id = ? AND active = 1")
    .get(productId) as { id: number; name: string; stock: number } | undefined;

  if (!product) {
    return { ok: false, remaining: 0, error: "Salsa no encontrada." };
  }

  if (updateRes.changes === 0) {
    return {
      ok: false,
      remaining: product.stock,
      error: `Inventario insuficiente para ${product.name}. Disponible: ${product.stock}.`,
    };
  }

  return { ok: true, remaining: product.stock };
}
