"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "./CartContext";

interface AddToCartProps {
  product: {
    id: number;
    slug: string;
    name: string;
    price: number;
    image_url: string;
    volume_ml: number;
    stock: number;
  };
}

export function AddToCartButton({ product }: AddToCartProps) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  function handleAdd() {
    setError("");
    const res = addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        volume_ml: product.volume_ml,
        stock: product.stock,
      },
      qty
    );
    if (!res.ok && res.error) {
      setError(res.error);
    }
  }

  const outOfStock = product.stock <= 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center border border-[#E4DBCE] rounded-xl bg-white">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={outOfStock}
            aria-label="Disminuir cantidad"
            className="p-3 text-[#5C5047] hover:text-[#1E1916] cursor-pointer disabled:opacity-40"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="px-4 font-semibold tabular-nums text-sm">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            disabled={outOfStock}
            aria-label="Aumentar cantidad"
            className="p-3 text-[#5C5047] hover:text-[#1E1916] cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#B83B24] text-[#FAF6F0] font-semibold text-sm hover:bg-[#9A2F1B] active:scale-[0.97] transition-all disabled:opacity-40 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{outOfStock ? "Sin existencias" : "Agregar al carrito"}</span>
        </button>
      </div>

      {error && (
        <p className="text-xs font-medium text-[#B83B24]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
