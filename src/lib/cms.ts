import { categories as seedCategories, products as seedProducts } from "@/data/products";
import { getSql, withTransaction } from "@/lib/db";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import {
  assertAdminStatusTransition,
  isFulfillmentLocked,
} from "@/lib/order-status";
import { getAvailableStock, sumVariantStock, type VariantStock } from "@/lib/stock";
import type { Category, Product, ProductBadge } from "@/types";

export type StoreOrderItem = {
  productId: string;
  name: string;
  quantity: number;
  priceCents: number;
  size?: string;
  color?: string;
  imageUrl?: string;
};

function resolveProductImage(product: Product, color?: string) {
  if (color && product.colorImages?.[color]?.[0]) {
    return product.colorImages[color][0];
  }
  return product.images?.[0] ?? "";
}

export type CreateStoreOrderInput = {
  id: string;
  status: string;
  customerId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingCents: number;
  shippingCep?: string | null;
  subtotalCents: number;
  discountCents?: number;
  couponCode?: string | null;
  totalCents: number;
  paymentMethod?: string | null;
  paymentId?: string | null;
  items: StoreOrderItem[];
  notes?: string | null;
  trackingCode?: string | null;
};

export type Banner = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  image: string;
  position: string;
  sortOrder: number;
  active: boolean;
};

export type AdminOrder = {
  id: string;
  status: string;
  customerId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingCents: number;
  shippingCep: string | null;
  subtotalCents: number;
  discountCents: number;
  couponCode: string | null;
  totalCents: number;
  paymentMethod: string | null;
  paymentId: string | null;
  items: unknown;
  notes: string | null;
  trackingCode: string | null;
  createdAt: string;
};

function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    description: String(row.description ?? ""),
    priceCents: Number(row.price_cents),
    compareAtCents: row.compare_at_cents != null ? Number(row.compare_at_cents) : undefined,
    category: row.category as Product["category"],
    badge: (row.badge as ProductBadge | null) ?? undefined,
    featured: Boolean(row.featured),
    images: (row.images as string[]) ?? [],
    colorImages: (row.color_images as Record<string, string[]> | null) ?? undefined,
    colorHexes: (row.color_hexes as Record<string, string> | null) ?? undefined,
    colors: (row.colors as string[] | null) ?? undefined,
    sizes: (row.sizes as string[] | null) ?? undefined,
    stock: row.stock != null ? Number(row.stock) : 0,
    colorStock: (row.color_stock as Record<string, number> | null) ?? undefined,
    variantStock:
      (row.variant_stock as Record<string, Record<string, number>> | null) ?? undefined,
  };
}

function mapCategory(row: Record<string, unknown>): Category {
  return {
    slug: row.slug as Category["slug"],
    name: String(row.name),
    description: String(row.description ?? ""),
    icon: row.icon as Category["icon"],
    image: String(row.image ?? ""),
  };
}

