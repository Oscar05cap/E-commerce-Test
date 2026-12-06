"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, PlusCircle, BarChart3, Package } from "lucide-react";

interface ReportData {
  totalOrders: number;
  totalRevenue: number;
  topProducts: {
    product_id: number;
    product_name: string;
    unitsSold: number;
    revenue: number;
  }[];
  lowStockProducts: {
    id: number;
    name: string;
    category: string;
    stock: number;
    price: number;
  }[];
}

interface AdminProduct {
  id: number;
  name: string;
  category: string;
  price: number;
  spice_level: number;
  stock: number;
  active: number;
}

interface AdminOrder {
  id: number;
  folio: string;
  customer_name: string;
  total: number;
  status: string;
  created_at: string;
}

export default function AdminDashboardPage() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Macha");
  const [newPrice, setNewPrice] = useState("185");
  const [newSpice, setNewSpice] = useState("4");
  const [newStock, setNewStock] = useState("12");
  const [newDesc, setNewDesc] = useState("");

  async function loadAll() {
    setError("");
    const [repRes, prodRes, ordRes] = await Promise.all([
      fetch("/api/admin/reports"),
      fetch("/api/products?all=1"),
      fetch("/api/admin/orders"),
    ]);

    if (repRes.status === 403 || ordRes.status === 403) {
      setError("Acceso restringido a administradores.");
      return;
    }

    if (repRes.ok) setReport(await repRes.json());
    if (prodRes.ok) {
      const pData = await prodRes.json();
      setProducts(pData.products || []);
    }
    if (ordRes.ok) {
      const oData = await ordRes.json();
      setOrders(oData.orders || []);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        category: newCategory,
        price: Number(newPrice),
        spice_level: Number(newSpice),
        stock: Number(newStock),
        description: newDesc,
      }),
    });
    if (res.ok) {
      setNewName("");
      setNewDesc("");
      loadAll();
    }
  }

  async function handleUpdateStock(id: number, stock: number) {
    await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: Math.max(0, stock) }),
    });
    loadAll();
  }

  async function handleToggleActive(id: number, active: number) {
    await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: active === 1 ? 0 : 1 }),
    });
    loadAll();
  }

  async function handleOrderStatus(orderId: number, status: string) {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    loadAll();
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-3">
        <p className="text-[#B83B24] font-semibold">{error}</p>
        <p className="text-sm text-[#5C5047]">
          Inicia sesión con la cuenta de administrador para gestionar inventario y reportes.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1E1916]">
            Panel Administrativo
          </h1>
          <p className="text-sm text-[#5C5047]">
            Control de inventario, catálogo de salsas y reporte de ventas.
          </p>
        </div>
      </div>

      {/* Métricas y alertas RN-06 */}
      {report && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E4DBCE]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#5C5047]">
                <BarChart3 className="w-4 h-4 text-[#B83B24]" />
                <span>Ingresos totales</span>
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold tabular-nums">
                ${report.totalRevenue.toFixed(2)} MXN
              </p>
              <p className="text-xs text-[#5C5047] mt-1 tabular-nums">
                {report.totalOrders} pedidos registrados
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FDF2F0] border border-[#B83B24]/30 space-y-3">
              {/* ERR-16 (Intencional para KintsuGit Code): Umbral incorrecto vs RN-06 (≤ 1 en lugar de ≤ 5) */}
              <h2 className="font-display font-bold text-sm text-[#B83B24] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Alertas de reabastecimiento (≤ 1 ud)</span>
              </h2>
              {report.lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#5C5047]">
                  Todo el inventario está por encima del mínimo.
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {report.lowStockProducts.map((p) => (
                    <li
                      key={p.id}
                      className="flex justify-between items-center bg-white/80 px-3 py-2 rounded-lg"
                    >
                      <span className="font-semibold text-[#1E1916] truncate pr-2">
                        {p.name}
                      </span>
                      <span className="font-mono font-bold text-[#B83B24] shrink-0">
                        {p.stock} uds
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-[#E4DBCE] space-y-4">
            <h2 className="font-display text-lg font-bold text-[#1E1916]">
              Salsas más vendidas
            </h2>
            {report.topProducts.length === 0 ? (
              <p className="text-sm text-[#5C5047]">Sin ventas aún.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#E4DBCE] text-xs text-[#5C5047]">
                      <th className="py-2">Salsa</th>
                      <th className="py-2 text-right">Unidades</th>
                      <th className="py-2 text-right">Ingresos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1E9DD]">
                    {report.topProducts.map((tp) => (
                      <tr key={tp.product_id}>
                        <td className="py-2.5 font-medium text-[#1E1916]">
                          {tp.product_name}
                        </td>
                        <td className="py-2.5 text-right tabular-nums">
                          {tp.unitsSold}
                        </td>
                        <td className="py-2.5 text-right font-semibold tabular-nums">
                          ${tp.revenue.toFixed(2)} MXN
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Alta de nueva salsa */}
      <form
        onSubmit={handleCreateProduct}
        className="p-6 rounded-2xl bg-white border border-[#E4DBCE] space-y-4"
      >
        <h2 className="font-display text-lg font-bold text-[#1E1916] flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-[#2E5339]" />
          <span>Agregar nueva salsa al catálogo</span>
        </h2>
        <div className="grid sm:grid-cols-5 gap-3">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nombre de la salsa"
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm"
          >
            <option value="Macha">Macha</option>
            <option value="Habanero">Habanero</option>
            <option value="Chipotle">Chipotle</option>
            <option value="Tatemada">Tatemada</option>
            <option value="Paquete">Paquete</option>
          </select>
          <input
            type="number"
            min={1}
            required
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="Precio MXN"
            className="px-3 py-2 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm tabular-nums"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              max={5}
              required
              value={newSpice}
              onChange={(e) => setNewSpice(e.target.value)}
              title="Nivel de picor (1-5)"
              className="w-1/2 px-3 py-2 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm tabular-nums"
            />
            <input
              type="number"
              min={0}
              required
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              title="Stock inicial"
              className="w-1/2 px-3 py-2 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm tabular-nums"
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Descripción breve de ingredientes y notas..."
            className="flex-1 px-3 py-2 rounded-xl border border-[#E4DBCE] bg-[#FAF6F0] text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#2E5339] text-[#FAF6F0] text-sm font-semibold hover:bg-[#23412C] active:scale-[0.97] transition-all cursor-pointer"
          >
            Guardar salsa
          </button>
        </div>
      </form>

      {/* Tabla de inventario */}
      <section className="p-6 rounded-2xl bg-white border border-[#E4DBCE] space-y-4">
        <h2 className="font-display text-lg font-bold text-[#1E1916] flex items-center gap-2">
          <Package className="w-5 h-5 text-[#B83B24]" />
          <span>Inventario de salsas</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#E4DBCE] text-xs text-[#5C5047]">
                <th className="py-2">Nombre</th>
                <th className="py-2">Categoría</th>
                <th className="py-2 text-right">Precio</th>
                <th className="py-2 text-center">Stock</th>
                <th className="py-2 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DD]">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 font-medium text-[#1E1916]">{p.name}</td>
                  <td className="py-2.5 text-[#5C5047]">{p.category}</td>
                  <td className="py-2.5 text-right tabular-nums">
                    ${p.price.toFixed(0)} MXN
                  </td>
                  <td className="py-2.5 text-center">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(p.id, p.stock - 1)}
                        className="px-2 py-0.5 rounded border border-[#E4DBCE] text-xs cursor-pointer"
                      >
                        -
                      </button>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          p.stock <= 5 ? "text-[#B83B24]" : "text-[#1E1916]"
                        }`}
                      >
                        {p.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateStock(p.id, p.stock + 1)}
                        className="px-2 py-0.5 rounded border border-[#E4DBCE] text-xs cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(p.id, p.active)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                        p.active === 1
                          ? "bg-[#EBF0E8] text-[#2E5339]"
                          : "bg-[#F4ECE1] text-[#5C5047]"
                      }`}
                    >
                      {p.active === 1 ? "Activa" : "Inactiva"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Gestión de pedidos */}
      <section className="p-6 rounded-2xl bg-white border border-[#E4DBCE] space-y-4">
        <h2 className="font-display text-lg font-bold text-[#1E1916]">
          Pedidos recientes
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#E4DBCE] text-xs text-[#5C5047]">
                <th className="py-2">Folio</th>
                <th className="py-2">Cliente</th>
                <th className="py-2 text-right">Total</th>
                <th className="py-2 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1E9DD]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-2.5 font-mono text-xs font-bold">
                    {o.folio}
                  </td>
                  <td className="py-2.5">{o.customer_name}</td>
                  <td className="py-2.5 text-right tabular-nums font-semibold">
                    ${o.total.toFixed(2)} MXN
                  </td>
                  <td className="py-2.5 text-right">
                    <select
                      value={o.status}
                      onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-[#E4DBCE] bg-[#FAF6F0] text-xs"
                    >
                      <option value="pendiente">pendiente</option>
                      <option value="pagado">pagado</option>
                      <option value="en_preparacion">en_preparacion</option>
                      <option value="enviado">enviado</option>
                      <option value="entregado">entregado</option>
                      <option value="cancelado">cancelado</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
