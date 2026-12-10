import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { TypewriterText } from "@/components/ui/TypewriterText";
import type { Product } from "@/types";

export function CollectionSection({ products }: { products: Product[] }) {
  return (
    <section className="container-main py-12 lg:py-16">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose">
            Coleção
          </p>
          <TypewriterText
            text="Peças escolhidas para você"
            className="section-title text-left"
            speed={48}
          />
          <p className="max-w-md text-sm text-muted">
            Mais opções delicadas para completar o seu look com conforto e charme.
          </p>
        </div>

        <Link
          href="/produtos"
          className="inline-flex items-center gap-2 text-sm font-semibold text-burgundy transition hover:gap-3"
        >
          Ver todas
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
