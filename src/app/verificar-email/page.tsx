"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState("Confirmando seu e-mail...");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Link de confirmação ausente.");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/customer/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await response.json();
        if (cancelled) return;
        if (!response.ok) {
          setStatus("error");
          setMessage(data.error || "Não foi possível confirmar o e-mail.");
          return;
        }
        window.dispatchEvent(new Event("biaflor:auth"));
        setStatus("ok");
        setMessage("E-mail confirmado. Pedidos feitos com este e-mail já aparecem na sua conta.");
      } catch {
        if (!cancelled) {
          setStatus("error");
          setMessage("Não foi possível confirmar o e-mail.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="mx-auto max-w-lg space-y-5 rounded-[2rem] border border-line bg-cream p-7 text-center shadow-[var(--shadow-card)] sm:p-9">
      {status === "loading" ? (
        <div className="flex justify-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          {message}
        </div>
      ) : (
        <>
          <h1 className="font-script text-4xl text-burgundy">
            {status === "ok" ? "E-mail confirmado" : "Não confirmado"}
          </h1>
          <p className="text-sm text-ink/80">{message}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button href="/conta">Ir para minha conta</Button>
            <Button href="/login" variant="ghost">
              Entrar
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <StoreShell>
      <section className="container-main py-12 lg:py-16">
        <Suspense
          fallback={
            <div className="flex justify-center gap-2 py-16 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
              Carregando...
            </div>
          }
        >
          <VerifyEmailContent />
        </Suspense>
      </section>
    </StoreShell>
  );
}
