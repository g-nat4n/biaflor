import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { rejectCrossOrigin } from "@/lib/security";
import {
  deleteCoupon,
  listCoupons,
  upsertCoupon,
} from "@/lib/coupons";

export async function GET() {
  try {
    await requireAdminApi();
    const coupons = await listCoupons();
    return NextResponse.json({ coupons });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("[admin/coupons]", error);
    return NextResponse.json({ error: "Falha ao listar cupons." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const body = (await request.json()) as {
      id?: string;
      code?: string;
      name?: string;
      discountType?: "percent" | "fixed";
      discountValue?: number;
      startsAt?: string;
      endsAt?: string;
      maxUses?: number | null | "";
      active?: boolean;
    };

    if (!body.code || !body.discountType || body.discountValue == null) {
      return NextResponse.json(
        { error: "Código, tipo e valor do desconto são obrigatórios." },
        { status: 400 },
      );
    }
    if (!body.startsAt || !body.endsAt) {
      return NextResponse.json(
        { error: "Informe data de início e fim." },
        { status: 400 },
      );
    }

    const rawMax = body.maxUses;
    const maxUses =
      rawMax === null || rawMax === undefined || rawMax === ""
        ? null
        : Math.max(1, Math.floor(Number(rawMax)));

    const coupon = await upsertCoupon({
      id: body.id,
      code: body.code,
      name: body.name || body.code,
      discountType: body.discountType,
      discountValue: Number(body.discountValue),
      startsAt: body.startsAt,
      endsAt: body.endsAt,
      maxUses,
      active: body.active !== false,
    });

    return NextResponse.json({ ok: true, coupon });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("[admin/coupons]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Falha ao salvar cupom.",
      },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    }
    await deleteCoupon(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    return NextResponse.json({ error: "Falha ao remover cupom." }, { status: 500 });
  }
}
