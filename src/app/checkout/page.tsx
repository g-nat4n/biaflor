"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { MessageCircle, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";
import { WHATSAPP_URL } from "@/lib/constants";
import { formatPrice } from "@/lib/format";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalCents, clearCart } = useCart();
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");

  const checkoutMessage = encodeURIComponent(
    [
      "Olá! Gostaria de finalizar meu pedido na Bia Flor ♡",
      name ? `Nome: ${name}` : "",
      phone ? `Telefone: ${phone}` : "",
      city ? `Cidade: ${city}` : "",
      "",
      ...items.map(
        (item) =>
          `• ${item.name}${item.size ? ` (${item.size})` : ""}${item.color ? ` — ${item.color}` : ""} x${item.quantity} — ${formatPrice(item.priceCents * item.quantity)}`,
      ),
      "",
      `Total: ${formatPrice(subtotalCents)}`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    clearCart();
    setDone(true);
  };

  if (items.length === 0 && !done) {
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

  if (done) {
    return (
      <StoreShell>
        <section className="container-main py-10 lg:py-14">
          <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-[2rem] bg-cream p-10 text-center shadow-[var(--shadow-card)]">
            <h1 className="section-title">Pedido registrado ♡</h1>
            <p className="text-muted">
              Recebemos seus dados. Em breve a Bia Flor entra em contato para
              confirmar frete e pagamento.
            </p>
            <Button href="/produtos">Continuar comprando</Button>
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
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-[1.75rem] bg-cream p-6 shadow-[var(--shadow-card)]"
          >
            <h2 className="font-serif text-2xl text-burgundy">Seus dados</h2>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-burgundy">Nome completo</span>
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2"
                placeholder="Seu nome"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-burgundy">WhatsApp / telefone</span>
              <input
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2"
                placeholder="(41) 99999-9999"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-burgundy">Cidade</span>
              <input
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2"
                placeholder="Curitiba / PR"
              />
            </label>

            <Button type="submit" className="w-full py-3.5 text-base">
              <ShoppingBag className="h-5 w-5" />
              Confirmar compra
            </Button>
            <Button
              href={`${WHATSAPP_URL}?text=${checkoutMessage}`}
              external
              variant="ghost"
              className="w-full"
            >
              <MessageCircle className="h-4 w-4" />
              Continuar no WhatsApp
            </Button>
            <button
              type="button"
              onClick={() => router.push("/carrinho")}
              className="w-full text-center text-sm text-muted underline-offset-4 hover:text-burgundy hover:underline"
            >
              Voltar ao carrinho
            </button>
          </form>

          <aside className="h-fit space-y-4 rounded-[1.75rem] bg-cream p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-serif text-2xl text-burgundy">Resumo</h2>
            <ul className="space-y-3">
              {items.map((item) => (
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
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                    <p className="text-xs text-muted">
                      {[item.color, item.size].filter(Boolean).join(" · ")} · x
                      {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    {formatPrice(item.priceCents * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-line pt-3 text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-semibold">{formatPrice(subtotalCents)}</span>
            </div>
            <p className="text-xs text-muted">
              Frete a combinar. Pagamento confirmado no atendimento.
            </p>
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
