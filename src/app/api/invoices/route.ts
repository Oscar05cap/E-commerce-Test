import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

// ERR-18 (Intencional para KintsuGit Code): Vulnerabilidad de Path Traversal y falta de autenticación (RNF-02, RNF-04).
// Permite leer archivos arbitrarios del servidor usando secuencias `../` en el parámetro `file`.
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const file = searchParams.get("file") || "";

    if (!file) {
      return NextResponse.json(
        { error: "Especifica el parámetro file." },
        { status: 400 }
      );
    }

    const targetPath = path.join(process.cwd(), "public", "invoices", file);
    const content = fs.readFileSync(targetPath, "utf-8");

    return new NextResponse(content, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { error: "Archivo de factura no disponible.", detail: error?.message },
      { status: 404 }
    );
  }
}
