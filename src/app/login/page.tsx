"use client";

import Link from "next/link";
import { useState } from "react";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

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
                : "Cadastre-se para uma experiência ainda mais especial."}
            </p>
          </div>

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            {mode === "register" ? (
              <div className="grid gap-2">
                <label htmlFor="name" className="text-sm font-medium text-burgundy">
                  Nome
                </label>
                <input
                  id="name"
                  name="name"
                  required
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
                className="rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2"
                placeholder="voce@email.com"
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="password" className="text-sm font-medium text-burgundy">
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2"
                placeholder="••••••••"
              />
            </div>

            <Button type="submit" className="w-full">
              {mode === "login" ? "Entrar" : "Criar conta"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted">
            {mode === "login" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
            <button
              type="button"
              className="font-semibold text-burgundy underline-offset-4 hover:underline"
              onClick={() => setMode((value) => (value === "login" ? "register" : "login"))}
            >
              {mode === "login" ? "Criar agora" : "Entrar"}
            </button>
          </p>

          <p className="text-center text-xs text-muted">
            Login visual por enquanto — autenticação real entra na próxima etapa.{" "}
            <Link href="/contato" className="text-burgundy underline-offset-2 hover:underline">
              Falar no WhatsApp
            </Link>
          </p>
        </div>
      </section>
    </StoreShell>
  );
}
