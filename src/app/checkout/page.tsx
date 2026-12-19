"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { MessageCircle, Minus, Plus, Trash2, Truck } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import {
  MercadoPagoCheckout,
  type PaidReceipt,
} from "@/components/checkout/MercadoPagoCheckout";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";
import { FREE_SHIPPING_FROM, WHATSAPP_URL } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import {
  calculateShipping,
  formatCep,
  type ShippingQuote,
} from "@/lib/shipping";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalCents, clearCart, updateQuantity, removeItem } = useCart();
  const [receipt, setReceipt] = useState<PaidReceipt | null>(null);
  const [cepInput, setCepInput] = useState("");
  const [shipping, setShipping] = useState<ShippingQuote | null>(null);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [discountCents, setDiscountCents] = useState(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const paid = Boolean(receipt);
  const summaryItems = receipt?.items ?? items;
  const summarySubtotal = receipt?.subtotalCents ?? subtotalCents;
  const summaryShipping = receipt?.shippingCents ?? shipping?.priceCents ?? 0;
  const summaryDiscount = receipt?.discountCents ?? discountCents;
  const summaryTotal =
    receipt?.totalCents ??
    Math.max(0, summarySubtotal - summaryDiscount) + summaryShipping;

  const shippingCents = shipping?.priceCents ?? 0;
  const totalCents =
    Math.max(0, subtotalCents - discountCents) + shippingCents;
  const missingForFree = Math.max(0, FREE_SHIPPING_FROM - subtotalCents);

  const applyCoupon = async () => {
    setCouponError(null);
    setCouponLoading(true);
    try {
      const response = await fetch("/api/cupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput,
          subtotalCents,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setCouponCode(null);
        setDiscountCents(0);
        throw new Error(data.error || "Cupom inválido.");
      }
      setCouponCode(data.code);
      setDiscountCents(Number(data.discountCents) || 0);
      setCouponInput(data.code);
    } catch (error) {
      setCouponError(error instanceof Error ? error.message : "Cupom inválido.");
    } finally {
      setCouponLoading(false);
    }
  };

  useEffect(() => {
    if (!shipping?.cep || paid) return;
    try {
      setShipping(calculateShipping(shipping.cep, subtotalCents));
      setShippingError(null);
    } catch {
      // mantém cotação anterior se o CEP ficar inválido
    }
  }, [subtotalCents, shipping?.cep, paid]);

  const checkoutMessage = useMemo(
    () =>
      encodeURIComponent(
        [
          "Olá! Gostaria de finalizar meu pedido na Bia Flor ♡",
          "",
          ...items.map(
            (item) =>
              `• ${item.name}${item.size ? ` (${item.size})` : ""}${item.color ? ` — ${item.color}` : ""} x${item.quantity} — ${formatPrice(item.priceCents * item.quantity)}`,
          ),
          "",
          `Subtotal: ${formatPrice(subtotalCents)}`,
          shipping
            ? `Frete (${shipping.regionLabel}): ${shipping.freeShipping ? "Grátis" : formatPrice(shipping.priceCents)} · CEP ${formatCep(shipping.cep)}`
            : "Frete: a calcular",
          `Total: ${formatPrice(totalCents)}`,
        ].join("\n"),
      ),
    [items, subtotalCents, shipping, totalCents],
  );

  const handleCalculateShipping = () => {
    try {
      setShippingError(null);
      const quote = calculateShipping(cepInput, subtotalCents);
      setShipping(quote);
    } catch (error) {
      setShipping(null);
      setShippingError(
        error instanceof Error ? error.message : "Não foi possível calcular o frete.",
      );
    }
  };

  if (items.length === 0 && !paid) {
    return (
      <StoreShell>
        <section className="container-main py-10 lg:py-14">
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-[2rem] bg-cream p-10 text-center shadow-[var(--shadow-card)]">
            <p className="text-muted">Seu carrinho está vazio.</p>
            <Button href="/produtos">Explorar produtos</Button>
          </div>
        </section>
      </StoreShell>
    );
  }

  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        <h1 className="section-title mb-8">Finalizar compra ♡</h1>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <MercadoPagoCheckout
              items={items}
              subtotalCents={subtotalCents}
              shippingCents={shippingCents}
              shippingCep={shipping?.cep}
              discountCents={discountCents}
              couponCode={couponCode}
              onPaid={(paidReceipt) => {
                setReceipt(paidReceipt);
                clearCart();
              }}
            />

            {!paid ? (
              <div className="space-y-3 px-1">
                <Button
                  href={`${WHATSAPP_URL}?text=${checkoutMessage}`}
                  external
                  variant="ghost"
                  className="w-full"
                >
                  <MessageCircle className="h-4 w-4" />
                  Preferir WhatsApp
                </Button>
                <button
                  type="button"
                  onClick={() => router.push("/carrinho")}
                  className="w-full text-center text-sm text-muted underline-offset-4 hover:text-burgundy hover:underline"
                >
                  Voltar ao carrinho
                </button>
              </div>
            ) : null}
          </div>

          <aside className="h-fit space-y-4 rounded-[1.75rem] bg-cream p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-serif text-2xl text-burgundy">Resumo</h2>

            {paid && receipt ? (
              <div className="rounded-2xl bg-sand/80 px-3 py-2 text-sm">
                <p className="font-semibold text-burgundy">
                  Pedido #{receipt.localOrderId || receipt.orderId}
                </p>
                <p className="text-xs text-muted">Pago com sucesso</p>
              </div>
            ) : null}

            {summaryItems.length > 0 ? (
              <ul className="space-y-4">
                {summaryItems.map((item) => (
                  <li
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex gap-3"
                  >
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {item.quantity}× {item.name}
                          </p>
                          <p className="text-xs text-muted">
                            {[item.color, item.size].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                        {!paid ? (
                          <button
                            type="button"
                            aria-label="Remover item"
                            onClick={() =>
                              removeItem(item.productId, item.size, item.color)
                            }
                            className="rounded-full p-1 text-muted transition hover:bg-sand hover:text-burgundy"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                      {!paid ? (
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 rounded-full border border-line bg-blush px-2 py-1">
                            <button
                              type="button"
                              aria-label="Diminuir quantidade"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity - 1,
                                  item.size,
                                  item.color,
                                )
                              }
                              className="text-burgundy"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-5 text-center text-sm font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Aumentar quantidade"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity + 1,
                                  item.size,
                                  item.color,
                                )
                              }
                              className="text-burgundy"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="text-sm font-semibold">
                            {formatPrice(item.priceCents * item.quantity)}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm font-semibold">
                          {formatPrice(item.priceCents * item.quantity)}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Pedido pago com sucesso.</p>
            )}

            {!paid ? (
              <div className="space-y-3 rounded-[1.25rem] border border-line bg-white p-4">
                <div className="text-sm font-semibold text-burgundy">Cupom de desconto</div>
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(event) => {
                      setCouponInput(event.target.value.toUpperCase());
                      setCouponError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void applyCoupon();
                      }
                    }}
                    placeholder="Ex: BIAFLOR10"
                    className="w-full rounded-2xl border border-line bg-cream px-4 py-2.5 text-sm outline-none ring-burgundy/20 focus:ring-2"
                  />
                  <button
                    type="button"
                    disabled={couponLoading}
                    onClick={() => void applyCoupon()}
                    className="shrink-0 rounded-full bg-burgundy px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-burgundy-deep disabled:opacity-60"
                  >
                    {couponLoading ? "..." : "Aplicar"}
                  </button>
                </div>
                {couponError ? (
                  <p className="text-xs text-burgundy">{couponError}</p>
                ) : null}
                {couponCode && discountCents > 0 ? (
                  <p className="text-xs text-emerald-700">
                    Cupom {couponCode} aplicado: −{formatPrice(discountCents)}
                    <button
                      type="button"
                      className="ml-2 underline"
                      onClick={() => {
                        setCouponCode(null);
                        setDiscountCents(0);
                        setCouponInput("");
                      }}
                    >
                      Remover
                    </button>
                  </p>
                ) : null}
              </div>
            ) : null}

            {!paid ? (
              <div className="space-y-3 rounded-[1.25rem] border border-line bg-white p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-burgundy">
                  <Truck className="h-4 w-4" />
                  Calcular frete
                </div>
                <div className="flex gap-2">
                  <input
                    value={cepInput}
                    onChange={(event) => {
                      setCepInput(formatCep(event.target.value));
                      setShipping(null);
                      setShippingError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleCalculateShipping();
                      }
                    }}
                    placeholder="00000-000"
                    inputMode="numeric"
                    className="w-full rounded-2xl border border-line bg-cream px-4 py-2.5 text-sm outline-none ring-burgundy/20 focus:ring-2"
                  />
                  <button
                    type="button"
                    onClick={handleCalculateShipping}
                    className="shrink-0 rounded-full bg-burgundy px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-burgundy-deep"
                  >
                    OK
                  </button>
                </div>
                {shippingError ? (
                  <p className="text-xs text-burgundy">{shippingError}</p>
                ) : null}
                {shipping ? (
                  <div className="space-y-1 text-sm">
                    <p className="font-medium text-ink">{shipping.message}</p>
                    <p className="text-xs text-muted">
                      CEP {formatCep(shipping.cep)}
                      {shipping.freeShipping
                        ? " · frete grátis aplicado"
                        : ` · ${formatPrice(shipping.priceCents)}`}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-muted">
                    Digite o CEP para ver o frete estimado.
                    {missingForFree > 0
                      ? ` Faltam ${formatPrice(missingForFree)} para frete grátis.`
                      : " Você já tem frete grátis."}
                  </p>
                )}
              </div>
            ) : null}

            <div className="space-y-2 border-t border-line pt-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-semibold">{formatPrice(summarySubtotal)}</span>
              </div>
              {summaryDiscount > 0 ? (
                <div className="flex items-center justify-between">
                  <span className="text-muted">
                    Desconto
                    {receipt?.couponCode || couponCode
                      ? ` (${receipt?.couponCode || couponCode})`
                      : ""}
                  </span>
                  <span className="font-semibold text-emerald-700">
                    −{formatPrice(summaryDiscount)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between">
                <span className="text-muted">Frete</span>
                <span className="font-semibold">
                  {paid
                    ? summaryShipping > 0
                      ? formatPrice(summaryShipping)
                      : "Grátis"
                    : !shipping
                      ? "—"
                      : shipping.freeShipping
                        ? "Grátis"
                        : formatPrice(shipping.priceCents)}
                </span>
              </div>
              <div className="flex items-center justify-between text-base">
                <span className="font-semibold text-burgundy">Total</span>
                <span className="font-semibold text-burgundy">
                  {formatPrice(summaryTotal)}
                </span>
              </div>
            </div>

            {!paid ? (
              <p className="text-xs text-muted">
                Valores de frete estimados pela região do CEP. Frete grátis acima de{" "}
                {formatPrice(FREE_SHIPPING_FROM)}.
              </p>
            ) : null}
            <Link
              href="/produtos"
              className="block text-center text-sm font-medium text-burgundy underline-offset-4 hover:underline"
            >
              Continuar comprando
            </Link>
          </aside>
        </div>
      </section>
    </StoreShell>
  );
}
