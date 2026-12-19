import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { createHash, randomBytes, randomUUID } from "crypto";
import { getSql } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import {
  CUSTOMER_COOKIE_MAX_AGE,
  CUSTOMER_TOKEN_TTL,
  getJwtSecretBytes,
  jwtVerifyOptions,
} from "@/lib/jwt";

export const CUSTOMER_COOKIE = "biaflor_customer_token";

export type CustomerSession = {
  id: string;
  email: string;
  name: string;
  role: "customer";
  emailVerified: boolean;
};

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  email_verified_at?: string | null;
};

let customerSchemaReady: Promise<void> | null = null;

async function ensureCustomerEmailColumns() {
  if (!customerSchemaReady) {
    customerSchemaReady = (async () => {
      const sql = getSql();
      await sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS email_verified_at timestamptz`;
      await sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS email_verify_token_hash text`;
      await sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS email_verify_expires_at timestamptz`;
      await sql`
        CREATE TABLE IF NOT EXISTS schema_flags (
          key text PRIMARY KEY,
          applied_at timestamptz NOT NULL DEFAULT now()
        )
      `;
      const inserted = await sql`
        INSERT INTO schema_flags (key)
        VALUES ('email_verified_backfill')
        ON CONFLICT (key) DO NOTHING
        RETURNING key
      `;
      if (inserted[0]) {
        await sql`
          UPDATE customers
          SET email_verified_at = COALESCE(created_at, now())
          WHERE email_verified_at IS NULL
            AND created_at <= (
              SELECT applied_at FROM schema_flags WHERE key = 'email_verified_backfill'
            )
        `;
      }
    })().catch((error) => {
      customerSchemaReady = null;
      throw error;
    });
  }
  await customerSchemaReady;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function hashVerifyToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function appUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function customerOwnsOrder(
  order: { customerId: string | null; customerEmail: string },
  session: { id: string; email: string; emailVerified: boolean },
) {
  if (order.customerId) return order.customerId === session.id;
  return (
    session.emailVerified &&
    order.customerEmail.toLowerCase() === session.email.toLowerCase()
  );
}

function getJwtSecret() {
  return getJwtSecretBytes();
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function signCustomerToken(customer: {
  id: string;
  email: string;
  name: string;
}) {
  return new SignJWT({
    email: customer.email,
    name: customer.name,
    role: "customer",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(customer.id)
    .setIssuedAt()
    .setExpirationTime(CUSTOMER_TOKEN_TTL)
    .sign(getJwtSecret());
}

export async function verifyCustomerToken(token: string): Promise<CustomerSession | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), jwtVerifyOptions);
    if (
      payload.role !== "customer" ||
      typeof payload.email !== "string" ||
      typeof payload.exp !== "number" ||
      !payload.sub
    ) {
      return null;
    }
    return {
      id: String(payload.sub),
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "",
      role: "customer",
      emailVerified: false,
    };
  } catch {
    return null;
  }
}

export async function findCustomerById(id: string) {
  await ensureCustomerEmailColumns();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, name, email, password_hash, email_verified_at
    FROM customers
    WHERE id = ${id}
    LIMIT 1
  `) as CustomerRow[];
  return rows[0] ?? null;
}

export async function getCustomerSession() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  const session = await verifyCustomerToken(token);
  if (!session?.id) return null;

  const customer = await findCustomerById(session.id);
  if (!customer || customer.email.toLowerCase() !== session.email.toLowerCase()) {
    return null;
  }

  return {
    id: customer.id,
    email: customer.email,
    name: customer.name,
    role: "customer" as const,
    emailVerified: Boolean(customer.email_verified_at),
  };
}

export async function findCustomerByEmail(email: string) {
  await ensureCustomerEmailColumns();
  const sql = getSql();
  const rows = (await sql`
    SELECT id, name, email, password_hash, email_verified_at
    FROM customers
    WHERE lower(email) = lower(${email.trim()})
    LIMIT 1
  `) as CustomerRow[];
  return rows[0] ?? null;
}

export async function createCustomer(input: {
  name: string;
  email: string;
  password: string;
  emailVerified?: boolean;
}) {
  await ensureCustomerEmailColumns();
  const sql = getSql();
  const id = randomUUID();
  const passwordHash = await hashPassword(input.password);
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const verifiedAt = input.emailVerified ? new Date().toISOString() : null;

  await sql`
    INSERT INTO customers (id, name, email, password_hash, email_verified_at)
    VALUES (${id}, ${name}, ${email}, ${passwordHash}, ${verifiedAt})
  `;

  return { id, name, email, emailVerified: Boolean(verifiedAt) };
}

export async function issueEmailVerification(customer: {
  id: string;
  name: string;
  email: string;
}) {
  await ensureCustomerEmailColumns();
  const token = randomBytes(32).toString("hex");
  const sql = getSql();
  await sql`
    UPDATE customers
    SET
      email_verify_token_hash = ${hashVerifyToken(token)},
      email_verify_expires_at = now() + interval '24 hours',
      updated_at = now()
    WHERE id = ${customer.id}
      AND email_verified_at IS NULL
  `;

  const link = `${appUrl()}/verificar-email?token=${token}`;
  const safeName = escapeHtml(customer.name);
  await sendMail({
    to: customer.email,
    subject: "Confirme seu e-mail · Bia Flor",
    text: `Olá, ${customer.name}! Confirme seu e-mail para ver pedidos feitos sem login: ${link}`,
    html: `<p>Olá, ${safeName}!</p><p>Confirme seu e-mail para ver e cancelar pedidos feitos sem login.</p><p><a href="${link}">Confirmar e-mail</a></p><p>O link vale por 24 horas.</p>`,
  });

  if (process.env.NODE_ENV !== "production") {
    console.info("[email-verify]", customer.email, link);
  }
}

export async function confirmEmailToken(token: string) {
  await ensureCustomerEmailColumns();
  const normalized = token.trim();
  if (!/^[a-f0-9]{64}$/i.test(normalized)) return null;

  const sql = getSql();
  const rows = (await sql`
    SELECT id, name, email, password_hash, email_verified_at
    FROM customers
    WHERE email_verify_token_hash = ${hashVerifyToken(normalized)}
      AND email_verify_expires_at > now()
    LIMIT 1
  `) as CustomerRow[];
  const customer = rows[0];
  if (!customer) return null;

  await sql`
    UPDATE customers
    SET
      email_verified_at = COALESCE(email_verified_at, now()),
      email_verify_token_hash = NULL,
      email_verify_expires_at = NULL,
      updated_at = now()
    WHERE id = ${customer.id}
  `;
  await sql`
    UPDATE orders
    SET customer_id = ${customer.id}, updated_at = now()
    WHERE customer_id IS NULL
      AND lower(customer_email) = lower(${customer.email})
  `;

  return { id: customer.id, name: customer.name, email: customer.email };
}

/** Garante uma conta de loja vinculada ao e-mail do admin (pedidos/carrinho). */
export async function ensureCustomerForAdmin(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const existing = await findCustomerByEmail(normalized);
  if (existing) {
    const sql = getSql();
    await sql`
      UPDATE customers
      SET email_verified_at = COALESCE(email_verified_at, now()), updated_at = now()
      WHERE id = ${existing.id}
    `;
    return { id: existing.id, name: existing.name, email: existing.email };
  }

  return createCustomer({
    name: "Admin Bia Flor",
    email: normalized,
    password,
    emailVerified: true,
  });
}

export function customerCookieOptions(token: string) {
  return {
    name: CUSTOMER_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CUSTOMER_COOKIE_MAX_AGE,
  };
}

export function clearCustomerCookie() {
  return {
    name: CUSTOMER_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}
