import { NextResponse } from "next/server";
import { assertAdmin, summarizePayment } from "@/lib/mercadopago-admin";
import { getPaymentClient } from "@/lib/mercadopago";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

/**
 * Cancela pagamento pendente/em processamento.
 * Header: Authorization: Bearer <MERCADOPAGO_ADMIN_SECRET>
 */
export async function POST(request: Request, { params }: Params) {
  const unauthorized = assertAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const summary = await summarizePayment(id);

    if (!summary.canCancel) {
      return NextResponse.json(
        {
          error: `Não é possível cancelar pagamento com status "${summary.status}".`,
          payment: summary,
        },
        { status: 400 },
      );
    }

    const payment = getPaymentClient();
    await payment.cancel({ id });

    return NextResponse.json({
      ok: true,
      payment: await summarizePayment(id),
    });
  } catch (error) {
    console.error("[payments/cancel]", error);
    return NextResponse.json(
      { error: "Falha ao cancelar o pagamento." },
      { status: 500 },
    );
  }
}
