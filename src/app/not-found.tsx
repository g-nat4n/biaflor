import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <StoreShell>
      <section className="container-main flex min-h-[50vh] flex-col items-center justify-center gap-4 py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose">404</p>
        <h1 className="display text-4xl">Página não encontrada</h1>
        <p className="text-sm text-muted">Essa página não existe ou foi movida.</p>
        <Button href="/">Voltar ao início</Button>
      </section>
    </StoreShell>
  );
}
