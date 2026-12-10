"use client";

import { useEffect, useState } from "react";
import { useInView } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

type TypewriterTextProps = {
  text: string;
  className?: string;
  speed?: number;
  as?: "h2" | "h3" | "p" | "span";
};

export function TypewriterText({
  text,
  className,
  speed = 55,
  as: Tag = "h2",
}: TypewriterTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [shown, setShown] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!inView) return;

    let index = 0;
    setShown("");
    setDone(false);

    const timer = window.setInterval(() => {
      index += 1;
      setShown(text.slice(0, index));
      if (index >= text.length) {
        window.clearInterval(timer);
        setDone(true);
      }
    }, speed);

    return () => window.clearInterval(timer);
  }, [inView, text, speed]);

  return (
    <Tag
      ref={ref as never}
      className={cn(className)}
      aria-label={text}
    >
      <span>{shown}</span>
      <span
        className={cn(
          "ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.08em] bg-burgundy align-middle",
          done ? "animate-pulse opacity-40" : "opacity-100",
        )}
        aria-hidden
      />
    </Tag>
  );
}
