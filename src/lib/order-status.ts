export const ORDER_STATUSES = [
  "pending",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const FORWARD: Record<OrderStatus, OrderStatus[]> = {
  pending: ["pending", "paid", "shipped", "delivered", "cancelled"],
  paid: ["paid", "shipped", "delivered", "cancelled"],
  shipped: ["shipped", "delivered", "cancelled"],
  delivered: ["delivered", "cancelled"],
  cancelled: ["cancelled"],
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function canCustomerCancel(status: string) {
  return status === "pending" || status === "paid";
}

export function isFulfillmentLocked(status: string) {
  return status === "shipped" || status === "delivered";
}

export function assertAdminStatusTransition(current: string, next: string) {
  if (!isOrderStatus(next)) {
    throw new Error("Status de pedido inválido.");
  }
  if (!isOrderStatus(current)) {
    throw new Error("Status atual do pedido é inválido.");
  }
  if (!FORWARD[current].includes(next)) {
    if (current === "cancelled") {
      throw new Error("Pedido cancelado não pode ser reaberto.");
    }
    if (current === "shipped" || current === "delivered") {
      throw new Error(
        "Pedido enviado ou entregue não volta para pagamento. Cancele só se precisar estornar.",
      );
    }
    throw new Error("Essa mudança de status não é permitida.");
  }
}

export function fulfillmentLockMessage(status: string) {
  return status === "delivered"
    ? "Este pedido já foi entregue. Para troca ou devolução, fale conosco pelo WhatsApp."
    : "Este pedido já foi enviado. Para troca ou devolução, fale conosco pelo WhatsApp.";
}
