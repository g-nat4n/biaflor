"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { AdminImage } from "@/components/admin/AdminImage";
import type { AdminOrder, StoreOrderItem } from "@/lib/cms";
import { formatPrice } from "@/lib/format";

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendente",
  paid: "Pago",
  shipped: "Enviado",
  cancelled: "Cancelado",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = async () => {
    const response = await fetch("/api/admin/orders");
    const data = await response.json();
    if (response.ok) setOrders(data.orders ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      await load();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-burgundy">Pedidos</h1>
        <p className="text-sm text-muted">
          Lista resumida. Abra os detalhes para ver cliente, peças e alterar o status.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Carregando pedidos…</p>
      ) : orders.length === 0 ? (
        <div className="rounded-[1.5rem] bg-cream p-6 text-sm text-muted shadow-[var(--shadow-card)]">
          Nenhum pedido ainda. Quando houver compras, elas aparecem aqui.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const open = openId === order.id;
            const items = Array.isArray(order.items)
              ? (order.items as StoreOrderItem[])
              : [];

            return (
              <div
                key={order.id}
                className="rounded-[1.25rem] bg-cream shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
                  <div className="min-w-0">
                    <p className="font-semibold text-burgundy">#{order.id}</p>
                    <p className="truncate text-sm text-muted">
                      {order.customerName || "Cliente"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-semibold text-burgundy">
                      {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : order.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-burgundy transition hover:bg-sand"
                    >
                      {open ? (
                        <>
                          Fechar <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Ver detalhes <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {open ? (
                  <div className="space-y-4 border-t border-line/60 px-4 pb-4 pt-4 sm:px-5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-sand/70 p-3 text-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                          Cliente
                        </p>
                        <p className="mt-1 font-medium text-burgundy">
                          {order.customerName || "—"}
                        </p>
                        <p className="text-xs text-muted">{order.customerEmail || "—"}</p>
                        <p className="text-xs text-muted">
                          {order.customerPhone || "Sem telefone"}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-sand/70 p-3 text-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                          Pedido
                        </p>
                        <p className="mt-1 font-medium text-burgundy">
                          {formatPrice(order.totalCents)}
                        </p>
                        <p className="text-xs text-muted">
                          {new Date(order.createdAt).toLocaleString("pt-BR")}
                          {order.paymentMethod ? ` · ${order.paymentMethod}` : ""}
                        </p>
                        <p className="text-xs text-muted">
                          {order.shippingCents > 0
                            ? `Frete ${formatPrice(order.shippingCents)}`
                            : "Frete grátis/zero"}
                          {order.shippingCep ? ` · CEP ${order.shippingCep}` : ""}
                        </p>
                        {order.paymentId ? (
                          <p className="mt-1 break-all text-[11px] text-muted">
                            MP: {order.paymentId}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {items.length > 0 ? (
                      <ul className="space-y-2">
                        {items.map((item, index) => (
                          <li
                            key={`${order.id}-${item.productId}-${index}`}
                            className="flex items-center gap-3 rounded-2xl bg-sand/70 p-2.5"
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
                                {[item.color, item.size].filter(Boolean).join(" · ") ||
                                  "—"}
                                {" · "}
                                {formatPrice(item.priceCents)}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2 border-t border-line/60 pt-3">
                      <span className="mr-1 text-xs font-medium text-muted">Status:</span>
                      {["pending", "paid", "shipped", "cancelled"].map((status) => (
                        <button
                          key={status}
                          type="button"
                          disabled={updatingId === order.id}
                          onClick={() => updateStatus(order.id, status)}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                            order.status === status
                              ? "bg-burgundy text-cream"
                              : "border border-line text-burgundy hover:bg-sand"
                          }`}
                        >
                          {STATUS_LABEL[status] ?? status}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
