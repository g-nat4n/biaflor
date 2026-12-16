import { NextResponse } from "next/server";
import { syncOrderStatusFromPayment } from "@/lib/cms";
import { summarizePayment } from "@/lib/mercadopago-admin";
import { getMercadoPagoOrder, summarizeOrder } from "@/lib/mercadopago-orders";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;

    // Orders API (Checkout Transparente novo)
    if (id.startsWith("ORD")) {
      const order = await getMercadoPagoOrder(id);
      const summary = summarizeOrder(order);
      await syncOrderStatusFromPayment({
        paymentId: String(summary.id),
        externalReference: order.external_reference ?? null,
        publicStatus: summary.status ?? "pending",
      });
      return NextResponse.json(summary);
    }

    // Fallback API de payments antiga
    const summary = await summarizePayment(id);
    await syncOrderStatusFromPayment({
      paymentId: String(summary.id),
      externalReference: summary.externalReference ?? null,
      publicStatus: summary.status ?? "pending",
    });
    return NextResponse.json(summary);
  } catch (error) {
    console.error("[payments/get]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Não foi possível consultar o pagamento.",
      },
      { status: 500 },
    );
  }
}
