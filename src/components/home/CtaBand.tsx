import { WhatsAppIcon } from "@/components/brand/WhatsAppIcon";
import { Reveal } from "@/components/ui/Reveal";
import { WHATSAPP_URL } from "@/lib/constants";

export function CtaBand() {
  return (
    <section className="bg-sand">
      <div className="container-main flex flex-col items-center gap-5 py-14 text-center lg:py-20">
        <Reveal className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose">
            Pronta para se sentir incrível?
          </p>
          <h2 className="section-title mx-auto max-w-2xl">
            Encontre a peça perfeita para o seu momento ♡
          </h2>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Dúvidas, tamanhos ou pedidos — fale com a gente no WhatsApp com carinho.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary min-w-[240px] px-8 py-3.5 text-base"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Chamar no WhatsApp
          </a>
        </Reveal>
      </div>
    </section>
  );
}
