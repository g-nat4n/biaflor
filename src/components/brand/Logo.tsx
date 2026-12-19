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
      className={cn("inline-flex max-w-full items-center", className)}
      aria-label="Bia Flor Pijamas"
    >
      <span className={cn(light && "rounded-2xl bg-cream px-2.5 py-1.5")}>
        <Image
          src="/brand/logo-biaflor.png"
          alt="Bia Flor Pijamas"
          width={612}
          height={236}
          sizes="140px"
          className="h-12 w-auto object-contain sm:h-[3.25rem]"
          priority
        />
      </span>
    </Link>
  );
}
