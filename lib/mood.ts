// Tweet metnindeki konular sözlük tabanlı tahmin edilir; analiz cihazda yapılır.
export interface MoodInput { text: string }
export interface TopicResult { key: string; label: string; count: number; share: number }
export interface MoodStats { analyzed: number; topics: TopicResult[] }

const FOLD: Record<string, string> = { "ç": "c", "ğ": "g", "ı": "i", "İ": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };
export const fold = (value: string) => value.toLocaleLowerCase("tr-TR").replace(/[çğıİöşüâîû]/g, (c) => FOLD[c] ?? c);

export const cleanText = (text: string) => text.replace(/^(?:@\w+\s*)+/, "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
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

export function analyzeMood(input: MoodInput[]): MoodStats {
  const items = input.map(({ text }) => cleanText(text)).filter((text) => text.length >= 3);
  const topics = TOPICS.map((topic) => {
    const count = items.reduce((total, text) => total + Number(topic.re.test(fold(text))), 0);
    return { key: topic.key, label: topic.label, count, share: items.length ? count / items.length : 0 };
  }).filter((topic) => topic.count > 0).sort((a, b) => b.count - a.count);
  return { analyzed: items.length, topics };
}
