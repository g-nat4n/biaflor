import { NextResponse } from "next/server";
import { syncOrderStatusFromPayment } from "@/lib/cms";
import { summarizePayment } from "@/lib/mercadopago-admin";
import { getMercadoPagoOrder, summarizeOrder } from "@/lib/mercadopago-orders";
import { verifyMercadoPagoWebhook } from "@/lib/mercadopago-webhook";
import { enforceRateLimit, isSafePaymentLookupId } from "@/lib/security";

export const runtime = "nodejs";

/**
 * Webhook do Mercado Pago.
 * Em produção: https://seu-dominio/api/webhooks/mercadopago
 * Cadastre também no painel do MP (Webhooks / IPN).
 *
 * Observação: localhost não recebe webhook do MP; o polling do Pix
 * (GET /api/payments/[id]) também sincroniza o status no banco.
 * Em produção, MERCADOPAGO_WEBHOOK_SECRET é obrigatório.
 */
export async function POST(request: Request) {
  try {
    const limited = enforceRateLimit(request, "mp-webhook", 120, 60 * 1000);
    if (limited) return limited;

    const url = new URL(request.url);
    const topic = url.searchParams.get("topic") || url.searchParams.get("type");
    const queryId = url.searchParams.get("id") || url.searchParams.get("data.id");

    let body: {
      type?: string;
      action?: string;
      data?: { id?: string };
    } = {};

    try {
      body = (await request.json()) as typeof body;
    } catch {
      // IPN antigo pode vir só com querystring
    }

    const eventId = String(body?.data?.id || queryId || "");
    const eventType = body.type || body.action || topic || "";

    if (!eventId || !isSafePaymentLookupId(eventId)) {
      return NextResponse.json({ received: true, skipped: "invalid-id" });
    }

    const signature = verifyMercadoPagoWebhook(request, eventId);
    if (!signature.ok) {
      return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
    }

    const looksLikeOrder =
      String(eventId).startsWith("ORD") ||
      eventType.includes("order") ||
      topic === "order" ||
      topic === "topic_merchant_order_wh";

    if (looksLikeOrder || String(eventId).startsWith("ORD")) {
      try {
        const order = await getMercadoPagoOrder(String(eventId));
        const summary = summarizeOrder(order);
        await syncOrderStatusFromPayment({
          paymentId: String(summary.id),
          externalReference: order.external_reference ?? null,
          publicStatus: summary.status ?? "pending",
        });
        console.info("[mp-webhook] order synced", summary.id, summary.status);
      } catch (error) {
        console.error("[mp-webhook] order fetch", error);
      }
      return NextResponse.json({ received: true });
    }

    const isPayment =
      body.type === "payment" ||
      body.action?.includes("payment") ||
      topic === "payment";

    if (isPayment || topic !== "merchant_order") {
      try {
        const summary = await summarizePayment(eventId);
        await syncOrderStatusFromPayment({
          paymentId: String(summary.id),
          externalReference: summary.externalReference ?? null,
          publicStatus: summary.status ?? "pending",
        });
        console.info("[mp-webhook] payment synced", summary.id, summary.status);
      } catch (error) {
        console.error("[mp-webhook] payment fetch", error);
      }
    } else {
      console.info("[mp-webhook] event", { topic, eventId });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[mp-webhook]", error);
    return NextResponse.json({ received: true });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