export async function seedCmsIfEmpty() {
  const sql = getSql();
  const [{ count }] = (await sql`SELECT COUNT(*)::int AS count FROM categories`) as Array<{
    count: number;
  }>;

  if (count > 0) return { seeded: false };

  for (const category of seedCategories) {
    await sql`
      INSERT INTO categories (slug, name, description, icon, image)
      VALUES (${category.slug}, ${category.name}, ${category.description}, ${category.icon}, ${category.image})
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  for (const product of seedProducts) {
    await sql`
      INSERT INTO products (
        id, slug, name, description, price_cents, compare_at_cents, category, badge, featured,
        images, color_images, color_hexes, colors, sizes, stock, color_stock, variant_stock
      )
      VALUES (
        ${product.id},
        ${product.slug},
        ${product.name},
        ${product.description},
        ${product.priceCents},
        ${product.compareAtCents ?? null},
        ${product.category},
        ${product.badge ?? null},
        ${product.featured ?? false},
        ${JSON.stringify(product.images)}::jsonb,
        ${product.colorImages ? JSON.stringify(product.colorImages) : null}::jsonb,
        ${product.colorHexes ? JSON.stringify(product.colorHexes) : null}::jsonb,
        ${product.colors ? JSON.stringify(product.colors) : null}::jsonb,
        ${product.sizes ? JSON.stringify(product.sizes) : null}::jsonb,
        ${product.stock ?? 10},
        ${product.colorStock ? JSON.stringify(product.colorStock) : null}::jsonb,
        ${product.variantStock ? JSON.stringify(product.variantStock) : null}::jsonb
      )
      ON CONFLICT (id) DO NOTHING
    `;
  }

  const banners = [
    {
      id: "1",
      eyebrow: "Bia Flor · Curitiba",
      title: "Moda íntima & pijamas com carinho",
      subtitle: "Peças fofas e confortáveis para você se sentir incrível no dia a dia.",
      cta: "Ver coleção",
      href: "/produtos",
      image: "/instagram/post-8.jpg",
      position: "object-[center_20%]",
      sortOrder: 1,
    },
    {
      id: "2",
      eyebrow: "Pijamas",
      title: "Pijamas divertidos para relaxar",
      subtitle: "Conjuntos leves, macios e cheios de personalidade para as suas noites.",
      cta: "Ver pijamas",
      href: "/categoria/pijamas",
      image: "/instagram/post-1.jpg",
      position: "object-[center_15%]",
      sortOrder: 2,
    },
    {
      id: "3",
      eyebrow: "Novidades",
      title: "Delicadeza em cada detalhe",
      subtitle: "Conjuntos românticos com acabamento especial e muito conforto.",
      cta: "Ver novidades",
      href: "/produtos?badge=Novidade",
      image: "/instagram/post-5.jpg",
      position: "object-center",
      sortOrder: 3,
    },
  ];

  for (const banner of banners) {
    await sql`
      INSERT INTO banners (id, eyebrow, title, subtitle, cta, href, image, position, sort_order, active)
      VALUES (
        ${banner.id}, ${banner.eyebrow}, ${banner.title}, ${banner.subtitle}, ${banner.cta},
        ${banner.href}, ${banner.image}, ${banner.position}, ${banner.sortOrder}, true
      )
      ON CONFLICT (id) DO NOTHING
    `;
  }

  await seedMediaLibrary();
  revalidateCatalog();

  return { seeded: true };
}

export async function seedMediaLibrary() {
  const sql = getSql();
  const [{ count }] = (await sql`SELECT COUNT(*)::int AS count FROM media`) as Array<{
    count: number;
  }>;
  if (count > 0) return { seeded: false };

  for (let i = 1; i <= 11; i += 1) {
    const url = `/instagram/post-${i}.jpg`;
    await sql`
      INSERT INTO media (id, url, alt)
      VALUES (${`media-post-${i}`}, ${url}, ${`Foto da loja ${i}`})
      ON CONFLICT (id) DO NOTHING
    `;
  }
  return { seeded: true };
}

export async function listCategories() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM categories ORDER BY name ASC`;
  return rows.map((row) => mapCategory(row as Record<string, unknown>));
}

export async function upsertCategory(category: Category) {
  const sql = getSql();
  await sql`
    INSERT INTO categories (slug, name, description, icon, image)
    VALUES (${category.slug}, ${category.name}, ${category.description}, ${category.icon}, ${category.image})
    ON CONFLICT (slug) DO UPDATE SET
      name = EXCLUDED.name,
      description = EXCLUDED.description,
      icon = EXCLUDED.icon,
      image = EXCLUDED.image
  `;
  revalidateCatalog();
}

export async function deleteCategory(slug: string) {
  const sql = getSql();
  await sql`DELETE FROM categories WHERE slug = ${slug}`;
  revalidateCatalog();
}

export async function listProducts() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM products ORDER BY updated_at DESC`;
  return rows.map((row) => mapProduct(row as Record<string, unknown>));
}

export async function getProductBySlug(slug: string) {
  const sql = getSql();
  const rows = await sql`SELECT * FROM products WHERE slug = ${slug} LIMIT 1`;
  if (!rows[0]) return null;
  return mapProduct(rows[0] as Record<string, unknown>);
}

export async function getProductById(id: string) {
  const sql = getSql();
  const rows = await sql`SELECT * FROM products WHERE id = ${id} LIMIT 1`;
  if (!rows[0]) return null;
  return mapProduct(rows[0] as Record<string, unknown>);
}

export async function getProductsByCategory(category: string) {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM products
    WHERE category = ${category}
    ORDER BY updated_at DESC
  `;
  return rows.map((row) => mapProduct(row as Record<string, unknown>));
}

function safeLimit(limit: number) {
  return Math.min(50, Math.max(1, Math.floor(Number(limit) || 8)));
}

export async function getFeaturedProducts(limit = 8) {
  limit = safeLimit(limit);
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM products
    WHERE featured = true
    ORDER BY updated_at DESC
    LIMIT ${limit}
  `;
  return rows.map((row) => mapProduct(row as Record<string, unknown>));
}

export async function getRelatedProducts(
  slug: string,
  category: string,
  limit = 8,
) {
  limit = safeLimit(limit);
  const sql = getSql();
  const sameCategory = await sql`
    SELECT * FROM products
    WHERE category = ${category} AND slug <> ${slug}
    ORDER BY updated_at DESC
    LIMIT ${limit}
  `;
  const mapped = sameCategory.map((row) => mapProduct(row as Record<string, unknown>));
  if (mapped.length >= limit) return mapped.slice(0, limit);

  const others = await sql`
    SELECT * FROM products
    WHERE slug <> ${slug} AND category <> ${category}
    ORDER BY updated_at DESC
    LIMIT ${limit - mapped.length}
  `;
  return [
    ...mapped,
    ...others.map((row) => mapProduct(row as Record<string, unknown>)),
  ].slice(0, limit);
}

export async function getCollectionProducts(limit = 8) {
  limit = safeLimit(limit);
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM products
    ORDER BY updated_at DESC
    LIMIT ${limit}
  `;
  return rows.map((row) => mapProduct(row as Record<string, unknown>));
}

