"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Package } from "lucide-react";
import { AdminImage } from "@/components/admin/AdminImage";
import { StoreShell } from "@/components/layout/StoreShell";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { Button } from "@/components/ui/Button";
import type { AdminOrder, StoreOrderItem } from "@/lib/cms";
import { formatPrice } from "@/lib/format";
import {
  customerVisibleNotes,
  paymentMethodLabel,
} from "@/lib/payment-errors";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguardando pagamento",
  paid: "Pago",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const STATUS_TONE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900",
  paid: "bg-emerald-100 text-emerald-900",
  shipped: "bg-sky-100 text-sky-900",
  delivered: "bg-violet-100 text-violet-900",
  cancelled: "bg-rose-100 text-rose-900",
};

export default function CustomerOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelMessage, setCancelMessage] = useState<string | null>(null);

  const load = async (id: string) => {
    const response = await fetch(`/api/customer/orders/${id}`);
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 401) {
        window.location.assign("/login");
        return;
      }
      throw new Error(data.error || "Pedido não encontrado.");
    }
    setOrder(data.order);
  };

  useEffect(() => {
    const id = params?.id;
    if (!id) return;
    (async () => {
      try {
        await load(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao carregar.");
      } finally {
        setLoading(false);
      }
    })();
  }, [params?.id]);

  const cancelOrder = async () => {
    if (!order) return;
    const paid = order.status === "paid";
    const confirmText = paid
      ? "Cancelar este pedido e estornar o pagamento?"
      : "Cancelar este pedido? O pagamento ainda não foi confirmado.";
    if (!window.confirm(confirmText)) return;

    setCancelling(true);
    setCancelMessage(null);
    try {
      const response = await fetch(`/api/customer/orders/${order.id}/cancel`, {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Não foi possível cancelar.");
      }
      setOrder(data.order);
      setCancelMessage(
        data.refunded
          ? "Pedido cancelado. O estorno foi solicitado no mesmo meio de pagamento."
          : "Pedido cancelado.",
      );
    } catch (err) {
      setCancelMessage(
        err instanceof Error ? err.message : "Não foi possível cancelar.",
      );
    } finally {
      setCancelling(false);
    }
  };

  const items = Array.isArray(order?.items)
    ? (order.items as StoreOrderItem[])
    : [];
  const notes = customerVisibleNotes(order?.notes);
  const canCancel =
    order?.status === "pending" || order?.status === "paid";

  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        <div className="mx-auto max-w-3xl space-y-6">
          <Link
            href="/conta"
            className="inline-flex items-center gap-2 text-sm font-medium text-burgundy"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para minha conta
          </Link>

          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
              Carregando pedido…
            </div>
          ) : error || !order ? (
            <div className="rounded-[1.5rem] bg-cream p-8 text-center shadow-[var(--shadow-card)]">
              <p className="text-sm text-muted">{error || "Pedido não encontrado."}</p>
              <Button href="/conta" className="mt-4">
                Minha conta
              </Button>
            </div>
          ) : (
            <div className="space-y-5 rounded-[1.75rem] border border-line bg-cream p-5 shadow-[var(--shadow-card)] sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rose">
                    Detalhe do pedido
                  </p>
                  <h1 className="font-serif text-3xl text-burgundy">#{order.id}</h1>
                  <p className="text-sm text-muted">
                    {new Date(order.createdAt).toLocaleString("pt-BR")}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold",
                    STATUS_TONE[order.status] ?? "bg-sand text-burgundy",
                  )}
                >
                  {STATUS_LABEL[order.status] ?? order.status}
                </span>
              </div>

              <OrderTimeline
                status={order.status}
                cancelledLabel={cancelMessage || "Pedido cancelado"}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-sand/60 p-4 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Pagamento
                  </p>
                  <p className="mt-1 font-medium text-burgundy">
                    {paymentMethodLabel(order.paymentMethod)}
                  </p>
                  <p className="text-xs text-muted">
                    Status: {STATUS_LABEL[order.status] ?? order.status}
                  </p>
                  {order.couponCode ? (
                    <p className="text-xs text-muted">Cupom {order.couponCode}</p>
                  ) : null}
                </div>
                <div className="rounded-2xl bg-sand/60 p-4 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Entrega
                  </p>
                  <p className="mt-1 font-medium text-burgundy">
                    {order.shippingCep ? `CEP ${order.shippingCep}` : "—"}
                  </p>
                  {order.trackingCode ? (
                    <p className="text-xs text-muted">
                      Rastreio: <strong>{order.trackingCode}</strong>
                    </p>
                  ) : (
                    <p className="text-xs text-muted">Sem código de rastreio ainda</p>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Package className="h-4 w-4 text-burgundy" />
                  <h2 className="font-semibold text-burgundy">O que você pediu</h2>
                </div>
                <ul className="space-y-2">
                  {items.map((item, index) => (
                    <li
                      key={`${order.id}-${item.productId}-${index}`}
                      className="flex items-center gap-3 rounded-2xl bg-sand/60 p-2.5"
                    >
                      <AdminImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-16 w-14 shrink-0 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-burgundy">
                          {item.quantity}× {item.name}
                        </p>
                        <p className="text-xs text-muted">
                          {[item.color, item.size].filter(Boolean).join(" · ") || "—"}
                        </p>
                      </div>
                      <p className="text-sm font-semibold">
                        {formatPrice(item.priceCents * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1 border-t border-line pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span>{formatPrice(order.subtotalCents)}</span>
                </div>
                {order.discountCents > 0 ? (
                  <div className="flex justify-between text-emerald-700">
                    <span>Desconto</span>
                    <span>−{formatPrice(order.discountCents)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span className="text-muted">Frete</span>
                  <span>
                    {order.shippingCents > 0
                      ? formatPrice(order.shippingCents)
                      : "Grátis"}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-burgundy">
                  <span>Total</span>
                  <span>{formatPrice(order.totalCents)}</span>
                </div>
              </div>

              {notes ? (
                <div className="rounded-2xl bg-sand/60 p-4 text-sm text-muted">
                  <p className="text-xs font-semibold uppercase tracking-wide text-burgundy">
                    Observações
                  </p>
                  <p className="mt-1 whitespace-pre-wrap">{notes}</p>
                </div>
              ) : null}

              {order.status === "shipped" || order.status === "delivered" ? (
                <p className="rounded-2xl bg-sand/60 px-4 py-3 text-sm text-muted">
                  {order.status === "delivered"
                    ? "Pedido entregue. Cancelamento e estorno pelo site não estão mais disponíveis. Para troca ou devolução, fale conosco pelo WhatsApp."
                    : "Pedido enviado. Cancelamento e estorno pelo site não estão mais disponíveis. Para troca ou devolução, fale conosco pelo WhatsApp."}
                </p>
              ) : null}

              {canCancel ? (
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    disabled={cancelling}
                    onClick={() => void cancelOrder()}
                  >
                    {cancelling
                      ? "Cancelando…"
                      : order.status === "paid"
                        ? "Cancelar pedido e estornar"
                        : "Cancelar pedido"}
                  </Button>
                  <p className="text-center text-xs text-muted">
                    {order.status === "paid"
                      ? "O valor volta no cartão, Pix ou conta usada no pagamento."
                      : "O Pix ou boleto pendente será cancelado."}
                  </p>
                </div>
              ) : null}

              {cancelMessage && order.status !== "cancelled" ? (
                <p className="text-sm text-burgundy">{cancelMessage}</p>
              ) : null}
            </div>
          )}
        </div>
      </section>
    </StoreShell>
  );
}
