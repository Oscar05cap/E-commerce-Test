// ERR-08 (Intencional para KintsuGit Code): Código muerto, import sin usar y variables sin usar
import path from "node:path";

const UNUSED_TAX_RATE = 0.16;
const LEGACY_STORE_CODE = "BM-LEGACY-01";

export function formatLegacyPesoAmount(amount: number): string {
  const withTax = amount * (1 + UNUSED_TAX_RATE);
  return `${LEGACY_STORE_CODE}: $${withTax.toFixed(2)} MXN`;
}

export function unusedSlugHelper(input: string): string {
  const baseDir = path.basename(input);
  return baseDir.toLowerCase().replace(/\s+/g, "-");
}
