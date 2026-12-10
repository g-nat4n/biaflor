# Bia Flor — Moda Íntima

Loja virtual front-end da [Bia Flor](https://www.instagram.com/biaflor.modaintima), feita com Next.js, TypeScript e Tailwind CSS.

## Stack

- Next.js 15 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4
- Motion (animações)
- Lucide React

## Rodar local

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Páginas

- `/` — Home (hero, categorias, destaques, trust bar, sobre, Instagram)
- `/produtos` — Catálogo com filtros
- `/categoria/[slug]` — Categorias
- `/produto/[slug]` — Detalhe do produto
- `/carrinho` — Carrinho (localStorage + WhatsApp)
- `/sobre` · `/contato` · `/favoritos` · `/conta`

## Observações

- Produtos e imagens estão em mock (`src/data/products.ts`) para a fase de front-end.
- Atualize o número do WhatsApp em `src/lib/constants.ts` (`WHATSAPP_NUMBER`).
- Backend, admin e checkout completo entram numa próxima etapa.
