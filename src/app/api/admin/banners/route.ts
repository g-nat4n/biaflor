import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { rejectCrossOrigin, safeInternalPath } from "@/lib/security";
import {
  deleteBanner,
  listBanners,
  seedCmsIfEmpty,
  upsertBanner,
  type Banner,
} from "@/lib/cms";

export async function GET() {
  try {
    await requireAdminApi();
    await seedCmsIfEmpty();
    return NextResponse.json({ banners: await listBanners() });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao listar banners." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const banner = (await request.json()) as Banner;
    if (!banner?.id || !banner.title || !banner.image) {
      return NextResponse.json({ error: "Dados incompletos." }, { status: 400 });
    }
    await upsertBanner({
      ...banner,
      href: safeInternalPath(banner.href, "/produtos"),
      image: safeInternalPath(banner.image, "/instagram/post-1.jpg"),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao salvar banner." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    await deleteBanner(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao remover banner." }, { status: 500 });
  }
}
