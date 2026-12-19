"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Heart,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
} from "lucide-react";
import { AdminImage } from "@/components/admin/AdminImage";
import { useFavorites } from "@/components/favorites/FavoritesProvider";
import { StoreShell } from "@/components/layout/StoreShell";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { Button } from "@/components/ui/Button";
import type { AdminOrder, StoreOrderItem } from "@/lib/cms";
import { fetchCustomerMe } from "@/lib/customer-me";
import { formatPrice } from "@/lib/format";
import { paymentMethodLabel } from "@/lib/payment-errors";
import { cn } from "@/lib/utils";

type Customer = {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendente",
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

export default function AccountPage() {
  const { items: favorites, removeFavorite } = useFavorites();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [redirectLogin, setRedirectLogin] = useState(false);
  const [resending, setResending] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const meResponse = await fetchCustomerMe();
        if (!meResponse.ok) {
          setRedirectLogin(true);
          return;
        }
        const nextCustomer = meResponse.data?.customer;
        setCustomer(
          nextCustomer?.id && nextCustomer.name && nextCustomer.email
            ? {
                id: nextCustomer.id,
                name: nextCustomer.name,
                email: nextCustomer.email,
                emailVerified: nextCustomer.emailVerified,
              }
            : null,
        );
        setIsAdmin(Boolean(meResponse.data?.isAdmin));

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

  const resendVerification = async () => {
    setResending(true);
    setVerifyMessage(null);
    try {
      const response = await fetch("/api/customer/resend-verification", {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Não foi possível reenviar o e-mail.");
      }
      setVerifyMessage(
        data.alreadyVerified
          ? "Seu e-mail já está confirmado."
          : "Enviamos um novo link de confirmação. Confira sua caixa de entrada.",
      );
    } catch (error) {
      setVerifyMessage(
        error instanceof Error ? error.message : "Não foi possível reenviar o e-mail.",
      );
    } finally {
      setResending(false);
    }
  };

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
              {customer.emailVerified === false ? (
                <div className="space-y-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-950">
                  <p>
                    Confirme seu e-mail para ver e cancelar pedidos feitos sem login.
                    Enquanto isso, só aparecem compras feitas já logada nesta conta.
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={resendVerification}
                    disabled={resending}
                  >
                    {resending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Reenviar confirmação
                  </Button>
                  {verifyMessage ? <p>{verifyMessage}</p> : null}
                </div>
              ) : null}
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
                            <Link
                              href={`/conta/pedidos/${order.id}`}
                              className="font-semibold text-burgundy hover:underline"
                            >
                              Pedido #{order.id}
                            </Link>
                            <p className="text-xs text-muted">
                              {new Date(order.createdAt).toLocaleString("pt-BR")}
                              {order.paymentMethod
                                ? ` · ${paymentMethodLabel(order.paymentMethod)}`
                                : ""}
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

                        <OrderTimeline status={order.status} variant="steps" />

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

                        <div className="pt-1">
                          <Button href={`/conta/pedidos/${order.id}`} variant="ghost">
                            Ver detalhes
                          </Button>
                        </div>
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
