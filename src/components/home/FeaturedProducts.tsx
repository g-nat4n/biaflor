"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import type { Product } from "@/types";

export function FeaturedProducts({ products }: { products: Product[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (direction: -1 | 1) => {
    const node = scrollerRef.current;
    if (!node) return;
    const amount = Math.min(340, node.clientWidth * 0.85);
    node.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section className="container-main py-10 lg:py-14">
      <Reveal>
        <h2 className="section-title mb-8 text-left">Produtos em Destaque</h2>
      </Reveal>

      <div className="relative">
        <button
          type="button"
          aria-label="Anterior"
          onClick={() => scrollByCard(-1)}
          className="absolute left-0 top-1/2 z-30 hidden -translate-x-1/2 -translate-y-1/2 rounded-full bg-burgundy p-3 text-cream shadow-lg transition hover:scale-105 hover:bg-burgundy-deep lg:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-label="Próximo"
          onClick={() => scrollByCard(1)}
          className="absolute right-0 top-1/2 z-30 hidden translate-x-1/2 -translate-y-1/2 rounded-full bg-burgundy p-3 text-cream shadow-lg transition hover:scale-105 hover:bg-burgundy-deep lg:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[23.5%]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
