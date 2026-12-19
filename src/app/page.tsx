import { AboutBand } from "@/components/home/AboutBand";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { CollectionSection } from "@/components/home/CollectionSection";
import { CtaBand } from "@/components/home/CtaBand";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { InstagramFeed } from "@/components/home/InstagramFeed";
import { TrustBar } from "@/components/home/TrustBar";
import { StoreShell } from "@/components/layout/StoreShell";
import { instagramPosts } from "@/data/products";
import {
  getStoreCollectionProducts,
  getStoreFeaturedProducts,
} from "@/lib/store-catalog";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, collection] = await Promise.all([
    getStoreFeaturedProducts(8),
    getStoreCollectionProducts(8),
  ]);

  return (
    <StoreShell>
      <Hero />
      <CategoryGrid />
      <FeaturedProducts products={featured} />
      <TrustBar />
      <CollectionSection products={collection} />
      <AboutBand />
      <InstagramFeed posts={instagramPosts} />
      <CtaBand />
    </StoreShell>
  );
}
