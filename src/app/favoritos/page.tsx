import { Heart } from "lucide-react";
import { StoreShell } from "@/components/layout/StoreShell";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Favoritos",
  description: "Seus produtos favoritos da Bia Flor.",
};

export default function FavoritesPage() {
  return (
    <StoreShell>
      <section className="container-main flex min-h-[50vh] flex-col items-center justify-center gap-4 py-16 text-center">
        <span className="rounded-full bg-blush-soft p-4 text-burgundy">
          <Heart className="h-6 w-6" />
        </span>
        <h1 className="display text-3xl">Favoritos</h1>
        <p className="max-w-md text-sm text-muted">
          Em breve você poderá salvar suas peças preferidas. Por enquanto, explore a coleção!
        </p>
        <Button href="/produtos">Ver produtos</Button>
      </section>
    </StoreShell>
  );
}
