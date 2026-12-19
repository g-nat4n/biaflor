"use client";

import Link from "next/link";
import Script from "next/script";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Barcode, CheckCircle2, Copy, CreditCard, Loader2, QrCode } from "lucide-react";
import type { CartItem } from "@/components/cart/CartProvider";
import { PaymentProcessingOverlay } from "@/components/checkout/PaymentProcessingOverlay";
import { Button } from "@/components/ui/Button";
import {
  formatCardNumber,
  formatCpf,
  formatPhone,
  formatPrice,
  onlyDigits,
} from "@/lib/format";
import { fetchCustomerMe } from "@/lib/customer-me";
import { friendlyPaymentError, paymentStatusReason } from "@/lib/payment-errors";
import { onlyCepDigits } from "@/lib/shipping";
import { cn } from "@/lib/utils";

type Method = "pix" | "card" | "boleto";

type PaymentResult = {
  id: number | string;
  localOrderId?: string;
  status?: string;
  statusDetail?: string;
  reason?: string | null;
  pix?: {
    qrCode?: string | null;
    qrCodeBase64?: string | null;
    ticketUrl?: string | null;
  };
  boleto?: {
    ticketUrl?: string | null;
    barcode?: string | null;
  };
};

export type PaidReceipt = {
  orderId: string;
  localOrderId?: string;
  items: CartItem[];
  subtotalCents: number;
  shippingCents: number;
  discountCents?: number;
  couponCode?: string | null;
  totalCents: number;
};

type MercadoPagoCheckoutProps = {
  items: CartItem[];
  subtotalCents: number;
  shippingCents?: number;
  shippingCep?: string;
  discountCents?: number;
  couponCode?: string | null;
  onPaid: (receipt: PaidReceipt) => void;
};

const PUBLIC_KEY = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY ?? "";
const IS_DEV = process.env.NODE_ENV !== "production";

const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2";

/** Normaliza MM / AA|AAAA e rejeita validade vencida. */
function normalizeCardExpiry(monthRaw: string, yearRaw: string) {
  const month = monthRaw.replace(/\D/g, "").padStart(2, "0");
  let year = yearRaw.replace(/\D/g, "");
  if (year.length === 2) year = `20${year}`;
  if (year.length !== 4 || month.length !== 2) {
    throw new Error("Informe mês (MM) e ano (AA ou AAAA) da validade.");
  }
  const monthNum = Number(month);
  const yearNum = Number(year);
  if (monthNum < 1 || monthNum > 12) {
    throw new Error("Mês de validade inválido.");
  }
  const now = new Date();
  const expEnd = new Date(yearNum, monthNum, 0, 23, 59, 59);
  if (expEnd < now) {
    throw new Error("Cartão vencido. Use uma validade futura (ex.: 11/2030).");
  }
  return { month, year };
}

function extractMercadoPagoError(error: unknown) {
  if (!error) return null;
  if (typeof error === "string") return error;
  if (Array.isArray(error)) {
    const first = error[0] as
      | { description?: string; message?: string; cause?: string }
      | undefined;
    return first?.description || first?.message || first?.cause || null;
  }
  if (typeof error === "object") {
    const obj = error as {
      message?: string;
      cause?: Array<{ description?: string; message?: string }> | string;
      error?: string;
    };
    if (Array.isArray(obj.cause)) {
      const fromCause = obj.cause
        .map((item) => item.description || item.message)
        .filter(Boolean)[0];
      if (fromCause) return fromCause;
    }
    if (typeof obj.cause === "string" && obj.cause) return obj.cause;
    if (obj.message) return obj.message;
    if (obj.error) return obj.error;
  }
  return null;
}

