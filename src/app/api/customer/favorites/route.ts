import { NextResponse } from "next/server";
import { getCustomerFavorites, saveCustomerFavorites } from "@/lib/cms";
import { getCustomerSession } from "@/lib/customer-auth";
import { rejectCrossOrigin } from "@/lib/security";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, items: [] }, { status: 401 });
  }
  const items = await getCustomerFavorites(session.id);
  return NextResponse.json({ authenticated: true, items });
}

export async function PUT(request: Request) {
  const blocked = rejectCrossOrigin(request);
  if (blocked) return blocked;

  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Faça login para salvar os favoritos." },
      { status: 401 },
    );
  }

  try {
    const body = (await request.json()) as { items?: unknown };
    const items = Array.isArray(body.items) ? body.items : [];
    await saveCustomerFavorites(session.id, items);
    return NextResponse.json({ ok: true, items });
  } catch (error) {
    console.error("[customer/favorites]", error);
    return NextResponse.json(
      { error: "Não foi possível salvar os favoritos." },
      { status: 500 },
    );
  }
}