export async function upsertProduct(product: Product) {
  const sql = getSql();
  await sql`
    INSERT INTO products (
      id, slug, name, description, price_cents, compare_at_cents, category, badge, featured,
      images, color_images, color_hexes, colors, sizes, stock, color_stock, variant_stock, updated_at
    )
    VALUES (
      ${product.id},
      ${product.slug},
      ${product.name},
      ${product.description},
      ${product.priceCents},
      ${product.compareAtCents ?? null},
      ${product.category},
      ${product.badge ?? null},
      ${product.featured ?? false},
      ${JSON.stringify(product.images)}::jsonb,
      ${product.colorImages ? JSON.stringify(product.colorImages) : null}::jsonb,
      ${product.colorHexes ? JSON.stringify(product.colorHexes) : null}::jsonb,
      ${product.colors ? JSON.stringify(product.colors) : null}::jsonb,
      ${product.sizes ? JSON.stringify(product.sizes) : null}::jsonb,
      ${product.stock ?? 0},
      ${product.colorStock ? JSON.stringify(product.colorStock) : null}::jsonb,
      ${product.variantStock ? JSON.stringify(product.variantStock) : null}::jsonb,
      now()
    )
    ON CONFLICT (id) DO UPDATE SET
      slug = EXCLUDED.slug,
      name = EXCLUDED.name,
      description = EXCLUDED.description,
      price_cents = EXCLUDED.price_cents,
      compare_at_cents = EXCLUDED.compare_at_cents,
      category = EXCLUDED.category,
      badge = EXCLUDED.badge,
      featured = EXCLUDED.featured,
      images = EXCLUDED.images,
      color_images = EXCLUDED.color_images,
      color_hexes = EXCLUDED.color_hexes,
      colors = EXCLUDED.colors,
      sizes = EXCLUDED.sizes,
      stock = EXCLUDED.stock,
      color_stock = EXCLUDED.color_stock,
      variant_stock = EXCLUDED.variant_stock,
      updated_at = now()
  `;
  revalidateCatalog();
}

export async function deleteProduct(id: string) {
  const sql = getSql();
  await sql`DELETE FROM products WHERE id = ${id}`;
  revalidateCatalog();
}

export async function listBanners() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM banners ORDER BY sort_order ASC, id ASC`;
  return rows.map((row) => {
    const item = row as Record<string, unknown>;
    return {
      id: String(item.id),
      eyebrow: String(item.eyebrow ?? ""),
      title: String(item.title),
      subtitle: String(item.subtitle ?? ""),
      cta: String(item.cta ?? "Ver coleção"),
      href: String(item.href ?? "/produtos"),
      image: String(item.image),
      position: String(item.position ?? "object-center"),
      sortOrder: Number(item.sort_order ?? 0),
      active: Boolean(item.active),
    } satisfies Banner;
  });
}

export async function upsertBanner(banner: Banner) {
  const sql = getSql();
  await sql`
    INSERT INTO banners (id, eyebrow, title, subtitle, cta, href, image, position, sort_order, active)
    VALUES (
      ${banner.id}, ${banner.eyebrow}, ${banner.title}, ${banner.subtitle}, ${banner.cta},
      ${banner.href}, ${banner.image}, ${banner.position}, ${banner.sortOrder}, ${banner.active}
    )
    ON CONFLICT (id) DO UPDATE SET
      eyebrow = EXCLUDED.eyebrow,
      title = EXCLUDED.title,
      subtitle = EXCLUDED.subtitle,
      cta = EXCLUDED.cta,
      href = EXCLUDED.href,
      image = EXCLUDED.image,
      position = EXCLUDED.position,
      sort_order = EXCLUDED.sort_order,
      active = EXCLUDED.active
  `;
}

export async function deleteBanner(id: string) {
  const sql = getSql();
  await sql`DELETE FROM banners WHERE id = ${id}`;
}

export function mapOrder(row: Record<string, unknown>): AdminOrder {
  return {
    id: String(row.id),
    status: String(row.status),
    customerId: (row.customer_id as string | null) ?? null,
    customerName: String(row.customer_name ?? ""),
    customerEmail: String(row.customer_email ?? ""),
    customerPhone: String(row.customer_phone ?? ""),
    shippingCents: Number(row.shipping_cents ?? 0),
    shippingCep: (row.shipping_cep as string | null) ?? null,
    subtotalCents: Number(row.subtotal_cents ?? 0),
    discountCents: Number(row.discount_cents ?? 0),
    couponCode: (row.coupon_code as string | null) ?? null,
    totalCents: Number(row.total_cents ?? 0),
    paymentMethod: (row.payment_method as string | null) ?? null,
    paymentId: (row.payment_id as string | null) ?? null,
    items: row.items,
    notes: (row.notes as string | null) ?? null,
    trackingCode: (row.tracking_code as string | null) ?? null,
    createdAt: String(row.created_at),
  };
}

let orderColumnsReady: Promise<void> | null = null;

async function ensureOrderExtraColumns() {
  if (!orderColumnsReady) {
    orderColumnsReady = (async () => {
      const sql = getSql();
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_cents integer NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_code text`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_code text`;
    })().catch((error) => {
      orderColumnsReady = null;
      throw error;
    });
  }
  await orderColumnsReady;
}

export async function listOrders() {
  const sql = getSql();
  const rows = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
  return rows.map((row) => mapOrder(row as Record<string, unknown>));
}

export async function getOrderById(id: string) {
  const sql = getSql();
  const rows = await sql`SELECT * FROM orders WHERE id = ${id} LIMIT 1`;
  if (!rows[0]) return null;
  return mapOrder(rows[0] as Record<string, unknown>);
}

export async function getOrderByPaymentId(paymentId: string) {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM orders
    WHERE payment_id = ${paymentId} OR id = ${paymentId}
    LIMIT 1
  `;
  if (!rows[0]) return null;
  return mapOrder(rows[0] as Record<string, unknown>);
}

