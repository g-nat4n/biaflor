import { notFound } from "next/navigation";
import { StoreShell } from "@/components/layout/StoreShell";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { ProductDetails } from "@/components/product/ProductDetails";
import { listProducts } from "@/lib/cms";
import {
  getStoreProductBySlug,
  getStoreRelatedProducts,
} from "@/lib/store-catalog";

type Params = Promise<{ slug: string }>;

export const revalidate = 60;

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
  const product = await getStoreProductBySlug(slug);
  if (!product) return { title: "Produto" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getStoreProductBySlug(slug);
  if (!product) notFound();

  const related = await getStoreRelatedProducts(product.slug, product.category, 8);

  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        <ProductDetails product={product} />
        <ProductCarousel products={related} title="Você também pode gostar ♡" />
      </section>
    </StoreShell>
  );
}
