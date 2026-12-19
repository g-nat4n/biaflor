import { NextResponse } from "next/server";
import { createAdminStoreLoginResponse } from "@/lib/admin-session";
import { verifyAdminPassword } from "@/lib/auth";
import { clampText, enforceRateLimit, rejectCrossOrigin } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const limited = enforceRateLimit(request, "admin-login", 8, 15 * 60 * 1000);
    if (limited) return limited;
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;

    const body = (await request.json()) as { email?: string; password?: string };
    const email = clampText(body.email ?? "", 120);
    const password = body.password ?? "";

    if (!email || !password || password.length > 72) {
      return NextResponse.json({ error: "Informe e-mail e senha." }, { status: 400 });
    }

    const valid = await verifyAdminPassword(email, password);
    if (!valid) {
      return NextResponse.json({ error: "Credenciais inválidas." }, { status: 401 });
    }

    // Entra no painel e na conta da loja ao mesmo tempo.
    return createAdminStoreLoginResponse(email, password, { redirect: "/conta" });
  } catch (error) {
    console.error("[auth/login]", error);
    return NextResponse.json({ error: "Falha no login." }, { status: 500 });
  }
}
