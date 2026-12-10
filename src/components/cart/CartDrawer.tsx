"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { WHATSAPP_URL } from "@/lib/constants";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    subtotalCents,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-[70]">
      <button
        type="button"
        className="absolute inset-0 bg-ink/40"
        aria-label="Fechar carrinho"
        onClick={closeCart}
      />
      <aside className="absolute right-0 top-0 flex h-full w-[min(100vw,400px)] flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-serif text-2xl text-burgundy">Seu carrinho</h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={closeCart}
            className="rounded-full p-2 text-burgundy hover:bg-blush-soft"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <p className="text-muted">Seu carrinho está vazio.</p>
              <Link href="/produtos" onClick={closeCart} className="btn-primary">
                Ver produtos
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm"
                >
                  <div className="relative h-20 w-16 overflow-hidden rounded-xl">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-ink">{item.name}</p>
                        <p className="text-xs text-muted">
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
                          aria-label="Diminuir"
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
                          aria-label="Aumentar"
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
                      <p className="text-sm font-semibold">
                        {formatPrice(item.priceCents * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <div className="space-y-3 border-t border-line px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-semibold">{formatPrice(subtotalCents)}</span>
            </div>
            <Link
              href="/carrinho"
              onClick={closeCart}
              className="btn-primary w-full py-3.5 text-base"
            >
              Comprar
            </Link>
            <a
              href={`${WHATSAPP_URL}?text=${checkoutMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-sm font-medium text-burgundy underline-offset-4 hover:underline"
              onClick={closeCart}
            >
              Continuar no WhatsApp
            </a>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