export async function createStoreOrder(input: CreateStoreOrderInput) {
  await ensureOrderExtraColumns();
  const sql = getSql();
  await sql`
    INSERT INTO orders (
      id, status, customer_id, customer_name, customer_email, customer_phone,
      shipping_cents, shipping_cep, subtotal_cents, discount_cents, coupon_code,
      total_cents, payment_method, payment_id, items, notes, tracking_code,
      created_at, updated_at
    )
    VALUES (
      ${input.id},
      ${input.status},
      ${input.customerId ?? null},
      ${input.customerName},
      ${input.customerEmail},
      ${input.customerPhone ?? ""},
      ${input.shippingCents},
      ${input.shippingCep ?? null},
      ${input.subtotalCents},
      ${Math.max(0, Math.floor(input.discountCents ?? 0))},
      ${input.couponCode ?? null},
      ${input.totalCents},
      ${input.paymentMethod ?? null},
      ${input.paymentId ?? null},
      ${JSON.stringify(input.items)}::jsonb,
      ${input.notes ?? null},
      ${input.trackingCode ?? null},
      now(),
      now()
    )
    ON CONFLICT (id) DO UPDATE SET
      customer_id = COALESCE(EXCLUDED.customer_id, orders.customer_id),
      payment_id = COALESCE(EXCLUDED.payment_id, orders.payment_id),
      payment_method = COALESCE(EXCLUDED.payment_method, orders.payment_method),
      discount_cents = EXCLUDED.discount_cents,
      coupon_code = EXCLUDED.coupon_code,
      total_cents = EXCLUDED.total_cents,
      updated_at = now()
    WHERE orders.status = 'pending'
  `;
  return getOrderById(input.id);
}

export async function listOrdersByCustomer(input: {
  customerId: string;
  email: string;
  emailVerified?: boolean;
}) {
  const sql = getSql();
  const rows = input.emailVerified
    ? await sql`
        SELECT * FROM orders
        WHERE customer_id = ${input.customerId}
           OR (
             customer_id IS NULL
             AND lower(customer_email) = lower(${input.email})
           )
        ORDER BY created_at DESC
      `
    : await sql`
        SELECT * FROM orders
        WHERE customer_id = ${input.customerId}
        ORDER BY created_at DESC
      `;
  return enrichOrderItemsWithImages(
    rows.map((row) => mapOrder(row as Record<string, unknown>)),
  );
}

export async function getCustomerCart(customerId: string) {
  const sql = getSql();
  const rows = await sql`
    SELECT cart_json FROM customers WHERE id = ${customerId} LIMIT 1
  `;
  const raw = rows[0] as { cart_json?: unknown } | undefined;
  return Array.isArray(raw?.cart_json) ? raw.cart_json : [];
}

