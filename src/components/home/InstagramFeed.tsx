import Image from "next/image";
import { Instagram } from "lucide-react";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/constants";
import { Reveal } from "@/components/ui/Reveal";

export function InstagramFeed({ posts }: { posts: string[] }) {
  return (
    <section className="container-main pb-14 pt-4 lg:pb-20">
      <Reveal>
        <div className="mb-8 text-center">
          <h2 className="section-title">
            Acompanhe nosso Instagram @{INSTAGRAM_HANDLE} ♡
          </h2>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-rose hover:text-burgundy"
          >
            <Instagram className="h-4 w-4" />
            Seguir no Instagram
          </a>
        </div>
      </Reveal>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {posts.slice(0, 12).map((src, index) => (
          <Reveal key={src} delay={index * 0.04}>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-sand"
            >
              <Image
                src={src}
                alt={`Publicação Instagram ${index + 1}`}
                fill
                sizes="(max-width: 768px) 50vw, 16vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-burgundy/0 transition group-hover:bg-burgundy/35">
                <Instagram className="h-6 w-6 text-cream opacity-0 transition group-hover:opacity-100" />
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
