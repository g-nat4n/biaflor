const COLOR_MAP: Record<string, string> = {
  Rosa: "#d48a9c",
  "Rosa Claro": "#f0c4d0",
  "Rosa Antigo": "#b76e79",
  Preto: "#1f1a1c",
  Branco: "#f7f2ef",
  Nude: "#e2c4b0",
  Neutro: "#d9cfc6",
  Vermelho: "#a31d2e",
  Lilás: "#b7a0c9",
  "Off-white": "#f4efe8",
  Champagne: "#e6d3b3",
  Vinho: "#6b1f33",
  Bordô: "#5c2438",
};

export function getColorHex(name: string, customHexes?: Record<string, string> | null) {
  if (customHexes?.[name]) return customHexes[name];
  return COLOR_MAP[name] ?? "#9a5a6c";
}

export function isLightColor(
  name: string,
  customHexes?: Record<string, string> | null,
) {
  const hex = getColorHex(name, customHexes).replace("#", "");
  const r = Number.parseInt(hex.slice(0, 2), 16);
  const g = Number.parseInt(hex.slice(2, 4), 16);
  const b = Number.parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.72;
}

export const KNOWN_COLOR_NAMES = Object.keys(COLOR_MAP);
