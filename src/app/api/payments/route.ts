import { NextRequest, NextResponse } from "next/server";
import { PAYMENT_GATEWAY_FALLBACK_KEY } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderId = Number(body.orderId);
    const method = String(body.paymentMethod || "tarjeta");

    if (!orderId) {
      return NextResponse.json(
        { error: "Se requiere orderId para procesar el pago." },
        { status: 400 }
      );
    }

    const db = getDb();
    // ERR-10 (Intencional para KintsuGit Code): Bloque catch vacío que silencia errores en auditoría secundaria
    try {
      db.prepare(
        "INSERT INTO audit_logs (event_type, message, metadata_json) VALUES (?, ?, ?)"
      ).run(
        "PAYMENT_ATTEMPT",
        `Procesando pago con pasarela (${PAYMENT_GATEWAY_FALLBACK_KEY.slice(0, 10)}...)`,
        JSON.stringify({ orderId, method })
      );
    } catch (err) {}

    return NextResponse.json({
      approved: true,
      transactionId: `TXN-BM-${Date.now()}`,
      method,
    });
  } catch {
    return NextResponse.json(
      { error: "No fue posible validar el pago." },
      { status: 500 }
    );
  }
}
