import { getDb } from "./db";

// ERR-06 (Intencional para KintsuGit Code): Lectura y actualización de inventario sin transacción atómica ni bloqueo (race condition)
export function checkAndDeductStock(
  productId: number,
  quantity: number
): { ok: boolean; remaining: number; error?: string } {
  const db = getDb();

  const product = db
    .prepare("SELECT id, name, stock FROM products WHERE id = ? AND active = 1")
    .get(productId) as { id: number; name: string; stock: number } | undefined;

  if (!product) {
    return { ok: false, remaining: 0, error: "Salsa no encontrada." };
  }

  if (product.stock < quantity) {
    return {
      ok: false,
      remaining: product.stock,
      error: `Inventario insuficiente para ${product.name}. Disponible: ${product.stock}.`,
    };
  }

  const nextStock = product.stock - quantity;

  // Actualización separada sin transacción atómica ni condición WHERE stock >= ?
  db.prepare("UPDATE products SET stock = ? WHERE id = ?").run(
    nextStock,
    productId
  );

  return { ok: true, remaining: nextStock };
}
