import type { WrappedStats } from "../../lib/types";
import type { StoryScreen } from "./types";

export function getAvailableScreens(screens: StoryScreen[], stats: WrappedStats): StoryScreen[] {
  return screens.filter((screen) => screen.isAvailable?.(stats) ?? true);
}

export function splitIntoWords(text: string, locale = "tr"): string[] {
  if (typeof Intl.Segmenter === "function") {
    return Array.from(new Intl.Segmenter(locale, { granularity: "word" }).segment(text), ({ segment }) => segment);
  }
  return text.match(/\s+|[^\s]+/gu) ?? [];
}
