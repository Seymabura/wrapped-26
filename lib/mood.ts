// Tweet metninden konu ve duygu çıkarımı. Tamamen tarayıcıda, sözlük tabanlı.
// Kurallar katlanmış (ç→c, ı→i ...) küçük harf metin üzerinde çalışır.

export interface MoodInput {
  text: string;
  likes: number;
  month: number; // 0-11
  isReply: boolean;
  id: string;
  date: string;
}

export interface MoodExample { id: string; text: string; likes: number; date: string; url: string }

export interface TopicResult { key: string; label: string; count: number; share: number; peakMonth: number | null }
export interface FeelingResult { key: string; label: string; count: number; share: number; peakMonth: number | null; example: MoodExample | null }

export interface MoodStats {
  analyzed: number;
  topics: TopicResult[];
  feelings: FeelingResult[];
  funniest: MoodExample | null;
  dramatic: MoodExample | null;
  loveMonth: number | null;
  obsession: TopicResult | null;
  monthlyTone: Array<number | null>; // -1 (dertli) .. +1 (neşeli), az veri varsa null
}

const FOLD: Record<string, string> = { "ç": "c", "ğ": "g", "ı": "i", "İ": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };
export const fold = (value: string) => value.toLocaleLowerCase("tr-TR").replace(/[çğıİöşüâîû]/g, (c) => FOLD[c] ?? c);

