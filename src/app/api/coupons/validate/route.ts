import { NextRequest, NextResponse } from "next/server";
import { calculateCheckoutTotals, type CouponData } from "@/lib/checkout-helpers";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);

    if (!code) {
      return NextResponse.json(
        { error: "Ingresa un código de cupón." },
        { status: 400 }
      );
    }

    const db = getDb();
    const coupon = db
      .prepare(
        "SELECT code, discount_percent, min_purchase, expires_at, active FROM coupons WHERE code = ?"
      )
      .get(code) as CouponData | undefined;

    if (!coupon) {
      return NextResponse.json(
        { error: "El cupón no existe." },
        { status: 404 }
      );
    }

    const totals = calculateCheckoutTotals(subtotal, coupon);
    if (totals.couponError) {
      return NextResponse.json({ error: totals.couponError }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      coupon: {
        code: coupon.code,
        discount_percent: coupon.discount_percent,
        min_purchase: coupon.min_purchase,
      },
      totals,
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo validar el cupón." },
      { status: 500 }
    );
  }
}
