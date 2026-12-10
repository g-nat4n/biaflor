import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function AboutBand() {
  return (
    <section className="container-main py-12 lg:py-16">
      <div className="grid overflow-hidden rounded-[2rem] bg-cream shadow-[var(--shadow-card)] lg:grid-cols-2">
        <Reveal className="relative aspect-[5/4] lg:aspect-auto lg:min-h-[420px]">
          <Image
            src="/instagram/post-5.jpg"
            alt="Detalhes da marca Bia Flor"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </Reveal>

        <Reveal delay={0.1} className="flex flex-col justify-center gap-5 p-8 sm:p-10 lg:p-14">
          <h2 className="display text-3xl sm:text-4xl">
            Um toque de carinho em cada detalhe ♡
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
            Na Bia Flor, cada peça é escolhida para celebrar a sua beleza com conforto, delicadeza
            e sensualidade. Acreditamos que lingerie boa é aquela que você sente — e que te faz
            sorrir ao se olhar no espelho.
          </p>
          <div>
            <Button href="/sobre">
              Saiba mais
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
