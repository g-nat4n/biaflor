"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/format";
import {
  emptySizeStock,
  formatStockSummary,
  parseSizes,
  sumVariantStock,
  type VariantStock,
} from "@/lib/stock";
import { AdminImage } from "@/components/admin/AdminImage";
import { ImagePicker } from "@/components/admin/ImagePicker";
import {
  ColorVariantsEditor,
  productFromVariants,
  SizeStockEditor,
  variantsFromProduct,
  type ColorVariant,
} from "@/components/admin/ColorVariantsEditor";

const emptyProduct = (): Product => ({
  id: `p-${Date.now()}`,
  slug: "",
  name: "",
  description: "",
  priceCents: 0,
  category: "conjuntos",
  featured: true,
  images: ["/instagram/post-1.jpg"],
  colors: [],
  sizes: ["P", "M", "G"],
  stock: 0,
  colorStock: {},
  colorImages: {},
  variantStock: {},
});

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<Product>(emptyProduct());
  const [variants, setVariants] = useState<ColorVariant[]>([]);
  const [sizesText, setSizesText] = useState("P, M, G");
  const [sizeOnlyStock, setSizeOnlyStock] = useState<Record<string, number>>(
    emptySizeStock(["P", "M", "G"], 0),
  );
  const [message, setMessage] = useState<string | null>(null);

  const sizes = useMemo(() => parseSizes(sizesText), [sizesText]);

  const stockTotal = useMemo(() => {
    if (variants.length) {
      return variants.reduce(
        (sum, item) =>
          sum +
          Object.values(item.sizeStock ?? {}).reduce(
            (inner, qty) => inner + (Number(qty) || 0),
            0,
          ),
        0,
      );
    }
    return Object.values(sizeOnlyStock).reduce((sum, qty) => sum + (Number(qty) || 0), 0);
  }, [variants, sizeOnlyStock]);

  const load = async () => {
    const response = await fetch("/api/admin/products");
    const data = await response.json();
    if (response.ok) setProducts(data.products ?? []);
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    setVariants((current) =>
      current.map((variant) => ({
        ...variant,
        sizeStock: {
          ...emptySizeStock(sizes, 0),
          ...Object.fromEntries(
            sizes.map((size) => [size, Number(variant.sizeStock?.[size]) || 0]),
          ),
        },
      })),
    );
    setSizeOnlyStock((current) => ({
      ...emptySizeStock(sizes, 0),
      ...Object.fromEntries(sizes.map((size) => [size, Number(current[size]) || 0])),
    }));
  }, [sizesText]); // eslint-disable-line react-hooks/exhaustive-deps

  const fillForm = (product: Product) => {
    const productSizes = product.sizes?.length ? product.sizes : ["P", "M", "G"];
    setForm(product);
    setSizesText(productSizes.join(", "));
    setVariants(variantsFromProduct(product, productSizes));
    const alone = product.variantStock?.["_"] ?? emptySizeStock(productSizes, 0);
    setSizeOnlyStock({
      ...emptySizeStock(productSizes, 0),
      ...alone,
    });
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage(null);

    const fromColors = productFromVariants(variants, sizes);
    let variantStock: VariantStock = fromColors.variantStock;
    let stock = fromColors.stockFromVariants;

    if (!variants.length) {
      variantStock = { _: emptySizeStock(sizes, 0) };
      sizes.forEach((size) => {
        variantStock._[size] = Math.max(0, Number(sizeOnlyStock[size]) || 0);
      });
      stock = sumVariantStock(variantStock);
    }

    const coverImages =
      form.images.length > 0
        ? form.images
        : fromColors.colors[0] && fromColors.colorImages[fromColors.colors[0]]?.length
          ? fromColors.colorImages[fromColors.colors[0]]
          : ["/instagram/post-1.jpg"];

    const payload: Product = {
      ...form,
      slug:
        form.slug ||
        form.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/\s+/g, "-"),
      priceCents: Number(form.priceCents),
      images: coverImages,
      colors: fromColors.colors,
      colorImages: Object.keys(fromColors.colorImages).length
        ? fromColors.colorImages
        : undefined,
      colorHexes: Object.keys(fromColors.colorHexes).length
        ? fromColors.colorHexes
        : undefined,
      colorStock: Object.keys(fromColors.colorStock).length
        ? fromColors.colorStock
        : undefined,
      sizes,
      variantStock,
      stock,
    };

    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Erro ao salvar");
      return;
    }
    setMessage("Produto salvo com estoque por tamanho.");
    const next = emptyProduct();
    setForm(next);
    setVariants([]);
    setSizesText("P, M, G");
    setSizeOnlyStock(emptySizeStock(["P", "M", "G"], 0));
    await load();
  };

  const remove = async (id: string) => {
    if (!confirm("Remover este produto?")) return;
    await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-burgundy">Produtos</h1>
        <p className="text-sm text-muted">
          Cadastre a peça, as cores com fotos e a quantidade de cada tamanho.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-[1.5rem] bg-cream p-5 shadow-[var(--shadow-card)]"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <input
            required
            placeholder="Nome"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <input
            placeholder="Slug (opcional)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <input
            required
            type="number"
            placeholder="Preço em centavos (ex: 6990)"
            value={form.priceCents || ""}
            onChange={(e) => setForm({ ...form, priceCents: Number(e.target.value) })}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value as Product["category"] })
            }
            className="rounded-2xl border border-line px-4 py-2.5 text-sm"
          >
            <option value="conjuntos">Conjuntos</option>
            <option value="sutias">Sutiãs</option>
            <option value="calcinhas">Calcinhas</option>
            <option value="pijamas">Pijamas</option>
            <option value="presentes">Presentes</option>
          </select>
          <input
            placeholder="Tamanhos (ex: P, M, G, GG)"
            value={sizesText}
            onChange={(e) => setSizesText(e.target.value)}
            className="rounded-2xl border border-line px-4 py-2.5 text-sm md:col-span-2"
          />
          <p className="text-xs text-muted md:col-span-2">
            Estoque total: <strong>{stockTotal}</strong> peças
            {sizes.length ? ` · tamanhos: ${sizes.join(", ")}` : ""}
          </p>
          <ImagePicker
            multiple
            label="Fotos principais (capa)"
            hint="1080 × 1350 px (retrato 4:5). JPG/PNG. Use fundo limpo; a 1ª foto vira capa na loja."
            value={form.images}
            onChange={(images) =>
              setForm({ ...form, images: Array.isArray(images) ? images : [images] })
            }
          />
          {!variants.length ? (
            <SizeStockEditor
              sizes={sizes}
              value={sizeOnlyStock}
              onChange={setSizeOnlyStock}
            />
          ) : null}
          <ColorVariantsEditor
            value={variants}
            onChange={setVariants}
            sizes={sizes}
          />
          <textarea
            placeholder="Descrição"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="min-h-24 rounded-2xl border border-line px-4 py-2.5 text-sm md:col-span-2"
          />
        </div>
        <button type="submit" className="btn-primary">
          Salvar produto
        </button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </form>

      <div className="space-y-3">
        {products.map((product) => {
          const summary = formatStockSummary(
            product.variantStock,
            product.sizes ?? [],
          );
          return (
            <article
              key={product.id}
              className="flex gap-3 overflow-hidden rounded-[1.25rem] bg-cream p-3 shadow-[var(--shadow-card)] sm:gap-4 sm:p-4"
            >
              <AdminImage
                src={product.images[0]}
                alt={product.name}
                className="h-24 w-20 shrink-0 rounded-xl sm:h-28 sm:w-24"
              />
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div>
                  <p className="font-semibold text-burgundy">{product.name}</p>
                  <p className="text-xs text-muted">
                    {product.category} · {formatPrice(product.priceCents)} · estoque{" "}
                    {product.stock ?? 0}
                  </p>
                  {summary.length ? (
                    <div className="mt-1.5 space-y-0.5">
                      {summary.slice(0, 2).map((line) => (
                        <p key={line} className="truncate text-[11px] leading-snug text-muted">
                          {line}
                        </p>
                      ))}
                    </div>
                  ) : product.colors?.length ? (
                    <p className="mt-1 text-xs text-muted">
                      Cores: {product.colors.join(", ")}
                    </p>
                  ) : null}
                  {product.colors?.length ? (
                    <div className="mt-2 flex gap-1.5 overflow-x-auto">
                      {product.colors.map((color) => (
                        <AdminImage
                          key={color}
                          src={product.colorImages?.[color]?.[0] ?? product.images[0]}
                          alt={color}
                          className="h-9 w-9 shrink-0 rounded-lg"
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold"
                    onClick={() => {
                      fillForm(product);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="rounded-full bg-burgundy px-3 py-1.5 text-xs font-semibold text-cream"
                    onClick={() => remove(product.id)}
                  >
                    Remover
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
