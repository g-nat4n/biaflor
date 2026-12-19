"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const ORDER_STEPS = [
  { key: "pending", label: "Recebido" },
  { key: "paid", label: "Pago" },
  { key: "shipped", label: "Enviado" },
  { key: "delivered", label: "Entregue" },
] as const;

function stepIndex(status: string) {
  if (status === "cancelled") return -1;
  if (status === "delivered") return 3;
  if (status === "shipped") return 2;
  if (status === "paid") return 1;
  return 0;
}

export function OrderTimeline({
  status,
  variant = "dots",
  cancelledLabel = "Pedido cancelado",
}: {
  status: string;
  variant?: "dots" | "steps";
  cancelledLabel?: string;
}) {
  if (status === "cancelled") {
    return (
      <p className="rounded-2xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
        {cancelledLabel}
      </p>
    );
  }

  const current = stepIndex(status);
  const progress = current <= 0 ? 0 : (current / (ORDER_STEPS.length - 1)) * 100;
  const steps = variant === "steps";

  return (
    <ol
      className={cn("order-trail", steps ? "order-trail-steps" : "order-trail-dots")}
      style={{ ["--order-progress" as string]: `${progress}%` }}
    >
      <span className="order-trail-line" aria-hidden="true">
        <span className="order-trail-line-fill" />
      </span>
      {ORDER_STEPS.map((step, index) => {
        const done = index <= current;
        const active = index === current;
        return (
          <li
            key={step.key}
            className="order-trail-step"
            style={{ ["--order-delay" as string]: `${index * 140}ms` }}
          >
            <span
              className={cn(
                "order-trail-marker",
                done && "is-done",
                active && "is-active",
              )}
            >
              {steps ? (
                done ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  index + 1
                )
              ) : null}
            </span>
            <span
              className={cn(
                "order-trail-label",
                done ? "text-burgundy" : "text-muted",
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
