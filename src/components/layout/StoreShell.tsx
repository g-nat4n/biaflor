import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <div id="topo" className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1 pb-20 lg:pb-0">{children}</main>
      <Footer className="mt-auto" />
      <MobileNav />
      <WhatsAppFloat />
      <CartDrawer />
    </div>
  );
}
