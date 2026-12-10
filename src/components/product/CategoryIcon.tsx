import type { Category } from "@/types";

export function CategoryIcon({
  icon,
  className = "h-8 w-8",
}: {
  icon: Category["icon"];
  className?: string;
}) {
  const common = {
    className,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    viewBox: "0 0 32 32",
    "aria-hidden": true as const,
  };

  switch (icon) {
    case "set":
      return (
        <svg {...common}>
          <path d="M8 12c0-3 2.5-5.5 8-5.5s8 2.5 8 5.5v2.5c0 1.5-.8 2.8-2 3.5L16 26 10 18c-1.2-.7-2-2-2-3.5V12Z" />
          <path d="M11 14.5h10" />
        </svg>
      );
    case "bra":
      return (
        <svg {...common}>
          <path d="M6 14c0-2.5 2-4.5 4.5-4.5S15 11.5 16 13.5c1-2 2.5-4 5.5-4S27 11.5 27 14c0 3-3 6.5-11 11.5C8 20.5 6 17 6 14Z" />
          <path d="M16 13.5V11" />
        </svg>
      );
    case "panty":
      return (
        <svg {...common}>
          <path d="M7 12h18l-2 8c-.4 1.6-1.8 2.8-3.5 2.8h-7c-1.7 0-3.1-1.2-3.5-2.8L7 12Z" />
          <path d="M12 12v3.5M20 12v3.5" />
        </svg>
      );
    case "pajama":
      return (
        <svg {...common}>
          <path d="M11 8h10l2 5v13H9V13l2-5Z" />
          <path d="M13 8c0 1.5 1.3 2.5 3 2.5s3-1 3-2.5" />
          <path d="M9 16h14" />
        </svg>
      );
    case "gift":
      return (
        <svg {...common}>
          <rect x="7" y="14" width="18" height="12" rx="1.5" />
          <path d="M7 18h18M16 14v12" />
          <path d="M16 14c-2.5-3.5-6-3-6-1s2.5 2.5 6 1Z" />
          <path d="M16 14c2.5-3.5 6-3 6-1s-2.5 2.5-6 1Z" />
        </svg>
      );
  }
}