// Analiz ve gösterim için: baştaki @etiketler ve bağlantılar atılır.
export const cleanText = (text: string) =>
  text.replace(/^(?:@\w+\s*)+/, "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();

const rx = (stems: string[]) => new RegExp(`(?:^|[^a-z0-9])(?:${stems.join("|")})`, "u");

export const TOPICS: Array<{ key: string; label: string; re: RegExp }> = [
  { key: "love", label: "Aşk ve flört", re: rx(["ask(?:sal|tan|a|i|imiz)\\b", "sevda", "iliski", "crush", "flort", "sevgili", "evlen", "kocam", "koca(?:n|si|mla)?\\b", "kiskan", "lovebomb", "red ?flag", "ghost", "kismet", "yakisikli", "goz koy", "hoslan", "tipine", "sevdigim", "nisanl"]) },
  { key: "school", label: "Ders ve okul", re: rx(["ders", "sinav", "vize", "final(?:ler)?\\b", "but(?:e|te|ten|ler)?\\b", "hoca", "okul", "odev", "akademik", "universite", "kampus", "kpss", "yks", "staj", "not(?:um|lar)\\b"]) },
  { key: "beauty", label: "Makyaj ve bakım", re: rx(["makyaj", "ruj", "dudak", "kas(?:im|ini|lar)\\b", "nemlendir", "cilt", "pudra", "fondoten", "kirpik", "rimel", "sac(?:im|imi|lar)\\b", "kombin", "parfum", "oje", "kapatici", "allik"]) },
  { key: "football", label: "Futbol", re: rx(["mac(?:in|i|ta|tan)?\\b", "besiktas", "galatasaray", "fenerbahce", "trabzon", "\\bgol", "futbol", "sergen", "hakem", "transfer", "derbi", "sampiyon"]) },
  { key: "politics", label: "Gündem ve siyaset", re: rx(["ulke", "secim", "aday", "siyas", "parti", "israil", "iran", "hamaney", "teror", "baskan", "\\bcb\\b", "muhalefet", "iktidar", "meclis", "chp", "akp", "enflasyon", "asgari"]) },
  { key: "tech", label: "Yapay zekâ ve teknoloji", re: rx(["gpt", "chatgpt", "claude", "gemini", "yapay zeka", "siber", "bilgisayar", "\\bkod", "yazilim", "site(?:m|yi|ler)?\\b", "uygulama", "hack", "veri"]) },
  { key: "screen", label: "Dizi, film ve müzik", re: rx(["dizi", "film", "bolum", "izle", "sarki", "edit(?:ler)?\\b", "netflix", "spotify", "album", "konser", "sezon"]) },
  { key: "social", label: "Twitter hayatı", re: rx(["twit", "tweet", "ment(?:e|i|ler|lere)?\\b", "takipci", "takip", "\\bpp\\b", "\\bdm\\b", "begeni", "engelle", "gundem", "tiktok", "insta"]) },
  { key: "food", label: "Yemek", re: rx(["yemek", "acik(?:tim|iyorum|tir)", "atistirma", "tavuk", "kahve", "\\bcay\\b", "tatli(?:ci)?\\b", "pizza", "doner", "kahvalti", "lahmacun", "sushi"]) },
  { key: "sleep", label: "Uyku ve gece", re: rx(["uyku", "uyuya", "uyudu", "uyumus", "uyan", "ruya", "gece gece", "sabaha kadar"]) },
];

// Klavye ezmesi: Türkçede q ve w yoktur; içinde q/w geçen ve sesli harfi az olan uzun kelimeler gülmedir.
export function hasSmash(text: string): boolean {
  for (const word of text.toLocaleLowerCase("tr-TR").split(/[^a-zçğıöşüqwx]+/u)) {
    if (word.length < 5) continue;
    const qw = (word.match(/[qw]/g) ?? []).length;
    if (!qw) continue;
    const vowels = (word.match(/[aeıioöuü]/g) ?? []).length;
    if (qw >= 2 || vowels / word.length < 0.25) return true;
  }
  return false;
}
const LAUGH = /ahah|haha|hehe|\bxd+\b|ksks|sjsj|kdkd|qwe/;
const CAPS_SHOUT = /\b[A-ZÇĞİÖŞÜ]{4,}\b/u;

export const FEELINGS: Array<{ key: string; label: string; tone: number; re: RegExp }> = [
  { key: "laugh", label: "Kahkaha", tone: 0.5, re: LAUGH },
  { key: "sweet", label: "Sevgi ve tatlılık", tone: 1, re: rx(["seviyorum", "sevdim", "tatli(?:m|s)?\\b", "bayiliyorum", "iyi ki", "canim", "bebis", "askim", "cok guzel", "mukemmel", "harika", "\\u2764", "🩷", "💕", "🥰", "😍"]) },
  { key: "longing", label: "Özlem", tone: -0.5, re: rx(["ozledim", "ozluyorum", "ozlem", "keske", "eskiden", "hatirladim", "geri gel", "bir zamanlar"]) },
  { key: "down", label: "Dert ve yorgunluk", tone: -1, re: rx(["yoruldum", "yorgun", "sikildim", "sikici", "uyuyamiyorum", "agli?ca", "agla(?:d|y|mak|mam)", "uzgun", "uzuldum", "kotu hissed", "kalbim sikis", "dertles", "bunald", "mutsuz", "yalnizim", "yalniz hissed", "bikkin", "tukendim", "😭", "🥲", "💔"]) },
  { key: "angry", label: "Gıcık ve öfke", tone: -1, re: rx(["gicik", "sinir", "nefret", "\\byuh", "engelleyesim", "sacmal", "rezil", "ezik", "\\bmal(?:sin|lar|in)?\\b", "salak", "aptal", "igrenc", "tiksin", "bikt"]) },
  { key: "hope", label: "Umut ve huzur", tone: 1, re: rx(["huzur", "insallah", "umarim", "olucam", "olacagim", "yeni bir", "basaracag", "iyi hissed", "sukur", "motive"]) },
];

const toExample = (t: MoodInput): MoodExample => ({ id: t.id, text: cleanText(t.text), likes: t.likes, date: t.date, url: `https://x.com/i/status/${t.id}` });

const peak = (months: number[]) => {
  const max = Math.max(0, ...months);
  return max > 0 ? months.indexOf(max) : null;
};

export function isLaugh(text: string): boolean {
  const f = fold(text);
  return LAUGH.test(f) || hasSmash(text);
}

export function analyzeMood(input: MoodInput[]): MoodStats {
  const items = input.map((t) => ({ t, clean: cleanText(t.text) })).filter((x) => x.clean.length >= 3);
  const total = items.length;
  const monthTotals = Array<number>(12).fill(0);
  const topicCounts = TOPICS.map(() => ({ count: 0, months: Array<number>(12).fill(0) }));
  const feelingCounts = FEELINGS.map(() => ({ count: 0, months: Array<number>(12).fill(0), best: null as MoodInput | null }));
  const toneSum = Array<number>(12).fill(0), toneN = Array<number>(12).fill(0);
  let funniest: MoodInput | null = null, dramatic: { t: MoodInput; score: number } | null = null;

  for (const { t, clean } of items) {
    const f = fold(clean);
    monthTotals[t.month]++;
    TOPICS.forEach((topic, i) => {
      if (topic.re.test(f)) { topicCounts[i].count++; topicCounts[i].months[t.month]++; }
    });
    let tone = 0, toned = false;
    FEELINGS.forEach((feeling, i) => {
      const hit = feeling.key === "laugh" ? LAUGH.test(f) || hasSmash(clean) : feeling.re.test(f) || feeling.re.test(clean);
      if (!hit) return;
      const c = feelingCounts[i];
      c.count++; c.months[t.month]++;
      tone += feeling.tone; toned = true;
      if (!t.isReply && clean.length >= 15 && (!c.best || t.likes > c.best.likes)) c.best = t;
    });
    if (toned) { toneSum[t.month] += Math.max(-1, Math.min(1, tone)); toneN[t.month]++; }

    if (isLaugh(clean) && !t.isReply && clean.length >= 12 && (!funniest || t.likes > funniest.likes)) funniest = t;

    // Dram puanı: ünlem, uzatılmış harf, büyük harf, olumsuz duygu kelimesi.
    if (!t.isReply && clean.length >= 20) {
      let score = 0;
      if (/!{2,}|\?!/.test(clean)) score += 1;
      if (/([a-zıçğöşü])\1{3,}/iu.test(clean)) score += 1;
      if (CAPS_SHOUT.test(clean)) score += 1;
      if (FEELINGS[3].re.test(f) || FEELINGS[4].re.test(f)) score += 2;
      if (/neden|niye|nasil yani|inanamiyorum|ciddi misin|olamaz/.test(f)) score += 1;
      if (score >= 2) {
        const weighted = score * 10 + Math.log1p(t.likes) * 4;
        if (!dramatic || weighted > dramatic.score) dramatic = { t, score: weighted };
      }
    }
  }

  const topics = TOPICS.map((topic, i) => ({ key: topic.key, label: topic.label, count: topicCounts[i].count, share: total ? topicCounts[i].count / total : 0, peakMonth: peak(topicCounts[i].months) }))
    .filter((x) => x.count > 0).sort((a, b) => b.count - a.count);
  const feelings = FEELINGS.map((feeling, i) => ({ key: feeling.key, label: feeling.label, count: feelingCounts[i].count, share: total ? feelingCounts[i].count / total : 0, peakMonth: peak(feelingCounts[i].months), example: feelingCounts[i].best ? toExample(feelingCounts[i].best!) : null }))
    .filter((x) => x.count > 0).sort((a, b) => b.count - a.count);

  // Aşk dönemi: aşk konusunun ay içindeki payı en yüksek olan ay (en az 20 tweet'lik aylar).
  const love = topicCounts[0];
  let loveMonth: number | null = null, loveBest = 0;
  love.months.forEach((n, m) => { const share = monthTotals[m] >= 20 ? n / monthTotals[m] : 0; if (share > loveBest) { loveBest = share; loveMonth = m; } });

  return {
    analyzed: total,
    topics,
    feelings,
    funniest: funniest ? toExample(funniest) : null,
    dramatic: dramatic ? toExample(dramatic.t) : null,
    loveMonth: love.count >= 5 ? loveMonth : null,
    obsession: topics.find((x) => x.key !== "social") ?? null,
    monthlyTone: toneSum.map((s, m) => (toneN[m] >= 8 ? Math.round((s / toneN[m]) * 100) / 100 : null)),
  };
}
