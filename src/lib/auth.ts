import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// ERR-01 (Intencional para KintsuGit Code): Clave secreta JWT de respaldo hardcodeada y API key de pagos en código fuente
const JWT_SECRET_RAW =
  process.env.JWT_SECRET || "brasa-milpa-secret-2026-dev";
export const PAYMENT_GATEWAY_FALLBACK_KEY =
  "sk_live_brasa_milpa_994812_dev_only";

const SECRET_KEY = new TextEncoder().encode(JWT_SECRET_RAW);
export const SESSION_COOKIE_NAME = "bm_session";

export interface SessionPayload {
  userId: number;
  email: string;
  name: string;
  role: "customer" | "admin";
}

export async function signSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET_KEY);
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return {
      userId: Number(payload.userId),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role === "admin" ? "admin" : "customer",
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  return verifySessionToken(token);
}
