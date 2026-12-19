"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Coupon } from "@/lib/coupons";
import { formatPrice } from "@/lib/format";

function toLocalInput(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const emptyForm = () => ({
  id: "",
  code: "",
  name: "",
  discountType: "percent" as "percent" | "fixed",
  discountValue: 10,
  startsAt: toLocalInput(new Date().toISOString()),
  endsAt: toLocalInput(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()),
  maxUses: "" as number | "",
  active: true,
});

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState(emptyForm());
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const response = await fetch("/api/admin/cupons");
    const data = await response.json();
    if (response.ok) setCoupons(data.coupons ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage(null);
    const response = await fetch("/api/admin/cupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: form.id || undefined,
        code: form.code,
        name: form.name,
        discountType: form.discountType,
        discountValue:
          form.discountType === "fixed"
            ? Math.round(Number(form.discountValue) * 100)
            : Number(form.discountValue),
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
        maxUses: form.maxUses === "" ? null : Number(form.maxUses),
        active: form.active,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Erro ao salvar.");
      return;
    }
    setMessage("Cupom salvo.");
    setForm(emptyForm());
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-burgundy">Cupons</h1>
        <p className="text-sm text-muted">
          Crie cupons com validade, limite de usos e desconto em % ou valor fixo.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-[1.5rem] bg-cream p-5 shadow-[var(--shadow-card)]"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <input
            required
            placeholder="Código (ex: BIAFLOR10)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <input
            placeholder="Nome / descrição"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <select
            value={form.discountType}
            onChange={(e) =>
              setForm({
                ...form,
                discountType: e.target.value as "percent" | "fixed",
                discountValue: e.target.value === "percent" ? 10 : 20,
              })
            }
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          >
            <option value="percent">Desconto em %</option>
            <option value="fixed">Desconto em R$</option>
          </select>
          <input
            required
            type="number"
            min={1}
            step={form.discountType === "fixed" ? "0.01" : "1"}
            placeholder={form.discountType === "percent" ? "% (ex: 10)" : "R$ (ex: 20)"}
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <label className="space-y-1 text-sm text-burgundy">
            <span>Início</span>
            <input
              required
              type="datetime-local"
              value={form.startsAt}
              onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
              className="w-full rounded-2xl border border-line px-4 py-2.5 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm text-burgundy">
            <span>Fim</span>
            <input
              required
              type="datetime-local"
              value={form.endsAt}
              onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
              className="w-full rounded-2xl border border-line px-4 py-2.5 text-sm"
            />
          </label>
          <input
            type="number"
            min={1}
            placeholder="Quantas vezes pode usar (vazio = ilimitado)"
            value={form.maxUses}
            onChange={(e) =>
              setForm({
                ...form,
                maxUses: e.target.value === "" ? "" : Number(e.target.value),
              })
            }
            className="rounded-2xl border border-line px-4 py-2.5 text-sm md:col-span-2"
          />
          <label className="flex items-center gap-2 text-sm text-burgundy md:col-span-2">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            Ativo
          </label>
        </div>
        <button type="submit" className="btn-primary">
          {form.id ? "Atualizar cupom" : "Salvar cupom"}
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </form>

      {loading ? (
        <p className="text-sm text-muted">Carregando cupons…</p>
      ) : coupons.length === 0 ? (
        <div className="rounded-[1.5rem] bg-cream p-6 text-sm text-muted shadow-[var(--shadow-card)]">
          Nenhum cupom ainda.
        </div>
      ) : (
        <div className="space-y-3">
          {coupons.map((coupon) => (
            <article
              key={coupon.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-[1.25rem] bg-cream p-4 shadow-[var(--shadow-card)]"
            >
              <div>
                <p className="font-semibold text-burgundy">{coupon.code}</p>
                <p className="text-sm text-muted">{coupon.name}</p>
                <p className="mt-1 text-xs text-muted">
                  {coupon.discountType === "percent"
                    ? `${coupon.discountValue}%`
                    : formatPrice(coupon.discountValue)}
                  {" · "}
                  {new Date(coupon.startsAt).toLocaleString("pt-BR")} →{" "}
                  {new Date(coupon.endsAt).toLocaleString("pt-BR")}
                </p>
                <p className="text-xs text-muted">
                  Usos: {coupon.usedCount}
                  {coupon.maxUses != null ? ` / ${coupon.maxUses}` : " · ilimitado"}
                  {" · "}
                  {coupon.active ? "Ativo" : "Inativo"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold"
                  onClick={() =>
                    setForm({
                      id: coupon.id,
                      code: coupon.code,
                      name: coupon.name,
                      discountType: coupon.discountType,
                      discountValue:
                        coupon.discountType === "fixed"
                          ? coupon.discountValue / 100
                          : coupon.discountValue,
                      startsAt: toLocalInput(coupon.startsAt),
                      endsAt: toLocalInput(coupon.endsAt),
                      maxUses: coupon.maxUses ?? "",
                      active: coupon.active,
                    })
                  }
                >
                  Editar
                </button>
                <button
                  type="button"
                  className="rounded-full bg-burgundy px-3 py-1.5 text-xs font-semibold text-cream"
                  onClick={async () => {
                    if (!confirm("Remover cupom?")) return;
                    await fetch(`/api/admin/cupons?id=${coupon.id}`, { method: "DELETE" });
                    await load();
                  }}
                >
                  Remover
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
