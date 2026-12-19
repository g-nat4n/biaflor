import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { rejectCrossOrigin, safeInternalPath } from "@/lib/security";
import {
  addMedia,
  deleteMedia,
  listMedia,
  seedCmsIfEmpty,
  seedMediaLibrary,
} from "@/lib/cms";

export async function GET() {
  try {
    await requireAdminApi();
    await seedCmsIfEmpty();
    await seedMediaLibrary();
    return NextResponse.json({ media: await listMedia() });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao listar mídias." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const body = (await request.json()) as { url?: string; alt?: string };
    const url = safeInternalPath(body.url, "");
    if (!url) {
      return NextResponse.json({ error: "URL obrigatória." }, { status: 400 });
    }
    body.url = url;
    const media = await addMedia(body.url.trim(), body.alt?.trim() ?? "");
    return NextResponse.json({ ok: true, media });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao salvar mídia." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    await deleteMedia(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao remover mídia." }, { status: 500 });
  }
}
