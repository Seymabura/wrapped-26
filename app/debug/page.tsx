import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { buildArchiveData } from "../../lib/parse";
import { calculateStats } from "../../lib/stats";

export default async function DebugPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  const fixtureDir = join(process.cwd(), "fixtures", "demo");
  const names = ["tweets.js", "tweets-part1.js", "account.js", "like.js"];
  const files = await Promise.all(names.map(async (name) => ({ name, text: await readFile(join(fixtureDir, name), "utf8") })));
  const archive = buildArchiveData(files);
  const stats = calculateStats(archive.tweets, archive.account ?? undefined, archive.likes);
  return <main className="min-h-screen bg-zinc-950 p-8 font-mono text-zinc-100">
    <h1 className="text-3xl font-bold">Wrapped&apos;26 · Debug</h1>
    <p className="mt-2 text-zinc-400">Faz 1 veri hattı kontrol paneli</p>
    <ul className="mt-8 list-inside list-disc space-y-3">
      <li>Next.js App Router + TypeScript strict + Tailwind CSS</li>
      <li>Çoklu .js dosyaları için Worker parser hazır</li>
      <li>Sadece tweets*.js, account.js ve like.js dosyaları kabul ediliyor</li>
      <li>İstanbul saat dilimine göre 2026 filtresi ve düzenlenmiş tweet tekilleştirme hazır</li>
      <li>İstatistikler: zaman, etkileşim, kelimeler, emoji, sosyal çevre, formatlar, tarz cümleleri</li>
      <li>Okunan demo dosyaları: {archive.filesRead.join(", ")}</li>
      <li>2026 tweet: {stats.totals.tweets} (ana tweet {stats.totals.mainTweets}, cevap {stats.totals.replies}, flood {stats.totals.selfReplies}, RT {stats.totals.retweets})</li>
      <li>Beğeni: {stats.totals.likes.toLocaleString("tr-TR")} · aktif gün: {stats.time.activeDays}/{stats.time.elapsedDays} · gece oranı: %{Math.round(stats.time.nightRatio * 100)}</li>
      <li>En aktif ay/saat: {stats.time.activeMonth ?? "—"} / {stats.time.activeHour ?? "—"}</li>
      <li>En uzun flood: {stats.achievements.longestFlood} · en uzun seri: {stats.time.longestStreak.days} gün</li>
      <li>Tarz: {stats.style.join(" · ") || "—"}</li>
      <li>En sık kelimeler: {stats.topics.words.slice(0, 5).map(({ value }) => value).join(", ") || "—"}</li>
      <li>Fixture dosyaları: <code>fixtures/demo/</code> (1.200 adet 2026 tweeti, 200 adet 2025 tweeti)</li>
      <li>Testler: <code>npm test</code></li>
    </ul>
  </main>;
}
