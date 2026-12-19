"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";

const METHOD_LABEL = {
  pix: "Pix",
  card: "cartão",
  boleto: "boleto",
} as const;

export function PaymentProcessingOverlay({
  open,
  method,
  amountLabel,
}: {
  open: boolean;
  method: keyof typeof METHOD_LABEL;
  amountLabel: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="payment-overlay fixed inset-0 z-[80] flex items-center justify-center bg-burgundy/55 px-5 backdrop-blur-sm"
      role="alertdialog"
      aria-live="assertive"
      aria-busy="true"
      aria-label="Processando pagamento"
    >
      <div className="payment-overlay-card w-full max-w-sm rounded-[2rem] bg-cream p-8 text-center shadow-[var(--shadow-soft)]">
        <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
          <span className="payment-pulse-ring absolute inset-0 rounded-full bg-burgundy/25" />
          <span className="payment-pulse-ring absolute inset-2 rounded-full bg-rose/20 [animation-delay:0.35s]" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-burgundy text-cream shadow-lg">
            <Lock className="h-6 w-6" />
            <span className="payment-spin absolute inset-[-6px] rounded-full border-2 border-transparent border-t-rose border-r-rose/40" />
          </span>
        </div>

        <Image
          src="/brand/logo-biaflor.png"
          alt="Bia Flor Pijamas"
          width={612}
          height={236}
          className="mx-auto h-12 w-auto object-contain"
        />
        <h2 className="mt-2 text-lg font-semibold text-ink">Processando pagamento</h2>
        <p className="mt-2 text-sm text-muted">
          Confirmando {METHOD_LABEL[method]} de {amountLabel}
        </p>

        <div className="payment-dots mt-5 flex items-center justify-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-burgundy" />
          <span className="h-2 w-2 rounded-full bg-burgundy" />
          <span className="h-2 w-2 rounded-full bg-burgundy" />
        </div>

        <p className="mt-5 text-[11px] leading-relaxed text-muted">
          Não feche esta página. Estamos falando com o Mercado Pago…
        </p>
      </div>
    </div>,
    document.body,
  );
}