function sanitizeStoredItems(items: unknown[], limit: number) {
  return items.slice(0, limit).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    const productId = String(row.productId ?? "").slice(0, 80);
    const name = String(row.name ?? "").slice(0, 120);
    if (!productId || !name) return [];
    return [
      {
        productId,
        slug: String(row.slug ?? "").slice(0, 120),
        name,
        priceCents: Math.max(0, Math.floor(Number(row.priceCents) || 0)),
        imageUrl: String(row.imageUrl ?? "").slice(0, 300),
        size: row.size ? String(row.size).slice(0, 20) : undefined,
        color: row.color ? String(row.color).slice(0, 40) : undefined,
        quantity: Math.min(20, Math.max(1, Math.floor(Number(row.quantity) || 1))),
      },
    ];
  });
}

export async function saveCustomerCart(customerId: string, items: unknown[]) {
  const sql = getSql();
  const safeItems = sanitizeStoredItems(items, 30);
  await sql`
    UPDATE customers
    SET cart_json = ${JSON.stringify(safeItems)}::jsonb, updated_at = now()
    WHERE id = ${customerId}
  `;
}

export async function getCustomerFavorites(customerId: string) {
  const sql = getSql();
  await sql`
    ALTER TABLE customers
    ADD COLUMN IF NOT EXISTS favorites_json jsonb NOT NULL DEFAULT '[]'::jsonb
  `;
  const rows = await sql`
    SELECT favorites_json FROM customers WHERE id = ${customerId} LIMIT 1
  `;
  const raw = rows[0] as { favorites_json?: unknown } | undefined;
  return Array.isArray(raw?.favorites_json) ? raw.favorites_json : [];
}

export async function saveCustomerFavorites(customerId: string, items: unknown[]) {
  const sql = getSql();
  await sql`
    ALTER TABLE customers
    ADD COLUMN IF NOT EXISTS favorites_json jsonb NOT NULL DEFAULT '[]'::jsonb
  `;
  const safeItems = sanitizeStoredItems(items, 60);
  await sql`
    UPDATE customers
    SET favorites_json = ${JSON.stringify(safeItems)}::jsonb, updated_at = now()
    WHERE id = ${customerId}
  `;
}

async function decrementProductStock(
  productId: string,
  options: { color?: string; size?: string; quantity: number },
) {
  const product = await getProductById(productId);
  if (!product) return;

  const qty = Math.max(0, Math.floor(options.quantity));
  if (qty <= 0) return;

  const variantStock: VariantStock | undefined = product.variantStock
    ? structuredClone(product.variantStock)
    : undefined;
  const colorStock = product.colorStock
    ? structuredClone(product.colorStock)
    : undefined;
  let stock = Number(product.stock) || 0;

  if (variantStock && Object.keys(variantStock).length) {
    const colorKey =
      options.color && variantStock[options.color]
        ? options.color
        : variantStock["_"]
          ? "_"
          : options.color;

    if (colorKey && options.size && variantStock[colorKey]?.[options.size] != null) {
      variantStock[colorKey][options.size] = Math.max(
        0,
        Number(variantStock[colorKey][options.size]) - qty,
      );
    } else if (colorKey && variantStock[colorKey]) {
      const sizes = Object.keys(variantStock[colorKey]);
      if (sizes[0]) {
        variantStock[colorKey][sizes[0]] = Math.max(
          0,
          Number(variantStock[colorKey][sizes[0]]) - qty,
        );
      }
    }

    stock = sumVariantStock(variantStock);
    if (colorStock && colorKey && colorKey !== "_") {
      colorStock[colorKey] = Object.values(variantStock[colorKey] ?? {}).reduce(
        (sum, value) => sum + (Number(value) || 0),
        0,
      );
    }
  } else if (colorStock && options.color && options.color in colorStock) {
    colorStock[options.color] = Math.max(0, Number(colorStock[options.color]) - qty);
    stock = Object.values(colorStock).reduce((sum, value) => sum + (Number(value) || 0), 0);
  } else {
    stock = Math.max(0, stock - qty);
  }

  const sql = getSql();
  await sql`
    UPDATE products SET
      stock = ${stock},
      color_stock = ${colorStock ? JSON.stringify(colorStock) : null}::jsonb,
      variant_stock = ${variantStock ? JSON.stringify(variantStock) : null}::jsonb,
      updated_at = now()
    WHERE id = ${productId}
  `;
  revalidateCatalog();
}

