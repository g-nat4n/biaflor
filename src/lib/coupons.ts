import { randomUUID } from "crypto";
import { getSql } from "@/lib/db";

export type Coupon = {
  id: string;
  code: string;
  name: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  startsAt: string;
  endsAt: string;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  createdAt: string;
};

export type CouponValidation = {
  ok: true;
  coupon: Coupon;
  discountCents: number;
};

function mapCoupon(row: Record<string, unknown>): Coupon {
  return {
    id: String(row.id),
    code: String(row.code),
    name: String(row.name),
    discountType: row.discount_type === "fixed" ? "fixed" : "percent",
    discountValue: Number(row.discount_value ?? 0),
    startsAt: String(row.starts_at),
    endsAt: String(row.ends_at),
    maxUses: row.max_uses == null ? null : Number(row.max_uses),
    usedCount: Number(row.used_count ?? 0),
    active: Boolean(row.active),
    createdAt: String(row.created_at),
  };
}

let couponsTableReady: Promise<void> | null = null;

export async function ensureCouponsTable() {
  if (!couponsTableReady) {
    couponsTableReady = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS coupons (
          id text PRIMARY KEY,
          code text NOT NULL UNIQUE,
          name text NOT NULL,
          discount_type text NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
          discount_value integer NOT NULL,
          starts_at timestamptz NOT NULL,
          ends_at timestamptz NOT NULL,
          max_uses integer,
          used_count integer NOT NULL DEFAULT 0,
          active boolean NOT NULL DEFAULT true,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        )
      `;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_cents integer NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_code text`;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_code text`;
    })().catch((error) => {
      couponsTableReady = null;
      throw error;
    });
  }
  await couponsTableReady;
}

export async function listCoupons() {
  await ensureCouponsTable();
  const sql = getSql();
  const rows = await sql`SELECT * FROM coupons ORDER BY created_at DESC`;
  return rows.map((row) => mapCoupon(row as Record<string, unknown>));
}

export async function getCouponByCode(code: string) {
  await ensureCouponsTable();
  const sql = getSql();
  const normalized = code.trim().toUpperCase();
  const rows = await sql`
    SELECT * FROM coupons WHERE upper(code) = ${normalized} LIMIT 1
  `;
  if (!rows[0]) return null;
  return mapCoupon(rows[0] as Record<string, unknown>);
}

export function computeCouponDiscount(coupon: Coupon, subtotalCents: number) {
  const base = Math.max(0, Math.floor(subtotalCents));
  if (base <= 0) return 0;

  if (coupon.discountType === "percent") {
    const pct = Math.min(100, Math.max(0, coupon.discountValue));
    return Math.min(base, Math.round((base * pct) / 100));
  }

  return Math.min(base, Math.max(0, Math.floor(coupon.discountValue)));
}

export async function validateCouponForCheckout(
  code: string,
  subtotalCents: number,
): Promise<CouponValidation | { ok: false; error: string }> {
  const coupon = await getCouponByCode(code);
  if (!coupon || !coupon.active) {
    return { ok: false, error: "Cupom inválido ou inativo." };
  }

  const now = Date.now();
  const starts = new Date(coupon.startsAt).getTime();
  const ends = new Date(coupon.endsAt).getTime();
  if (Number.isFinite(starts) && now < starts) {
    return { ok: false, error: "Este cupom ainda não começou a valer." };
  }
  if (Number.isFinite(ends) && now > ends) {
    return { ok: false, error: "Este cupom expirou." };
  }
  if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) {
    return { ok: false, error: "Este cupom atingiu o limite de usos." };
  }

  const discountCents = computeCouponDiscount(coupon, subtotalCents);
  if (discountCents <= 0) {
    return { ok: false, error: "Cupom sem desconto para este valor." };
  }

  return { ok: true, coupon, discountCents };
}

export async function upsertCoupon(input: {
  id?: string;
  code: string;
  name: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  startsAt: string;
  endsAt: string;
  maxUses: number | null;
  active: boolean;
}) {
  await ensureCouponsTable();
  const sql = getSql();
  const id = input.id?.trim() || randomUUID();
  const code = input.code.trim().toUpperCase();
  const name = input.name.trim() || code;
  const discountValue = Math.max(0, Math.floor(input.discountValue));

  if (!code) throw new Error("Informe o código do cupom.");
  if (input.discountType === "percent" && (discountValue < 1 || discountValue > 100)) {
    throw new Error("Percentual deve ser entre 1 e 100.");
  }
  if (input.discountType === "fixed" && discountValue < 1) {
    throw new Error("Valor fixo inválido.");
  }

  const startsAt = new Date(input.startsAt);
  const endsAt = new Date(input.endsAt);
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    throw new Error("Datas inválidas.");
  }
  if (endsAt.getTime() < startsAt.getTime()) {
    throw new Error("A data final deve ser depois da inicial.");
  }

  await sql`
    INSERT INTO coupons (
      id, code, name, discount_type, discount_value,
      starts_at, ends_at, max_uses, used_count, active, created_at, updated_at
    )
    VALUES (
      ${id}, ${code}, ${name}, ${input.discountType}, ${discountValue},
      ${startsAt.toISOString()}, ${endsAt.toISOString()}, ${input.maxUses},
      0, ${input.active}, now(), now()
    )
    ON CONFLICT (id) DO UPDATE SET
      code = EXCLUDED.code,
      name = EXCLUDED.name,
      discount_type = EXCLUDED.discount_type,
      discount_value = EXCLUDED.discount_value,
      starts_at = EXCLUDED.starts_at,
      ends_at = EXCLUDED.ends_at,
      max_uses = EXCLUDED.max_uses,
      active = EXCLUDED.active,
      updated_at = now()
  `;

  const rows = await sql`SELECT * FROM coupons WHERE id = ${id} LIMIT 1`;
  return mapCoupon(rows[0] as Record<string, unknown>);
}

export async function deleteCoupon(id: string) {
  await ensureCouponsTable();
  const sql = getSql();
  await sql`DELETE FROM coupons WHERE id = ${id}`;
}

export async function incrementCouponUsage(code: string) {
  await ensureCouponsTable();
  const sql = getSql();
  const normalized = code.trim().toUpperCase();
  await sql`
    UPDATE coupons
    SET used_count = used_count + 1, updated_at = now()
    WHERE upper(code) = ${normalized}
  `;
}

export async function decrementCouponUsage(code: string) {
  await ensureCouponsTable();
  const sql = getSql();
  const normalized = code.trim().toUpperCase();
  await sql`
    UPDATE coupons
    SET used_count = GREATEST(0, used_count - 1), updated_at = now()
    WHERE upper(code) = ${normalized}
  `;
}
