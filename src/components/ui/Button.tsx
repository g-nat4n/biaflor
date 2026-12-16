import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonProps = {
  href?: string;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "ghost" | "whatsapp";
  external?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
};

const variants = {
  primary: "btn-primary",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full border border-burgundy/20 bg-transparent px-6 py-3 text-sm font-semibold text-burgundy transition hover:bg-blush-soft",
  whatsapp: "btn-whatsapp",
};

export function Button({
  href,
  children,
  className,
  variant = "primary",
  external,
  onClick,
  type = "button",
  disabled,
}: ButtonProps) {
  const classes = cn(
    variants[variant],
    disabled && "pointer-events-none opacity-60",
    className,
  );

  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
          {children}
        </a>
      );
    }

    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes} disabled={disabled}>
      {children}
    </button>
  );
}
