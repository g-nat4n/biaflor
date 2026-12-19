import { NextResponse } from "next/server";
import { getCustomerSession, issueEmailVerification } from "@/lib/customer-auth";
import { enforceRateLimit, rejectCrossOrigin } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;

    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const limited = enforceRateLimit(
      request,
      "customer-resend-verification",
      3,
      15 * 60 * 1000,
      session.id,
    );
    if (limited) return limited;

    if (session.emailVerified) {
      return NextResponse.json({ ok: true, alreadyVerified: true });
    }

    await issueEmailVerification(session);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[customer/resend-verification]", error);
    return NextResponse.json(
      { error: "Não foi possível reenviar o e-mail." },
      { status: 500 },
    );
  }
}
