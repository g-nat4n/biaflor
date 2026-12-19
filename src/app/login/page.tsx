"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (mode === "register" && password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/customer/login" : "/api/customer/register";
      const body =
        mode === "login"
          ? { email, password }
          : { name, email, password, confirmPassword };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Não foi possível continuar.");
      }

      window.dispatchEvent(new Event("biaflor:auth"));
      const redirect =
        typeof data.redirect === "string" ? data.redirect : "/conta";
      if (mode === "register") {
        window.location.assign("/conta");
        return;
      }
      if (data.role === "admin") {
        window.location.assign(redirect);
        return;
      }
      router.push(redirect);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StoreShell>
      <section className="container-main flex justify-center py-12 lg:py-16">
        <div className="w-full max-w-md space-y-6 rounded-[2rem] border border-line bg-cream p-7 shadow-[var(--shadow-card)] sm:p-9">
          <div className="space-y-2 text-center">
            <h1 className="font-script text-4xl text-burgundy sm:text-5xl">
              {mode === "login" ? "Entrar" : "Criar conta"}
            </h1>
            <p className="text-sm text-muted">
              {mode === "login"
                ? "Acesse sua conta para acompanhar pedidos e favoritos."
                : "Cadastre-se e confirme o e-mail para ver pedidos feitos sem login."}
            </p>
          </div>

          <form className="space-y-4" onSubmit={onSubmit}>
            {mode === "register" ? (
              <div className="grid gap-2">
                <label htmlFor="name" className="text-sm font-medium text-burgundy">
                  Nome
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2"
                  placeholder="Seu nome"
                />
              </div>
            ) : null}

            <div className="grid gap-2">
              <label htmlFor="email" className="text-sm font-medium text-burgundy">
                E-mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2"
                placeholder="voce@email.com"
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="password" className="text-sm font-medium text-burgundy">
                Senha
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-white px-4 py-3 pr-12 text-sm outline-none ring-burgundy/20 focus:ring-2"
                  placeholder="••••••••"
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
            </div>

            {mode === "register" ? (
              <div className="grid gap-2">
                <label htmlFor="confirmPassword" className="text-sm font-medium text-burgundy">
                  Confirmar senha
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-2xl border border-line bg-white px-4 py-3 pr-12 text-sm outline-none ring-burgundy/20 focus:ring-2"
                    placeholder="Repita a senha"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted hover:text-burgundy"
                    aria-label={
                      showConfirmPassword ? "Ocultar confirmação" : "Ver confirmação"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            ) : null}

            {error ? <p className="text-sm text-burgundy">{error}</p> : null}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {mode === "login" ? "Entrar" : "Criar conta"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted">
            {mode === "login" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
            <button
              type="button"
              className="font-semibold text-burgundy underline-offset-4 hover:underline"
              onClick={() => {
                setMode((value) => (value === "login" ? "register" : "login"));
                setError(null);
                setConfirmPassword("");
              }}
            >
              {mode === "login" ? "Criar agora" : "Entrar"}
            </button>
          </p>

          <p className="text-center text-xs text-muted">
            Acesso do painel admin:{" "}
            <Link href="/admin/login" className="text-burgundy underline-offset-2 hover:underline">
              /admin/login
            </Link>
          </p>
        </div>
      </section>
    </StoreShell>
  );
}
