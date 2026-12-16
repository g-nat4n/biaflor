import { NextResponse } from "next/server";
import {
  createCustomer,
  customerCookieOptions,
  findCustomerByEmail,
  signCustomerToken,
} from "@/lib/customer-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const password = body.password ?? "";
    const confirmPassword = body.confirmPassword ?? "";

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Preencha nome, e-mail e senha." }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "A senha deve ter pelo menos 6 caracteres." },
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
    const token = await signCustomerToken(customer);
    const response = NextResponse.json({
      ok: true,
      customer: { id: customer.id, name: customer.name, email: customer.email },
    });
    response.cookies.set(customerCookieOptions(token));
    return response;
  } catch (error) {
    console.error("[customer/register]", error);
    return NextResponse.json({ error: "Não foi possível criar a conta." }, { status: 500 });
  }
}
