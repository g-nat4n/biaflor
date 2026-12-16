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

export const STORE_CITY = "Curitiba";
export const STORE_STATE = "PR";
export const STORE_CEP = "82820-080";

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
  { href: "/conta", label: "Minha Conta" },
  { href: "/favoritos", label: "Favoritos" },
  { href: "/carrinho", label: "Carrinho" },
] as const;

export const FOOTER_HELP = [
  { href: "/contato", label: "Fale conosco" },
  { href: "/trocas-e-devolucoes", label: "Trocas e devoluções" },
  { href: "/politica-de-privacidade", label: "Política de privacidade" },
  { href: "/termos-de-uso", label: "Termos de uso" },
  { href: "/formas-de-pagamento", label: "Formas de pagamento" },
  { href: "/guia-de-tamanhos", label: "Guia de tamanhos" },
] as const;

export const LEGAL_NAV = [
  { href: "/politica-de-privacidade", label: "Privacidade" },
  { href: "/termos-de-uso", label: "Termos" },
  { href: "/trocas-e-devolucoes", label: "Trocas" },
  { href: "/formas-de-pagamento", label: "Pagamento" },
  { href: "/guia-de-tamanhos", label: "Tamanhos" },
] as const;

export function whatsappProductMessage(productName: string, priceLabel: string) {
  const text = encodeURIComponent(
    `Olá! Vi o produto *${productName}* (${priceLabel}) na loja Bia Flor e gostaria de comprar ♡`,
  );
  return `${WHATSAPP_URL}?text=${text}`;
}
