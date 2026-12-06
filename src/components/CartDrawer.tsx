"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "./CartContext";

// ERR-07 (Intencional para KintsuGit Code): Lógica duplicada de cálculo de envío gratis (RN-02)
function computeCartShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (subtotal >= 600) return 0;
  return 99;
}

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
  } = useCart();

  if (!isOpen) return null;

  const shipping = computeCartShipping(subtotal);
  const remainingForFree = Math.max(0, 600 - subtotal);
  const total = subtotal + shipping;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#1E1916]/40 backdrop-blur-[1px]"
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Carrito de compras"
        className="relative z-10 w-full max-w-md bg-[#FAF6F0] border-l border-[#E4DBCE] h-full flex flex-col shadow-2xl animate-drawer-in"
      >
        <div className="px-6 py-4 border-b border-[#E4DBCE] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#B83B24]" />
            <h2 className="font-display text-lg font-bold">Tu carrito</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="p-2 rounded-lg text-[#5C5047] hover:bg-[#F1E9DD] active:scale-[0.97] transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-[#5C5047] text-sm">
                Aún no has agregado salsas a tu carrito.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="inline-flex items-center px-4 py-2 rounded-lg bg-[#1E1916] text-[#FAF6F0] text-sm font-semibold active:scale-[0.97] transition-transform cursor-pointer"
              >
                Explorar salsas
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-3 p-3 rounded-xl bg-white border border-[#E4DBCE]"
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-16 h-16 rounded-lg object-cover bg-[#F4ECE1] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-[#1E1916] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#5C5047] tabular-nums">
                    ${item.price.toFixed(2)} MXN · {item.volume_ml} ml
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E4DBCE] rounded-lg bg-[#FAF6F0]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        aria-label="Disminuir cantidad"
                        className="p-1.5 text-[#5C5047] hover:text-[#1E1916] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        aria-label="Aumentar cantidad"
                        className="p-1.5 text-[#5C5047] hover:text-[#1E1916] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Eliminar ${item.name}`}
                      className="p-1.5 text-[#5C5047] hover:text-[#B83B24] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#E4DBCE] bg-white space-y-4">
            <div className="text-xs px-3 py-2 rounded-lg bg-[#F4ECE1] text-[#5C5047]">
              {remainingForFree > 0 ? (
                <span>
                  Te faltan{" "}
                  <strong className="text-[#1E1916] tabular-nums">
                    ${remainingForFree.toFixed(2)} MXN
                  </strong>{" "}
                  para obtener envío gratis.
                </span>
              ) : (
                <span className="text-[#2E5339] font-semibold">
                  Tu pedido califica para envío gratis.
                </span>
              )}
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C5047]">
                <span>Subtotal</span>
                <span className="tabular-nums">${subtotal.toFixed(2)} MXN</span>
              </div>
              <div className="flex justify-between text-[#5C5047]">
                <span>Envío</span>
                <span className="tabular-nums">
                  {shipping === 0 ? "Gratis" : `$${shipping.toFixed(2)} MXN`}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#1E1916] pt-2 border-t border-[#E4DBCE]">
                <span>Total estimado</span>
                <span className="tabular-nums">${total.toFixed(2)} MXN</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#B83B24] text-[#FAF6F0] font-semibold text-sm hover:bg-[#9A2F1B] active:scale-[0.97] transition-all"
            >
              Continuar al pago
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
