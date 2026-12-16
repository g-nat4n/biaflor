import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  enrichOrderItemsWithImages,
  listOrders,
  seedCmsIfEmpty,
  updateOrderStatus,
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
    await requireAdminApi();
    const body = (await request.json()) as { id?: string; status?: string };
    if (!body.id || !body.status) {
      return NextResponse.json({ error: "ID e status obrigatórios." }, { status: 400 });
    }
    await updateOrderStatus(body.id, body.status);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao atualizar pedido." }, { status: 500 });
  }
}
