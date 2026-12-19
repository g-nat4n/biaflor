import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { rejectCrossOrigin } from "@/lib/security";
import { deleteProduct, listProducts, seedCmsIfEmpty, upsertProduct } from "@/lib/cms";
import type { Product } from "@/types";

export async function GET() {
  try {
    await requireAdminApi();
    await seedCmsIfEmpty();
    return NextResponse.json({ products: await listProducts() });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao listar produtos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const product = (await request.json()) as Product;
    if (!product?.id || !product.slug || !product.name) {
      return NextResponse.json({ error: "Dados incompletos." }, { status: 400 });
    }
    await upsertProduct(product);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("[admin/products]", error);
    return NextResponse.json({ error: "Falha ao salvar produto." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    await deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao remover produto." }, { status: 500 });
  }
}
