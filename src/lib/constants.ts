export const APP_NAME = "Bia Flor";
export const APP_TAGLINE = "Moda Íntima";
export const APP_DESCRIPTION =
  "Moda íntima & pijamas com carinho. Bia Flor — Bairro Alto, Curitiba/PR. Pedidos pelo WhatsApp.";

export const INSTAGRAM_HANDLE = "biaflor.modaintima";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}`;
export const WHATSAPP_NUMBER = "5511999999999";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const TIKTOK_URL = "https://www.tiktok.com/@biaflor.modaintima";
export const EMAIL = "contato@biaflor.com.br";

export const FREE_SHIPPING_FROM = 19900;

export const NAV_LINKS = [
  { href: "/", label: "Início" },
  { href: "/produtos", label: "Categorias" },
  { href: "/sobre", label: "Sobre Nós" },
  { href: "/contato", label: "Contato" },
] as const;

export const FOOTER_INSTITUTIONAL = [
  { href: "/", label: "Início" },
  { href: "/sobre", label: "Sobre Nós" },
  { href: "/contato", label: "Contato" },
  { href: "/login", label: "Minha Conta" },
  { href: "/favoritos", label: "Favoritos" },
  { href: "/carrinho", label: "Carrinho" },
] as const;

export const FOOTER_HELP = [
  { href: "/contato", label: "Fale conosco" },
  { href: "/contato", label: "Trocas e devoluções" },
  { href: "/contato", label: "Política de privacidade" },
  { href: "/contato", label: "Formas de pagamento" },
  { href: "/contato", label: "Guia de tamanhos" },
] as const;

export function whatsappProductMessage(productName: string, priceLabel: string) {
  const text = encodeURIComponent(
    `Olá! Vi o produto *${productName}* (${priceLabel}) na loja Bia Flor e gostaria de comprar ♡`,
  );
  return `${WHATSAPP_URL}?text=${text}`;
}
