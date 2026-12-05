// Wrapped'26 yorum motoru. Tamamen tarayıcıda, kural tabanlı ve açıklanabilir çalışır.
// Hiçbir metin dışarı gönderilmez; her yorumun arkasında sayılabilir bir kanıt vardır.
import { pctAcc, pctLoc } from "./tr";
import {
  ADDRESS_TERMS, LOVE_CATEGORIES, NEGATIVE_CONTEXT, NEGATORS, POSITIVE_CONTEXT, POSITIVE_PHRASES, POSITIVE_REDEEMERS,
  TONE_NEGATIVE, TONE_POSITIVE, TOPIC_DEFS, type Term,
} from "./lexicon";

// ─── Ön işleme ──────────────────────────────────────────────────────────────

const FOLD: Record<string, string> = { "ç": "c", "ğ": "g", "ı": "i", "İ": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };
export const fold = (value: string) => value.toLocaleLowerCase("tr-TR").replace(/[çğıİöşüâîû]/g, (c) => FOLD[c] ?? c);
/** Baştaki @etiketleri, bağlantıları ve fazla boşlukları siler. */
export const cleanText = (text: string) => text.replace(/^(?:@\w+\s*)+/, "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
/** "yaaaaa" → "yaa", "çoook" → "çook". */
export const squeeze = (text: string) => text.replace(/(\p{L})\1{2,}/gu, "$1$1");
/** Eşleştirme için: temiz, kısaltılmış, katlanmış metin. */
export const normalize = (text: string) => fold(squeeze(cleanText(text)));

const tokenRe = /[a-z0-9']+/g;
function tokens(folded: string): Array<{ value: string; start: number }> {
  return [...folded.matchAll(tokenRe)].map((m) => ({ value: m[0].replace(/'/g, ""), start: m.index ?? 0 }));
}

const compiled = new Map<string, RegExp>();
function termRe(pattern: string): RegExp {
  let re = compiled.get(pattern);
  if (!re) { re = new RegExp(`(?:^|[^a-z0-9])(?:${pattern})`, "g"); compiled.set(pattern, re); }
  re.lastIndex = 0;
  return re;
}
const hasTerm = (folded: string, term: Term) => termRe(term[1]).test(folded);

// ─── Gülme ──────────────────────────────────────────────────────────────────

const NOT_LAUGH = new Set(["windows", "twitter", "tweet", "tweets", "workshop", "wallpaper", "wednesday", "queer", "quiz", "query", "quote", "twitch", "whatsapp", "network",
  "framework", "software", "homework", "followers", "follow", "window", "swwww", "wowww", "waow", "twd", "wpta", "wpda"]);

/** Klavye ezmesi ya da yazılı kahkaha mı? Türkçede q ve w olmadığı için q/w yoğun kelimeler gülmedir. */
export function isLaughToken(token: string): boolean {
  const t = token.toLowerCase();
  if (t.length < 4 || NOT_LAUGH.has(t) || /^tw/.test(t) || /^wh/.test(t)) return false;
  if (/^(?:a?h+a+){2,}h*$/.test(t) || /^(?:h*a+h+){2,}a*$/.test(t)) return true;
  if (t.length >= 5 && /^[asjkdhfgl]+$/.test(t) && /(?:sj|js|jk|kj|kd|dk|sk)/.test(t) && !/[eiou]/.test(t) && (t.match(/(?:sj|js|jk|kj|kd|dk)/g)?.length ?? 0) >= 2) return true;
  if (t.length < 5) return false;
  const qw = t.match(/[qw]/g)?.length ?? 0;
  if (!qw) return false;
  const vowels = (t.match(/[aeiou]/g)?.length ?? 0) / t.length;
  return qw >= 3 || (qw >= 2 && vowels < 0.4) || (t.length >= 6 && vowels <= 0.25);
}
export const hasSmash = (text: string) => tokens(fold(cleanText(text))).some(({ value }) => /[qw]/.test(value) && isLaughToken(value));
export const isLaugh = (text: string) => /[😂🤣😭]/u.test(text) || tokens(normalize(text)).some(({ value }) => isLaughToken(value));

// ─── Ton ────────────────────────────────────────────────────────────────────

export type Tone = "positive" | "negative" | "neutral";

export function toneOf(text: string): Tone {
  const folded = normalize(text);
  const list = tokens(folded).map((t) => t.value);
  let pos = 0, neg = 0;
  list.forEach((value, i) => {
    const negated = list.slice(i + 1, i + 3).some((next) => NEGATORS.test(next));
    if (TONE_POSITIVE.test(value)) { if (negated) neg++; else pos++; }
    else if (TONE_NEGATIVE.test(value)) neg++;
  });
  if (isLaugh(text)) pos++;
  // "ağlıcam çok tatlı", "ölüyorum çok komik": olumsuz görünen ama olumlu anlam taşıyan kalıplar.
  if (neg > 0 && POSITIVE_REDEEMERS.test(folded) && !/\b(?:degil|sevmiyorum)\b/.test(folded)) return "positive";
  return pos > neg ? "positive" : neg > pos ? "negative" : "neutral";
}

// ─── Soru ───────────────────────────────────────────────────────────────────

export const isQuestion = (text: string) => {
  const folded = normalize(text);
  return text.includes("?") || /\b(?:mi|mu|misin|musun|miyim|muyum|miyiz|musunuz|misiniz|miydi|muydu|mii|muu)\b/.test(folded);
};

// ─── Konular ────────────────────────────────────────────────────────────────

export interface TextTopics { topics: string[]; terms: Map<string, string[]>; entities: Map<string, string[]> }

export function topicsOf(text: string): TextTopics {
  // Arkadaş hitapları ("gel askım") aşk sayılmasın diye eşleşmeden önce silinir.
  const folded = normalize(text).replace(new RegExp(ADDRESS_TERMS.source, "g"), " ");
  const topics: string[] = [], terms = new Map<string, string[]>(), entities = new Map<string, string[]>();
  for (const def of TOPIC_DEFS) {
    const hitEntities = (def.entities ?? []).filter((term) => hasTerm(folded, term)).map((term) => term[0]!).filter(Boolean);
    const hitTerms = def.terms.filter((term) => hasTerm(folded, term));
    if (!hitEntities.length && !hitTerms.length) continue;
    topics.push(def.key);
    entities.set(def.key, [...new Set(hitEntities)]);
    terms.set(def.key, [...new Set(hitTerms.map((term) => term[0]).filter((show): show is string => Boolean(show)))]);
  }
  return { topics, terms, entities };
}

// ─── Sevilen şeyler ─────────────────────────────────────────────────────────

export type Polarity = "positive" | "negative" | "neutral";
export interface LoveMention { category: string; item: string; polarity: Polarity }

/** Bir tweet'te geçen sevilebilir şeyleri ve bağlamlarını bulur (en fazla 5 kelime uzaklık, aynı cümle). */
export function lovesOf(text: string): LoveMention[] {
  const folded = normalize(text);
  const toks = tokens(folded);
  const sentenceOf = (offset: number) => (folded.slice(0, offset).match(/[.!?\n]/g)?.length ?? 0);
  const result: LoveMention[] = [];
  const seen = new Set<string>();
  for (const category of LOVE_CATEGORIES) {
    for (const item of category.items) {
      const re = termRe(item[1]);
      const match = re.exec(folded);
      if (!match || !item[0]) continue;
      const key = category.key + ":" + item[0];
      if (seen.has(key)) continue;
      seen.add(key);
      const offset = match.index + (match[0].match(/^[^a-z0-9]/) ? 1 : 0);
      const index = Math.max(0, toks.findIndex((t) => t.start + t.value.length > offset));
      const sentence = sentenceOf(offset);
      const window = toks.filter((t, i) => Math.abs(i - index) <= 5 && i !== index && sentenceOf(t.start) === sentence);
      const windowText = window.map((t) => t.value).join(" ");
      let polarity: Polarity = "neutral";
      const negIndex = window.findIndex((t) => NEGATIVE_CONTEXT.test(t.value));
      const posIndex = window.findIndex((t) => POSITIVE_CONTEXT.test(t.value));
      const negated = posIndex >= 0 && window.slice(posIndex + 1, posIndex + 3).some((t) => NEGATORS.test(t.value));
      if (negIndex >= 0 || negated) polarity = "negative";
      else if (posIndex >= 0 || POSITIVE_PHRASES.some((p) => p.test(windowText))) polarity = "positive";
      result.push({ category: category.key, item: item[0], polarity });
    }
  }
  return result;
}

// ─── Tek tweet analizi (testler ve kalibrasyon için) ───────────────────────

export interface TextAnalysis { topics: string[]; laugh: boolean; tone: Tone; loves: LoveMention[]; question: boolean }
export function analyzeText(text: string): TextAnalysis {
  return { topics: topicsOf(text).topics, laugh: isLaugh(text), tone: toneOf(text), loves: lovesOf(text), question: isQuestion(text) };
}

// ─── Yıl analizi ────────────────────────────────────────────────────────────

export interface InsightTweet { text: string; isReply: boolean; hasMedia: boolean }
export interface InsightContext {
  username?: string;
  mainTweets: number;
  replies: number;
  distinctPeople: number;
  topTenShare: number;
  nightRatio: number;
  activeDays: number;
  elapsedDays: number;
  longestStreak: number;
  longestFlood: number;
  topDayPart?: { label: string; adverb: string } | null;
}

export interface TopicInsight { key: string; label: string; count: number; share: number; keywords: string[] }
export interface LoveInsight { category: string; label: string; item: string; score: number; tweets: number; positive: number }
export interface WordScore { key: string; word: string; score: number }
export interface WordInsight extends WordScore { sentence: string; evidence: string[]; second: string | null }
export interface InsightFeatures {
  analyzed: number; replyRatio: number; replyMultiple: number; nightRatio: number; laughRatio: number; positiveShare: number; toned: number;
  averageLength: number; questionRatio: number; topTopic: string | null; topTopicShare: number; activeRatio: number; longestStreak: number;
  distinctPeople: number; topTenShare: number; longestFlood: number; mediaRatio: number; loveShare: number; commentShare: number;
  personalShare: number; techShare: number; genderShare: number;
}
export interface Insights { analyzed: number; topics: TopicInsight[]; loves: LoveInsight[]; features: InsightFeatures; scores: WordScore[]; word: WordInsight | null; sentence: string | null }

const REPLY_WEIGHT = 0.5;
/** Kişisel hayattan paylaşım işaretleri (oversharing için). */
const PERSONAL = /\b(?:ben|benim|bana|beni|annem|babam|kardesim|sevgilim|bugun|su an|simdi|evde|uyandim|aglad|hayatim)\b/;
const number = (value: number) => Math.round(value).toLocaleString("tr-TR");
const pct = (value: number) => "%" + Math.round(value * 100);

/** Değer eşikteyse 0.5, güçlü seviyedeyse 1. */
export function level(value: number, threshold: number, strong: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value < threshold) return 0.5 * value / threshold;
  return 0.5 + 0.5 * Math.min(1, (value - threshold) / (strong - threshold));
}

export function hashString(value: string): number {
  let hash = 2166136261;
  for (const char of value) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

interface WordDef {
  key: string; word: string; verb: string;
  score: (f: InsightFeatures) => number;
  templates: string[];
  evidence: (f: InsightFeatures, c: InsightContext) => string[];
}

const TOPIC_PHRASES: Record<string, string> = {
  love: "aşk konuşarak", gender: "kızları ve erkekleri konuşarak", school: "ders dertleşerek", career: "kariyer planlayarak",
  beauty: "makyaj konuşarak", football: "maç konuşarak", politics: "gündemi konuşarak", tech: "yapay zekâ konuşarak", screen: "dizi film konuşarak",
  social: "Twitter'ı konuşarak", food: "yemek konuşarak", sleep: "uykusuzluktan bahsederek", astro: "burç konuşarak",
};

export const WORDS: WordDef[] = [
  { key: "chatty", word: "Sohbetçi", verb: "arkadaşlarına yanıt vererek",
    score: (f) => Math.min(level(f.replyRatio, 0.6, 0.8), level(f.distinctPeople, 300, 900)),
    templates: ["Sen tam bir sohbet insanısın. Yanıtların tweet'lerinin {kat} katı.", "Bu yıl en çok başkalarının tweet'lerinin altındaydın.", "Senin için Twitter bir sohbet yeri oldu. {kisi} farklı kişiyle konuştun.", "Yazdıklarının çoğu bir sohbetin parçası. Yanıtların tweet'lerinin {kat} katı."],
    evidence: (f, c) => [`${number(c.replies)} yanıt`, `${number(f.distinctPeople)} farklı kişi`, `yanıtlar tweet'lerin ${f.replyMultiple.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} katı`] },
  { key: "night", word: "Gece kuşu", verb: "geç saatlere kadar yazarak",
    score: (f) => level(f.nightRatio, 0.2, 0.35),
    templates: ["Herkes uyurken sen Twitter'daydın. Tweet'lerinin {gece:acc} gece 00–05 arası.", "Gecenin bir yarısı en çok sen vardın. {gece:acc} gece yazılmış.", "Bu yıl saat geç oldukça açıldın. Tweet'lerinin {gece:acc} gece."],
    evidence: (f) => [`${pctAcc(f.nightRatio)} gece 00–05`, `${number(f.longestStreak)} günlük seri`, `${pct(f.activeRatio)} aktif gün`] },
  { key: "funny", word: "Esprili", verb: "gülerek",
    score: (f) => level(f.laughRatio, 0.06, 0.15),
    templates: ["Sen ortamın neşesisin. Tweet'lerinin {gulme:loc} kahkaha var.", "Klavyeye rastgele basmak senin dilinde kahkaha demek. {gulme:loc} gülmüşsün.", "Bu yıl gülmeyi eksik etmedin. Tweet'lerinin {gulme:acc} kahkaha."],
    evidence: (f) => [`${pctLoc(f.laughRatio)} kahkaha`, `${pct(f.positiveShare)} olumlu ton`, `${number(f.analyzed)} tweet ve yanıt`] },
  { key: "curious", word: "Meraklı", verb: "soru sorarak",
    score: (f) => level(f.questionRatio, 0.12, 0.25),
    templates: ["Sen her şeyi merak edenlerdensin. Tweet'lerinin {soru:acc} bir soru.", "Merak ettiğini sormaktan çekinmedin. {soru:acc} soru cümlesi.", "Cevaptan çok soru biriktirdin. Tweet'lerinin {soru:acc} soru."],
    evidence: (f) => [`${pctAcc(f.questionRatio)} soru`, `${number(f.distinctPeople)} farklı kişi`, `${number(f.analyzed)} tweet ve yanıt`] },
  { key: "loyal", word: "Sadık", verb: "hep aynı insanlarla konuşarak",
    score: (f) => level(f.topTenShare, 0.4, 0.6),
    templates: ["Yanıtlarının {ilkon:acc} aynı 10 kişiye gitti. Ekibin belli.", "Bu yıl çevren sabitti. Yanıtlarının {ilkon:acc} aynı 10 kişiye.", "Kalabalık değil, kendi insanların. Yanıtlarının {ilkon:acc} ilk 10 kişiye."],
    evidence: (f) => [`yanıtların ${pctAcc(f.topTenShare)} ilk 10 kişiye`, `${number(f.distinctPeople)} farklı kişi`, `${pctAcc(f.replyRatio)} yanıt`] },
  { key: "steady", word: "İstikrarlı", verb: "neredeyse her gün yazarak",
    score: (f) => level(f.activeRatio, 0.85, 0.97),
    templates: ["Sen bu işi disiplinle yapıyorsun. {seri} gün hiç ara vermedin.", "Takvimde boş gün az. En uzun serin {seri} gün.", "Ara vermeyi pek sevmedin. Günlerin {aktif:loc} yazdın."],
    evidence: (f) => [`günlerin ${pctLoc(f.activeRatio)} yazdın`, `${number(f.longestStreak)} günlük seri`, `${number(f.analyzed)} tweet ve yanıt`] },
  { key: "critic", word: "Yorumcu", verb: "her şeye yorum yaparak",
    score: (f) => level(f.commentShare, 0.15, 0.3),
    templates: ["Dizilere, gündeme, olan bitene söyleyecek sözün hep vardı.", "İzlediğin ve gördüğün her şeye bir yorum ekledin.", "Bu yıl her gündemin altında bir yorumun var."],
    evidence: (f) => [`tweet'lerinin ${pctAcc(f.commentShare)} dizi, film ve gündem`, `${number(f.analyzed)} tweet ve yanıt`, `${pctAcc(f.replyRatio)} yanıt`] },
  { key: "romantic", word: "Romantik", verb: "aşka inanarak",
    score: (f) => f.positiveShare >= 0.5 ? level(f.loveShare, 0.04, 0.1) : 0,
    templates: ["Sen hayat enerjini aşktan alıyorsun. Bu yıl da gündeminden hiç düşmedi.", "Bu yıl aşka dair söyleyecek çok şeyin vardı.", "Tweet'lerinin {ask:acc} aşk ve flört üzerine."],
    evidence: (f) => [`${pctAcc(f.loveShare)} aşk ve flört`, `${pct(f.positiveShare)} olumlu ton`, `${number(f.analyzed)} tweet ve yanıt`] },
  { key: "storyteller", word: "Hikâyeci", verb: "uzun uzun anlatarak",
    score: (f) => Math.max(level(f.averageLength, 90, 140), level(f.longestFlood, 5, 12)),
    templates: ["Kısa kesmedin. Ortalama tweet'in {uzunluk} karakter.", "Anlatacak hikâyen hep vardı. En uzun flood'un {flood} tweet.", "Bu yıl uzun uzun anlattın."],
    evidence: (f) => [`ortalama ${number(f.averageLength)} karakter`, `en uzun flood ${number(f.longestFlood)} tweet`, `${number(f.analyzed)} tweet ve yanıt`] },
  { key: "visual", word: "Görsel", verb: "fotoğraf paylaşarak",
    score: (f) => level(f.mediaRatio, 0.25, 0.45),
    templates: ["Anlatmak yerine gösterdin. Tweet'lerinin {medya:loc} görsel var.", "Bu yıl çok fotoğraf ve video paylaştın.", "Senin dilin görseldi. {medya:loc} görsel var."],
    evidence: (f) => [`${pctLoc(f.mediaRatio)} görsel`, `${number(f.analyzed)} tweet ve yanıt`, `${pct(f.positiveShare)} olumlu ton`] },
  { key: "cheerful", word: "Neşeli", verb: "iyi şeylerden bahsederek",
    score: (f) => f.toned >= 50 ? level(f.positiveShare, 0.75, 0.92) : 0,
    templates: ["Tonu belli tweet'lerinin {olumlu:acc} olumlu. Bu yıl iyi şeyleri gördün.", "Şikâyetten çok sevinç vardı. {olumlu:acc} olumlu.", "Bu yıl tweet'lerinin havası iyiydi."],
    evidence: (f) => [`${pct(f.positiveShare)} olumlu ton`, `${pctLoc(f.laughRatio)} kahkaha`, `${number(f.analyzed)} tweet ve yanıt`] },
];

function fill(template: string, f: InsightFeatures): string {
  const values: Record<string, string> = {
    kat: f.replyMultiple.toLocaleString("tr-TR", { maximumFractionDigits: 1 }), kisi: number(f.distinctPeople), gece: pct(f.nightRatio), gulme: pct(f.laughRatio),
    soru: pct(f.questionRatio), ilkon: pct(f.topTenShare), seri: number(f.longestStreak), aktif: pct(f.activeRatio), ask: pct(f.loveShare),
    uzunluk: number(f.averageLength), flood: number(f.longestFlood), medya: pct(f.mediaRatio), olumlu: pct(f.positiveShare),
  };
  const ratios: Record<string, number> = { gece: f.nightRatio, gulme: f.laughRatio, soru: f.questionRatio, ilkon: f.topTenShare, aktif: f.activeRatio, ask: f.loveShare, medya: f.mediaRatio, olumlu: f.positiveShare };
  return template.replace(/\{(\w+)(?::(acc|loc))?\}/g, (_, key: string, form?: string) => form ? (form === "loc" ? pctLoc(ratios[key]) : pctAcc(ratios[key])) : values[key] ?? "");
}

export function buildInsights(input: InsightTweet[], context: InsightContext): Insights {
  const tweets = input.map((t) => ({ ...t, clean: cleanText(t.text) })).filter((t) => t.clean.length >= 3);
  const totalWeight = tweets.reduce((sum, t) => sum + (t.isReply ? REPLY_WEIGHT : 1), 0);

  // Konular ve alt kırılımlar
  const topicAgg = new Map<string, { count: number; weight: number; terms: Map<string, number>; entities: Map<string, number> }>();
  const loveAgg = new Map<string, { category: string; item: string; score: number; tweets: number; positive: number }>();
  let laughs = 0, pos = 0, neg = 0, questions = 0, lengthSum = 0, mainCount = 0, media = 0, personal = 0;

  for (const t of tweets) {
    const weight = t.isReply ? REPLY_WEIGHT : 1;
    const found = topicsOf(t.text);
    for (const key of found.topics) {
      const agg = topicAgg.get(key) ?? { count: 0, weight: 0, terms: new Map(), entities: new Map() };
      agg.count++; agg.weight += weight;
      for (const term of found.terms.get(key) ?? []) agg.terms.set(term, (agg.terms.get(term) ?? 0) + 1);
      for (const entity of found.entities.get(key) ?? []) agg.entities.set(entity, (agg.entities.get(entity) ?? 0) + 1);
      topicAgg.set(key, agg);
    }
    for (const mention of lovesOf(t.text)) {
      const key = mention.category + ":" + mention.item;
      const agg = loveAgg.get(key) ?? { category: mention.category, item: mention.item, score: 0, tweets: 0, positive: 0 };
      agg.tweets++;
      if (mention.polarity === "positive") { agg.score += 2 * weight; agg.positive++; }
      else if (mention.polarity === "negative") agg.score -= 2 * weight;
      else agg.score += 0.5 * weight;
      loveAgg.set(key, agg);
    }
    if (isLaugh(t.text)) laughs++;
    const tone = toneOf(t.text);
    if (tone === "positive") pos++; else if (tone === "negative") neg++;
    if (isQuestion(t.text)) questions++;
    if (!t.isReply) { mainCount++; lengthSum += Array.from(squeeze(t.clean)).length; if (t.hasMedia) media++; if (PERSONAL.test(normalize(t.text))) personal++; }
  }

  const topics: TopicInsight[] = TOPIC_DEFS.flatMap((def) => {
    const agg = topicAgg.get(def.key);
    if (!agg) return [];
    const keywords: string[] = [];
    if (!def.noKeywords) {
      const rankMap = (m: Map<string, number>, min: number) => [...m].filter(([, c]) => c >= min).sort((a, b) => b[1] - a[1]).map(([v]) => v);
      for (const value of [...rankMap(agg.entities, 2), ...rankMap(agg.terms, 3)]) {
        if (keywords.length >= 3) break;
        if (!keywords.some((k) => fold(k) === fold(value))) keywords.push(value);
      }
    }
    return [{ key: def.key, label: def.label, count: agg.count, share: totalWeight ? agg.weight / totalWeight : 0, keywords }];
  }).sort((a, b) => b.share - a.share || b.count - a.count);

  // Sevdiklerin: her kategoride en yüksek puanlı aday, eşik puan ≥ 6 ve en az 3 tweet.
  const loves: LoveInsight[] = LOVE_CATEGORIES.flatMap((category) => {
    const best = [...loveAgg.values()].filter((a) => a.category === category.key).sort((a, b) => b.score - a.score || b.tweets - a.tweets)[0];
    if (!best || best.score < 6 || best.tweets < 3 || best.positive < 1) return [];
    return [{ category: category.key, label: category.label, item: best.item, score: Math.round(best.score * 10) / 10, tweets: best.tweets, positive: best.positive }];
  }).sort((a, b) => b.score - a.score).slice(0, 4);

  const share = (key: string) => topics.find((t) => t.key === key)?.share ?? 0;
  const nonRetweets = context.mainTweets + context.replies;
  const features: InsightFeatures = {
    analyzed: tweets.length,
    replyRatio: nonRetweets ? context.replies / nonRetweets : 0,
    replyMultiple: context.mainTweets ? context.replies / context.mainTweets : 0,
    nightRatio: context.nightRatio,
    laughRatio: tweets.length ? laughs / tweets.length : 0,
    positiveShare: pos + neg ? pos / (pos + neg) : 0,
    toned: pos + neg,
    averageLength: mainCount ? lengthSum / mainCount : 0,
    questionRatio: tweets.length ? questions / tweets.length : 0,
    topTopic: topics[0]?.key ?? null,
    topTopicShare: topics[0]?.share ?? 0,
    activeRatio: context.elapsedDays ? context.activeDays / context.elapsedDays : 0,
    longestStreak: context.longestStreak,
    distinctPeople: context.distinctPeople,
    topTenShare: context.topTenShare,
    longestFlood: context.longestFlood,
    mediaRatio: mainCount ? media / mainCount : 0,
    loveShare: share("love"),
    commentShare: share("screen") + share("politics"),
    personalShare: mainCount ? personal / mainCount : 0,
    techShare: share("tech"),
    genderShare: share("gender"),
  };

  const scores = WORDS.map((def) => ({ key: def.key, word: def.word, score: Math.round(def.score(features) * 1000) / 1000 })).sort((a, b) => b.score - a.score);
  let word: WordInsight | null = null;
  if (tweets.length >= 30 && scores[0]?.score >= 0.5) {
    const def = WORDS.find((w) => w.key === scores[0].key)!;
    const template = def.templates[hashString((context.username ?? "") + def.key) % def.templates.length];
    const second = scores[1] && scores[1].score > 0.5 ? scores[1].word : null;
    word = { ...scores[0], sentence: fill(template, features), evidence: def.evidence(features, context), second };
  }

  // Bir cümleyle 2026: gün dilimi + baskın konu + kelimenin fiili
  const parts: string[] = [];
  if (context.topDayPart) parts.push(context.topDayPart.adverb);
  const topicPhrase = topics[0] && topics[0].share >= 0.03 ? TOPIC_PHRASES[topics[0].key] : undefined;
  if (topicPhrase) parts.push(topicPhrase);
  if (word) {
    const def = WORDS.find((w) => w.key === word!.key)!;
    const verb = def.key === "night" && context.topDayPart?.label === "Gece" ? "sabahı bekleyerek" : def.verb;
    parts.push(verb);
  }
  const sentence = parts.length >= 2 ? `2026'yı en çok ${parts.length === 3 ? `${parts[0]}, ${parts[1]} ve ${parts[2]}` : parts.join(" ve ")} geçirdin.` : null;

  return { analyzed: tweets.length, topics, loves, features, scores, word, sentence };
}
