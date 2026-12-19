import {
  mapOrder,
  restoreProductStock,
  type AdminOrder,
  type StoreOrderItem,
} from "@/lib/cms";
import { decrementCouponUsage } from "@/lib/coupons";
import { withTransaction } from "@/lib/db";
import { getPaymentClient } from "@/lib/mercadopago";
import { getRefundClient, summarizePayment } from "@/lib/mercadopago-admin";
import { reverseMercadoPagoOrder } from "@/lib/mercadopago-orders";
import {
  canCustomerCancel,
  fulfillmentLockMessage,
  isFulfillmentLocked,
} from "@/lib/order-status";
import { randomUUID } from "crypto";

function parseOrderItems(items: unknown): StoreOrderItem[] {
  if (Array.isArray(items)) return items as StoreOrderItem[];
  if (typeof items === "string") {
    try {
      const parsed = JSON.parse(items) as unknown;
      return Array.isArray(parsed) ? (parsed as StoreOrderItem[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

async function reverseLegacyPayment(paymentId: string) {
  const summary = await summarizePayment(paymentId);
  if (summary.canRefund) {
    const refunds = getRefundClient();
    await refunds.create({
      payment_id: paymentId,
      requestOptions: { idempotencyKey: randomUUID() },
    });
    return "refund" as const;
  }
  if (summary.canCancel) {
    const payment = getPaymentClient();
    await payment.cancel({ id: paymentId });
    return "cancel" as const;
  }
  if (
    summary.status === "refunded" ||
    summary.status === "cancelled" ||
    summary.status === "rejected"
  ) {
    return "none" as const;
  }
  throw new Error(
    `Não foi possível estornar o pagamento (status: ${summary.status ?? "desconhecido"}).`,
  );
}

async function reverseOrderPayment(order: AdminOrder) {
  if (!order.paymentId) return "none" as const;
  if (order.paymentId.startsWith("ORD")) {
    const result = await reverseMercadoPagoOrder(order.paymentId);
    return result.action;
  }
  return reverseLegacyPayment(order.paymentId);
}

export async function cancelStoreOrder(
  id: string,
  options?: { allowShipped?: boolean; actor?: "customer" | "admin" },
) {
  const outcome = await withTransaction(async (client) => {
    const locked = await client.query(
      "SELECT * FROM orders WHERE id = $1 FOR UPDATE",
      [id],
    );
    if (!locked.rows[0]) return { order: null, cancelledNow: false, refunded: false };

    const order = mapOrder(locked.rows[0] as Record<string, unknown>);
    if (order.status === "cancelled") {
      return { order, cancelledNow: false, refunded: false };
    }

    if (isFulfillmentLocked(order.status) && !options?.allowShipped) {
      throw new Error(fulfillmentLockMessage(order.status));
    }
    if (!options?.allowShipped && !canCustomerCancel(order.status)) {
      throw new Error(fulfillmentLockMessage(order.status));
    }

    let paymentAction: "refund" | "cancel" | "none" = "none";
    try {
      paymentAction = await reverseOrderPayment(order);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível estornar o pagamento.";
      throw new Error(
        options?.actor === "customer"
          ? "Não foi possível cancelar agora. Tente de novo ou fale conosco."
          : `Estorno/cancelamento no Mercado Pago falhou: ${message}`,
      );
    }

    const actor = options?.actor === "customer" ? "cliente" : "loja";
    const moneyNote =
      paymentAction === "refund"
        ? "Pagamento estornado no Mercado Pago."
        : paymentAction === "cancel"
          ? "Pagamento pendente cancelado no Mercado Pago."
          : "Pedido cancelado.";
    const notes = [order.notes, `Cancelado por ${actor}. ${moneyNote}`]
      .filter(Boolean)
      .join("\n");

    const updated = await client.query(
      `UPDATE orders
       SET status = 'cancelled', notes = $2, updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [order.id, notes],
    );

    const shouldRestoreStock =
      order.status === "paid" ||
      order.status === "shipped" ||
      order.status === "delivered";

    if (shouldRestoreStock) {
      const items = parseOrderItems(order.items);
      for (const item of items) {
        if (!item?.productId) continue;
        await restoreProductStock(item.productId, {
          color: item.color,
          size: item.size,
          quantity: item.quantity,
        });
      }
    }

    if (order.couponCode) {
      try {
        await decrementCouponUsage(order.couponCode);
      } catch (couponError) {
        console.error("[orders] coupon restore", couponError);
      }
    }

    return {
      order: updated.rows[0]
        ? mapOrder(updated.rows[0] as Record<string, unknown>)
        : { ...order, status: "cancelled", notes },
      cancelledNow: true,
      refunded: paymentAction === "refund",
    };
  });

  if (outcome.cancelledNow && outcome.order) {
    try {
      const { sendOrderCancelledEmail } = await import("@/lib/order-email");
      await sendOrderCancelledEmail(outcome.order, outcome.refunded);
    } catch (mailError) {
      console.error("[orders] cancel email", mailError);
    }
  }

  return outcome.order as AdminOrder | null;
}
