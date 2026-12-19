import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getAdminSession } from "@/lib/auth";
import { getOrderByPaymentId } from "@/lib/cms";
import { customerOwnsOrder, getCustomerSession } from "@/lib/customer-auth";
import { getJwtSecretBytes, jwtVerifyOptions } from "@/lib/jwt";

export const CHECKOUT_COOKIE = "biaflor_checkout";
const CHECKOUT_TTL = "3h";
export const CHECKOUT_COOKIE_MAX_AGE = 60 * 60 * 3;

export async function signCheckoutToken(input: {
  paymentId: string;
  orderId: string;
}) {
  return new SignJWT({
    paymentId: input.paymentId,
    orderId: input.orderId,
    role: "checkout",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(input.orderId)
    .setIssuedAt()
    .setExpirationTime(CHECKOUT_TTL)
    .sign(getJwtSecretBytes());
}

export function checkoutCookieOptions(token: string) {
  return {
    name: CHECKOUT_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CHECKOUT_COOKIE_MAX_AGE,
  };
}

async function checkoutCookieMatches(paymentId: string) {
  const jar = await cookies();
  const token = jar.get(CHECKOUT_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes(), jwtVerifyOptions);
    return (
      payload.role === "checkout" &&
      payload.paymentId === paymentId &&
      typeof payload.exp === "number"
    );
  } catch {
    return false;
  }
}

export async function canReadPaymentStatus(paymentId: string) {
  if (await checkoutCookieMatches(paymentId)) return true;

  const order = await getOrderByPaymentId(paymentId);
  if (!order) return false;

  const [customer, admin] = await Promise.all([
    getCustomerSession(),
    getAdminSession(),
  ]);
  if (admin) return true;
  if (!customer) return false;
  return customerOwnsOrder(order, customer);
}
