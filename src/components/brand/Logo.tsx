import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  light?: boolean;
};

export function Logo({ className, light }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn("inline-flex max-w-full items-center gap-2 sm:gap-2.5", className)}
    >
      <span
        className={cn(
          "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full border sm:h-12 sm:w-12",
          light ? "border-cream/30 bg-cream" : "border-line bg-cream",
        )}
      >
        <Image
          src="/brand/logo-instagram.jpg"
          alt="Bia Flor Moda Íntima"
          fill
          sizes="48px"
          className="object-cover"
          priority
        />
      </span>
      <span className="min-w-0 leading-none">
        <span
          className={cn(
            "block truncate font-serif text-[1.2rem] font-medium tracking-tight sm:text-[1.55rem]",
            light ? "text-cream" : "text-burgundy",
          )}
        >
          bia<span className={light ? "text-cream" : "text-rose"}>flor</span>
        </span>
        <span
          className={cn(
            "mt-0.5 block text-[8px] font-semibold uppercase tracking-[0.2em] sm:text-[9px] sm:tracking-[0.24em]",
            light ? "text-cream/75" : "text-muted",
          )}
        >
          Moda Íntima
        </span>
      </span>
    </Link>
  );
}
