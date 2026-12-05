// Aynı görseli ya da videoyu farklı tweet'lerde tekrar kullanmayı bulur. Tamamen tarayıcıda çalışır:
// önce dosya boyutlarına bakılır, sadece boyutu aynı olan dosyaların içeriği karşılaştırılır (SHA-256).
import { snowflakeDate } from "./snowflake";

export interface ReusedMedia { file: File; tweetIds: string[]; kind: "video" | "photo" }
export interface MediaSummary { reused: ReusedMedia[]; photos: number; videos: number }

const MAX_HASH_BYTES = 250 * 1024 * 1024;

async function digest(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const inYear = (id: string, year: number) => {
  const date = snowflakeDate(id);
  return Boolean(date && date.getUTCFullYear() === year);
};

export async function summarizeMedia(media: Map<string, File[]>, year = 2026): Promise<MediaSummary> {
  const entries: Array<{ id: string; file: File }> = [];
  for (const [id, files] of media) if (inYear(id, year)) for (const file of files) entries.push({ id, file });
  const photos = new Set(entries.filter((e) => !/\.mp4$/i.test(e.file.name)).map((e) => e.id)).size;
  const videos = new Set(entries.filter((e) => /\.mp4$/i.test(e.file.name)).map((e) => e.id)).size;

  const bySize = new Map<number, Array<{ id: string; file: File }>>();
  for (const entry of entries) bySize.set(entry.file.size, [...(bySize.get(entry.file.size) ?? []), entry]);
  const candidates = [...bySize.values()].filter((group) => new Set(group.map((e) => e.id)).size >= 2);

  const byHash = new Map<string, Array<{ id: string; file: File }>>();
  let hashed = 0;
  for (const group of candidates.sort((a, b) => b.length - a.length)) {
    for (const entry of group) {
      if (hashed + entry.file.size > MAX_HASH_BYTES) break;
      hashed += entry.file.size;
      const key = await digest(entry.file);
      byHash.set(key, [...(byHash.get(key) ?? []), entry]);
    }
  }
  const reused = [...byHash.values()]
    .map((group) => ({ file: group[0].file, tweetIds: [...new Set(group.map((e) => e.id))], kind: /\.mp4$/i.test(group[0].file.name) ? "video" as const : "photo" as const }))
    .filter((item) => item.tweetIds.length >= 2)
    .sort((a, b) => b.tweetIds.length - a.tweetIds.length);
  return { reused, photos, videos };
}
