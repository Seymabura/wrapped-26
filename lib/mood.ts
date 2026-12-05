// Basit konu sayımı. Ayrıntılı yorumlar lib/insights.ts içinde.
import { TOPIC_DEFS } from "./lexicon";
import { cleanText, topicsOf } from "./insights";

export { cleanText, fold, hasSmash, isLaugh } from "./insights";
export interface MoodInput { text: string }
export interface TopicResult { key: string; label: string; count: number; share: number }
export interface MoodStats { analyzed: number; topics: TopicResult[] }

export const TOPICS = TOPIC_DEFS.map(({ key, label }) => ({ key, label }));

export function analyzeMood(input: MoodInput[]): MoodStats {
  const items = input.map(({ text }) => cleanText(text)).filter((text) => text.length >= 3);
  const counts = new Map<string, number>();
  for (const text of items) for (const key of topicsOf(text).topics) counts.set(key, (counts.get(key) ?? 0) + 1);
  const topics = TOPIC_DEFS.flatMap(({ key, label }) => {
    const count = counts.get(key) ?? 0;
    return count ? [{ key, label, count, share: items.length ? count / items.length : 0 }] : [];
  }).sort((a, b) => b.count - a.count);
  return { analyzed: items.length, topics };
}
