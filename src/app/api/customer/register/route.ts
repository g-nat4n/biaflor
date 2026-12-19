import { NextResponse } from "next/server";
import {
  createCustomer,
  customerCookieOptions,
  findCustomerByEmail,
  issueEmailVerification,
  signCustomerToken,
} from "@/lib/customer-auth";
import { clampText, enforceRateLimit, rejectCrossOrigin } from "@/lib/security";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  try {
    const limited = enforceRateLimit(request, "customer-register", 5, 15 * 60 * 1000);
    if (limited) return limited;
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;

    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    };

    const name = clampText(body.name ?? "", 80);
    const email = clampText(body.email ?? "", 120).toLowerCase();
    const password = body.password ?? "";
    const confirmPassword = body.confirmPassword ?? "";

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Preencha nome, e-mail e senha." }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
    }

    if (password.length < 8 || password.length > 72) {
      return NextResponse.json(
        { error: "A senha deve ter entre 8 e 72 caracteres." },
        { status: 400 },
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: "As senhas não coincidem." }, { status: 400 });
    }

    const existing = await findCustomerByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "Já existe uma conta com este e-mail." }, { status: 409 });
    }

    const customer = await createCustomer({ name, email, password });
    try {
      await issueEmailVerification(customer);
    } catch (error) {
      console.error("[customer/register] verification mail", error);
    }
    const token = await signCustomerToken(customer);
    const response = NextResponse.json({
      ok: true,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        emailVerified: false,
      },
    });
    response.cookies.set(customerCookieOptions(token));
    return response;
  } catch (error) {
    console.error("[customer/register]", error);
    return NextResponse.json({ error: "Não foi possível criar a conta." }, { status: 500 });
  }
}