export async function restoreProductStock(
  productId: string,
  options: { color?: string; size?: string; quantity: number },
) {
  const product = await getProductById(productId);
  if (!product) return;

  const qty = Math.max(0, Math.floor(options.quantity));
  if (qty <= 0) return;

  const variantStock: VariantStock | undefined = product.variantStock
    ? structuredClone(product.variantStock)
    : undefined;
  const colorStock = product.colorStock
    ? structuredClone(product.colorStock)
    : undefined;
  let stock = Number(product.stock) || 0;

  if (variantStock && Object.keys(variantStock).length) {
    const colorKey =
      options.color && variantStock[options.color]
        ? options.color
        : variantStock["_"]
          ? "_"
          : options.color;

    if (colorKey && options.size && variantStock[colorKey]?.[options.size] != null) {
      variantStock[colorKey][options.size] =
        Number(variantStock[colorKey][options.size]) + qty;
    } else if (colorKey && variantStock[colorKey]) {
      const sizes = Object.keys(variantStock[colorKey]);
      if (sizes[0]) {
        variantStock[colorKey][sizes[0]] =
          Number(variantStock[colorKey][sizes[0]]) + qty;
      }
    }

    stock = sumVariantStock(variantStock);
    if (colorStock && colorKey && colorKey !== "_") {
      colorStock[colorKey] = Object.values(variantStock[colorKey] ?? {}).reduce(
        (sum, value) => sum + (Number(value) || 0),
        0,
      );
    }
  } else if (colorStock && options.color && options.color in colorStock) {
    colorStock[options.color] = Number(colorStock[options.color]) + qty;
    stock = Object.values(colorStock).reduce((sum, value) => sum + (Number(value) || 0), 0);
  } else {
    stock = stock + qty;
  }

  const sql = getSql();
  await sql`
    UPDATE products SET
      stock = ${stock},
      color_stock = ${colorStock ? JSON.stringify(colorStock) : null}::jsonb,
      variant_stock = ${variantStock ? JSON.stringify(variantStock) : null}::jsonb,
      updated_at = now()
    WHERE id = ${productId}
  `;
  revalidateCatalog();
}

async function reverseApprovedPaymentIfNeeded(order: AdminOrder) {
  if (!order.paymentId) return;
  try {
    if (order.paymentId.startsWith("ORD")) {
      const { reverseMercadoPagoOrder } = await import("@/lib/mercadopago-orders");
      await reverseMercadoPagoOrder(order.paymentId);
      return;
    }
    const { summarizePayment, getRefundClient } = await import(
      "@/lib/mercadopago-admin"
    );
    const summary = await summarizePayment(order.paymentId);
    if (summary.status === "approved") {
      const { randomUUID } = await import("crypto");
      await getRefundClient().create({
        payment_id: order.paymentId,
        requestOptions: { idempotencyKey: randomUUID() },
      });
    }
  } catch (error) {
    console.error("[cms] reverse cancelled payment", order.id, error);
  }
}

/** Marca pedido como pago e baixa estoque uma única vez. Pedido cancelado não reabre. */
export async function markOrderPaid(lookupId: string) {
  const found =
    (await getOrderByPaymentId(lookupId)) ?? (await getOrderById(lookupId));
  if (!found) return null;

  const result = await withTransaction(async (client) => {
    const locked = await client.query(
      "SELECT * FROM orders WHERE id = $1 FOR UPDATE",
      [found.id],
    );
    if (!locked.rows[0]) return { order: null, becamePaid: false };
    const order = mapOrder(locked.rows[0] as Record<string, unknown>);

    if (order.status === "cancelled") {
      return { order, becamePaid: false, refundCancelled: true };
    }
    if (
      order.status === "paid" ||
      order.status === "shipped" ||
      order.status === "delivered"
    ) {
      return { order, becamePaid: false };
    }
    if (order.status !== "pending") {
      return { order, becamePaid: false };
    }

    await client.query(
      "UPDATE orders SET status = 'paid', updated_at = now() WHERE id = $1 AND status = 'pending'",
      [order.id],
    );

    const items = Array.isArray(order.items)
      ? (order.items as StoreOrderItem[])
      : typeof order.items === "string"
        ? (JSON.parse(order.items) as StoreOrderItem[])
        : [];
    for (const item of items) {
      if (!item?.productId) continue;
      await decrementProductStock(item.productId, {
        color: item.color,
        size: item.size,
        quantity: item.quantity,
      });
    }

    const updated = await client.query("SELECT * FROM orders WHERE id = $1", [
      order.id,
    ]);
    return {
      order: updated.rows[0]
        ? mapOrder(updated.rows[0] as Record<string, unknown>)
        : { ...order, status: "paid" },
      becamePaid: true,
    };
  });

  if ("refundCancelled" in result && result.refundCancelled && result.order) {
    await reverseApprovedPaymentIfNeeded(result.order);
    return getOrderById(result.order.id);
  }

  if (result.becamePaid && result.order) {
    try {
      const { sendOrderPaidEmail } = await import("@/lib/order-email");
      await sendOrderPaidEmail(result.order);
    } catch (error) {
      console.error("[cms] order paid email", error);
    }
  }

  return result.order;
}

