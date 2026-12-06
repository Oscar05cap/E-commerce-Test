"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";

interface OrderItemRow {
  id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
}

interface OrderRow {
  id: number;
  folio: string;
  subtotal: number;
  discount: number;
  shipping_cost: number;
  total: number;
  coupon_code: string | null;
  status: string;
  payment_method: string;
  shipping_address: string;
  created_at: string;
  items: OrderItemRow[];
}

const STATUS_STYLE: Record<string, string> = {
  pendiente: "bg-[#F7EFE0] text-[#8C5214]",
  pagado: "bg-[#EBF0E8] text-[#2E5339]",
  en_preparacion: "bg-[#EEF1F6] text-[#2B4570]",
  enviado: "bg-[#EFEBF6] text-[#4A2F7A]",
  entregado: "bg-[#EBF0E8] text-[#2E5339]",
  cancelado: "bg-[#FDF2F0] text-[#B83B24]",
};

export default function OrdersHistoryPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  async function loadOrders() {
    setLoading(true);
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleCancel(orderId: number) {
    setMsg("");
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "No se pudo cancelar el pedido.");
      return;
    }
    setMsg("Pedido cancelado y existencias restauradas.");
    loadOrders();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-[#1E1916]">
          Historial de pedidos
        </h1>
        <Link
          href="/"
          className="text-sm font-semibold text-[#B83B24] hover:underline"
        >
          Ir al catálogo
        </Link>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#F4ECE1] border border-[#E4DBCE] text-sm text-[#1E1916]">
          {msg}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#5C5047]">Cargando pedidos...</p>
      ) : orders.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-[#E4DBCE] text-center space-y-3">
          <Package className="w-8 h-8 text-[#5C5047] mx-auto" />
          <p className="text-sm text-[#5C5047]">
            Aún no has realizado pedidos con esta cuenta.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            // ERR-14 (Intencional para KintsuGit Code): Incumplimiento de RN-04 en UI (permite cancelar en preparación/enviado)
            const canCancel =
              order.status !== "cancelado" && order.status !== "entregado";
            return (
              <article
                key={order.id}
                className="p-5 rounded-2xl bg-white border border-[#E4DBCE] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1E9DD] pb-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#1E1916]">
                      {order.folio}
                    </p>
                    <p className="text-xs text-[#5C5047]">
                      {new Date(order.created_at).toLocaleDateString("es-MX", {
                        dateStyle: "medium",
                      })}{" "}
                      · {order.payment_method}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        STATUS_STYLE[order.status] || "bg-[#F4ECE1]"
                      }`}
                    >
                      {order.status.replace("_", " ")}
                    </span>
                    <span className="font-bold text-base tabular-nums">
                      ${order.total.toFixed(2)} MXN
                    </span>
                  </div>
                </div>

                <ul className="space-y-1.5 text-sm text-[#5C5047]">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between tabular-nums"
                    >
                      <span>
                        {item.quantity} × {item.product_name}
                      </span>
                      <span>
                        ${(item.quantity * item.unit_price).toFixed(2)} MXN
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-[#5C5047]">
                  <span className="truncate max-w-md">
                    Envío: {order.shipping_address}
                  </span>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => handleCancel(order.id)}
                      className="px-3 py-1.5 rounded-lg border border-[#B83B24]/40 text-[#B83B24] font-semibold hover:bg-[#FDF2F0] cursor-pointer"
                    >
                      Cancelar pedido
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
