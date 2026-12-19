import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { AUTH_COOKIE } from "@/lib/auth-constants";
import { ADMIN_TOKEN_TTL, getJwtSecretBytes, jwtVerifyOptions } from "@/lib/jwt";
import { safeEqual } from "@/lib/security";

export { AUTH_COOKIE };

export type AdminTokenPayload = {
  sub: string;
  email: string;
  role: "admin";
};

function getJwtSecret() {
  return getJwtSecretBytes();
}

export function getAdminCredentials() {
  const email = process.env.ADMIN_EMAIL?.trim() ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  return { email, password };
}

export async function verifyAdminPassword(email: string, password: string) {
  const creds = getAdminCredentials();
  if (!creds.email || !email || !password || password.length > 72) {
    return false;
  }
  if (!safeEqual(email.trim().toLowerCase(), creds.email.toLowerCase())) {
    return false;
  }

  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash) {
    return bcrypt.compare(password, hash);
  }

  if (!creds.password) return false;
  return safeEqual(password, creds.password);
}

export async function signAdminToken(email: string) {
  return new SignJWT({ email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(ADMIN_TOKEN_TTL)
    .sign(getJwtSecret());
}

export async function verifyAdminToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), jwtVerifyOptions);
    if (
      payload.role !== "admin" ||
      typeof payload.email !== "string" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }
    return {
      sub: String(payload.sub ?? payload.email),
      email: payload.email,
      role: "admin" as const,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const jar = await cookies();
  const token = jar.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  const session = await verifyAdminToken(token);
  if (!session) return null;

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  if (!adminEmail || session.email.toLowerCase() !== adminEmail) {
    return null;
  }
  return session;
}

export async function requireAdminApi() {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
