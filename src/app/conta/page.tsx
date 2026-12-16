"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
} from "lucide-react";
import { AdminImage } from "@/components/admin/AdminImage";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";
import type { AdminOrder, StoreOrderItem } from "@/lib/cms";
import { formatPrice } from "@/lib/format";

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

function OrderItemsCarousel({
  orderId,
  items,
}: {
  orderId: string;
  items: StoreOrderItem[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (direction: -1 | 1) => {
    const node = scrollerRef.current;
    if (!node) return;
    const amount = Math.min(340, node.clientWidth * 0.85);
    node.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  if (items.length === 0) return null;

  return (
    <div className="relative">
      {items.length > 1 ? (
        <>
          <button
            type="button"
            aria-label="Anterior"
            onClick={() => scrollByCard(-1)}
            className="absolute left-0 top-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-burgundy p-3 text-cream shadow-lg transition hover:scale-105 hover:bg-burgundy-deep"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Próximo"
            onClick={() => scrollByCard(1)}
            className="absolute right-0 top-1/2 z-30 flex translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-burgundy p-3 text-cream shadow-lg transition hover:scale-105 hover:bg-burgundy-deep"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      ) : null}

      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, index) => (
          <article
            key={`${orderId}-${item.productId}-${index}`}
            className="w-[78%] shrink-0 snap-start overflow-hidden rounded-[1.5rem] bg-sand/40 shadow-[0_8px_24px_rgba(63,24,39,0.06)] sm:w-[46%] lg:w-[31%]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand">
              <AdminImage
                src={item.imageUrl}
                alt={item.name}
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <div className="space-y-1.5 p-4 sm:p-5">
              <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink">
                {item.name}
              </h3>
              <p className="text-[11px] text-muted">
                {item.quantity}× · {[item.color, item.size].filter(Boolean).join(" · ") || "—"}
              </p>
              <p className="text-lg font-semibold tracking-tight text-burgundy">
                {formatPrice(item.priceCents * item.quantity)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function AccountPage() {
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
                Aqui ficam seus pedidos. O carrinho também fica salvo enquanto você estiver
                logada.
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
                <div className="space-y-6">
                  {orders.map((order) => {
                    const items = Array.isArray(order.items)
                      ? (order.items as StoreOrderItem[])
                      : [];
                    return (
                      <article
                        key={order.id}
                        className="space-y-4 rounded-[1.75rem] bg-cream p-4 shadow-[var(--shadow-card)] sm:p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-burgundy">#{order.id}</p>
                            <p className="text-xs text-muted">
                              {new Date(order.createdAt).toLocaleString("pt-BR")}
                              {order.paymentMethod ? ` · ${order.paymentMethod}` : ""}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{formatPrice(order.totalCents)}</p>
                            <p className="text-xs text-muted">
                              {STATUS_LABEL[order.status] ?? order.status}
                            </p>
                          </div>
                        </div>

                        <OrderItemsCarousel orderId={order.id} items={items} />
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </section>
    </StoreShell>
  );
}
