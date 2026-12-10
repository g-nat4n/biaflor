import { Instagram, Mail, MessageCircle } from "lucide-react";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";
import { INSTAGRAM_URL, WHATSAPP_URL } from "@/lib/constants";

export const metadata = {
  title: "Contato",
  description: "Fale com a Bia Flor pelo WhatsApp, Instagram ou e-mail.",
};

export default function ContactPage() {
  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-16">
        <div className="mx-auto max-w-3xl space-y-8 text-center">
          <div className="space-y-3">
            <h1 className="section-title">Fale com a gente ♡</h1>
            <p className="text-sm text-muted sm:text-base">
              Tiramos dúvidas, ajudamos com tamanhos e montamos pedidos com carinho.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="card-surface flex flex-col items-center gap-3 p-6 transition hover:-translate-y-1"
            >
              <span className="rounded-full bg-blush-soft p-3 text-burgundy">
                <MessageCircle className="h-5 w-5" />
              </span>
              <p className="font-semibold text-burgundy">WhatsApp</p>
              <p className="text-xs text-muted">Atendimento rápido</p>
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="card-surface flex flex-col items-center gap-3 p-6 transition hover:-translate-y-1"
            >
              <span className="rounded-full bg-blush-soft p-3 text-burgundy">
                <Instagram className="h-5 w-5" />
              </span>
              <p className="font-semibold text-burgundy">Instagram</p>
              <p className="text-xs text-muted">@biaflor.modaintima</p>
            </a>
            <a
              href="mailto:contato@biaflor.com.br"
              className="card-surface flex flex-col items-center gap-3 p-6 transition hover:-translate-y-1"
            >
              <span className="rounded-full bg-blush-soft p-3 text-burgundy">
                <Mail className="h-5 w-5" />
              </span>
              <p className="font-semibold text-burgundy">E-mail</p>
              <p className="text-xs text-muted">contato@biaflor.com.br</p>
            </a>
          </div>

          <form className="card-surface mx-auto grid max-w-xl gap-4 p-6 text-left sm:p-8">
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
              <label htmlFor="message" className="text-sm font-medium text-burgundy">
                Mensagem
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={4}
                className="rounded-2xl border border-line bg-white px-4 py-3 text-sm outline-none ring-burgundy/20 focus:ring-2"
                placeholder="Como podemos ajudar?"
              />
            </div>
            <Button type="submit" className="w-full">
              Enviar mensagem
            </Button>
            <p className="text-center text-xs text-muted">
              Por enquanto o formulário é visual — o atendimento real está no WhatsApp.
            </p>
          </form>
        </div>
      </section>
    </StoreShell>
  );
}
