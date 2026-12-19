import { NextResponse } from "next/server";
import { PaymentRefund } from "mercadopago";
import { getMercadoPagoClient, getPaymentClient } from "@/lib/mercadopago";
import { safeEqual } from "@/lib/security";

export function assertAdmin(request: Request) {
  const secret = process.env.MERCADOPAGO_ADMIN_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "MERCADOPAGO_ADMIN_SECRET não configurado." },
      { status: 500 },
    );
  }

  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const alt = request.headers.get("x-admin-secret") ?? "";

  const authorized =
    (token && safeEqual(token, secret)) || (alt && safeEqual(alt, secret));
  if (!authorized) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  return null;
}

export function getRefundClient() {
  return new PaymentRefund(getMercadoPagoClient());
}

export async function summarizePayment(id: string | number) {
  const payment = getPaymentClient();
  const result = await payment.get({ id });

  return {
    id: result.id,
    status: result.status,
    statusDetail: result.status_detail,
    paymentMethodId: result.payment_method_id,
    transactionAmount: result.transaction_amount,
    transactionAmountRefunded: result.transaction_amount_refunded ?? 0,
    externalReference: result.external_reference,
    dateCreated: result.date_created,
    dateApproved: result.date_approved,
    refunds: (result.refunds ?? []).map((refund) => ({
      id: refund.id,
      amount: refund.amount,
      status: refund.status,
      dateCreated: refund.date_created,
    })),
    canCancel:
      result.status === "pending" ||
      result.status === "in_process" ||
      result.status === "authorized",
    canRefund:
      result.status === "approved" &&
      Number(result.transaction_amount ?? 0) >
        Number(result.transaction_amount_refunded ?? 0),
  };
}
