import { NextResponse } from "next/server";
import {
  createStoreOrder,
  markOrderPaid,
  saveCustomerCart,
  validateCheckoutItems,
} from "@/lib/cms";
import { getCustomerSession } from "@/lib/customer-auth";
import {
  centsToAmount,
  onlyDigits,
  splitFullName,
} from "@/lib/mercadopago";
import {
  createMercadoPagoOrder,
  summarizeOrder,
} from "@/lib/mercadopago-orders";
import { calculateShipping, onlyCepDigits } from "@/lib/shipping";

export const runtime = "nodejs";

type CartLine = {
  productId: string;
  name: string;
  quantity: number;
  priceCents: number;
  size?: string;
  color?: string;
};

type PaymentBody = {
  method: "pix" | "card" | "boleto";
  items: CartLine[];
  shippingCents?: number;
  shippingCep?: string;
  payer: {
    name: string;
    email: string;
    phone?: string;
    cpf: string;
    address?: {
      zipCode: string;
      streetName: string;
      streetNumber: string;
      neighborhood: string;
      city: string;
      federalUnit: string;
    };
  };
  card?: {
    token: string;
    paymentMethodId: string;
    installments: number;
    issuerId?: string;
  };
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function mapLocalStatus(mpStatus?: string) {
  if (mpStatus === "approved") return "paid";
  if (mpStatus === "rejected" || mpStatus === "cancelled") return "cancelled";
  return "pending";
}

function notificationUrl() {
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
  if (!base || base.includes("localhost") || base.includes("127.0.0.1")) {
    return undefined;
  }
  if (!base.startsWith("https://")) return undefined;
  return `${base}/api/webhooks/mercadopago`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PaymentBody;

    if (!body?.items?.length) {
      return NextResponse.json({ error: "Carrinho vazio." }, { status: 400 });
    }
    if (!body.payer?.name?.trim() || !body.payer?.email?.trim() || !body.payer?.cpf) {
      return NextResponse.json(
        { error: "Informe nome, e-mail e CPF." },
        { status: 400 },
      );
    }
    if (!isValidEmail(body.payer.email)) {
      return NextResponse.json({ error: "E-mail inválido." }, { status: 400 });
    }

    const cpf = onlyDigits(body.payer.cpf);
    if (cpf.length !== 11) {
      return NextResponse.json({ error: "CPF inválido." }, { status: 400 });
    }

    let items;
    try {
      items = await validateCheckoutItems(body.items);
    } catch (validationError) {
      return NextResponse.json(
        {
          error:
            validationError instanceof Error
              ? validationError.message
              : "Carrinho inválido.",
        },
        { status: 400 },
      );
    }

    const subtotalCents = items.reduce(
      (sum, item) => sum + item.priceCents * item.quantity,
      0,
    );

    const shippingCep = onlyCepDigits(
      body.shippingCep || body.payer.address?.zipCode || "",
    );
    let shippingCents = Math.max(0, Number(body.shippingCents ?? 0));
    if (shippingCep.length === 8) {
      try {
        shippingCents = calculateShipping(shippingCep, subtotalCents).priceCents;
      } catch {
        // mantém frete enviado se CEP inválido no servidor
      }
    }

    const totalCents = subtotalCents + shippingCents;
    if (totalCents < 100) {
      return NextResponse.json(
        { error: "Valor mínimo para pagamento é R$ 1,00." },
        { status: 400 },
      );
    }

    const amount = centsToAmount(totalCents).toFixed(2);
    const session = await getCustomerSession();
    const { firstName, lastName } = splitFullName(body.payer.name);
    const email = (session?.email || body.payer.email).trim().toLowerCase();
    const payerFirstName =
      body.method === "pix" && process.env.NODE_ENV !== "production"
        ? "APRO"
        : firstName;

    let paymentMethod: Record<string, unknown>;

    if (body.method === "pix") {
      paymentMethod = {
        id: "pix",
        type: "bank_transfer",
      };
    } else if (body.method === "boleto") {
      const address = body.payer.address;
      if (
        !address?.zipCode ||
        !address.streetName ||
        !address.streetNumber ||
        !address.neighborhood ||
        !address.city ||
        !address.federalUnit
      ) {
        return NextResponse.json(
          { error: "Para boleto, preencha o endereço completo." },
          { status: 400 },
        );
      }
      paymentMethod = {
        id: "bolbradesco",
        type: "ticket",
      };
    } else if (body.method === "card") {
      if (!body.card?.token || !body.card.paymentMethodId) {
        return NextResponse.json(
          { error: "Dados do cartão incompletos." },
          { status: 400 },
        );
      }
      paymentMethod = {
        id: body.card.paymentMethodId,
        type: "credit_card",
        token: body.card.token,
        installments: body.card.installments || 1,
      };
    } else {
      return NextResponse.json({ error: "Método inválido." }, { status: 400 });
    }

    const localOrderId = `biaflor-${Date.now()}`;
    const hookUrl = notificationUrl();

    const orderBody: Record<string, unknown> = {
      type: "online",
      processing_mode: "automatic",
      total_amount: amount,
      external_reference: localOrderId,
      ...(hookUrl ? { notification_url: hookUrl } : {}),
      payer: {
        email,
        first_name: payerFirstName,
        last_name: lastName,
        identification: {
          type: "CPF",
          number: cpf,
        },
        ...(body.method === "boleto" && body.payer.address
          ? {
              address: {
                zip_code: onlyDigits(body.payer.address.zipCode),
                street_name: body.payer.address.streetName,
                street_number: body.payer.address.streetNumber,
                neighborhood: body.payer.address.neighborhood,
                city: body.payer.address.city,
                state: body.payer.address.federalUnit.toUpperCase().slice(0, 2),
              },
            }
          : {}),
      },
      transactions: {
        payments: [
          {
            amount,
            payment_method: paymentMethod,
          },
        ],
      },
    };

    const order = await createMercadoPagoOrder(orderBody);
    const summary = summarizeOrder(order);
    const localStatus = mapLocalStatus(summary.status);

    await createStoreOrder({
      id: localOrderId,
      status: localStatus === "paid" ? "pending" : localStatus,
      customerId: session?.id ?? null,
      customerName: (session?.name || body.payer.name).trim(),
      customerEmail: email,
      customerPhone: body.payer.phone ? onlyDigits(body.payer.phone) : "",
      shippingCents,
      shippingCep: shippingCep.length === 8 ? shippingCep : null,
      subtotalCents,
      totalCents,
      paymentMethod: body.method,
      paymentId: String(summary.id),
      items,
      notes: `MP status: ${summary.status ?? "n/a"} · ${summary.statusDetail ?? ""}`.trim(),
    });

    if (localStatus === "paid") {
      await markOrderPaid(localOrderId);
    }

    if (session?.id) {
      try {
        await saveCustomerCart(session.id, []);
      } catch (cartError) {
        console.error("[payments] clear customer cart", cartError);
      }
    }

    return NextResponse.json({
      ...summary,
      localOrderId,
    });
  } catch (error) {
    console.error("[payments]", error);
    const apiMessage =
      error instanceof Error
        ? error.message
        : "Não foi possível processar o pagamento.";

    const liveBlocked =
      apiMessage.toLowerCase().includes("live credentials") ||
      apiMessage.toLowerCase().includes("unauthorized use of live");
    const unprocessable = apiMessage.toLowerCase().includes("unprocessable");

    const friendly = apiMessage.includes("MERCADOPAGO_ACCESS_TOKEN")
      ? "Pagamento ainda não configurado. Adicione as credenciais do Mercado Pago no .env."
      : liveBlocked
        ? "Credenciais inválidas para cobrança. Use as chaves de Teste da aplicação Checkout Transparente."
        : unprocessable && process.env.NODE_ENV !== "production"
          ? "Cartão de teste não aceito pela API Orders. Use Mastercard 5474 9254 3267 0366 ou Visa 4235 6477 2802 5682 (11/2030, CVV 123, nome APRO)."
          : process.env.NODE_ENV !== "production"
            ? `Falha ao criar pagamento: ${apiMessage}`
            : "Falha ao criar pagamento. Verifique os dados e tente novamente.";

    return NextResponse.json(
      {
        error: friendly,
        detail: apiMessage,
      },
      { status: liveBlocked ? 401 : 500 },
    );
  }
}
