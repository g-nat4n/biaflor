import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getDashboardStats, seedCmsIfEmpty } from "@/lib/cms";

export async function GET() {
  try {
    await requireAdminApi();
    await seedCmsIfEmpty();
    const stats = await getDashboardStats();
    return NextResponse.json(stats);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("[admin/stats]", error);
    return NextResponse.json({ error: "Falha ao carregar estatísticas." }, { status: 500 });
  }
}
