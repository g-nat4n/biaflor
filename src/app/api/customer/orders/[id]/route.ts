import { NextResponse } from "next/server";
import {
  enrichOrderItemsWithImages,
  getOrderById,
} from "@/lib/cms";
import { customerOwnsOrder, getCustomerSession } from "@/lib/customer-auth";
import { customerVisibleNotes } from "@/lib/payment-errors";

type Params = { params: Promise<{ id: string }> };

async function loadOwnedOrder(
  id: string,
  session: { id: string; email: string; emailVerified: boolean },
) {
  const order = await getOrderById(id);
  if (!order) return null;
  return customerOwnsOrder(order, session) ? order : null;
}

export async function GET(_request: Request, { params }: Params) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { id } = await params;
    const order = await loadOwnedOrder(id, session);
    if (!order) {
      return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    }

    const [enriched] = await enrichOrderItemsWithImages([order]);
    const payload = enriched ?? order;
    return NextResponse.json({
      order: {
        ...payload,
        notes: customerVisibleNotes(payload.notes),
        paymentId: null,
      },
    });
  } catch (error) {
    console.error("[customer/orders/id]", error);
    return NextResponse.json({ error: "Falha ao carregar pedido." }, { status: 500 });
  }
}
