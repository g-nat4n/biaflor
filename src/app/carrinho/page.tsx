"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";
import { WHATSAPP_URL } from "@/lib/constants";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, subtotalCents, updateQuantity, removeItem, clearCart } = useCart();

  const checkoutMessage = encodeURIComponent(
    [
      "Olá! Gostaria de finalizar meu pedido na Bia Flor ♡",
      "",
      ...items.map(
        (item) =>
          `• ${item.name}${item.size ? ` (${item.size})` : ""}${item.color ? ` — ${item.color}` : ""} x${item.quantity} — ${formatPrice(item.priceCents * item.quantity)}`,
      ),
      "",
      `Total: ${formatPrice(subtotalCents)}`,
    ].join("\n"),
  );

  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        <h1 className="section-title mb-8">Carrinho ♡</h1>

        {items.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-[2rem] bg-cream p-10 text-center shadow-[var(--shadow-card)]">
            <p className="text-muted">Seu carrinho ainda está vazio.</p>
            <Button href="/produtos">Explorar produtos</Button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-4 rounded-[1.5rem] bg-cream p-4 shadow-[var(--shadow-card)]"
                >
                  <Link
                    href={`/produto/${item.slug}`}
                    className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/produto/${item.slug}`}
                          className="font-serif text-xl text-burgundy"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm text-muted">
                          {[item.color, item.size].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Remover"
                        onClick={() => removeItem(item.productId, item.size, item.color)}
                        className="text-muted hover:text-burgundy"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-line bg-blush px-2 py-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.quantity - 1,
                              item.size,
                              item.color,
                            )
                          }
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-5 text-center text-sm">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.quantity + 1,
                              item.size,
                              item.color,
                            )
                          }
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="font-semibold">
                        {formatPrice(item.priceCents * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="h-fit space-y-4 rounded-[1.75rem] bg-cream p-6 shadow-[var(--shadow-card)]">
              <h2 className="font-serif text-2xl text-burgundy">Resumo</h2>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="font-semibold">{formatPrice(subtotalCents)}</span>
              </div>
              <p className="text-xs text-muted">
                Frete grátis acima de R$ 199,00. Revise seu pedido e finalize a compra.
              </p>
              <Button href="/checkout" className="w-full">
                Comprar
              </Button>
              <Button
                href={`${WHATSAPP_URL}?text=${checkoutMessage}`}
                external
                variant="ghost"
                className="w-full"
              >
                Continuar no WhatsApp
              </Button>
              <button
                type="button"
                onClick={clearCart}
                className="w-full text-center text-sm text-muted underline-offset-4 hover:text-burgundy hover:underline"
              >
                Limpar carrinho
              </button>
            </aside>
          </div>
        )}
      </section>
    </StoreShell>
  );
}
