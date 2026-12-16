import { StoreShell } from "@/components/layout/StoreShell";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductFilters } from "@/components/product/ProductFilters";
import { listProducts } from "@/lib/cms";
import { filterProducts } from "@/lib/product-filters";

type SearchParams = Promise<{
  q?: string;
  categoria?: string;
  badge?: string;
  ordenar?: string;
  preco?: string;
}>;

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Produtos",
  description: "Explore a coleção completa da Bia Flor Moda Íntima.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const products = await listProducts();
  const filtered = filterProducts(products, params);

  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        <div className="mb-8 space-y-3 text-center lg:text-left">
          <h1 className="section-title lg:text-left">Nossa Coleção</h1>
          <p className="mx-auto max-w-xl text-sm text-muted sm:text-base lg:mx-0">
            Use os filtros para encontrar a peça certa com mais facilidade.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <ProductFilters
            basePath="/produtos"
            current={params}
            resultCount={filtered.length}
          />

          <div>
            {params.q ? (
              <p className="mb-5 text-sm text-muted">
                Resultados para “{params.q}” · {filtered.length} produto(s)
              </p>
            ) : null}

            {filtered.length === 0 ? (
              <p className="rounded-[1.75rem] bg-cream py-16 text-center text-muted shadow-[var(--shadow-card)]">
                Nenhum produto encontrado com esses filtros.
              </p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
