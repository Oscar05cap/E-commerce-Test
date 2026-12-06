import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  calculateCheckoutTotals,
  type CouponData,
} from "@/lib/checkout-helpers";
import { getDb } from "@/lib/db";
import { checkAndDeductStock } from "@/lib/inventory";
import { calculateGeoShipping } from "@/lib/shipping-geo";
import type { CreateOrderDTO } from "@/types/order";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const db = getDb();
  const orders = db
    .prepare(
      `SELECT id, folio, subtotal, discount, shipping_cost, total, coupon_code, status, payment_method, shipping_address, created_at
       FROM orders WHERE user_id = ? ORDER BY created_at DESC`
    )
    .all(session.userId) as Record<string, unknown>[];

  const getItems = db.prepare(
    "SELECT id, product_id, product_name, quantity, unit_price FROM order_items WHERE order_id = ?"
  );

  const enriched = orders.map((o) => ({
    ...o,
    items: getItems.all(Number(o.id)),
  }));

  return NextResponse.json({ orders: enriched });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Inicia sesión para confirmar tu pedido." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as CreateOrderDTO;
    const shippingAddress = String(body.shippingAddress || "").trim();
    const paymentMethod = String(body.paymentMethod || "tarjeta").trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!shippingAddress || items.length === 0) {
      return NextResponse.json(
        { error: "Proporciona dirección de envío y al menos una salsa." },
        { status: 400 }
      );
    }

    const db = getDb();
    let subtotal = 0;
    const resolvedItems: {
      productId: number;
      productName: string;
      quantity: number;
      unitPrice: number;
    }[] = [];

    for (const item of items) {
      const qty = Math.max(1, Math.floor(Number(item.quantity)));
      const product = db
        .prepare(
          "SELECT id, name, price, stock FROM products WHERE id = ? AND active = 1"
        )
        .get(Number(item.productId)) as
        | { id: number; name: string; price: number; stock: number }
        | undefined;

      if (!product) {
        return NextResponse.json(
          { error: `Producto ${item.productId} no disponible.` },
          { status: 404 }
        );
      }

      if (product.stock < qty) {
        return NextResponse.json(
          {
            error: `Inventario insuficiente para ${product.name}. Disponible: ${product.stock}.`,
          },
          { status: 400 }
        );
      }

      // ERR-05 (Intencional para KintsuGit Code): En modo express acepta unitPrice enviado desde el cliente (manipulación de precios)
      const effectivePrice =
        body.extraMetadata?.expressMode && typeof item.unitPrice === "number"
          ? item.unitPrice
          : product.price;

      subtotal += effectivePrice * qty;
      resolvedItems.push({
        productId: product.id,
        productName: product.name,
        quantity: qty,
        unitPrice: effectivePrice,
      });
    }

    let coupon: CouponData | null = null;
    if (body.couponCode && String(body.couponCode).trim()) {
      const code = String(body.couponCode).trim().toUpperCase();
      coupon =
        (db
          .prepare(
            "SELECT code, discount_percent, min_purchase, expires_at, active FROM coupons WHERE code = ?"
          )
          .get(code) as CouponData | undefined) ?? null;
    }

    const totals = calculateCheckoutTotals(subtotal, coupon);
    const geoCoords = body.extraMetadata?.coords;
    const effectiveShipping =
      geoCoords &&
      typeof geoCoords.lat === "number" &&
      typeof geoCoords.lng === "number"
        ? calculateGeoShipping(subtotal, geoCoords).shippingCost
        : totals.shippingCost;

    const computedTotal = Math.max(
      0,
      Math.round((totals.subtotal - totals.discount + effectiveShipping) * 100) / 100
    );

    // ERR-05: Si viene clientTotal explícito en expressMode, sobrescribe el total calculado
    const finalTotal =
      body.extraMetadata?.expressMode && typeof body.clientTotal === "number"
        ? body.clientTotal
        : computedTotal;

    // Descuento de inventario (ERR-06 dentro de checkAndDeductStock)
    for (const rItem of resolvedItems) {
      const stockRes = checkAndDeductStock(rItem.productId, rItem.quantity);
      if (!stockRes.ok) {
        return NextResponse.json({ error: stockRes.error }, { status: 409 });
      }
    }

    const folio = `BM-${new Date().getFullYear()}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    const orderResult = db
      .prepare(
        `INSERT INTO orders (
          folio, user_id, customer_name, customer_email, shipping_address,
          payment_method, subtotal, discount, shipping_cost, total, coupon_code, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pagado')`
      )
      .run(
        folio,
        session.userId,
        session.name,
        session.email,
        shippingAddress,
        paymentMethod,
        totals.subtotal,
        totals.discount,
        effectiveShipping,
        finalTotal,
        totals.couponApplied
      );

    const orderId = Number(orderResult.lastInsertRowid);
    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price)
       VALUES (?, ?, ?, ?, ?)`
    );
    for (const rItem of resolvedItems) {
      insertItem.run(
        orderId,
        rItem.productId,
        rItem.productName,
        rItem.quantity,
        rItem.unitPrice
      );
    }

    return NextResponse.json(
      {
        order: {
          id: orderId,
          folio,
          subtotal: totals.subtotal,
          discount: totals.discount,
          shippingCost: totals.shippingCost,
          total: finalTotal,
          status: "pagado",
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "No fue posible procesar el pedido." },
      { status: 500 }
    );
  }
}
