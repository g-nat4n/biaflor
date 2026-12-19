import { NextResponse } from "next/server";
import {
  createStoreOrder,
  markOrderPaid,
  saveCustomerCart,
  validateCheckoutItems,
} from "@/lib/cms";
import {
  incrementCouponUsage,
  validateCouponForCheckout,
} from "@/lib/coupons";
import { getCustomerSession } from "@/lib/customer-auth";
import {
  centsToAmount,
  onlyDigits,
  splitFullName,
} from "@/lib/mercadopago";
import {
  cancelMercadoPagoOrder,
  createMercadoPagoOrder,
  getMercadoPagoOrder,
  mercadoPagoOrderAmountCents,
  summarizeOrder,
} from "@/lib/mercadopago-orders";
import { calculateShipping, onlyCepDigits } from "@/lib/shipping";
import { friendlyPaymentError, paymentStatusReason } from "@/lib/payment-errors";
import { clampText, enforceRateLimit, rejectCrossOrigin } from "@/lib/security";
import {
  checkoutCookieOptions,
  signCheckoutToken,
} from "@/lib/checkout-access";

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
  couponCode?: string;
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

export async function POST(request: Request) {
  try {
    const limited = enforceRateLimit(request, "payments-create", 10, 10 * 60 * 1000);
    if (limited) return limited;
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;

    const body = (await request.json()) as PaymentBody;

    if (!body?.items?.length) {
      return NextResponse.json({ error: "Carrinho vazio." }, { status: 400 });
    }
    const payerName = clampText(body.payer?.name ?? "", 80);
    const payerEmail = clampText(body.payer?.email ?? "", 120);
    if (!payerName || !payerEmail || !body.payer?.cpf) {
      return NextResponse.json(
        { error: "Informe nome, e-mail e CPF." },
        { status: 400 },
      );
    }
    body.payer.name = payerName;
    body.payer.email = payerEmail;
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
    if (shippingCep.length !== 8) {
      return NextResponse.json(
        { error: "Informe um CEP válido para calcular o frete." },
        { status: 400 },
      );
    }

    let shippingCents = 0;
    try {
      shippingCents = calculateShipping(shippingCep, subtotalCents).priceCents;
    } catch {
      return NextResponse.json(
        { error: "CEP inválido. Confira o CEP de entrega." },
        { status: 400 },
      );
    }

    let discountCents = 0;
    let couponCode: string | null = null;
    const requestedCoupon = body.couponCode?.trim() ?? "";
    if (requestedCoupon) {
      const couponResult = await validateCouponForCheckout(
        requestedCoupon,
        subtotalCents,
      );
      if (!couponResult.ok) {
        return NextResponse.json({ error: couponResult.error }, { status: 400 });
      }
      discountCents = couponResult.discountCents;
      couponCode = couponResult.coupon.code;
    }

    const totalCents = Math.max(0, subtotalCents - discountCents) + shippingCents;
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
        installments: Math.min(
          12,
          Math.max(1, Math.floor(Number(body.card.installments) || 1)),
        ),
      };
    } else {
      return NextResponse.json({ error: "Método inválido." }, { status: 400 });
    }

    const localOrderId = `biaflor-${Date.now()}`;

    // Orders API (/v1/orders) não aceita `notification_url` no body —
    // webhooks ficam na config do app no Mercado Pago + polling no checkout.
    const orderBody: Record<string, unknown> = {
      type: "online",
      processing_mode: "automatic",
      total_amount: amount,
      external_reference: localOrderId,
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
    let chargedCents = mercadoPagoOrderAmountCents(order);
    if (chargedCents == null) {
      const fresh = await getMercadoPagoOrder(order.id);
      chargedCents = mercadoPagoOrderAmountCents(fresh);
    }
    if (chargedCents !== totalCents) {
      try {
        await cancelMercadoPagoOrder(order.id);
      } catch (cancelError) {
        console.error("[payments] amount mismatch cancel", cancelError);
      }
      return NextResponse.json(
        { error: "O valor do pagamento não confere. Tente de novo." },
        { status: 409 },
      );
    }

    const summary = summarizeOrder(order);
    const localStatus = mapLocalStatus(summary.status);

    const createdOrder = await createStoreOrder({
      id: localOrderId,
      status: localStatus === "paid" ? "pending" : localStatus,
      customerId: session?.id ?? null,
      customerName: (session?.name || body.payer.name).trim(),
      customerEmail: email,
      customerPhone: body.payer.phone ? onlyDigits(body.payer.phone) : "",
      shippingCents,
      shippingCep: shippingCep.length === 8 ? shippingCep : null,
      subtotalCents,
      discountCents,
      couponCode,
      totalCents,
      paymentMethod: body.method,
      paymentId: String(summary.id),
      items,
      notes: `MP status: ${summary.status ?? "n/a"} · ${summary.statusDetail ?? ""}`.trim(),
    });

    if (couponCode && localStatus !== "cancelled") {
      try {
        await incrementCouponUsage(couponCode);
      } catch (couponError) {
        console.error("[payments] coupon usage", couponError);
      }
    }

    if (localStatus === "paid") {
      // E-mail de pagamento confirmado sai de markOrderPaid.
      await markOrderPaid(localOrderId);
    } else if (createdOrder) {
      // Pix/boleto: confirma recebimento do pedido e aguarda pagamento.
      try {
        const { sendOrderReceivedEmail } = await import("@/lib/order-email");
        await sendOrderReceivedEmail(createdOrder);
      } catch (mailError) {
        console.error("[payments] order email", mailError);
      }
    }

    if (session?.id) {
      try {
        await saveCustomerCart(session.id, []);
      } catch (cartError) {
        console.error("[payments] clear customer cart", cartError);
      }
    }

    const response = NextResponse.json({
      ...summary,
      statusDetail: summary.statusDetail,
      reason: paymentStatusReason(summary.statusDetail),
      localOrderId,
      discountCents,
      couponCode,
      totalCents,
      subtotalCents,
      shippingCents,
    });
    response.cookies.set(
      checkoutCookieOptions(
        await signCheckoutToken({
          paymentId: String(summary.id),
          orderId: localOrderId,
        }),
      ),
    );
    return response;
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

    const friendly =
      process.env.NODE_ENV !== "production" && unprocessable
        ? "Cartão de teste não aceito. Use Mastercard 5474 9254 3267 0366 ou Visa 4235 6477 2802 5682 (11/2030, CVV 123, nome APRO)."
        : friendlyPaymentError(apiMessage);

    return NextResponse.json(
      {
        error: friendly,
        reason: friendly,
      },
      { status: liveBlocked ? 401 : 500 },
    );
  }
}
