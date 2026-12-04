import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const epoch = BigInt(1_288_834_974_657);
const accountId = "1000000000000000001";
let sequence = BigInt(1);
function snowflake(date: Date): string {
  return (((BigInt(date.getTime()) - epoch) << BigInt(22)) | sequence++).toString();
}
function jsFile(variable: string, value: unknown): string { return `window.YTD.${variable} = ${JSON.stringify(value, null, 2)};\n`; }
function dateFor(index: number, year: number): Date {
  // Istanbul is UTC+3: anchor the seed at local midnight so Dec 31 stays in the same Istanbul year.
  const start = Date.UTC(year, 0, 1) - 3 * 60 * 60 * 1_000;
  const days = year === 2026 ? 365 : 365;
  const day = (index * 37 + Math.floor(index / 9) * 11) % days;
  const hour = index % 8 === 0 ? 2 + index % 4 : (index * 7 + 9) % 24;
  return new Date(start + day * 86_400_000 + hour * 3_600_000 + (index % 60) * 60_000);
}
const phrases = [
  "bugün biraz kahve biraz timeline ☕️", "şu konuya sakin sakin bakalım arkadaşlar", "akşam planı: yürüyüş ve güzel bir playlist 🌙",
  "bunu görünce aklıma direkt sen geldin", "hafta sonu modu yavaş yavaş açılıyor ✨", "gündem yine hızlı, biz notlarımızı aldık 📝",
  "küçük bir güncelleme: her şey yolunda gibi", "şu şarkıyı dinleyip duruyorum 🎧", "arkadaşlar bu fotoğrafın enerjisi başka 📸",
  "bugün de buradayız, bakalım neler olacak", "kahvemi aldım, uzun uzun anlatıyorum 🧵", "yağmurda yürümek beklediğimden iyi geldi 🌧️",
];
const tweets: Array<Record<string, unknown>> = [];
const idsByIndex: string[] = [];
for (let i = 0; i < 1_200; i++) {
  const date = dateFor(i, 2026);
  const id = snowflake(date);
  idsByIndex.push(id);
  const isThread = i % 31 === 1 || i % 31 === 2 || i % 31 === 3;
  const mediaType = i % 23 === 0 ? "photo" : i % 47 === 0 ? "video" : i % 71 === 0 ? "animated_gif" : null;
  const text = `${phrases[i % phrases.length]} ${i % 5 === 0 ? "#2026 #günlük" : ""}${i % 9 === 0 ? " @mavikedi" : ""}`.trim();
  const tweet: Record<string, unknown> = {
    id_str: id,
    created_at: date.toUTCString(),
    full_text: isThread ? `${text} (${i % 31}/3)` : text,
    favorite_count: String((i * 13) % 420),
    retweet_count: String((i * 7) % 95),
    entities: {
      hashtags: i % 5 === 0 ? [{ text: "2026" }, { text: "günlük" }] : [],
      user_mentions: i % 9 === 0 ? [{ screen_name: "mavikedi", id_str: "1000000000000000123" }] : [],
      urls: i % 29 === 0 ? [{ expanded_url: "https://x.com/arkadas/status/1000000000000000000" }] : [],
    },
  };
  if (isThread && i > 0) {
    tweet.in_reply_to_status_id_str = idsByIndex[i - 1];
    tweet.in_reply_to_user_id_str = accountId;
    tweet.in_reply_to_screen_name = "seyma";
  } else if (i % 7 === 0 && i > 2) {
    tweet.in_reply_to_status_id_str = idsByIndex[i - 2];
    tweet.in_reply_to_user_id_str = "1000000000000000123";
    tweet.in_reply_to_screen_name = "mavikedi";
  }
  if (mediaType) tweet.extended_entities = { media: [{ type: mediaType }] };
  if (i % 17 === 0) tweet.full_text = `RT @mavikedi: ${text}`;
  if (i === 100) tweet.edit_info = { initial: { editTweetIds: [id, "edited-version-id"] } };
  tweets.push({ tweet });
}
const edited = structuredClone(tweets[100]) as { tweet: Record<string, unknown> };
edited.tweet.id_str = "edited-version-id";
edited.tweet.full_text = "Düzenlenmiş hali: bugün biraz kahve biraz timeline ☕️ #günlük";
edited.tweet.created_at = new Date(new Date(String(edited.tweet.created_at)).getTime() + 30_000).toUTCString();
tweets.push(edited);

const older = Array.from({ length: 200 }, (_, i) => ({ tweet: {
  id_str: snowflake(dateFor(i, 2025)), created_at: dateFor(i, 2025).toUTCString(), full_text: `2025'ten eski bir kayıt ${i} #arşiv`, favorite_count: "2", retweet_count: "0",
  entities: { hashtags: [{ text: "arşiv" }], user_mentions: [], urls: [] },
} }));
const liked = Array.from({ length: 180 }, (_, i) => ({ like: { tweetId: snowflake(dateFor(i * 3, 2026)), fullText: "Sahte beğeni örneği", expandedUrl: "https://x.com/i/status/example" } }));
async function main() {
  const outputDir = join(process.cwd(), "fixtures", "demo");
  const publicDir = join(process.cwd(), "public", "demo");
  await mkdir(outputDir, { recursive: true });
  await mkdir(publicDir, { recursive: true });
  const outputs = [
    ["tweets.js", jsFile("tweets.part0", tweets)],
    ["tweets-part1.js", jsFile("tweets.part1", older)],
    ["account.js", jsFile("account", [{ account: { username: "seyma", accountId, accountDisplayName: "Şeyma" } }])],
    ["like.js", jsFile("like", liked)],
  ] as const;
  await Promise.all(outputs.flatMap(([name, content]) => [
    writeFile(join(outputDir, name), content, "utf8"),
    writeFile(join(publicDir, name), content, "utf8"),
  ]));
  console.log(`Demo arşivi hazır: ${tweets.length - 1} 2026 tweeti, ${older.length} 2025 tweeti, ${liked.length} beğeni.`);
}

void main();
