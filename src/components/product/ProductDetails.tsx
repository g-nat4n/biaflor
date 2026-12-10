"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MessageCircle, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { FREE_SHIPPING_FROM, whatsappProductMessage } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

export function ProductDetails({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, closeCart } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState(product.sizes?.[0]);
  const [color, setColor] = useState(product.colors?.[0]);
  const price = formatPrice(product.priceCents);

  const lineItem = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    priceCents: product.priceCents,
    imageUrl: product.images[0],
    size,
    color,
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="space-y-3">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-blush-soft shadow-[var(--shadow-card)]">
          <Image
            src={product.images[activeImage]}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {product.badge ? (
            <span className="absolute left-4 top-4 rounded-full bg-burgundy px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-cream">
              {product.badge}
            </span>
          ) : null}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {product.images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActiveImage(index)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-2xl border-2",
                activeImage === index ? "border-burgundy" : "border-transparent",
              )}
            >
              <Image src={image} alt="" fill className="object-cover" sizes="120px" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose">
            {product.category}
          </p>
          <h1 className="display text-4xl sm:text-5xl">{product.name}</h1>
          <div className="flex items-baseline gap-3">
            <p className="text-2xl font-semibold text-ink">{price}</p>
            {product.compareAtCents ? (
              <p className="text-base text-muted line-through">
                {formatPrice(product.compareAtCents)}
              </p>
            ) : null}
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            {product.description}
          </p>
        </div>

        {product.colors?.length ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-burgundy">Cor: {color}</p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setColor(option)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium",
                    color === option
                      ? "bg-burgundy text-cream"
                      : "bg-blush-soft text-burgundy",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {product.sizes?.length ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-burgundy">Tamanho: {size}</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSize(option)}
                  className={cn(
                    "min-w-12 rounded-full px-4 py-2 text-sm font-medium",
                    size === option
                      ? "bg-burgundy text-cream"
                      : "bg-blush-soft text-burgundy",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button className="sm:flex-1" onClick={() => addItem(lineItem)}>
            <ShoppingBag className="h-4 w-4" />
            Adicionar ao carrinho
          </Button>
          <Button
            href={whatsappProductMessage(product.name, price)}
            external
            variant="ghost"
            className="sm:flex-1"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Button>
        </div>

        <Button
          className="w-full py-4 text-base"
          onClick={() => {
            addItem(lineItem);
            closeCart();
            router.push("/carrinho");
          }}
        >
          <ShoppingBag className="h-5 w-5" />
          Comprar
        </Button>

        <div className="space-y-3 rounded-[1.5rem] bg-sand/80 p-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-burgundy shadow-sm">
              <Truck className="h-4 w-4" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-burgundy">Frete</p>
              <p className="text-sm text-muted">
                Frete a combinar no WhatsApp, conforme a sua região.
              </p>
              <p className="text-sm text-muted">
                Frete grátis para compras acima de {formatPrice(FREE_SHIPPING_FROM)}.
              </p>
              <p className="text-xs text-muted">
                Enviamos para todo o Brasil · prazo confirmado no atendimento.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
