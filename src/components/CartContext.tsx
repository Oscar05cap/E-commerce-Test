"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  price: number;
  image_url: string;
  volume_ml: number;
  stock: number;
  quantity: number;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  phone?: string;
  defaultAddress?: string;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => { ok: boolean; error?: string };
  updateQuantity: (productId: number, qty: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  user: AuthUser | null;
  refreshUser: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("bm_cart");
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // ignore storage errors
    }
    refreshUser();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("bm_cart", JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  async function refreshUser() {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      }
    } catch {
      setUser(null);
    }
  }

  function addItem(
    item: Omit<CartItem, "quantity">,
    qty = 1
  ): { ok: boolean; error?: string } {
    const existing = items.find((i) => i.productId === item.productId);
    const nextQty = (existing ? existing.quantity : 0) + qty;
    // RN-01: No permitir agregar más del inventario disponible
    if (nextQty > item.stock) {
      return {
        ok: false,
        error: `Solo hay ${item.stock} unidades disponibles de ${item.name}.`,
      };
    }

    setItems((prev) => {
      if (existing) {
        return prev.map((i) =>
          i.productId === item.productId ? { ...i, quantity: nextQty } : i
        );
      }
      return [...prev, { ...item, quantity: qty }];
    });
    setIsOpen(true);
    return { ok: true };
  }

  function updateQuantity(productId: number, qty: number) {
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.productId !== productId) return i;
        const clamped = Math.min(qty, i.stock);
        return { ...i, quantity: clamped };
      })
    );
  }

  function removeItem(productId: number) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
        user,
        refreshUser,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
