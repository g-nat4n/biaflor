import { NextResponse } from "next/server";
import { validateCouponForCheckout } from "@/lib/coupons";
import { clampText, enforceRateLimit, rejectCrossOrigin } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const limited = enforceRateLimit(request, "coupon-validate", 20, 10 * 60 * 1000);
    if (limited) return limited;
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;

    const body = (await request.json()) as {
      code?: string;
      subtotalCents?: number;
    };
    const code = clampText(body.code ?? "", 40);
    const subtotalCents = Math.min(
      10_000_000,
      Math.max(0, Math.floor(Number(body.subtotalCents) || 0)),
    );

    if (!code) {
      return NextResponse.json({ error: "Informe o cupom." }, { status: 400 });
    }

    const result = await validateCouponForCheckout(code, subtotalCents);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      code: result.coupon.code,
      name: result.coupon.name,
      discountType: result.coupon.discountType,
      discountValue: result.coupon.discountValue,
      discountCents: result.discountCents,
    });
  } catch (error) {
    console.error("[coupons/validate]", error);
    return NextResponse.json({ error: "Não foi possível validar o cupom." }, { status: 500 });
  }
}
