import { notFound } from "next/navigation";
import { StoreShell } from "@/components/layout/StoreShell";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { ProductDetails } from "@/components/product/ProductDetails";
import {
  getProductBySlug,
  getRelatedProducts,
  listProducts,
} from "@/lib/cms";

type Params = Promise<{ slug: string }>;

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  try {
    const products = await listProducts();
    return products.map((product) => ({ slug: product.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produto" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.slug, product.category, 8);

  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        <ProductDetails product={product} />
        <ProductCarousel products={related} title="Você também pode gostar ♡" />
      </section>
    </StoreShell>
  );
}
