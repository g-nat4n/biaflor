import { NextResponse } from "next/server";
import { AUTH_COOKIE, signAdminToken } from "@/lib/auth";
import { ADMIN_COOKIE_MAX_AGE } from "@/lib/jwt";
import {
  customerCookieOptions,
  ensureCustomerForAdmin,
  signCustomerToken,
} from "@/lib/customer-auth";

const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

/** Login admin + sessão da loja (mesma pessoa, pedidos/carrinho salvos). */
export async function createAdminStoreLoginResponse(
  email: string,
  password: string,
  options?: { redirect?: string },
) {
  const adminToken = await signAdminToken(email);
  const customer = await ensureCustomerForAdmin(email, password);
  const customerToken = await signCustomerToken(customer);

  const response = NextResponse.json({
    ok: true,
    role: "admin",
    redirect: options?.redirect ?? "/conta",
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
    },
    isAdmin: true,
  });

  response.cookies.set(AUTH_COOKIE, adminToken, {
    ...cookieBase,
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });
  response.cookies.set(customerCookieOptions(customerToken));

  return response;
}
