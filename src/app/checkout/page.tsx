"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Tag, ArrowLeft, LocateFixed, MapPin } from "lucide-react";
import { useCart } from "@/components/CartContext";
import {
  calculateGeoShipping,
  type GeoShippingQuote,
} from "@/lib/shipping-geo";

// ERR-07 (Intencional para KintsuGit Code): Cálculo de envío duplicado en cliente
function calculateLocalShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= 600 ? 0 : 99;
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart, user } = useCart();
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("tarjeta");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    shippingCost: number;
    total: number;
  } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoStatus, setGeoStatus] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<{
    id: number;
    folio: string;
    total: number;
  } | null>(null);

  useEffect(() => {
    if (user?.defaultAddress && !shippingAddress) {
      setShippingAddress(user.defaultAddress);
    }
  }, [user, shippingAddress]);

  const geoQuote: GeoShippingQuote = calculateGeoShipping(subtotal, coords);
  const baseShipping = coords ? geoQuote.shippingCost : calculateLocalShipping(subtotal);
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const shippingCost = subtotal >= 600 ? 0 : baseShipping;
  const total = Math.max(0, Math.round((subtotal - discount + shippingCost) * 100) / 100);

  function handleDetectLocation() {
    setGeoStatus("");
    if (!("geolocation" in navigator)) {
      setGeoStatus("Tu navegador no soporta geolocalización.");
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCoords(nextCoords);
        setGeoLoading(false);
        const quote = calculateGeoShipping(subtotal, nextCoords);
        setGeoStatus(
          `Ubicación detectada (${quote.distanceKm} km desde Taller CDMX · Zona ${quote.zone}).`
        );
      },
      (geoErr) => {
        setGeoLoading(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setGeoStatus("Permiso de ubicación denegado; se aplicará tarifa estándar.");
        } else {
          setGeoStatus("No se pudo obtener tu ubicación; se aplicará tarifa estándar.");
        }
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  async function handleApplyCoupon() {
    setCouponMsg("");
    if (!couponInput.trim()) return;

    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput.trim(), subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedCoupon(null);
      setCouponMsg(data.error || "Cupón no válido.");
      return;
    }

    setAppliedCoupon({
      code: data.coupon.code,
      discount: data.totals.discount,
      shippingCost: data.totals.shippingCost,
      total: data.totals.total,
    });
    setCouponMsg(`Cupón ${data.coupon.code} aplicado.`);
  }

  async function handleConfirmOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Debes iniciar sesión para confirmar tu pedido.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress,
          paymentMethod,
          couponCode: appliedCoupon?.code || null,
          extraMetadata: coords ? { coords } : undefined,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo confirmar el pedido.");
        return;
      }

      await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: data.order.id,
          paymentMethod,
        }),
      });

      clearCart();
      setConfirmedOrder({
        id: data.order.id,
        folio: data.order.folio,
        total: data.order.total,
      });
    } catch {
      setError("Error de conexión al procesar tu orden.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="p-8 rounded-3xl bg-white border border-[#E4DBCE] text-center space-y-5 animate-modal-in">
          <div className="w-14 h-14 rounded-full bg-[#EBF0E8] text-[#2E5339] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#1E1916]">
            ¡Pedido confirmado!
          </h1>
          <p className="text-sm text-[#5C5047]">
            Tu orden quedó registrada y pagada. Folio de seguimiento:
          </p>
          <p className="font-mono text-lg font-bold text-[#B83B24] bg-[#FAF6F0] py-2.5 px-4 rounded-xl border border-[#E4DBCE] inline-block">
            {confirmedOrder.folio}
          </p>
          <p className="text-sm text-[#1E1916] font-semibold tabular-nums">
            Total pagado: ${confirmedOrder.total.toFixed(2)} MXN
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-3">
            <Link
              href="/pedidos"
              className="px-5 py-2.5 rounded-xl bg-[#1E1916] text-[#FAF6F0] text-sm font-semibold"
            >
              Ver mis pedidos
            </Link>
            <Link
              href="/"
              className="px-5 py-2.5 rounded-xl border border-[#E4DBCE] text-[#1E1916] text-sm font-semibold"
            >
              Seguir comprando
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Tu carrito está vacío</h1>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E1916] text-[#FAF6F0] text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ir al catálogo</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <h1 className="font-display text-3xl font-bold text-[#1E1916]">
        Finalizar compra
      </h1>

      {!user && (
        <div className="p-4 rounded-xl bg-[#FDF2F0] border border-[#B83B24]/30 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#1E1916]">
            Inicia sesión para asociar este pedido a tu historial.
          </p>
          <Link
            href="/auth"
            className="px-4 py-2 rounded-lg bg-[#B83B24] text-[#FAF6F0] text-xs font-semibold"
          >
            Iniciar sesión
          </Link>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleConfirmOrder}
          className="lg:col-span-7 p-6 rounded-2xl bg-white border border-[#E4DBCE] space-y-5"
        >
          <h2 className="font-display text-xl font-bold text-[#1E1916]">
            Datos de envío y pago
          </h2>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-semibold text-[#5C5047]">
                Dirección completa de entrega
              </label>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={geoLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4DBCE] bg-[#FAF6F0] text-xs font-semibold text-[#1E1916] hover:bg-[#F1E9DD] active:scale-[0.97] transition-all cursor-pointer disabled:opacity-50"
              >
                <LocateFixed className="w-3.5 h-3.5 text-[#B83B24]" />
                <span>
                  {geoLoading
                    ? "Detectando..."
                    : "Calcular envío con mi ubicación"}
                </span>
              </button>
            </div>
            <textarea
              required
              rows={3}
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="Calle, número exterior/interior, colonia, código postal, ciudad y estado"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B83B24]"
            />
            {geoStatus && (
              <p className="mt-1.5 text-xs text-[#2E5339] flex items-center gap-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{geoStatus}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C5047] mb-1.5">
              Método de pago
            </label>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {[
                { id: "tarjeta", label: "Tarjeta crédito/débito" },
                { id: "transferencia", label: "Transferencia SPEI" },
                { id: "contraentrega", label: "Pago contra entrega" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                    paymentMethod === m.id
                      ? "border-[#B83B24] bg-[#FDF2F0] text-[#1E1916]"
                      : "border-[#E4DBCE] bg-[#FAF6F0] text-[#5C5047]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#B83B24]" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !user}
            className="w-full py-3.5 rounded-xl bg-[#B83B24] text-[#FAF6F0] font-semibold text-sm hover:bg-[#9A2F1B] active:scale-[0.97] transition-all disabled:opacity-45 cursor-pointer"
          >
            {submitting
              ? "Confirmando pedido..."
              : `Confirmar y pagar $${total.toFixed(2)} MXN`}
          </button>
        </form>

        <aside className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#E4DBCE] space-y-5">
          <h2 className="font-display text-xl font-bold text-[#1E1916]">
            Resumen de tu orden
          </h2>

          <ul className="space-y-3 divide-y divide-[#F1E9DD]">
            {items.map((item) => (
              <li
                key={item.productId}
                className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#1E1916] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#5C5047] tabular-nums">
                    {item.quantity} × ${item.price.toFixed(2)} MXN
                  </p>
                </div>
                <span className="font-semibold tabular-nums">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#E4DBCE] space-y-2">
            <label className="block text-xs font-semibold text-[#5C5047]">
              Cupón de descuento
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#5C5047] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Ej. MILPA15"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-xs uppercase font-mono focus:outline-none focus:border-[#B83B24]"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 rounded-xl bg-[#1E1916] text-[#FAF6F0] text-xs font-semibold active:scale-[0.97] transition-all cursor-pointer"
              >
                Aplicar
              </button>
            </div>
            {couponMsg && (
              <p className="text-xs text-[#2E5339] font-medium">{couponMsg}</p>
            )}
          </div>

          <div className="pt-4 border-t border-[#E4DBCE] space-y-2 text-sm">
            <div className="flex justify-between text-[#5C5047]">
              <span>Subtotal</span>
              <span className="tabular-nums">${subtotal.toFixed(2)} MXN</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#2E5339] font-medium">
                <span>Descuento ({appliedCoupon?.code})</span>
                <span className="tabular-nums">-${discount.toFixed(2)} MXN</span>
              </div>
            )}
            <div className="flex justify-between text-[#5C5047]">
              <span>Envío</span>
              <span className="tabular-nums">
                {shippingCost === 0
                  ? "Gratis"
                  : `$${shippingCost.toFixed(2)} MXN`}
              </span>
            </div>
            <div className="flex justify-between font-bold text-base text-[#1E1916] pt-2 border-t border-[#E4DBCE]">
              <span>Total</span>
              <span className="tabular-nums">${total.toFixed(2)} MXN</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
