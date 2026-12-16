import { FREE_SHIPPING_FROM, STORE_CEP } from "@/lib/constants";

/** CEP de origem da loja (Curitiba/PR). A tabela abaixo já considera esse ponto. */
export const SHIPPING_ORIGIN_CEP = STORE_CEP;

export type ShippingRegion =
  | "curitiba"
  | "parana"
  | "sul_sudeste"
  | "demais";

export type ShippingQuote = {
  cep: string;
  region: ShippingRegion;
  regionLabel: string;
  priceCents: number;
  daysLabel: string;
  freeShipping: boolean;
  message: string;
};

const REGION_RATES: Record<
  ShippingRegion,
  { label: string; priceCents: number; daysLabel: string }
> = {
  curitiba: {
    label: "Curitiba e região",
    priceCents: 990,
    daysLabel: "2 a 4 dias úteis",
  },
  parana: {
    label: "Paraná",
    priceCents: 1490,
    daysLabel: "4 a 7 dias úteis",
  },
  sul_sudeste: {
    label: "Sul e Sudeste",
    priceCents: 1990,
    daysLabel: "6 a 10 dias úteis",
  },
  demais: {
    label: "Demais regiões",
    priceCents: 2790,
    daysLabel: "8 a 15 dias úteis",
  },
};

export function onlyCepDigits(value: string) {
  return value.replace(/\D/g, "").slice(0, 8);
}

export function formatCep(value: string) {
  const digits = onlyCepDigits(value);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

function getRegionByCep(cep: string): ShippingRegion {
  const n = Number(cep);
  if (!Number.isFinite(n) || cep.length !== 8) {
    throw new Error("CEP inválido");
  }

  // Curitiba e RMC aproximada
  if (n >= 80000000 && n <= 82999999) return "curitiba";

  // Paraná
  if (n >= 80000000 && n <= 87999999) return "parana";

  // Sul (SC/RS) + Sudeste (SP/RJ/ES/MG)
  if (
    (n >= 88000000 && n <= 99999999) || // SC + RS
    (n >= 1000000 && n <= 39999999) // SP, RJ, ES, MG
  ) {
    return "sul_sudeste";
  }

  return "demais";
}

export function calculateShipping(
  cepInput: string,
  subtotalCents: number,
): ShippingQuote {
  const cep = onlyCepDigits(cepInput);
  if (cep.length !== 8) {
    throw new Error("Informe um CEP com 8 dígitos.");
  }

  const region = getRegionByCep(cep);
  const rate = REGION_RATES[region];
  const freeShipping = subtotalCents >= FREE_SHIPPING_FROM;
  const priceCents = freeShipping ? 0 : rate.priceCents;

  return {
    cep,
    region,
    regionLabel: rate.label,
    priceCents,
    daysLabel: rate.daysLabel,
    freeShipping,
    message: freeShipping
      ? `Frete grátis para ${rate.label} · ${rate.daysLabel}`
      : `${rate.label} · ${rate.daysLabel}`,
  };
}
