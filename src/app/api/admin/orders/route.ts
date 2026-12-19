import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { rejectCrossOrigin } from "@/lib/security";
import {
  enrichOrderItemsWithImages,
  listOrders,
  seedCmsIfEmpty,
  updateAdminOrder,
} from "@/lib/cms";

export async function GET() {
  try {
    await requireAdminApi();
    await seedCmsIfEmpty();
    const orders = await enrichOrderItemsWithImages(await listOrders());
    return NextResponse.json({ orders });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao listar pedidos." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const body = (await request.json()) as {
      id?: string;
      status?: string;
      notes?: string | null;
      shippingCents?: number;
      trackingCode?: string | null;
    };

    if (!body.id) {
      return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    }

    const order = await updateAdminOrder(body.id, {
      status: body.status,
      notes: body.notes,
      shippingCents: body.shippingCents,
      trackingCode: body.trackingCode,
    });

    if (!order) {
      return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, order });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("[admin/orders]", error);
    const message =
      error instanceof Error ? error.message : "Falha ao atualizar pedido.";
    const invalid =
      message.includes("Status") ||
      message.includes("não pode") ||
      message.includes("não volta") ||
      message.includes("não é permitida");
    return NextResponse.json(
      { error: message },
      { status: invalid ? 400 : 500 },
    );
  }
}
