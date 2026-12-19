import { revalidateTag } from "next/cache";

export const CATALOG_TAG = "catalog";

export function revalidateCatalog() {
  revalidateTag(CATALOG_TAG);
}
