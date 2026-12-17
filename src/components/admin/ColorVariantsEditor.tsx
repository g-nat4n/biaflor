"use client";

import { Plus, Trash2 } from "lucide-react";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { AdminImage } from "@/components/admin/AdminImage";
import { getColorHex, KNOWN_COLOR_NAMES } from "@/lib/colors";
import {
  emptySizeStock,
  sumVariantStock,
  type VariantStock,
} from "@/lib/stock";

export type ColorVariant = {
  name: string;
  hex: string;
  images: string[];
  sizeStock: Record<string, number>;
};

export function ColorVariantsEditor({
  value,
  onChange,
  sizes,
}: {
  value: ColorVariant[];
  onChange: (next: ColorVariant[]) => void;
  sizes: string[];
}) {
  const update = (index: number, patch: Partial<ColorVariant>) => {
    onChange(value.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const syncSizeKeys = (sizeStock: Record<string, number>) => {
    const next = emptySizeStock(sizes, 0);
    sizes.forEach((size) => {
      next[size] = Number(sizeStock[size]) || 0;
    });
    return next;
  };

  return (
    <div className="space-y-4 rounded-[1.5rem] border border-line bg-white p-4 md:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-burgundy">Cores, bolinha e fotos da peça</p>
          <p className="text-xs text-muted">
            A bolinha aparece no card. Ao clicar nela, o cliente vê as fotos desta cor.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onChange([
              ...value,
              {
                name: "",
                hex: "#d48a9c",
                images: ["/instagram/post-1.jpg"],
                sizeStock: emptySizeStock(sizes, 0),
              },
            ])
          }
          className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-burgundy"
        >
          <Plus className="h-3.5 w-3.5" />
          Adicionar cor
        </button>
      </div>

      {!sizes.length ? (
        <p className="rounded-2xl bg-sand/60 px-4 py-3 text-sm text-muted">
          Informe os tamanhos (ex: P, M, G) para liberar o estoque por tamanho.
        </p>
      ) : null}

      {value.length === 0 ? (
        <div className="space-y-3 rounded-[1.25rem] border border-dashed border-line bg-cream/50 p-4">
          <p className="text-sm font-medium text-burgundy">Nenhuma cor cadastrada</p>
          <p className="text-xs text-muted">
            Ex.: Rosa, Preto, Branco — cada uma com a bolinha e as fotos da peça naquela cor.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {value.map((variant, index) => {
            const sizeStock = syncSizeKeys(variant.sizeStock);
            const colorTotal = Object.values(sizeStock).reduce(
              (sum, qty) => sum + (Number(qty) || 0),
              0,
            );
            const hex = variant.hex || getColorHex(variant.name);
            return (
              <div
                key={`color-${index}`}
                className="space-y-3 rounded-[1.25rem] border border-line bg-cream/60 p-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className="h-10 w-10 shrink-0 rounded-full border border-line ring-2 ring-burgundy/30 ring-offset-2 ring-offset-cream"
                    style={{ backgroundColor: hex }}
                    title="Prévia da bolinha no card"
                  />
                  <input
                    required
                    list="biaflor-color-names"
                    placeholder="Nome da cor (ex: Rosa)"
                    value={variant.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      update(index, {
                        name,
                        hex: KNOWN_COLOR_NAMES.includes(name)
                          ? getColorHex(name)
                          : variant.hex || getColorHex(name),
                      });
                    }}
                    className="min-w-[160px] flex-1 rounded-2xl border border-line bg-white px-4 py-2.5 text-sm"
                  />
                  <label className="flex items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2 text-xs font-medium text-burgundy">
                    Bolinha
                    <input
                      type="color"
                      value={hex}
                      onChange={(e) => update(index, { hex: e.target.value })}
                      className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                    />
                  </label>
                  <span className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-burgundy">
                    Total: {colorTotal}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChange(value.filter((_, i) => i !== index))}
                    className="inline-flex items-center gap-1 rounded-full bg-burgundy px-3 py-2 text-xs font-semibold text-cream"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remover
                  </button>
                </div>

                <p className="text-xs text-muted">
                  Fotos da peça nesta cor (é o que muda no card ao tocar a bolinha):
                </p>
                {variant.images[0] ? (
                  <div className="flex items-center gap-3">
                    <AdminImage
                      src={variant.images[0]}
                      alt={variant.name || "Prévia"}
                      className="h-24 w-20 rounded-2xl"
                    />
                    <p className="text-xs text-muted">
                      Prévia: bolinha{" "}
                      <span
                        className="mx-1 inline-block h-3 w-3 rounded-full align-middle"
                        style={{ backgroundColor: hex }}
                      />{" "}
                      → mostra esta foto da peça.
                    </p>
                  </div>
                ) : null}

                {sizes.length ? (
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {sizes.map((size) => (
                      <label
                        key={size}
                        className="space-y-1 text-xs font-medium text-burgundy"
                      >
                        <span>Qtd. tamanho {size}</span>
                        <input
                          type="number"
                          min={0}
                          value={sizeStock[size] ?? 0}
                          onChange={(e) =>
                            update(index, {
                              sizeStock: {
                                ...sizeStock,
                                [size]: Math.max(0, Number(e.target.value) || 0),
                              },
                            })
                          }
                          className="w-full rounded-2xl border border-line bg-white px-3 py-2 text-sm"
                        />
                      </label>
                    ))}
                  </div>
                ) : null}

                <ImagePicker
                  multiple
                  label={`Fotos da peça · ${variant.name || `cor #${index + 1}`}`}
                  hint="1080 × 1350 px (retrato 4:5). Mesma proporção das fotos principais do produto."
                  value={variant.images}
                  onChange={(images) =>
                    update(index, {
                      images: Array.isArray(images) ? images : [images],
                    })
                  }
                />
              </div>
            );
          })}
        </div>
      )}

      <datalist id="biaflor-color-names">
        {KNOWN_COLOR_NAMES.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
    </div>
  );
}

export function SizeStockEditor({
  sizes,
  value,
  onChange,
}: {
  sizes: string[];
  value: Record<string, number>;
  onChange: (next: Record<string, number>) => void;
}) {
  if (!sizes.length) return null;

  return (
    <div className="space-y-3 rounded-[1.5rem] border border-line bg-white p-4 md:col-span-2">
      <div>
        <p className="font-semibold text-burgundy">Estoque por tamanho</p>
        <p className="text-xs text-muted">
          Use este bloco quando a peça não tiver cores.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {sizes.map((size) => (
          <label key={size} className="space-y-1 text-xs font-medium text-burgundy">
            <span>Qtd. {size}</span>
            <input
              type="number"
              min={0}
              value={value[size] ?? 0}
              onChange={(e) =>
                onChange({
                  ...value,
                  [size]: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded-2xl border border-line bg-white px-3 py-2 text-sm"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

export function variantsFromProduct(
  input: {
    colors?: string[];
    colorImages?: Record<string, string[]>;
    colorHexes?: Record<string, string>;
    colorStock?: Record<string, number>;
    variantStock?: VariantStock;
    images?: string[];
    sizes?: string[];
  },
  sizes: string[],
): ColorVariant[] {
  const colors = input.colors?.length
    ? input.colors
    : Object.keys(input.colorImages ?? {}).length
      ? Object.keys(input.colorImages ?? {})
      : Object.keys(input.variantStock ?? {}).filter((key) => key !== "_");

  return colors.map((name) => {
    const fromVariant = input.variantStock?.[name];
    const sizeStock = emptySizeStock(sizes, 0);
    sizes.forEach((size) => {
      if (fromVariant?.[size] != null) {
        sizeStock[size] = Number(fromVariant[size]) || 0;
      } else if (input.colorStock?.[name] != null && sizes.length) {
        sizeStock[sizes[0]] = Number(input.colorStock[name]) || 0;
      }
    });
    return {
      name,
      hex: input.colorHexes?.[name] ?? getColorHex(name),
      images: input.colorImages?.[name]?.length
        ? input.colorImages[name]
        : input.images?.length
          ? [input.images[0]]
          : ["/instagram/post-1.jpg"],
      sizeStock,
    };
  });
}

export function productFromVariants(variants: ColorVariant[], sizes: string[]) {
  const colors = variants.map((item) => item.name.trim()).filter(Boolean);
  const colorImages: Record<string, string[]> = {};
  const colorHexes: Record<string, string> = {};
  const colorStock: Record<string, number> = {};
  const variantStock: VariantStock = {};

  variants.forEach((item) => {
    const name = item.name.trim();
    if (!name) return;
    colorImages[name] = item.images.length ? item.images : ["/instagram/post-1.jpg"];
    colorHexes[name] = item.hex || getColorHex(name);
    const bySize = emptySizeStock(sizes, 0);
    sizes.forEach((size) => {
      bySize[size] = Math.max(0, Number(item.sizeStock?.[size]) || 0);
    });
    variantStock[name] = bySize;
    colorStock[name] = Object.values(bySize).reduce((sum, qty) => sum + qty, 0);
  });

  return {
    colors,
    colorImages,
    colorHexes,
    colorStock,
    variantStock,
    stockFromVariants: sumVariantStock(variantStock),
  };
}
