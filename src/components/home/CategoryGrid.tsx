import Link from "next/link";
import { categories } from "@/data/products";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { Reveal } from "@/components/ui/Reveal";

export function CategoryGrid() {
  return (
    <section className="container-main py-8 lg:py-12">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
        {categories.map((category, index) => (
          <Reveal key={category.slug} delay={index * 0.05}>
            <Link
              href={`/categoria/${category.slug}`}
              className="flex flex-col items-center gap-3 rounded-3xl bg-sand/80 px-4 py-6 text-center transition duration-300 hover:-translate-y-1 hover:bg-sand-deep/80 hover:shadow-[var(--shadow-card)]"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream text-burgundy shadow-sm">
                <CategoryIcon icon={category.icon} />
              </span>
              <span className="text-sm font-semibold text-burgundy">{category.name}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
