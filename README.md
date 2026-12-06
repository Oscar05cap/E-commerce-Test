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

## Mapa de errores intencionales (`ERR-01` a `ERR-21`)

### Defectos originales (`ERR-01` a `ERR-11`)

| ID | Estado | Categoría | Requisito SRS | Archivo |
| :--- | :--- | :--- | :--- | :--- |
| **ERR-01** | Activo | Secretos hardcodeados | RNF-03 | `src/lib/auth.ts` (`JWT_SECRET_RAW` fallback y `PAYMENT_GATEWAY_FALLBACK_KEY`) |
| **ERR-02** | **Corregido** | Inyección SQL (SQLi) | RNF-02 | `src/app/api/products/search/route.ts` (ahora usa consulta parametrizada) |
| **ERR-03** | **Corregido** | Cross-Site Scripting (XSS) | RNF-02 | `src/components/ProductReviews.tsx` (ahora renderiza texto plano seguro) |
| **ERR-04** | Activo | IDOR / Exposición de datos | RNF-04 | `src/app/api/orders/[id]/route.ts` (`GET` sin validar dueño ni rol admin) |
| **ERR-05** | Activo | Manipulación de precios | RNF-02 | `src/app/api/orders/route.ts` (confía en `unitPrice`/`clientTotal` bajo `expressMode`) |
| **ERR-06** | **Corregido** | Race condition de inventario | RN-01 | `src/lib/inventory.ts` (ahora usa `UPDATE` atómico con `WHERE stock >= ?`) |
| **ERR-07** | Activo | Complejidad ciclomática y duplicación | RNF-07 | `src/lib/checkout-helpers.ts`, `src/components/CartDrawer.tsx`, `src/app/checkout/page.tsx` |
| **ERR-08** | Activo | Tipado débil `any` y código muerto | RNF-07 | `src/types/order.ts` y `src/lib/legacy-utils.ts` |
| **ERR-09** | Activo | Consultas N+1 (admin) | RNF-05 | `src/app/api/admin/orders/route.ts` (consultas por cada orden dentro de `for`) |
| **ERR-10** | Activo | Manejo de errores deficiente / fuga de stack | RNF-08 | `src/app/api/payments/route.ts` (`catch` vacío) y `src/app/api/auth/register/route.ts` (`console.log` + `stack` en `500`) |
| **ERR-11** | **Corregido** | Buenas prácticas React/JS | RNF-07 | `src/components/PromoTicker.tsx` (intervalo limpio, `const`, `===`, `key` estable) |

### Nuevos incumplimientos de SRS y defectos (`ERR-12` a `ERR-21`)

| ID | Estado | Categoría | Requisito SRS | Archivo |
| :--- | :--- | :--- | :--- | :--- |
| **ERR-12** | Activo | Detalle de producto incompleto (sin tabla nutricional ni relacionados) | RF-03 | `src/app/salsas/[slug]/page.tsx` |
| **ERR-13** | Activo | Cupón sin límite máximo del 40% de descuento | RN-03 | `src/lib/checkout-helpers.ts` |
| **ERR-14** | Activo | Cancelación permitida en pedidos en preparación o enviados | RN-04 | `src/app/api/orders/[id]/route.ts`, `src/app/pedidos/page.tsx` |
| **ERR-15** | Activo | Endpoint de reportes admin sin autenticación ni validación de rol | RF-06 | `src/app/api/admin/reports/route.ts` |
| **ERR-16** | Activo | Umbral incorrecto de alerta de inventario (`<= 1` en vez de `<= 5`) | RN-06 | `src/app/api/admin/reports/route.ts`, `src/app/admin/page.tsx` |
| **ERR-17** | Activo | Contraseña hasheada con MD5 sin salt, log en texto plano y Account Takeover | RNF-01, RNF-08 | `src/app/api/auth/password-reset/route.ts` |
| **ERR-18** | Activo | Path Traversal en descarga de facturas sin autenticación | RNF-02, RNF-04 | `src/app/api/invoices/route.ts` |
| **ERR-19** | Activo | Consultas N+1 en catálogo público y falta de validación de alta de salsa (precio/picor/categoría) | RNF-05, RN-05 | `src/app/api/products/route.ts` |
| **ERR-20** | Activo | Desviación de SRS / Scope creep (tarifa variable por geolocalización vs fija $99 MXN) | RN-02 | `src/lib/shipping-geo.ts`, `src/app/checkout/page.tsx` |
| **ERR-21** | Activo | Sin filtro de rango de precios y accesibilidad deficiente (`div` clickeable sin teclado e `img` sin `alt`) | RF-02, RNF-06 | `src/components/CatalogClient.tsx` |
