"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flame, ShoppingBag, User, ShieldCheck, LogOut, Package } from "lucide-react";
import { useCart } from "./CartContext";

export function Navbar() {
  const { totalItems, openCart, user, refreshUser } = useCart();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4DBCE] bg-[#FAF6F0]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#1E1916] hover:opacity-85 transition-opacity"
        >
          <span className="w-8 h-8 rounded-lg bg-[#B83B24] text-[#FAF6F0] flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            Brasa &amp; Milpa
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4 text-sm font-medium">
          <Link
            href="/"
            className="px-2.5 py-1.5 rounded-lg text-[#5C5047] hover:text-[#1E1916] hover:bg-[#F1E9DD] transition-colors"
          >
            Catálogo
          </Link>

          {user && (
            <Link
              href="/pedidos"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[#5C5047] hover:text-[#1E1916] hover:bg-[#F1E9DD] transition-colors"
            >
              <Package className="w-4 h-4" />
              <span className="hidden sm:inline">Mis pedidos</span>
            </Link>
          )}

          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[#2E5339] bg-[#EBF0E8] hover:bg-[#DDE6D8] transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-xs text-[#5C5047]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                title="Cerrar sesión"
                className="p-2 rounded-lg text-[#5C5047] hover:text-[#1E1916] hover:bg-[#F1E9DD] active:scale-[0.97] transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4DBCE] bg-white text-[#1E1916] hover:bg-[#F1E9DD] active:scale-[0.97] transition-all"
            >
              <User className="w-4 h-4" />
              <span>Entrar</span>
            </Link>
          )}

          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir carrito de compras"
            className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1E1916] text-[#FAF6F0] hover:bg-[#332B26] active:scale-[0.97] transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums font-semibold">{totalItems}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