/** Tokeniza no cliente: SDK primeiro; se falhar, API pública do MP (mesmo fluxo do SDK). */
async function createCardTokenSafe(input: {
  publicKey: string;
  cardNumber: string;
  cardholderName: string;
  expirationMonth: string;
  expirationYear: string;
  securityCode: string;
  identificationNumber: string;
}) {
  const payload = {
    cardNumber: input.cardNumber,
    cardholderName: input.cardholderName,
    cardExpirationMonth: input.expirationMonth,
    cardExpirationYear: input.expirationYear,
    securityCode: input.securityCode,
    identificationType: "CPF",
    identificationNumber: input.identificationNumber,
  };

  if (window.MercadoPago) {
    try {
      const mp = new window.MercadoPago(input.publicKey, { locale: "pt-BR" });
      if (typeof mp.createCardToken === "function") {
        const tokenResponse = await mp.createCardToken(payload);
        if (tokenResponse?.id) return tokenResponse.id;
      }
    } catch (sdkError) {
      const sdkMsg = extractMercadoPagoError(sdkError);
      // Se o SDK falhar, tenta a API pública abaixo; só rethrow se a API também falhar.
      console.warn("[mp] createCardToken SDK:", sdkMsg || sdkError);
    }
  }

  const response = await fetch(
    `https://api.mercadopago.com/v1/card_tokens?public_key=${encodeURIComponent(input.publicKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        card_number: input.cardNumber,
        security_code: input.securityCode,
        expiration_month: input.expirationMonth,
        expiration_year: input.expirationYear,
        cardholder: {
          name: input.cardholderName,
          identification: {
            type: "CPF",
            number: input.identificationNumber,
          },
        },
      }),
    },
  );

  const data = (await response.json().catch(() => ({}))) as {
    id?: string;
    message?: string;
    cause?: Array<{ description?: string; code?: string }>;
    error?: string;
  };

  if (!response.ok || !data.id) {
    const detail =
      data.cause?.map((item) => item.description).filter(Boolean)[0] ||
      data.message ||
      data.error ||
      `HTTP ${response.status}`;
    throw new Error(`Cartão inválido: ${detail}`);
  }

  return data.id;
}

export function MercadoPagoCheckout({
  items,
  subtotalCents,
  shippingCents = 0,
  shippingCep = "",
  discountCents = 0,
  couponCode = null,
  onPaid,
}: MercadoPagoCheckoutProps) {
  const [sdkReady, setSdkReady] = useState(false);
  const [method, setMethod] = useState<Method>("pix");
  const [available, setAvailable] = useState({
    pix: true,
    card: true,
    boleto: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PaymentResult | null>(null);
  const [receiptItems, setReceiptItems] = useState<CartItem[]>([]);
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expMonth, setExpMonth] = useState("");
  const [expYear, setExpYear] = useState("");
  const [cvv, setCvv] = useState("");
  const [installments, setInstallments] = useState(1);
  const [installmentOptions, setInstallmentOptions] = useState<
    Array<{ installments: number; label: string; issuerId?: string }>
  >([]);
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [issuerId, setIssuerId] = useState<string | undefined>();

  const [zipCode, setZipCode] = useState(shippingCep);
  const [streetName, setStreetName] = useState("");
  const [streetNumber, setStreetNumber] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [federalUnit, setFederalUnit] = useState("PR");

  useEffect(() => {
    if (shippingCep) setZipCode(shippingCep);
  }, [shippingCep]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetchCustomerMe();
        if (!response.ok) return;
        if (cancelled || !response.data?.customer) return;
        setName((current) => current || response.data?.customer?.name || "");
        setEmail((current) => current || response.data?.customer?.email || "");
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const safeDiscount = Math.max(0, Math.min(subtotalCents, Math.floor(discountCents)));
  const totalCents =
    Math.max(0, subtotalCents - safeDiscount) + Math.max(0, shippingCents);

  const amountLabel = useMemo(() => formatPrice(totalCents), [totalCents]);
  const amountString = useMemo(
    () => (totalCents / 100).toFixed(2),
    [totalCents],
  );

  const configured = Boolean(PUBLIC_KEY);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/payments/methods");
        if (!response.ok) return;
        const data = (await response.json()) as {
          pix?: boolean;
          card?: boolean;
          boleto?: boolean;
        };
        if (cancelled) return;
        const next = {
          pix: data.pix !== false,
          card: data.card !== false,
          boleto: data.boleto !== false,
        };
        setAvailable(next);
        setMethod((current) => (next[current] ? current : "pix"));
      } catch {
        // mantém Pix/cartão/boleto visíveis
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!sdkReady || !configured || method !== "card") return;
    const bin = cardNumber.replace(/\D/g, "").slice(0, 6);
    if (bin.length < 6 || !window.MercadoPago) return;

    const mp = new window.MercadoPago(PUBLIC_KEY, { locale: "pt-BR" });
    let cancelled = false;

    (async () => {
      try {
        const methods = await mp.getPaymentMethods({ bin });
        const methodId =
          methods.results?.find((item) => item.id)?.id ??
          methods.results?.[0]?.id ??
          "";
        if (cancelled) return;
        setPaymentMethodId(methodId);

        if (!methodId) {
          setIssuerId(undefined);
          setInstallmentOptions([]);
          return;
        }

        const installmentsResponse = await mp.getInstallments({
          amount: amountString,
          bin,
        });
        const payerCosts = installmentsResponse?.[0]?.payer_costs ?? [];
        const issuer = installmentsResponse?.[0]?.issuer?.id;
        if (cancelled) return;
        setIssuerId(issuer != null ? String(issuer) : undefined);
        setInstallmentOptions(
          payerCosts.map((cost) => ({
            installments: cost.installments,
            label: cost.recommended_message ?? `${cost.installments}x`,
            issuerId: cost.issuer?.id != null ? String(cost.issuer.id) : undefined,
          })),
        );
        setInstallments(payerCosts[0]?.installments ?? 1);
      } catch {
        if (!cancelled) {
          setPaymentMethodId("");
          setInstallmentOptions([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sdkReady, configured, method, cardNumber, amountString]);

  useEffect(() => {
    if (!result?.id || method !== "pix") return;
    if (result.status === "approved") return;

    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/payments/${result.id}`);
        if (!response.ok) return;
        const data = (await response.json()) as {
          status?: string;
          statusDetail?: string;
        };
        if (data.status === "approved") {
          setResult((current) =>
            current
              ? { ...current, status: data.status, statusDetail: data.statusDetail }
              : current,
          );
          const snapshot = items.map((item) => ({ ...item }));
          setReceiptItems(snapshot);
          onPaid({
            orderId: String(result.id),
            localOrderId: result.localOrderId,
            items: snapshot,
            subtotalCents,
            shippingCents,
            discountCents: safeDiscount,
            couponCode,
            totalCents:
              Math.max(0, subtotalCents - safeDiscount) + shippingCents,
          });
          window.clearInterval(timer);
        }
      } catch {
        // ignore polling errors
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, [
    result?.id,
    result?.status,
    result?.localOrderId,
    method,
    onPaid,
    items,
    subtotalCents,
    shippingCents,
  ]);

  const copyPix = async () => {
    if (!result?.pix?.qrCode) return;
    await navigator.clipboard.writeText(result.pix.qrCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!shippingCep || shippingCep.replace(/\D/g, "").length !== 8) {
        throw new Error("Calcule o frete com um CEP válido antes de pagar.");
      }
      if (!configured) {
        throw new Error(
          "Credenciais do Mercado Pago não configuradas. Preencha NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY e MERCADOPAGO_ACCESS_TOKEN.",
        );
      }

      let cardPayload:
        | {
            token: string;
            paymentMethodId: string;
            installments: number;
            issuerId?: string;
          }
        | undefined;

      if (method === "card") {
        if (!window.MercadoPago) {
          throw new Error("SDK do Mercado Pago ainda não carregou. Aguarde um instante.");
        }
        const expiry = normalizeCardExpiry(expMonth, expYear);
        const mp = new window.MercadoPago(PUBLIC_KEY, { locale: "pt-BR" });
        const bin = cardNumber.replace(/\D/g, "").slice(0, 6);

        let methodId = paymentMethodId;
        let methodIssuerId = issuerId;
        let methodInstallments = installments;
        if (!methodId && bin.length >= 6) {
          try {
            const methods = await mp.getPaymentMethods({ bin });
            methodId = methods.results?.find((item) => item.id)?.id ?? "";
            const installmentResponse = await mp.getInstallments({
              amount: amountString,
              bin,
            });
            const issuer = installmentResponse?.[0]?.issuer?.id;
            methodIssuerId =
              issuer != null ? String(issuer) : methodIssuerId;
            const firstCost = installmentResponse?.[0]?.payer_costs?.[0];
            if (firstCost?.installments) {
              methodInstallments = firstCost.installments;
            }
          } catch {
            // segue para validação abaixo
          }
        }

        if (!methodId) {
          throw new Error(
            IS_DEV
              ? "Bandeira não reconhecida. Em teste use Mastercard 5474 9254 3267 0366 ou Visa 4235 6477 2802 5682 (val. 11/2030, CVV 123, nome APRO)."
              : "Bandeira do cartão não identificada. Confira o número.",
          );
        }

        const tokenId = await createCardTokenSafe({
          publicKey: PUBLIC_KEY,
          cardNumber: cardNumber.replace(/\D/g, ""),
          cardholderName: cardName.trim(),
          expirationMonth: expiry.month,
          expirationYear: expiry.year,
          securityCode: cvv.replace(/\D/g, ""),
          identificationNumber: cpf.replace(/\D/g, ""),
        });

        cardPayload = {
          token: tokenId,
          paymentMethodId: methodId,
          installments: methodInstallments,
          issuerId: methodIssuerId,
        };
      }

      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          shippingCents,
          shippingCep: shippingCep || onlyCepDigits(zipCode) || undefined,
          couponCode: couponCode || undefined,
          items: items.map((item) => ({
            productId: item.productId,
            name: item.name,
            quantity: item.quantity,
            priceCents: item.priceCents,
            size: item.size,
            color: item.color,
          })),
          payer: {
            name,
            email,
            phone,
            cpf,
            ...(method === "boleto"
              ? {
                  address: {
                    zipCode: zipCode || shippingCep,
                    streetName,
                    streetNumber,
                    neighborhood,
                    city,
                    federalUnit,
                  },
                }
              : {}),
          },
          card: cardPayload,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          friendlyPaymentError(data.reason || data.error || "Falha no pagamento."),
        );
      }

      const payment = data as PaymentResult & {
        discountCents?: number;
        couponCode?: string | null;
        totalCents?: number;
        subtotalCents?: number;
        shippingCents?: number;
      };
      setResult(payment);

      if (payment.status === "approved") {
        const snapshot = items.map((item) => ({ ...item }));
        setReceiptItems(snapshot);
        onPaid({
          orderId: String(payment.id),
          localOrderId: payment.localOrderId,
          items: snapshot,
          subtotalCents: payment.subtotalCents ?? subtotalCents,
          shippingCents: payment.shippingCents ?? shippingCents,
          discountCents: payment.discountCents ?? safeDiscount,
          couponCode: payment.couponCode ?? couponCode,
          totalCents:
            payment.totalCents ??
            Math.max(0, subtotalCents - safeDiscount) + shippingCents,
        });
      }
    } catch (err) {
      setError(
        friendlyPaymentError(
          err instanceof Error ? err.message : "Erro ao pagar.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const fillTestCard = () => {
    setCardNumber("5474 9254 3267 0366");
    setCardName("APRO");
    setExpMonth("11");
    setExpYear("2030");
    setCvv("123");
  };

  if (result) {
    const approved = result.status === "approved";
    const pending = result.status === "pending" || result.status === "in_process";
    const rejected = result.status === "rejected" || result.status === "cancelled";

    return (
      <div className="space-y-5 rounded-[1.75rem] bg-cream p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className={cn(
              "mt-0.5 h-6 w-6",
              approved ? "text-emerald-600" : rejected ? "text-rose" : "text-burgundy",
            )}
          />
          <div>
            <h2 className="font-serif text-2xl text-burgundy">
              {approved
                ? "Pagamento aprovado ♡"
                : rejected
                  ? "Pagamento recusado"
                  : pending && method === "pix"
                    ? "Pix gerado — quase lá ♡"
                    : pending
                      ? "Pagamento gerado"
                      : "Pagamento em análise"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Pedido #{result.localOrderId || result.id}
              {approved
                ? " · confirmado"
                : rejected
                  ? ` · ${
                      result.reason ||
                      paymentStatusReason(result.statusDetail) ||
                      "tente outro cartão ou o Pix"
                    }`
                  : pending && method === "pix"
                    ? " · aguardando você pagar o Pix"
                    : pending
                      ? " · aguardando confirmação"
                      : ""}
            </p>
          </div>
        </div>

        {(approved || pending) && receiptItems.length > 0 ? (
          <ul className="space-y-3 rounded-[1.5rem] bg-white p-4">
            {receiptItems.map((item) => (
              <li
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex items-center gap-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-16 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-burgundy">
                    {item.quantity}× {item.name}
                  </p>
                  <p className="text-xs text-muted">
                    {[item.color, item.size].filter(Boolean).join(" · ") || "—"}
                    {" · "}
                    {formatPrice(item.priceCents * item.quantity)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {rejected ? (
          <div className="space-y-3">
            <p className="rounded-2xl bg-rose/10 px-4 py-3 text-sm text-burgundy">
              {result.reason ||
                paymentStatusReason(result.statusDetail) ||
                "O pagamento não foi aprovado. Confira os dados, tente outro cartão ou use o Pix."}
            </p>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="btn-primary w-full"
            >
              Tentar novamente
            </button>
          </div>
        ) : null}

        {method === "pix" && result.pix?.qrCode ? (
          <div className="space-y-4 rounded-[1.5rem] bg-white p-5">
            <p className="text-sm text-muted">
              Escaneie o QR Code ou copie o código Pix. O pedido confirma
              automaticamente após o pagamento.
            </p>
            {result.pix.qrCodeBase64 ? (
              <div className="mx-auto w-fit rounded-2xl border border-line bg-cream p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`data:image/png;base64,${result.pix.qrCodeBase64}`}
                  alt="QR Code Pix"
                  width={220}
                  height={220}
                  className="h-[220px] w-[220px]"
                />
              </div>
            ) : null}
            <button
              type="button"
              onClick={copyPix}
              className="btn-primary w-full"
            >
              <Copy className="h-4 w-4" />
              {copied ? "Código copiado!" : "Copiar código Pix"}
            </button>
            {result.pix.ticketUrl ? (
              <a
                href={result.pix.ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center text-sm font-medium text-burgundy underline-offset-4 hover:underline"
              >
                Abrir Pix no navegador
              </a>
            ) : null}
          </div>
        ) : null}

        {method === "boleto" && (result.boleto?.ticketUrl || result.boleto?.barcode) ? (
          <div className="space-y-3 rounded-[1.5rem] bg-white p-5">
            <p className="text-sm text-muted">
              Seu boleto foi gerado. O prazo de compensação pode levar até 3 dias úteis.
            </p>
            {result.boleto.barcode ? (
              <p className="break-all rounded-2xl bg-sand px-4 py-3 font-mono text-xs text-ink">
                {result.boleto.barcode}
              </p>
            ) : null}
            {result.boleto.ticketUrl ? (
              <a
                href={result.boleto.ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full"
              >
                Abrir boleto
              </a>
            ) : null}
          </div>
        ) : null}

        {approved ? (
          <Button href="/produtos" className="w-full">
            Continuar comprando
          </Button>
        ) : (
          <p className="text-center text-xs text-muted">
            Assim que o pagamento for confirmado, o status atualiza aqui.
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://sdk.mercadopago.com/js/v2"
        strategy="afterInteractive"
        onLoad={() => setSdkReady(true)}
      />

      <PaymentProcessingOverlay
        open={loading}
        method={method}
        amountLabel={amountLabel}
      />

      <form
        onSubmit={handleSubmit}
        className="relative space-y-5 rounded-[1.75rem] bg-cream p-6 shadow-[var(--shadow-card)]"
      >
        <div>
          <h2 className="font-serif text-2xl text-burgundy">Pagamento</h2>
          <p className="mt-1 text-sm text-muted">
            Checkout Transparente · total {amountLabel}
          </p>
        </div>

        {!configured ? (
          <div className="rounded-2xl border border-rose/30 bg-blush-soft px-4 py-3 text-sm text-burgundy">
            Configure `NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY` e `MERCADOPAGO_ACCESS_TOKEN`
            no `.env` (veja `.env.example`).
          </div>
        ) : null}

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "pix" as const, label: "Pix", icon: QrCode },
              { id: "card" as const, label: "Cartão", icon: CreditCard },
              { id: "boleto" as const, label: "Boleto", icon: Barcode },
            ] as const
          )
            .filter((option) => available[option.id])
            .map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMethod(option.id)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-xs font-semibold transition",
                    method === option.id
                      ? "border-burgundy bg-burgundy text-cream"
                      : "border-line bg-white text-burgundy hover:bg-sand",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {option.label}
                </button>
              );
            })}
        </div>


        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5 sm:col-span-2">
            <span className="text-sm font-medium text-burgundy">Nome completo</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              placeholder="Como no documento"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-burgundy">E-mail</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="voce@email.com"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-burgundy">CPF</span>
            <input
              required
              value={cpf}
              onChange={(e) => setCpf(formatCpf(e.target.value))}
              className={inputClass}
              placeholder="000.000.000-00"
              inputMode="numeric"
              maxLength={14}
            />
          </label>
          <label className="block space-y-1.5 sm:col-span-2">
            <span className="text-sm font-medium text-burgundy">WhatsApp</span>
            <input
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              className={inputClass}
              placeholder="(41) 99999-9999"
              inputMode="tel"
              maxLength={15}
            />
          </label>
        </div>

        {method === "card" ? (
          <div className="space-y-3 rounded-[1.5rem] border border-line bg-white p-4">
            <p className="text-sm font-semibold text-burgundy">Dados do cartão</p>
            <label className="block space-y-1.5">
              <span className="text-sm text-muted">Número</span>
              <input
                required
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                className={inputClass}
                placeholder="4111 1111 1111 1111"
                inputMode="numeric"
                autoComplete="cc-number"
                maxLength={19}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm text-muted">Nome no cartão</span>
              <input
                required
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className={inputClass}
                placeholder="Como impresso no cartão"
                autoComplete="cc-name"
              />
            </label>
            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1.5">
                <span className="text-sm text-muted">Mês</span>
                <input
                  required
                  value={expMonth}
                  onChange={(e) => setExpMonth(onlyDigits(e.target.value).slice(0, 2))}
                  className={inputClass}
                  placeholder="MM"
                  maxLength={2}
                  inputMode="numeric"
                  autoComplete="cc-exp-month"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-muted">Ano</span>
                <input
                  required
                  value={expYear}
                  onChange={(e) => setExpYear(onlyDigits(e.target.value).slice(0, 4))}
                  className={inputClass}
                  placeholder="2030"
                  maxLength={4}
                  inputMode="numeric"
                  autoComplete="cc-exp-year"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-muted">CVV</span>
                <input
                  required
                  value={cvv}
                  onChange={(e) => setCvv(onlyDigits(e.target.value).slice(0, 4))}
                  className={inputClass}
                  placeholder="123"
                  maxLength={4}
                  inputMode="numeric"
                  autoComplete="cc-csc"
                />
              </label>
            </div>
            {installmentOptions.length > 0 ? (
              <label className="block space-y-1.5">
                <span className="text-sm text-muted">Parcelas</span>
                <select
                  value={installments}
                  onChange={(e) => setInstallments(Number(e.target.value))}
                  className={inputClass}
                >
                  {installmentOptions.map((option) => (
                    <option key={option.installments} value={option.installments}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {IS_DEV ? (
              <div className="space-y-2 rounded-xl bg-sand/80 px-3 py-2 text-[11px] leading-relaxed text-muted">
                <p>
                  Em teste o <span className="font-medium text-ink">nome no cartão</span> precisa ser{" "}
                  <span className="font-mono text-ink">APRO</span> para aprovar. Não use o cartão
                  antigo 5031…
                </p>
                <button
                  type="button"
                  onClick={fillTestCard}
                  className="text-left font-semibold text-burgundy underline-offset-2 hover:underline"
                >
                  Preencher cartão de teste (Master 5474… / 11/2030 / APRO)
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {method === "boleto" ? (
          <div className="space-y-3 rounded-[1.5rem] border border-line bg-white p-4">
            <p className="text-sm font-semibold text-burgundy">Endereço (obrigatório)</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-sm text-muted">CEP</span>
                <input
                  required
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  className={inputClass}
                  placeholder="80000-000"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-muted">UF</span>
                <input
                  required
                  value={federalUnit}
                  onChange={(e) => setFederalUnit(e.target.value.toUpperCase())}
                  className={inputClass}
                  placeholder="PR"
                  maxLength={2}
                />
              </label>
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-sm text-muted">Rua</span>
                <input
                  required
                  value={streetName}
                  onChange={(e) => setStreetName(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-muted">Número</span>
                <input
                  required
                  value={streetNumber}
                  onChange={(e) => setStreetNumber(e.target.value)}
                  className={inputClass}
                  placeholder="123"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm text-muted">Bairro</span>
                <input
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-sm text-muted">Cidade</span>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          </div>
        ) : null}

        {error ? (
          <p className="rounded-2xl bg-rose/10 px-4 py-3 text-sm text-burgundy">{error}</p>
        ) : null}

        <Button type="submit" className="w-full py-3.5 text-base" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Processando pagamento...
            </>
          ) : (
            <>
              Pagar {amountLabel}
              {method === "pix" ? " no Pix" : method === "boleto" ? " no boleto" : " no cartão"}
            </>
          )}
        </Button>

        <p className="text-center text-[11px] leading-relaxed text-muted">
          Ao pagar, você concorda com os{" "}
          <Link href="/termos-de-uso" className="underline underline-offset-2 hover:text-burgundy">
            Termos de uso
          </Link>{" "}
          e a{" "}
          <Link
            href="/politica-de-privacidade"
            className="underline underline-offset-2 hover:text-burgundy"
          >
            Política de privacidade
          </Link>
          . Pagamento processado com segurança pelo Mercado Pago.
        </p>
      </form>
    </>
  );
}
