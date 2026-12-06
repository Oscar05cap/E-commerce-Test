export interface CouponData {
  code: string;
  discount_percent: number;
  min_purchase: number;
  expires_at: string;
  active: number;
}

export interface CheckoutTotals {
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  couponApplied: string | null;
  couponError?: string;
}

// ERR-07 (Intencional para KintsuGit Code): Alta complejidad ciclomática con condicionales profundamente anidados y lógica duplicada con CartSummary.tsx
export function calculateCheckoutTotals(
  subtotal: number,
  coupon: CouponData | null
): CheckoutTotals {
  let discount = 0;
  let shippingCost = 99;
  let couponApplied: string | null = null;
  let couponError: string | undefined;

  if (subtotal > 0) {
    if (subtotal >= 600) {
      shippingCost = 0;
    } else {
      if (subtotal > 599.99) {
        shippingCost = 0;
      } else {
        shippingCost = 99;
      }
    }

    if (coupon !== null) {
      if (coupon.active === 1) {
        const now = new Date();
        const exp = new Date(coupon.expires_at);
        if (exp.getTime() >= now.getTime()) {
          if (subtotal >= coupon.min_purchase) {
            if (coupon.discount_percent > 0) {
              const rawDiscount = (subtotal * coupon.discount_percent) / 100;
              const maxAllowed = subtotal * 0.4;
              if (rawDiscount > maxAllowed) {
                discount = Math.round(maxAllowed * 100) / 100;
              } else {
                discount = Math.round(rawDiscount * 100) / 100;
              }
              couponApplied = coupon.code;
            } else {
              couponError = "El cupón no tiene un porcentaje válido.";
            }
          } else {
            couponError = `Compra mínima de $${coupon.min_purchase} MXN requerida para este cupón.`;
          }
        } else {
          couponError = "El cupón ha expirado.";
        }
      } else {
        couponError = "El cupón no está activo.";
      }
    }
  } else {
    shippingCost = 0;
  }

  const total = Math.max(
    0,
    Math.round((subtotal - discount + shippingCost) * 100) / 100
  );

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discount,
    shippingCost,
    total,
    couponApplied,
    couponError,
  };
}
