export const themes = {
  nightInk: {
    name: "Gece mürekkebi",
    background: "#17134A",
    text: "#F1EEFF",
    shape: "#3BD69A",
  },
  cobalt: {
    name: "Kobalt",
    background: "#2E3BFF",
    text: "#FFFFFF",
    shape: "#3BD69A",
  },
  fuchsia: {
    name: "Fuşya",
    background: "#FF3D8B",
    text: "#17134A",
    shape: "#F1EEFF",
  },
  peach: {
    name: "Şeftali",
    background: "#FFB088",
    text: "#17134A",
    shape: "#3BD69A",
  },
  lavenderPaper: {
    name: "Lavanta kâğıt",
    background: "#F1EEFF",
    text: "#17134A",
    shape: "#3BD69A",
  },
} as const;

export type ThemeName = keyof typeof themes;

function relativeLuminance(hex: string): number {
  const channels = hex.slice(1).match(/.{2}/g)?.map((channel) => parseInt(channel, 16) / 255) ?? [];
  const [red, green, blue] = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(background: string, foreground: string): number {
  const first = relativeLuminance(background);
  const second = relativeLuminance(foreground);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
