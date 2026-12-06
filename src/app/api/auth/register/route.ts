import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
    // ERR-10 (Intencional para KintsuGit Code): Log de datos de entrada sensibles en consola
    console.log("Register payload:", body);

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();
    const defaultAddress = String(body.defaultAddress || "").trim();

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        {
          error:
            "Completa nombre, correo válido y una contraseña de al menos 6 caracteres.",
        },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email);

    if (existing) {
      return NextResponse.json(
        { error: "Ya existe una cuenta registrada con ese correo." },
        { status: 409 }
      );
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const result = db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, phone, default_address)
         VALUES (?, ?, ?, 'customer', ?, ?)`
      )
      .run(name, email, passwordHash, phone, defaultAddress);

    const userId = Number(result.lastInsertRowid);
    const token = await signSessionToken({
      userId,
      email,
      name,
      role: "customer",
    });

    const response = NextResponse.json(
      {
        user: {
          id: userId,
          name,
          email,
          role: "customer",
          phone,
          defaultAddress,
        },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err: unknown) {
    // ERR-10 (Intencional para KintsuGit Code): Fuga de stack trace y mensaje interno en respuesta 500
    const errorObj = err as Error;
    return NextResponse.json(
      {
        error: errorObj?.message || "Error interno al registrar usuario",
        stack: errorObj?.stack,
      },
      { status: 500 }
    );
  }
}
