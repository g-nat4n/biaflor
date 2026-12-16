import { notFound } from "next/navigation";
import { StoreShell } from "@/components/layout/StoreShell";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductFilters } from "@/components/product/ProductFilters";
import {
  getProductsByCategory,
  listCategories,
} from "@/lib/cms";
import { filterProducts } from "@/lib/product-filters";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{
  q?: string;
  badge?: string;
  ordenar?: string;
  preco?: string;
}>;

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  try {
    const categories = await listCategories();
    return categories.map((category) => ({ slug: category.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const categories = await listCategories();
  const category = categories.find((item) => item.slug === slug);
  if (!category) return { title: "Categoria" };
  return {
    title: category.name,
    description: category.description,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const filters = await searchParams;
  const categories = await listCategories();
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  const categoryProducts = await getProductsByCategory(slug);
  const items = filterProducts(categoryProducts, {
    ...filters,
    categoria: slug,
  });

  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        <div className="mb-8 space-y-3 text-center lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose">
            Categoria
          </p>
          <h1 className="section-title lg:text-left">{category.name}</h1>
          <p className="mx-auto max-w-xl text-sm text-muted sm:text-base lg:mx-0">
            {category.description}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <ProductFilters
            basePath={`/categoria/${slug}`}
            current={filters}
            lockedCategory={slug}
            resultCount={items.length}
          />

          <div>
            {items.length === 0 ? (
              <p className="rounded-[1.75rem] bg-cream py-16 text-center text-muted shadow-[var(--shadow-card)]">
                Nenhum produto encontrado com esses filtros.
              </p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((product) => (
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
