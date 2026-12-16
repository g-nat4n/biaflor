import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { seedCmsIfEmpty, seedMediaLibrary } from "@/lib/cms";

export async function POST() {
  try {
    await requireAdminApi();
    const result = await seedCmsIfEmpty();
    const media = await seedMediaLibrary();
    return NextResponse.json({ ok: true, ...result, media });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("[admin/seed]", error);
    return NextResponse.json({ error: "Falha ao popular dados." }, { status: 500 });
  }
}
