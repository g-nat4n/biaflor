import Link from "next/link";
import { Instagram, Mail } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { WhatsAppIcon } from "@/components/brand/WhatsAppIcon";
import { categories } from "@/data/products";
import {
  EMAIL,
  FOOTER_HELP,
  FOOTER_INSTITUTIONAL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  TIKTOK_URL,
  WHATSAPP_URL,
} from "@/lib/constants";
import { cn } from "@/lib/utils";


function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.93a8.2 8.2 0 0 0 4.76 1.52V7.01a4.84 4.84 0 0 1-1-.32Z" />
    </svg>
  );
}

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("bg-burgundy text-cream", className)}>
      <div className="container-main grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm leading-relaxed text-cream/75">
            Lingerie delicada para você se sentir ainda mais incrível — com carinho em cada
            detalhe.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="rounded-full border border-cream/25 p-2.5 transition hover:bg-cream/10"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="rounded-full border border-cream/25 p-2.5 transition hover:bg-cream/10"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="rounded-full border border-cream/25 p-2.5 transition hover:bg-cream/10"
            >
              <TikTokIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em]">Institucional</h3>
          <ul className="space-y-2.5 text-sm text-cream/80">
            {FOOTER_INSTITUTIONAL.map((link) => (
              <li key={`${link.href}-${link.label}`}>
                <Link href={link.href} className="transition hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em]">Categorias</h3>
          <ul className="space-y-2.5 text-sm text-cream/80">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/categoria/${category.slug}`}
                  className="transition hover:text-cream"
                >
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/produtos" className="transition hover:text-cream">
                Ver todos os produtos
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em]">Ajuda</h3>
          <ul className="space-y-2.5 text-sm text-cream/80">
            {FOOTER_HELP.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="transition hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 space-y-2 text-sm text-cream/75">
            <a href={`mailto:${EMAIL}`} className="flex items-center gap-2 hover:text-cream">
              <Mail className="h-4 w-4" />
              {EMAIL}
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-cream"
            >
              <Instagram className="h-4 w-4" />
              @{INSTAGRAM_HANDLE}
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-cream/15">
        <div className="container-main flex flex-col items-center gap-2 py-4 text-center text-xs text-cream/65 sm:flex-row sm:justify-between sm:text-left">
          <p>© {new Date().getFullYear()} Bia Flor Moda Íntima. Todos os direitos reservados. ♡</p>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <Link href="/politica-de-privacidade" className="hover:text-cream">
              Privacidade
            </Link>
            <Link href="/termos-de-uso" className="hover:text-cream">
              Termos
            </Link>
            <Link href="/trocas-e-devolucoes" className="hover:text-cream">
              Trocas
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
