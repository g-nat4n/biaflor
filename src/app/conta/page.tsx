"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  Heart,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
} from "lucide-react";
import { AdminImage } from "@/components/admin/AdminImage";
import { useFavorites } from "@/components/favorites/FavoritesProvider";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";
import type { AdminOrder, StoreOrderItem } from "@/lib/cms";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

type Customer = {
  id: string;
  name: string;
  email: string;
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendente",
  paid: "Pago",
  shipped: "Enviado",
  cancelled: "Cancelado",
};

const STATUS_TONE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900",
  paid: "bg-emerald-100 text-emerald-900",
  shipped: "bg-sky-100 text-sky-900",
  cancelled: "bg-rose-100 text-rose-900",
};

const ORDER_STEPS = [
  { key: "pending", label: "Recebido" },
  { key: "paid", label: "Pago" },
  { key: "shipped", label: "Enviado" },
] as const;

function stepIndex(status: string) {
  if (status === "cancelled") return -1;
  if (status === "shipped") return 2;
  if (status === "paid") return 1;
  return 0;
}

function OrderTimeline({ status }: { status: string }) {
  if (status === "cancelled") {
    return (
      <p className="rounded-2xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
        Pedido cancelado
      </p>
    );
  }

  const current = stepIndex(status);

  return (
    <ol className="grid grid-cols-3 gap-2">
      {ORDER_STEPS.map((step, index) => {
        const done = index <= current;
        return (
          <li key={step.key} className="flex flex-col items-center gap-1.5 text-center">
            <span
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                done ? "bg-burgundy text-cream" : "bg-sand text-muted",
              )}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <span className={cn("text-[11px] font-medium", done ? "text-burgundy" : "text-muted")}>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function AccountPage() {
  const { items: favorites, removeFavorite } = useFavorites();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [redirectLogin, setRedirectLogin] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const meResponse = await fetch("/api/customer/me");
        if (!meResponse.ok) {
          setRedirectLogin(true);
          return;
        }
        const meData = await meResponse.json();
        setCustomer(meData.customer);
        setIsAdmin(Boolean(meData.isAdmin));

        const ordersResponse = await fetch("/api/customer/orders");
        if (ordersResponse.ok) {
          const ordersData = await ordersResponse.json();
          setOrders(ordersData.orders ?? []);
        }
      } catch {
        setRedirectLogin(true);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (redirectLogin) {
      window.location.assign("/login");
    }
  }, [redirectLogin]);

  const logout = async () => {
    await Promise.all([
      fetch("/api/customer/logout", { method: "POST" }),
      isAdmin ? fetch("/api/auth/logout", { method: "POST" }) : Promise.resolve(),
    ]);
    window.dispatchEvent(new Event("biaflor:auth"));
    window.location.assign("/login");
  };

  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        {loading ? (
          <div className="flex justify-center gap-2 py-16 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando sua conta...
          </div>
        ) : customer ? (
          <div className="mx-auto max-w-5xl space-y-8">
            <div className="space-y-4 rounded-[2rem] border border-line bg-cream p-7 shadow-[var(--shadow-card)] sm:p-9">
              <div className="space-y-2">
                <h1 className="font-script text-4xl text-burgundy">
                  Olá, {customer.name}
                </h1>
                <p className="text-sm text-muted">{customer.email}</p>
                {isAdmin ? (
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose">
                    Conta admin · loja + painel
                  </p>
                ) : null}
              </div>
              <p className="text-sm text-ink/80">
                Acompanhe pedidos, favoritos e continue comprando com a conta salva.
              </p>
              <div className="flex flex-wrap gap-3">
                {isAdmin ? (
                  <Button href="/admin">
                    <LayoutDashboard className="h-4 w-4" />
                    Ir para o painel admin
                  </Button>
                ) : null}
                <Button href="/produtos" variant={isAdmin ? "ghost" : "primary"}>
                  Continuar comprando
                </Button>
                <Button type="button" variant="ghost" onClick={logout}>
                  <LogOut className="h-4 w-4" />
                  Sair da conta
                </Button>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-burgundy" />
                <h2 className="font-serif text-2xl text-burgundy">Meus pedidos</h2>
              </div>

              {orders.length === 0 ? (
                <div className="rounded-[1.5rem] bg-cream p-6 text-sm text-muted shadow-[var(--shadow-card)]">
                  Você ainda não tem pedidos nesta conta. Finalize uma compra logada para
                  vê-los aqui.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => {
                    const items = Array.isArray(order.items)
                      ? (order.items as StoreOrderItem[])
                      : [];
                    return (
                      <article
                        key={order.id}
                        className="space-y-4 rounded-[1.5rem] border border-line/70 bg-cream p-4 shadow-[var(--shadow-card)] sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-burgundy">Pedido #{order.id}</p>
                            <p className="text-xs text-muted">
                              {new Date(order.createdAt).toLocaleString("pt-BR")}
                              {order.paymentMethod ? ` · ${order.paymentMethod}` : ""}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{formatPrice(order.totalCents)}</p>
                            <span
                              className={cn(
                                "mt-1 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold",
                                STATUS_TONE[order.status] ?? "bg-sand text-burgundy",
                              )}
                            >
                              {STATUS_LABEL[order.status] ?? order.status}
                            </span>
                          </div>
                        </div>

                        <OrderTimeline status={order.status} />

                        {items.length ? (
                          <ul className="space-y-2">
                            {items.map((item, index) => (
                              <li
                                key={`${order.id}-${item.productId}-${index}`}
                                className="flex items-center gap-3 rounded-2xl bg-sand/60 p-2.5"
                              >
                                <AdminImage
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="h-14 w-12 shrink-0 rounded-xl"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-semibold text-burgundy">
                                    {item.quantity}× {item.name}
                                  </p>
                                  <p className="text-xs text-muted">
                                    {[item.color, item.size].filter(Boolean).join(" · ") ||
                                      "—"}
                                    {" · "}
                                    {formatPrice(item.priceCents * item.quantity)}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-burgundy" />
                  <h2 className="font-serif text-2xl text-burgundy">Favoritos</h2>
                </div>
                <Link href="/favoritos" className="text-sm font-medium text-burgundy">
                  Ver todos
                </Link>
              </div>

              {favorites.length === 0 ? (
                <div className="rounded-[1.5rem] bg-cream p-6 text-sm text-muted shadow-[var(--shadow-card)]">
                  Ainda não há favoritos. Toque no coração nos produtos para salvar aqui.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {favorites.slice(0, 4).map((item) => (
                    <article
                      key={item.productId}
                      className="flex gap-3 rounded-[1.25rem] bg-cream p-3 shadow-[var(--shadow-card)]"
                    >
                      <AdminImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-20 w-16 shrink-0 rounded-xl"
                      />
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <Link
                            href={`/produto/${item.slug}`}
                            className="line-clamp-2 text-sm font-semibold text-burgundy"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-muted">
                            {formatPrice(item.priceCents)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFavorite(item.productId)}
                          className="self-start text-xs font-medium text-muted underline-offset-2 hover:underline"
                        >
                          Remover
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </section>
    </StoreShell>
  );
}
