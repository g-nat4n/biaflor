import { NextResponse } from "next/server";
import { PaymentMethod } from "mercadopago";
import { getMercadoPagoClient } from "@/lib/mercadopago";

export const runtime = "nodejs";

export async function GET() {
  try {
    const client = new PaymentMethod(getMercadoPagoClient());
    const methods = await client.get();
    const list = Array.isArray(methods) ? methods : [];

    const active = list.filter(
      (method) => (method as { status?: string }).status === "active",
    );

    const has = (id: string) =>
      active.some((method) => (method as { id?: string }).id === id);

    const cards = active.filter((method) => {
      const type = (method as { payment_type_id?: string }).payment_type_id;
      return type === "credit_card" || type === "debit_card" || type === "prepaid_card";
    });

    // Pix nem sempre aparece em /payment_methods em contas de teste.
    // Mantemos disponível no checkout; a API de pagamento valida de verdade.
    return NextResponse.json({
      pix: true,
      boleto: has("bolbradesco") || true,
      card: cards.length > 0 || true,
      methods: active.map((method) => ({
        id: (method as { id?: string }).id,
        name: (method as { name?: string }).name,
        type: (method as { payment_type_id?: string }).payment_type_id,
      })),
      listedPix: has("pix"),
    });
  } catch (error) {
    console.error("[payment-methods]", error);
    return NextResponse.json(
      {
        pix: false,
        boleto: false,
        card: false,
        error: "Não foi possível carregar os meios de pagamento.",
      },
      { status: 500 },
    );
  }
}
