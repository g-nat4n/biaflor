import { CreditCard, Headphones, ShieldCheck, Truck } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const items = [
  {
    icon: Truck,
    title: "Entrega para todo o Brasil",
    text: "Envio rápido e cuidadoso",
  },
  {
    icon: ShieldCheck,
    title: "Compra Segura",
    text: "Seus dados protegidos",
  },
  {
    icon: CreditCard,
    title: "Pagamento facilitado",
    text: "Pix, cartão e mais",
  },
  {
    icon: Headphones,
    title: "Atendimento personalizado",
    text: "Suporte humanizado",
  },
];

export function TrustBar() {
  return (
    <section className="bg-sand/80">
      <div className="container-main grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:py-10">
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <Reveal key={item.title} delay={index * 0.05}>
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream text-burgundy shadow-sm">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-burgundy">{item.title}</p>
                  <p className="text-xs text-muted">{item.text}</p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
