import { NextResponse } from "next/server";
import { listOrdersByCustomer } from "@/lib/cms";
import { getCustomerSession } from "@/lib/customer-auth";
import { customerVisibleNotes } from "@/lib/payment-errors";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const orders = await listOrdersByCustomer({
      customerId: session.id,
      email: session.email,
      emailVerified: session.emailVerified,
    });
    return NextResponse.json({
      orders: orders.map((order) => ({
        ...order,
        notes: customerVisibleNotes(order.notes),
        paymentId: null,
      })),
    });
  } catch (error) {
    console.error("[customer/orders]", error);
    return NextResponse.json({ error: "Falha ao listar pedidos." }, { status: 500 });
  }
}
