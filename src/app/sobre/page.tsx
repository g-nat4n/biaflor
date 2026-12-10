import Image from "next/image";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";
import { INSTAGRAM_URL } from "@/lib/constants";

export const metadata = {
  title: "Sobre Nós",
  description: "Conheça a história e o carinho por trás da Bia Flor Moda Íntima.",
};

export default function AboutPage() {
  return (
    <StoreShell>
      <section className="container-main py-10 lg:py-16">
        <div className="overflow-hidden rounded-[2rem] bg-cream shadow-[var(--shadow-card)]">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative flex min-h-[320px] items-center justify-center bg-gradient-to-br from-sand via-blush-soft to-cream px-8 py-12 sm:min-h-[380px] lg:min-h-full lg:px-12">
              <div
                aria-hidden
                className="floral-bg pointer-events-none absolute inset-0 opacity-60"
              />
              <div className="relative flex flex-col items-center gap-5 text-center">
                <div className="relative h-44 w-44 overflow-hidden rounded-full border border-line bg-cream shadow-[var(--shadow-soft)] sm:h-56 sm:w-56">
                  <Image
                    src="/brand/logo-instagram.jpg"
                    alt="Logo Bia Flor Moda Íntima"
                    fill
                    priority
                    sizes="(max-width: 640px) 176px, 224px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="font-serif text-3xl text-burgundy sm:text-4xl">
                    bia<span className="text-rose">flor</span>
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-muted">
                    Moda Íntima
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-6 px-6 py-10 sm:px-10 lg:px-14 lg:py-16">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose">
                  Nossa história
                </p>
                <h1 className="display text-4xl leading-tight sm:text-5xl">
                  Um toque de carinho em cada detalhe ♡
                </h1>
              </div>

              <div className="max-w-xl space-y-4 text-sm leading-relaxed text-muted sm:text-base">
                <p>
                  A Bia Flor nasceu do desejo de oferecer lingerie que une beleza, conforto e
                  autoestima. Cada peça é pensada para acompanhar a mulher em seus momentos —
                  do cotidiano ao especial.
                </p>
                <p>
                  Acreditamos que moda íntima é cuidado: com o corpo, com os sentimentos e com a
                  forma como você se apresenta para si mesma. Por isso, selecionamos materiais
                  macios, modelagens delicadas e acabamentos feitos com atenção.
                </p>
                <p>
                  Siga nossa jornada no Instagram e venha fazer parte dessa florada de autoestima.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Button href="/produtos">Ver coleção</Button>
                <Button href={INSTAGRAM_URL} external variant="ghost">
                  @biaflor.modaintima
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </StoreShell>
  );
}
