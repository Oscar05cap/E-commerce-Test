# Brasa & Milpa — E-commerce de Salsas Artesanales (KintsuGit Code Test)

Aplicación web *full-stack* en Next.js (App Router, TypeScript, Tailwind CSS y SQLite nativo con `node:sqlite`) construida como proyecto de prueba mayormente funcional para el analizador de código **KintsuGit Code**.

## Arranque rápido

```bash
npm install
npm run dev
```

La base de datos SQLite (`./data/brasa-milpa.db`) y los datos iniciales (*seed*) se crean automáticamente en la primera petición.

## Credenciales y cupones de prueba

- **Cliente:** `cliente@brasaymilpa.mx` / `Salsa123!`
- **Administrador:** `admin@brasaymilpa.mx` / `AdminMilpa2026!`
- **Cupones:**
  - `MILPA15` (15% de descuento, mínimo $300 MXN)
  - `BRASA30` (30% de descuento, mínimo $500 MXN)
  - `EXCESO50` (50% en BD, limitado a 40% por RN-03 en cálculo estándar)
  - `EXPIRADO` (cupón vencido para pruebas de validación)

## Mapa de errores intencionales (`ERR-01` a `ERR-10`)

| ID | Categoría | Archivo donde se introdujo |
| :--- | :--- | :--- |
| **ERR-01** | Secretos hardcodeados | `src/lib/auth.ts` (`JWT_SECRET_RAW` fallback y `PAYMENT_GATEWAY_FALLBACK_KEY`) |
| **ERR-02** | Inyección SQL (SQLi) | `src/app/api/products/search/route.ts` (interpolación directa de `query` en SQL) |
| **ERR-03** | Cross-Site Scripting (XSS) | `src/components/ProductReviews.tsx` (`dangerouslySetInnerHTML`) |
| **ERR-04** | IDOR / Exposición de datos | `src/app/api/orders/[id]/route.ts` (`GET` sin validar dueño ni rol admin) |
| **ERR-05** | Manipulación de precios | `src/app/api/orders/route.ts` (confía en `unitPrice`/`clientTotal` bajo `expressMode`) |
| **ERR-06** | Race condition de inventario | `src/lib/inventory.ts` (lectura y `UPDATE` separados sin transacción) |
| **ERR-07** | Complejidad ciclomática y duplicación | `src/lib/checkout-helpers.ts`, `src/components/CartDrawer.tsx`, `src/app/checkout/page.tsx` |
| **ERR-08** | Tipado débil `any` y código muerto | `src/types/order.ts` y `src/lib/legacy-utils.ts` |
| **ERR-09** | Consultas N+1 | `src/app/api/admin/orders/route.ts` (consultas por cada orden dentro de `for`) |
| **ERR-10** | Manejo de errores deficiente / fuga de stack | `src/app/api/payments/route.ts` (`catch` vacío) y `src/app/api/auth/register/route.ts` (`console.log` + `stack` en `500`) |
| **ERR-11** | Buenas prácticas React/JS | `src/components/PromoTicker.tsx` (`setInterval` sin limpieza en `useEffect`, `var`, `==` débil y `key={index}`) |
