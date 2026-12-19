import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/cms";
import { customerOwnsOrder, getCustomerSession } from "@/lib/customer-auth";
import { cancelStoreOrder } from "@/lib/order-cancel";
import { customerVisibleNotes } from "@/lib/payment-errors";
import { enforceRateLimit, rejectCrossOrigin } from "@/lib/security";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  const limited = enforceRateLimit(request, "order-cancel", 8, 10 * 60 * 1000);
  if (limited) return limited;
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;

  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const order = await getOrderById(id);
    const ownsOrder = Boolean(order && customerOwnsOrder(order, session));

    if (!order || !ownsOrder) {
      return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    }

    if (order.status === "cancelled") {
      return NextResponse.json({
        ok: true,
        order: { ...order, notes: customerVisibleNotes(order.notes), paymentId: null },
      });
    }

    if (order.status !== "pending" && order.status !== "paid") {
      const delivered = order.status === "delivered";
      return NextResponse.json(
        {
          error: delivered
            ? "Este pedido já foi entregue. Para troca ou devolução, fale conosco pelo WhatsApp."
            : "Este pedido já foi enviado. Para troca ou devolução, fale conosco pelo WhatsApp.",
        },
        { status: 400 },
      );
    }

    const updated = await cancelStoreOrder(id, { actor: "customer" });
    if (!updated) {
      return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      refunded: order.status === "paid",
      order: {
        ...updated,
        notes: customerVisibleNotes(updated.notes),
        paymentId: null,
      },
    });
  } catch (error) {
    console.error("[customer/orders/cancel]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível cancelar o pedido.",
      },
      { status: 400 },
    );
  }
}
