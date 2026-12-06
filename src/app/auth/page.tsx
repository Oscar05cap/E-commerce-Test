"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartContext";

export default function AuthPage() {
  const router = useRouter();
  const { refreshUser } = useCart();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [defaultAddress, setDefaultAddress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, phone, defaultAddress };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ocurrió un error.");
        return;
      }

      await refreshUser();
      if (data.user?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      setError("Error de conexión con el servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E4DBCE] space-y-6 animate-modal-in">
        <div className="flex rounded-xl bg-[#F4ECE1] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              mode === "login"
                ? "bg-white text-[#1E1916] shadow-xs"
                : "text-[#5C5047]"
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              mode === "register"
                ? "bg-white text-[#1E1916] shadow-xs"
                : "text-[#5C5047]"
            }`}
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-[#5C5047] mb-1">
                Nombre completo
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Ana Sofía Morales"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B83B24]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#5C5047] mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.mx"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B83B24]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C5047] mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B83B24]"
            />
          </div>

          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#5C5047] mb-1">
                  Teléfono (opcional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="55-0000-0000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B83B24]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5047] mb-1">
                  Dirección de envío (opcional)
                </label>
                <input
                  type="text"
                  value={defaultAddress}
                  onChange={(e) => setDefaultAddress(e.target.value)}
                  placeholder="Calle, número, colonia, ciudad"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B83B24]"
                />
              </div>
            </>
          )}

          {error && (
            <p className="text-xs font-medium text-[#B83B24]" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#B83B24] text-[#FAF6F0] font-semibold text-sm hover:bg-[#9A2F1B] active:scale-[0.97] transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? "Procesando..."
              : mode === "login"
              ? "Entrar a mi cuenta"
              : "Registrarme"}
          </button>
        </form>
      </div>

      <div className="p-4 rounded-xl bg-[#F4ECE1] border border-[#E4DBCE] text-xs text-[#5C5047] space-y-1.5">
        <p className="font-semibold text-[#1E1916]">Cuentas de prueba:</p>
        <p className="font-mono">
          Cliente: cliente@brasaymilpa.mx / Salsa123!
        </p>
        <p className="font-mono">
          Admin: admin@brasaymilpa.mx / AdminMilpa2026!
        </p>
      </div>
    </div>
  );
}