export async function updateOrderStatus(id: string, status: string) {
  if (status === "paid") {
    await markOrderPaid(id);
    return getOrderById(id);
  }
  if (status === "cancelled") {
    const { cancelStoreOrder } = await import("@/lib/order-cancel");
    return cancelStoreOrder(id, { allowShipped: true, actor: "admin" });
  }
  return updateAdminOrder(id, { status });
}

export async function updateAdminOrder(
  id: string,
  input: {
    status?: string;
    notes?: string | null;
    shippingCents?: number;
    trackingCode?: string | null;
  },
) {
  await ensureOrderExtraColumns();
  const current = await getOrderById(id);
  if (!current) return null;

  const nextStatus = input.status ?? current.status;
  if (input.status) {
    assertAdminStatusTransition(current.status, nextStatus);
  }

  if (
    (nextStatus === "paid" ||
      nextStatus === "shipped" ||
      nextStatus === "delivered") &&
    current.status === "pending"
  ) {
    await markOrderPaid(id);
  }

  if (nextStatus === "cancelled" && current.status !== "cancelled") {
    const { cancelStoreOrder } = await import("@/lib/order-cancel");
    await cancelStoreOrder(id, { allowShipped: true, actor: "admin" });
  }

  const latest = (await getOrderById(id)) ?? current;
  const notes =
    input.notes !== undefined ? input.notes?.trim() || null : latest.notes;
  const trackingCode =
    input.trackingCode !== undefined
      ? input.trackingCode?.trim() || null
      : latest.trackingCode;
  const shippingCents =
    input.shippingCents !== undefined
      ? Math.max(0, Math.floor(input.shippingCents))
      : latest.shippingCents;

  const totalCents = Math.max(
    0,
    latest.subtotalCents - (latest.discountCents || 0) + shippingCents,
  );

  const becameShipped = await withTransaction(async (client) => {
    const locked = await client.query(
      "SELECT * FROM orders WHERE id = $1 FOR UPDATE",
      [id],
    );
    if (!locked.rows[0]) return false;
    const lockedOrder = mapOrder(locked.rows[0] as Record<string, unknown>);

    let statusToWrite = lockedOrder.status;
    if (nextStatus !== "cancelled" && input.status) {
      assertAdminStatusTransition(lockedOrder.status, nextStatus);
      statusToWrite = nextStatus;
    }
    if (lockedOrder.status === "cancelled") {
      statusToWrite = "cancelled";
    }

    await client.query(
      `UPDATE orders SET
        status = $2,
        notes = $3,
        tracking_code = $4,
        shipping_cents = $5,
        total_cents = $6,
        updated_at = now()
      WHERE id = $1`,
      [id, statusToWrite, notes, trackingCode, shippingCents, totalCents],
    );

    return statusToWrite === "shipped" && lockedOrder.status !== "shipped";
  });

  const updated = await getOrderById(id);
  if (updated && becameShipped) {
    try {
      const { sendOrderShippedEmail } = await import("@/lib/order-email");
      await sendOrderShippedEmail(updated);
    } catch (mailError) {
      console.error("[orders] shipped email", mailError);
    }
  }

  return updated;
}

export async function syncOrderStatusFromPayment(input: {
  paymentId?: string | null;
  externalReference?: string | null;
  publicStatus: string;
}) {
  const lookup = input.externalReference || input.paymentId;
  if (!lookup) return null;

  if (input.publicStatus === "approved") {
    return markOrderPaid(lookup);
  }

  const order =
    (input.paymentId ? await getOrderByPaymentId(input.paymentId) : null) ??
    (input.externalReference
      ? await getOrderById(input.externalReference)
      : null);
  if (!order) return null;

  if (order.status === "cancelled") {
    return order;
  }

  if (
    input.publicStatus === "rejected" ||
    input.publicStatus === "cancelled" ||
    input.publicStatus === "refunded"
  ) {
    if (isFulfillmentLocked(order.status)) {
      const note = "Pagamento estornado ou cancelado no Mercado Pago após o envio.";
      if (!order.notes?.includes(note)) {
        const sql = getSql();
        const notes = [order.notes, note].filter(Boolean).join("\n");
        await sql`
          UPDATE orders
          SET notes = ${notes}, updated_at = now()
          WHERE id = ${order.id}
            AND status IN ('shipped', 'delivered')
        `;
      }
      return getOrderById(order.id);
    }

    const { cancelStoreOrder } = await import("@/lib/order-cancel");
    return cancelStoreOrder(order.id, { actor: "admin" });
  }

  if (input.publicStatus === "pending" && order.status === "pending") {
    return order;
  }

  return order;
}

