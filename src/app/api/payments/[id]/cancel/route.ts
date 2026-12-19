import { NextResponse } from "next/server";
import { assertAdmin, summarizePayment } from "@/lib/mercadopago-admin";
import { getPaymentClient } from "@/lib/mercadopago";
import { enforceRateLimit, isLegacyPaymentId } from "@/lib/security";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

/**
 * Cancela pagamento pendente/em processamento.
 * Header: Authorization: Bearer <MERCADOPAGO_ADMIN_SECRET>
 */
export async function POST(request: Request, { params }: Params) {
  const limited = enforceRateLimit(request, "mp-admin-cancel", 20, 10 * 60 * 1000);
  if (limited) return limited;

  const unauthorized = assertAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    if (!isLegacyPaymentId(id)) {
      return NextResponse.json({ error: "Pagamento inválido." }, { status: 400 });
    }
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

    const { getOrderById, getOrderByPaymentId } = await import("@/lib/cms");
    const { cancelStoreOrder } = await import("@/lib/order-cancel");
    const local =
      (await getOrderByPaymentId(String(id))) ??
      (summary.externalReference
        ? await getOrderById(String(summary.externalReference))
        : null);
    if (local && local.status !== "cancelled") {
      await cancelStoreOrder(local.id, { allowShipped: true, actor: "admin" });
    }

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
