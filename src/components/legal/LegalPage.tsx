import Link from "next/link";
import { StoreShell } from "@/components/layout/StoreShell";
import { LEGAL_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";

type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

type LegalPageProps = {
  title: string;
  description: string;
  updatedAt: string;
  sections: LegalSection[];
  currentPath: string;
};

export function LegalPage({
  title,
  description,
  updatedAt,
  sections,
  currentPath,
}: LegalPageProps) {
  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-14">
        <div className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose">
              Informações legais
            </p>
            <h1 className="section-title">{title}</h1>
            <p className="text-sm leading-relaxed text-muted sm:text-base">{description}</p>
            <p className="text-xs text-muted">Atualizado em {updatedAt}</p>
          </header>

          <nav
            aria-label="Documentos legais"
            className="flex flex-wrap gap-2 border-y border-line py-3"
          >
            {LEGAL_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  item.href === currentPath
                    ? "bg-burgundy text-cream"
                    : "bg-sand text-burgundy hover:bg-blush-soft",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <article className="space-y-8 rounded-[1.75rem] bg-cream p-6 shadow-[var(--shadow-card)] sm:p-8">
            {sections.map((section) => (
              <section key={section.title} className="space-y-3">
                <h2 className="font-serif text-2xl text-burgundy">{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)} className="text-sm leading-relaxed text-muted">
                    {paragraph}
                  </p>
                ))}
                {section.bullets?.length ? (
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
                    {section.bullets.map((item) => (
                      <li key={item.slice(0, 48)}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </article>
        </div>
      </section>
    </StoreShell>
  );
}
