import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { getSql } from "@/lib/db";

export const CUSTOMER_COOKIE = "biaflor_customer_token";

export type CustomerSession = {
  id: string;
  email: string;
  name: string;
  role: "customer";
};

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET não configurado.");
  }
  return new TextEncoder().encode(secret);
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
    .setExpirationTime("30d")
    .sign(getJwtSecret());
}

export async function verifyCustomerToken(token: string): Promise<CustomerSession | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (payload.role !== "customer" || typeof payload.email !== "string") {
      return null;
    }
    return {
      id: String(payload.sub ?? ""),
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "",
      role: "customer",
    };
  } catch {
    return null;
  }
}

export async function getCustomerSession() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  return verifyCustomerToken(token);
}

export async function findCustomerByEmail(email: string) {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, name, email, password_hash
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
}) {
  const sql = getSql();
  const id = randomUUID();
  const passwordHash = await hashPassword(input.password);
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  await sql`
    INSERT INTO customers (id, name, email, password_hash)
    VALUES (${id}, ${name}, ${email}, ${passwordHash})
  `;

  return { id, name, email };
}

/** Garante uma conta de loja vinculada ao e-mail do admin (pedidos/carrinho). */
export async function ensureCustomerForAdmin(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const existing = await findCustomerByEmail(normalized);
  if (existing) {
    return { id: existing.id, name: existing.name, email: existing.email };
  }

  return createCustomer({
    name: "Admin Bia Flor",
    email: normalized,
    password,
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
    maxAge: 60 * 60 * 24 * 30,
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
