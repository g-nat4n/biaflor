import { NextResponse } from "next/server";
import { createAdminStoreLoginResponse } from "@/lib/admin-session";
import { verifyAdminPassword } from "@/lib/auth";
import {
  customerCookieOptions,
  findCustomerByEmail,
  signCustomerToken,
  verifyPassword,
} from "@/lib/customer-auth";
import { clampText, enforceRateLimit, rejectCrossOrigin } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const limited = enforceRateLimit(request, "customer-login", 8, 15 * 60 * 1000);
    if (limited) return limited;
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;

    const body = (await request.json()) as { email?: string; password?: string };
    const email = clampText(body.email ?? "", 120);
    const password = body.password ?? "";

    if (!email || !password || password.length > 72) {
      return NextResponse.json({ error: "Informe e-mail e senha." }, { status: 400 });
    }

    // Admin primeiro: a conta da loja do admin também existe em `customers`,
    // então não pode cair no fluxo de cliente puro (senão o painel some).
    const isAdmin = await verifyAdminPassword(email, password);
    if (isAdmin) {
      return createAdminStoreLoginResponse(email, password, { redirect: "/conta" });
    }

    const customer = await findCustomerByEmail(email);
    if (customer) {
      const valid = await verifyPassword(password, customer.password_hash);
      if (valid) {
        const token = await signCustomerToken({
          id: customer.id,
          email: customer.email,
          name: customer.name,
        });

        const response = NextResponse.json({
          ok: true,
          role: "customer",
          redirect: "/conta",
          customer: { id: customer.id, name: customer.name, email: customer.email },
          isAdmin: false,
        });
        response.cookies.set(customerCookieOptions(token));
        return response;
      }
    }

    return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
  } catch (error) {
    console.error("[customer/login]", error);
    return NextResponse.json({ error: "Falha no login." }, { status: 500 });
  }
}
