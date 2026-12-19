import { NextResponse } from "next/server";
import { categories as seedCategories } from "@/data/products";
import { getStoreCategories } from "@/lib/store-catalog";

export const revalidate = 60;

export async function GET() {
  try {
    const categories = await getStoreCategories();
    return NextResponse.json(
      {
        categories: categories.length ? categories : seedCategories,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch {
    return NextResponse.json({ categories: seedCategories });
  }
}
