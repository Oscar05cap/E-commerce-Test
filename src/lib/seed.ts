import bcrypt from "bcryptjs";
import type { DatabaseSync } from "node:sqlite";

export function seedDatabase(db: DatabaseSync): void {
  const row = db
    .prepare("SELECT COUNT(*) as count FROM products")
    .get() as { count: number };

  if (row.count > 0) {
    return;
  }

  const customerHash = bcrypt.hashSync("Salsa123!", 10);
  const adminHash = bcrypt.hashSync("AdminMilpa2026!", 10);

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, phone, default_address)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const customerRes = insertUser.run(
    "Mateo Villalobos",
    "cliente@brasaymilpa.mx",
    customerHash,
    "customer",
    "55-4190-8821",
    "Calle Colima 184, Col. Roma Norte, Cuauhtémoc, 06700 CDMX"
  );
  insertUser.run(
    "Elena Mondragón",
    "admin@brasaymilpa.mx",
    adminHash,
    "admin",
    "55-8012-3300",
    "Taller Brasa & Milpa, Av. Universidad 912, CDMX"
  );

  const products = [
    {
      slug: "macha-oaxaquena-ajonjoli",
      name: "Salsa Macha de Ajonjolí & Chile de Árbol",
      description:
        "Tostado lento en comal de barro con aceite de oliva prensado en frío, semillas de ajonjolí dorado, cacahuate mixteco y chile de árbol seco.",
      price: 185,
      image_url: "/images/salsas/macha-ajonjoli.jpg",
      spice_level: 4,
      volume_ml: 210,
      category: "Macha",
      stock: 18,
      ingredients:
        "Aceite de oliva extra virgen, chile de árbol seco, ajonjolí tostado, cacahuate, ajo confitado, sal de mar de Colima.",
      allergens: "Contiene cacahuate y ajonjolí.",
      nutrition_json: JSON.stringify({
        porcion: "15 ml (1 cda)",
        calorias: "95 kcal",
        grasas: "9.8 g",
        sodio: "110 mg",
        carbohidratos: "1.2 g",
      }),
    },
    {
      slug: "habanero-ceniza-yucatan",
      name: "Habanero Negro Tatemado de Yucatán",
      description:
        "Chiles habaneros asados al carbón de mezquite hasta lograr un tono obsidiana profundo, equilibrados con naranja agria y cebolla morada.",
      price: 195,
      image_url: "/images/salsas/habanero-ceniza.jpg",
      spice_level: 5,
      volume_ml: 180,
      category: "Habanero",
      stock: 4, // Alerta de inventario bajo (RN-06: <= 5)
      ingredients:
        "Chile habanero tatemado, jugo de naranja agria, cebolla morada asada, ajo, vinagre de manzana orgánico, sal de mar.",
      allergens: "Libre de alérgenos comunes.",
      nutrition_json: JSON.stringify({
        porcion: "15 ml (1 cda)",
        calorias: "14 kcal",
        grasas: "0.2 g",
        sodio: "135 mg",
        carbohidratos: "2.8 g",
      }),
    },
    {
      slug: "chipotle-meco-piloncillo",
      name: "Chipotle Meco con Piloncillo y Cacao",
      description:
        "Ahumado artesanal en madera de encino con notas dulces de piloncillo veracruzano y un toque de cacao criollo molido en metate.",
      price: 175,
      image_url: "/images/salsas/chipotle-cacao.jpg",
      spice_level: 3,
      volume_ml: 220,
      category: "Chipotle",
      stock: 22,
      ingredients:
        "Chile chipotle meco, jitomate guaje asado, piloncillo, cacao criollo, vinagre de caña, orégano de monte, sal.",
      allergens: "Puede contener trazas de cacao.",
      nutrition_json: JSON.stringify({
        porcion: "15 ml (1 cda)",
        calorias: "28 kcal",
        grasas: "0.4 g",
        sodio: "120 mg",
        carbohidratos: "5.4 g",
      }),
    },
    {
      slug: "tatemada-molcajete-serrano",
      name: "Tatemada de Molcajete & Tomate Verde",
      description:
        "Textura rústica martajada en piedra volcánica con tomatillo milpero, chile serrano al comal, cilantro criollo y ajo asado.",
      price: 155,
      image_url: "/images/salsas/tatemada-serrano.jpg",
      spice_level: 2,
      volume_ml: 250,
      category: "Tatemada",
      stock: 25,
      ingredients:
        "Tomatillo milpero, chile serrano, cebolla blanca asada, ajo, cilantro fresco, jugo de limón, sal de mar.",
      allergens: "Libre de alérgenos comunes.",
      nutrition_json: JSON.stringify({
        porcion: "15 ml (1 cda)",
        calorias: "10 kcal",
        grasas: "0.1 g",
        sodio: "140 mg",
        carbohidratos: "1.9 g",
      }),
    },
    {
      slug: "macha-morita-arandano",
      name: "Salsa Macha de Chile Morita & Arándano",
      description:
        "Frutal, ahumada y crujiente: mezcla de chile morita hidratado en aceite tibio con arándanos deshidratados y pepita de calabaza.",
      price: 210,
      image_url: "/images/salsas/macha-morita.jpg",
      spice_level: 3,
      volume_ml: 210,
      category: "Macha",
      stock: 3, // Alerta de inventario bajo (RN-06)
      ingredients:
        "Aceite de girasol alto oleico, chile morita, arándano deshidratado, pepita de calabaza, almendra fileteada, sal.",
      allergens: "Contiene almendra y semillas.",
      nutrition_json: JSON.stringify({
        porcion: "15 ml (1 cda)",
        calorias: "92 kcal",
        grasas: "8.9 g",
        sodio: "98 mg",
        carbohidratos: "2.6 g",
      }),
    },
    {
      slug: "habanero-mango-ataulfo",
      name: "Habanero Dorado & Mango Ataulfo",
      description:
        "Equilibrio tropical entre el dulzor del mango Ataulfo de Chiapas y el picor floral del habanero amarillo recién cosechado.",
      price: 180,
      image_url: "/images/salsas/habanero-mango.jpg",
      spice_level: 4,
      volume_ml: 200,
      category: "Habanero",
      stock: 14,
      ingredients:
        "Mango Ataulfo, chile habanero amarillo, vinagre blanco de arroz, cúrcuma fresca, ajo, sal de mar.",
      allergens: "Libre de alérgenos comunes.",
      nutrition_json: JSON.stringify({
        porcion: "15 ml (1 cda)",
        calorias: "22 kcal",
        grasas: "0.1 g",
        sodio: "115 mg",
        carbohidratos: "4.9 g",
      }),
    },
    {
      slug: "tatemada-suave-pasilla",
      name: "Tatemada Suave de Chile Pasilla & Miel de Agave",
      description:
        "Pensada para todos los paladares: notas terrosas de chile pasilla tostado con jitomate rostizado y miel de agave azul.",
      price: 160,
      image_url: "/images/salsas/tatemada-pasilla.jpg",
      spice_level: 1,
      volume_ml: 240,
      category: "Tatemada",
      stock: 19,
      ingredients:
        "Jitomate saladet rostizado, chile pasilla, miel de agave azul, cebolla caramelizada, comino, sal de mar.",
      allergens: "Libre de alérgenos comunes.",
      nutrition_json: JSON.stringify({
        porcion: "15 ml (1 cda)",
        calorias: "18 kcal",
        grasas: "0.2 g",
        sodio: "125 mg",
        carbohidratos: "3.7 g",
      }),
    },
    {
      slug: "caja-degustacion-comal",
      name: "Caja Degustación del Comal (4 Salsas)",
      description:
        "Selección curada con nuestras cuatro recetas emblemáticas en presentación degustación: Macha Clásica, Habanero Negro, Chipotle Cacao y Tatemada Verde.",
      price: 620,
      image_url: "/images/salsas/paquete-comal.jpg",
      spice_level: 4,
      volume_ml: 480,
      category: "Paquete",
      stock: 5, // Alerta de inventario bajo (RN-06)
      ingredients:
        "Incluye 4 frascos de 120 ml de la colección permanente Brasa & Milpa.",
      allergens: "Contiene cacahuate, ajonjolí y trazas de cacao.",
      nutrition_json: JSON.stringify({
        porcion: "15 ml (1 cda)",
        calorias: "45 kcal promedio",
        grasas: "3.2 g",
        sodio: "118 mg",
        carbohidratos: "2.9 g",
      }),
    },
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, name, description, price, image_url, spice_level, volume_ml,
      category, stock, ingredients, allergens, nutrition_json, active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const productIds: number[] = [];
  for (const p of products) {
    const res = insertProduct.run(
      p.slug,
      p.name,
      p.description,
      p.price,
      p.image_url,
      p.spice_level,
      p.volume_ml,
      p.category,
      p.stock,
      p.ingredients,
      p.allergens,
      p.nutrition_json
    );
    productIds.push(Number(res.lastInsertRowid));
  }

  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, user_id, author_name, rating, comment, verified)
    VALUES (?, ?, ?, ?, ?, 1)
  `);

  insertReview.run(
    productIds[0],
    Number(customerRes.lastInsertRowid),
    "Mateo Villalobos",
    5,
    "El ajonjolí queda súper crujiente y el picor es perfecto para tacos de rib eye o huevo estrellado."
  );
  insertReview.run(
    productIds[0],
    null,
    "Sofía Castellanos",
    5,
    "Se nota el aceite de oliva de buena calidad, nada grasosa y con mucho aroma a ajo confitado."
  );
  insertReview.run(
    productIds[1],
    null,
    "Diego Arredondo",
    5,
    "Pica en serio pero no tapa el sabor ahumado del habanero. Con cochinita es obligatoria."
  );
  insertReview.run(
    productIds[2],
    null,
    "Valeria Orozco",
    4,
    "El toque de cacao y piloncillo la hace única para costillas o quesadillas de chicharrón."
  );

  const insertCoupon = db.prepare(`
    INSERT INTO coupons (code, discount_percent, min_purchase, expires_at, active)
    VALUES (?, ?, ?, ?, 1)
  `);
  insertCoupon.run("MILPA15", 15, 300, "2027-12-31T23:59:59Z");
  insertCoupon.run("BRASA30", 30, 500, "2027-12-31T23:59:59Z");
  insertCoupon.run("EXCESO50", 50, 200, "2027-12-31T23:59:59Z");
  insertCoupon.run("EXPIRADO", 20, 100, "2024-01-01T00:00:00Z");

  // Pedido histórico de ejemplo para reportes y vista de historial
  const orderRes = db
    .prepare(
      `INSERT INTO orders (
        folio, user_id, customer_name, customer_email, shipping_address,
        payment_method, subtotal, discount, shipping_cost, total, coupon_code, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      "BM-2026-1001",
      Number(customerRes.lastInsertRowid),
      "Mateo Villalobos",
      "cliente@brasaymilpa.mx",
      "Calle Colima 184, Col. Roma Norte, Cuauhtémoc, 06700 CDMX",
      "tarjeta",
      620,
      0,
      0,
      620,
      null,
      "entregado"
    );

  db.prepare(
    `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    Number(orderRes.lastInsertRowid),
    productIds[7],
    "Caja Degustación del Comal (4 Salsas)",
    1,
    620
  );
}
