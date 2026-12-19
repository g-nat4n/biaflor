import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { rejectCrossOrigin } from "@/lib/security";
import { deleteCategory, listCategories, seedCmsIfEmpty, upsertCategory } from "@/lib/cms";
import type { Category } from "@/types";

export async function GET() {
  try {
    await requireAdminApi();
    await seedCmsIfEmpty();
    return NextResponse.json({ categories: await listCategories() });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao listar categorias." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const category = (await request.json()) as Category;
    if (!category?.slug || !category.name) {
      return NextResponse.json({ error: "Dados incompletos." }, { status: 400 });
    }
    await upsertCategory(category);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao salvar categoria." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const slug = new URL(request.url).searchParams.get("slug");
    if (!slug) return NextResponse.json({ error: "Slug obrigatório." }, { status: 400 });
    await deleteCategory(slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao remover categoria." }, { status: 500 });
  }
}
