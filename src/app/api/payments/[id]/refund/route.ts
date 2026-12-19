import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { assertAdmin, getRefundClient, summarizePayment } from "@/lib/mercadopago-admin";
import { enforceRateLimit, isLegacyPaymentId } from "@/lib/security";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

/**
 * Estorna pagamento aprovado (total ou parcial).
 * Header: Authorization: Bearer <MERCADOPAGO_ADMIN_SECRET>
 * Body opcional: { "amount": 10.5 }
 */
export async function POST(request: Request, { params }: Params) {
  const limited = enforceRateLimit(request, "mp-admin-refund", 20, 10 * 60 * 1000);
  if (limited) return limited;

  const unauthorized = assertAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    if (!isLegacyPaymentId(id)) {
      return NextResponse.json({ error: "Pagamento inválido." }, { status: 400 });
    }
    const summary = await summarizePayment(id);

    if (!summary.canRefund) {
      return NextResponse.json(
        {
          error: `Não é possível estornar pagamento com status "${summary.status}".`,
          payment: summary,
        },
        { status: 400 },
      );
    }

    let amount: number | undefined;
    try {
      const body = (await request.json()) as { amount?: number };
      if (typeof body.amount === "number" && body.amount > 0) {
        amount = Number(body.amount.toFixed(2));
      }
    } catch {
      // body vazio = estorno total
    }

    const remaining =
      Number(summary.transactionAmount ?? 0) -
      Number(summary.transactionAmountRefunded ?? 0);

    if (amount != null && amount > remaining) {
      return NextResponse.json(
        {
          error: `Valor maior que o saldo reembolsável (R$ ${remaining.toFixed(2)}).`,
          payment: summary,
        },
        { status: 400 },
      );
    }

    const refunds = getRefundClient();
    const refund = await refunds.create({
      payment_id: id,
      body: amount != null ? { amount } : undefined,
      requestOptions: { idempotencyKey: randomUUID() },
    });

    const fullRefund = amount == null || amount >= remaining;
    if (fullRefund) {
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
    }

    return NextResponse.json({
      ok: true,
      refund: {
        id: refund.id,
        amount: refund.amount,
        status: refund.status,
        dateCreated: refund.date_created,
      },
      payment: await summarizePayment(id),
    });
  } catch (error) {
    console.error("[payments/refund]", error);
    return NextResponse.json(
      { error: "Falha ao estornar o pagamento." },
      { status: 500 },
    );
  }
}
