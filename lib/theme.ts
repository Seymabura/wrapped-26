// Wrapped'26 renk sistemi: açık kâğıt zeminler + gün batımı tonlarında akışkan bantlar.
export type BandEdge = "wave" | "zigzag" | "hill";

export interface StoryTheme {
  name: string;
  background: string;
  text: string;
  muted: string;
  accent: string;
  band: [string, string, string, string];
  edge: BandEdge;
  bandAt: "top" | "bottom";
}

const ink = "#2B1420";
const sunset: StoryTheme["band"] = ["#FFB199", "#FF6F91", "#FFD8B0", "#F59BC0"];
const blushBand: StoryTheme["band"] = ["#F7A1C4", "#FF6F91", "#FFD6E5", "#E0457B"];
const peachBand: StoryTheme["band"] = ["#FFC3A0", "#FF8A6B", "#FFE6C2", "#FF6F91"];
const duskBand: StoryTheme["band"] = ["#E8A08F", "#B9567A", "#F6D2BF", "#7E2E55"];

export const themes = {
  stone: { name: "Taş", background: "#EEE8DF", text: ink, muted: "#7A6670", accent: "#C93D6E", band: duskBand, edge: "zigzag", bandAt: "top" },
  blush: { name: "Pudra", background: "#FCE6EE", text: ink, muted: "#8A5A6C", accent: "#D93B73", band: blushBand, edge: "wave", bandAt: "bottom" },
  peach: { name: "Şeftali", background: "#FDEBDD", text: ink, muted: "#8C6352", accent: "#E0573F", band: peachBand, edge: "hill", bandAt: "top" },
  stoneLow: { name: "Taş alt", background: "#EEE8DF", text: ink, muted: "#7A6670", accent: "#C93D6E", band: sunset, edge: "wave", bandAt: "bottom" },
  blushTop: { name: "Pudra üst", background: "#FCE6EE", text: ink, muted: "#8A5A6C", accent: "#D93B73", band: sunset, edge: "zigzag", bandAt: "top" },
  dusk: { name: "Akşam", background: "#2B1420", text: "#FCEDEF", muted: "#D7AFC0", accent: "#FF8FAE", band: sunset, edge: "hill", bandAt: "bottom" },
} satisfies Record<string, StoryTheme>;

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
