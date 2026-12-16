"use client";

import { getColorHex, isLightColor } from "@/lib/colors";
import { cn } from "@/lib/utils";

type ColorSwatchesProps = {
  colors: string[];
  value?: string;
  onChange?: (color: string) => void;
  hexByColor?: Record<string, string>;
  size?: "sm" | "md";
  className?: string;
  showLabels?: boolean;
};

export function ColorSwatches({
  colors,
  value,
  onChange,
  hexByColor,
  size = "md",
  className,
  showLabels = false,
}: ColorSwatchesProps) {
  if (!colors.length) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {colors.map((color) => {
        const selected = value === color;
        const light = isLightColor(color, hexByColor);
        return (
          <button
            key={color}
            type="button"
            title={color}
            aria-label={`Cor ${color}`}
            aria-pressed={selected}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onChange?.(color);
            }}
            className={cn(
              "flex flex-col items-center gap-1",
              showLabels && "min-w-10",
            )}
          >
            <span
              className={cn(
                "rounded-full border transition duration-200",
                size === "sm" ? "h-5 w-5" : "h-8 w-8",
                selected
                  ? "scale-110 ring-2 ring-burgundy ring-offset-2 ring-offset-cream"
                  : "hover:scale-105",
                light ? "border-line" : "border-transparent",
              )}
              style={{ backgroundColor: getColorHex(color, hexByColor) }}
            />
            {showLabels ? (
              <span className="text-[10px] text-muted">{color}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
