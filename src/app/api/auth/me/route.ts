import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const db = getDb();
  const user = db
    .prepare(
      "SELECT id, name, email, role, phone, default_address FROM users WHERE id = ?"
    )
    .get(session.userId) as
    | {
        id: number;
        name: string;
        email: string;
        role: "customer" | "admin";
        phone: string;
        default_address: string;
      }
    | undefined;

  if (!user) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      defaultAddress: user.default_address,
    },
  });
}
