import { randomUUID } from "crypto";
import { getMercadoPagoAccessToken } from "@/lib/mercadopago";

type OrderPaymentMethod = {
  id: string;
  type: string;
  token?: string;
  installments?: number;
  ticket_url?: string | null;
  qr_code?: string | null;
  qr_code_base64?: string | null;
  barcode_content?: string | null;
};

type OrderPayment = {
  id?: string;
  status?: string;
  status_detail?: string;
  amount?: string | number;
  payment_method?: OrderPaymentMethod;
};

export type MercadoPagoOrder = {
  id: string;
  status?: string;
  status_detail?: string;
  external_reference?: string;
  total_amount?: string | number;
  transactions?: {
    payments?: OrderPayment[];
  };
};

export function mercadoPagoOrderAmountCents(order: MercadoPagoOrder) {
  const raw = order.total_amount ?? order.transactions?.payments?.[0]?.amount;
  const value = Number(raw);
  if (!Number.isFinite(value)) return null;
  return Math.round(value * 100);
}

function mapPublicStatus(status?: string, detail?: string) {
  if (status === "processed" || detail === "accredited") return "approved";
  if (status === "action_required" || status === "created" || status === "processing") {
    return "pending";
  }
  if (status === "cancelled" || status === "canceled") return "cancelled";
  if (status === "failed" || status === "expired") return "rejected";
  if (status === "refunded" || detail === "refunded") return "refunded";
  return status ?? "pending";
}

export function summarizeOrder(order: MercadoPagoOrder) {
  const payment = order.transactions?.payments?.[0];
  const method = payment?.payment_method;
  const status = mapPublicStatus(
    payment?.status ?? order.status,
    payment?.status_detail ?? order.status_detail,
  );

  return {
    id: order.id,
    status,
    statusDetail: payment?.status_detail ?? order.status_detail ?? null,
    paymentMethodId: method?.id ?? null,
    transactionAmount: null as number | null,
    pix: {
      qrCode: method?.qr_code ?? null,
      qrCodeBase64: method?.qr_code_base64 ?? null,
      ticketUrl: method?.ticket_url ?? null,
    },
    boleto: {
      ticketUrl: method?.ticket_url ?? null,
      barcode: method?.barcode_content ?? null,
    },
  };
}

async function mpFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getMercadoPagoAccessToken();
  const response = await fetch(`https://api.mercadopago.com${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": randomUUID(),
      ...(init?.headers ?? {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Orders API: cartão recusado volta 402 com o pedido em `data` — não é falha de integração.
    if (response.status === 402) {
      const declined = (data as { data?: T }).data;
      if (declined && typeof declined === "object") {
        return declined;
      }
    }
    const errors = (data as {
      errors?: Array<{ message?: string; details?: string[]; code?: string }>;
      message?: string;
      cause?: Array<{ description?: string; code?: string | number }>;
    }).errors;
    const cause = (data as { cause?: Array<{ description?: string }> }).cause;
    const detailBits = [
      ...(errors ?? []).flatMap((item) => [
        item.message,
        ...(item.details ?? []),
      ]),
      ...(cause ?? []).map((item) => item.description),
    ].filter(Boolean);
    const message =
      detailBits[0] ||
      (data as { message?: string }).message ||
      `Mercado Pago HTTP ${response.status}`;
    const error = new Error(
      detailBits.length > 1 ? `${message} (${detailBits.slice(1).join("; ")})` : message,
    ) as Error & { status?: number; body?: unknown };
    error.status = response.status;
    error.body = data;
    throw error;
  }
  return data as T;
}

export async function createMercadoPagoOrder(body: Record<string, unknown>) {
  return mpFetch<MercadoPagoOrder>("/v1/orders", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function getMercadoPagoOrder(id: string) {
  if (!/^ORD[A-Z0-9]{8,64}$/i.test(id)) {
    throw new Error("Identificador de pagamento inválido.");
  }
  return mpFetch<MercadoPagoOrder>(`/v1/orders/${encodeURIComponent(id)}`, {
    method: "GET",
  });
}

function isAlreadySettledError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  return (
    message.includes("already refunded") ||
    message.includes("order_already_refunded") ||
    message.includes("already cancelled") ||
    message.includes("already canceled")
  );
}

export async function cancelMercadoPagoOrder(id: string) {
  try {
    return await mpFetch<MercadoPagoOrder>(`/v1/orders/${id}/cancel`, {
      method: "POST",
    });
  } catch (error) {
    if (isAlreadySettledError(error)) {
      return getMercadoPagoOrder(id);
    }
    throw error;
  }
}

export async function refundMercadoPagoOrder(id: string) {
  try {
    return await mpFetch<MercadoPagoOrder>(`/v1/orders/${id}/refund`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : "";
    if (
      message.includes("already refunded") ||
      message.includes("order_already_refunded")
    ) {
      return getMercadoPagoOrder(id);
    }
    throw error;
  }
}

export async function reverseMercadoPagoOrder(id: string) {
  const current = await getMercadoPagoOrder(id);
  const summary = summarizeOrder(current);
  const rawStatus = current.status ?? "";
  const rawDetail = current.status_detail ?? "";

  if (
    summary.status === "refunded" ||
    rawStatus === "refunded" ||
    rawDetail === "refunded" ||
    summary.status === "cancelled" ||
    summary.status === "rejected"
  ) {
    return { action: "none" as const, order: current };
  }

  if (summary.status === "approved" || rawStatus === "processed") {
    const refunded = await refundMercadoPagoOrder(id);
    return { action: "refund" as const, order: refunded };
  }

  try {
    const cancelled = await cancelMercadoPagoOrder(id);
    return { action: "cancel" as const, order: cancelled };
  } catch (cancelError) {
    const latest = await getMercadoPagoOrder(id);
    const latestSummary = summarizeOrder(latest);
    if (latestSummary.status === "approved" || latest.status === "processed") {
      const refunded = await refundMercadoPagoOrder(id);
      return { action: "refund" as const, order: refunded };
    }
    throw cancelError;
  }
}
