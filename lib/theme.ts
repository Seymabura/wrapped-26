export const themes = {
  nightInk: {
    name: "Gece laciverti",
    background: "#0E1030",
    text: "#E9E6F5",
    shape: "#8FCFB4",
    meshA: "#2A3BD8", meshB: "#E8578A", meshC: "#F4A672",
  },
  cobalt: {
    name: "Mürekkep mavisi",
    background: "#E9E6F5",
    text: "#0E1030",
    shape: "#2A3BD8",
    meshA: "#2A3BD8", meshB: "#8FCFB4", meshC: "#F4A672",
  },
  fuchsia: {
    name: "Gül",
    background: "#0E1030",
    text: "#E9E6F5",
    shape: "#E8578A",
    meshA: "#E8578A", meshB: "#2A3BD8", meshC: "#8FCFB4",
  },
  peach: {
    name: "Kayısı",
    background: "#E9E6F5",
    text: "#0E1030",
    shape: "#F4A672",
    meshA: "#F4A672", meshB: "#2A3BD8", meshC: "#8FCFB4",
  },
  lavenderPaper: {
    name: "Sis",
    background: "#E9E6F5",
    text: "#0E1030",
    shape: "#8FCFB4",
    meshA: "#8FCFB4", meshB: "#E8578A", meshC: "#2A3BD8",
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