/** Valida itens do carrinho contra preço/estoque reais do Neon. */
export async function validateCheckoutItems(lines: StoreOrderItem[]) {
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > 30) {
    throw new Error("Carrinho inválido.");
  }

  const validated: StoreOrderItem[] = [];

  for (const line of lines) {
    const quantity = Math.max(1, Math.floor(Number(line.quantity) || 0));
    if (!line.productId || quantity <= 0 || quantity > 20) {
      throw new Error("Item do carrinho inválido.");
    }

    const product = await getProductById(line.productId);
    if (!product) {
      throw new Error(`Produto não encontrado: ${line.name || line.productId}`);
    }

    const available = getAvailableStock(product, {
      color: line.color,
      size: line.size,
    });
    if (available < quantity) {
      throw new Error(
        `Estoque insuficiente para ${product.name}${
          line.color || line.size
            ? ` (${[line.color, line.size].filter(Boolean).join(" / ")})`
            : ""
        }. Disponível: ${available}.`,
      );
    }

    validated.push({
      productId: product.id,
      name: product.name,
      quantity,
      priceCents: product.priceCents,
      size: line.size,
      color: line.color,
      imageUrl: resolveProductImage(product, line.color) || line.imageUrl,
    });
  }

  return validated;
}

/** Completa foto dos itens quando o pedido antigo não tinha imageUrl. */
export async function enrichOrderItemsWithImages(orders: AdminOrder[]) {
  const cache = new Map<string, Product | null>();

  const resolve = async (productId: string) => {
    if (!cache.has(productId)) {
      cache.set(productId, await getProductById(productId));
    }
    return cache.get(productId) ?? null;
  };

  return Promise.all(
    orders.map(async (order) => {
      if (!Array.isArray(order.items)) return order;
      const items = await Promise.all(
        (order.items as StoreOrderItem[]).map(async (item) => {
          if (item.imageUrl) return item;
          if (!item.productId) return item;
          const product = await resolve(item.productId);
          if (!product) return item;
          return {
            ...item,
            imageUrl: resolveProductImage(product, item.color),
          };
        }),
      );
      return { ...order, items };
    }),
  );
}

export async function listMedia() {
  const sql = getSql();
  const rows = await sql`
    SELECT id, url, alt, content_type, created_at,
           CASE WHEN data_base64 IS NOT NULL THEN true ELSE false END AS has_file
    FROM media
    ORDER BY created_at DESC
  `;
  return rows.map((row) => {
    const item = row as Record<string, unknown>;
    return {
      id: String(item.id),
      url: String(item.url),
      alt: String(item.alt ?? ""),
      contentType: (item.content_type as string | null) ?? null,
      hasFile: Boolean(item.has_file),
      createdAt: String(item.created_at),
    };
  });
}

export async function addMedia(url: string, alt = "") {
  const sql = getSql();
  const id = `media-${Date.now()}`;
  await sql`
    INSERT INTO media (id, url, alt)
    VALUES (${id}, ${url}, ${alt})
  `;
  return { id, url, alt };
}

export async function addUploadedMedia(input: {
  id: string;
  alt?: string;
  contentType: string;
  dataBase64: string;
}) {
  const sql = getSql();
  const url = `/api/media/${input.id}`;
  await sql`
    INSERT INTO media (id, url, alt, content_type, data_base64)
    VALUES (
      ${input.id},
      ${url},
      ${input.alt ?? ""},
      ${input.contentType},
      ${input.dataBase64}
    )
  `;
  return { id: input.id, url, alt: input.alt ?? "", contentType: input.contentType };
}

export async function getMediaFile(id: string) {
  const sql = getSql();
  const rows = (await sql`
    SELECT content_type, data_base64, url
    FROM media
    WHERE id = ${id}
    LIMIT 1
  `) as Array<{
    content_type: string | null;
    data_base64: string | null;
    url: string;
  }>;
  return rows[0] ?? null;
}

export async function deleteMedia(id: string) {
  const sql = getSql();
  await sql`DELETE FROM media WHERE id = ${id}`;
}

export async function getDashboardStats() {
  const sql = getSql();
  const [products] = (await sql`SELECT COUNT(*)::int AS count FROM products`) as Array<{
    count: number;
  }>;
  const [categories] = (await sql`SELECT COUNT(*)::int AS count FROM categories`) as Array<{
    count: number;
  }>;
  const [orders] = (await sql`SELECT COUNT(*)::int AS count FROM orders`) as Array<{
    count: number;
  }>;
  const [banners] = (await sql`SELECT COUNT(*)::int AS count FROM banners WHERE active = true`) as Array<{
    count: number;
  }>;
  const [sales] = (await sql`
    SELECT COALESCE(SUM(total_cents), 0)::int AS total
    FROM orders
    WHERE status IN ('paid', 'shipped', 'delivered')
  `) as Array<{ total: number }>;

  return {
    products: products?.count ?? 0,
    categories: categories?.count ?? 0,
    orders: orders?.count ?? 0,
    banners: banners?.count ?? 0,
    salesCents: sales?.total ?? 0,
  };
}
