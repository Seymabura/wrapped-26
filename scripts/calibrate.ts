// Gerçek arşivle yorum motorunu ayarlamak için. Sadece konsola yazar, dosya yazmaz.
// Kullanım: npx tsx scripts/calibrate.ts "C:\Users\...\data\tweets.js" [kullanıcı_adı] [konu başına örnek]
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { buildArchiveData } from "../lib/parse";
import { calculateStats, istanbulParts } from "../lib/stats";
import { analyzeText, cleanText, lovesOf, topicsOf } from "../lib/insights";

const [file, username = process.env.WRAPPED_USER, perTopicArg] = process.argv.slice(2);
if (!file) { console.error("Kullanım: npx tsx scripts/calibrate.ts <tweets.js> [kullanıcı] [örnek sayısı]"); process.exit(1); }
const perTopic = Number(perTopicArg ?? 15);
const data = buildArchiveData([{ name: basename(file), text: readFileSync(file, "utf8") }]);
const stats = calculateStats(data.tweets, { username });
const year = data.tweets.filter((t) => !t.isRetweet && istanbulParts(new Date(t.createdAt))?.year === 2026);

// Tohumlu karıştırma: aynı dosya aynı örnekleri verir.
let seed = 26;
const random = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const sample = <T,>(items: T[], n: number) => [...items].sort(() => random() - 0.5).slice(0, n);

console.log(`\n=== ${year.length} tweet ve yanıt analiz edildi ===\n`);
console.log("— KONULAR (ağırlıklı pay, alt kırılım) —");
for (const topic of stats.insights.topics) {
  console.log(`\n# ${topic.label}: ${topic.count} tweet, ${(topic.share * 100).toFixed(1)}% · ${topic.keywords.join(", ") || "—"}`);
  const hits = year.filter((t) => topicsOf(t.text).topics.includes(topic.key));
  for (const t of sample(hits, perTopic)) console.log("  ·", cleanText(t.text).slice(0, 110));
}

console.log("\n— SEVİLEN ŞEY ADAYLARI —");
const agg = new Map<string, { pos: number; neg: number; neu: number }>();
for (const t of year) for (const m of lovesOf(t.text)) {
  const key = `${m.category}:${m.item}`;
  const a = agg.get(key) ?? { pos: 0, neg: 0, neu: 0 };
  if (m.polarity === "positive") a.pos++; else if (m.polarity === "negative") a.neg++; else a.neu++;
  agg.set(key, a);
}
for (const [key, a] of [...agg].sort((x, y) => (y[1].pos * 2 + y[1].neu * 0.5) - (x[1].pos * 2 + x[1].neu * 0.5)).slice(0, 25)) console.log(`  ${key.padEnd(28)} +${a.pos} −${a.neg} ~${a.neu}`);
console.log("\nGösterilecek:", stats.insights.loves.map((l) => `${l.label} · ${l.item} (${l.score}, ${l.tweets} tweet)`).join(" | ") || "—");

console.log("\n— ÖZELLİKLER —");
console.log(stats.insights.features);
console.log("\n— KELİME PUANLARI —");
for (const s of stats.insights.scores) console.log(`  ${s.word.padEnd(12)} ${s.score.toFixed(2)}`);
console.log("\nKart:", stats.insights.word ? `${stats.insights.word.word} — ${stats.insights.word.sentence} [${stats.insights.word.evidence.join(" · ")}] ${stats.insights.word.second ? "ve biraz da " + stats.insights.word.second : ""}` : "gösterilmez");
console.log("Cümle:", stats.insights.sentence ?? "—");
console.log("En sık kelimeler:", stats.topics.words.slice(0, 10).map((w) => `${w.value} ${w.count}`).join(", "));

const laughs = year.filter((t) => analyzeText(t.text).laugh);
console.log(`\n— GÜLME: ${laughs.length} —`);
for (const t of sample(laughs, 12)) console.log("  ·", cleanText(t.text).slice(0, 90));
