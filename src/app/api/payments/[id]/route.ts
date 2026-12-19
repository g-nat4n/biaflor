import { NextResponse } from "next/server";
import { canReadPaymentStatus } from "@/lib/checkout-access";
import { getOrderByPaymentId, syncOrderStatusFromPayment } from "@/lib/cms";
import { summarizePayment } from "@/lib/mercadopago-admin";
import { getMercadoPagoOrder, summarizeOrder } from "@/lib/mercadopago-orders";
import { enforceRateLimit, isSafePaymentLookupId } from "@/lib/security";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  try {
    const limited = enforceRateLimit(request, "payments-status", 40, 60 * 1000);
    if (limited) return limited;

    const { id } = await params;
    if (!isSafePaymentLookupId(id)) {
      return NextResponse.json({ error: "Pagamento inválido." }, { status: 400 });
    }

    const local = await getOrderByPaymentId(id);
    if (!local || !(await canReadPaymentStatus(id))) {
      return NextResponse.json({ error: "Pagamento não encontrado." }, { status: 404 });
    }

    if (id.startsWith("ORD")) {
      const order = await getMercadoPagoOrder(id);
      const summary = summarizeOrder(order);
      await syncOrderStatusFromPayment({
        paymentId: String(summary.id),
        externalReference: order.external_reference ?? local.id,
        publicStatus: summary.status ?? "pending",
      });
      return NextResponse.json({
        id: summary.id,
        status: summary.status,
        statusDetail: summary.statusDetail,
      });
    }

    const summary = await summarizePayment(id);
    await syncOrderStatusFromPayment({
      paymentId: String(summary.id),
      externalReference: summary.externalReference ?? local.id,
      publicStatus: summary.status ?? "pending",
    });
    return NextResponse.json({
      id: summary.id,
      status: summary.status,
      statusDetail: summary.statusDetail,
    });
  } catch (error) {
    console.error("[payments/get]", error);
    return NextResponse.json(
      { error: "Não foi possível consultar o pagamento." },
      { status: 500 },
    );
  }
}
