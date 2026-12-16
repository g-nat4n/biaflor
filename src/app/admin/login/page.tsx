"use client";

import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";

function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("admin@biaflor.com.br");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha no login.");
      window.dispatchEvent(new Event("biaflor:auth"));
      // Após login admin, vai para a conta da loja (pedidos + botão do painel).
      const next = searchParams.get("next");
      window.location.assign(
        next && next.startsWith("/admin") ? next : "/conta",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao entrar.");
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-md space-y-5 rounded-[2rem] bg-cream p-8 shadow-[var(--shadow-card)]"
    >
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-burgundy text-cream">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="font-serif text-3xl text-burgundy">Admin Bia Flor</h1>
        <p className="text-sm text-muted">Acesse o painel em /admin/login</p>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-burgundy">E-mail</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2"
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-burgundy">Senha</span>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-2xl border border-line bg-white px-4 py-3 pr-12 text-sm outline-none ring-burgundy/20 focus:ring-2"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-muted hover:text-burgundy"
            aria-label={showPassword ? "Ocultar senha" : "Ver senha"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </label>

      {error ? <p className="text-sm text-burgundy">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3 disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Entrar
      </button>

      {process.env.NODE_ENV !== "production" ? (
        <p className="text-center text-[11px] leading-relaxed text-muted">
          Local: <span className="font-mono text-ink">admin@biaflor.com.br</span> · senha{" "}
          <span className="font-mono text-ink">Biaflor@2026</span>
        </p>
      ) : null}
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas px-4">
      <Suspense fallback={<div className="text-sm text-muted">Carregando...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
