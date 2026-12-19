import { NextResponse } from "next/server";
import { confirmEmailToken } from "@/lib/customer-auth";
import { clampText, enforceRateLimit, rejectCrossOrigin } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const limited = enforceRateLimit(request, "customer-verify-email", 10, 15 * 60 * 1000);
    if (limited) return limited;
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;

    const body = (await request.json()) as { token?: string };
    const token = clampText(body.token ?? "", 80);
    const customer = await confirmEmailToken(token);
    if (!customer) {
      return NextResponse.json(
        { error: "Link inválido ou expirado. Peça um novo e-mail na sua conta." },
        { status: 400 },
      );
    }

    return NextResponse.json({
      ok: true,
      customer: { id: customer.id, name: customer.name, email: customer.email },
    });
  } catch (error) {
    console.error("[customer/verify-email]", error);
    return NextResponse.json({ error: "Não foi possível confirmar o e-mail." }, { status: 500 });
  }
}
