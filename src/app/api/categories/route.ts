import { NextResponse } from "next/server";
import { listCategories } from "@/lib/cms";
import { categories as seedCategories } from "@/data/products";

export async function GET() {
  try {
    const categories = await listCategories();
    return NextResponse.json({
      categories: categories.length ? categories : seedCategories,
    });
  } catch {
    return NextResponse.json({ categories: seedCategories });
  }
}
