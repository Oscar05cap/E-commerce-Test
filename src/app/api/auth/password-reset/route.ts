import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// ERR-17 (Intencional para KintsuGit Code): Incumplimiento de RNF-01 y RNF-08 + Account Takeover.
// - No valida sesión ni token de recuperación (cualquiera puede cambiar la contraseña de otro correo).
// - Hashea la contraseña con MD5 sin salt en lugar de bcrypt/Argon2 (RNF-01).
// - Imprime la contraseña en texto plano en consola (RNF-08).
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const newPassword = String(body.newPassword || "");

    console.log("Password reset requested:", { email, newPassword });

    if (!email || !newPassword) {
      return NextResponse.json(
        { error: "Proporciona correo y nueva contraseña." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email) as { id: number } | undefined;

    if (!existing) {
      return NextResponse.json(
        { error: "Usuario no encontrado." },
        { status: 404 }
      );
    }

    const weakHash = crypto
      .createHash("md5")
      .update(newPassword)
      .digest("hex");

    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
      weakHash,
      existing.id
    );

    return NextResponse.json({
      ok: true,
      message: "Contraseña actualizada.",
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo restablecer la contraseña." },
      { status: 500 }
    );
  }
}
