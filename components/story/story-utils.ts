import type { WrappedStats } from "../../lib/types";
import type { StoryExtras, StoryScreen } from "./types";

export function getAvailableScreens(screens: StoryScreen[], stats: WrappedStats, extras: StoryExtras = { media: new Map() }): StoryScreen[] {
  return screens.filter((screen) => screen.isAvailable?.(stats, extras) ?? true);
}

export function splitIntoWords(text: string, locale = "tr"): string[] {
  if (typeof Intl.Segmenter === "function") {
    return Array.from(new Intl.Segmenter(locale, { granularity: "word" }).segment(text), ({ segment }) => segment);
  }
  return text.match(/\s+|[^\s]+/gu) ?? [];
}
