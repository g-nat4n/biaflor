import Image from "next/image";
import Link from "next/link";
import { categories } from "@/data/products";
import { Reveal } from "@/components/ui/Reveal";

export function CategoryGrid() {
  return (
    <section className="container-main py-8 lg:py-12">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
        {categories.map((category, index) => (
          <Reveal key={category.slug} delay={index * 0.05}>
            <Link
              href={`/categoria/${category.slug}`}
              className="group relative block overflow-hidden rounded-[1.5rem] bg-sand shadow-[var(--shadow-card)] transition duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-cover transition duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-burgundy/80 via-burgundy/15 to-transparent" />
              </div>
              <span className="absolute inset-x-0 bottom-0 px-3 pb-4 text-center text-sm font-semibold text-cream sm:text-base">
                {category.name}
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
