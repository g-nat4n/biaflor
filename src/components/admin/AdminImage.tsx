"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function AdminImage({
  src,
  alt,
  className,
  imgClassName,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const url = src?.trim();

  if (!url || failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-sand text-xs text-muted",
          className,
        )}
      >
        Sem foto
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-sand", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={alt}
        className={cn("h-full w-full object-cover", imgClassName)}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
