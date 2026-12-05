// "Hangi Twitter tipisin?" ve "Twitter karnen". İnternet dilinden tipler, ama her biri sayılarla kurulur.
import { pctAcc, pctLoc } from "./tr";
import { level, hashString, type InsightFeatures } from "./insights";

export interface PersonaInput {
  features: InsightFeatures;
  tweets: number;
  mainTweets: number;
  replies: number;
  averageLikes: number;
  likesGiven: number | null;
  likedMentions: number | null;
  answeredMentions: number | null;
  username?: string;
}

export interface Persona { key: string; name: string; tagline: string; description: string; traits: string[]; match: number; score: number }

const n = (value: number) => Math.round(value).toLocaleString("tr-TR");
const p = (value: number) => "%" + Math.round(value * 100);

interface PersonaDef { key: string; name: string; score: (i: PersonaInput) => number; taglines: string[]; description: string; traits: (i: PersonaInput) => string[] }

export const PERSONAS: PersonaDef[] = [
  { key: "online", name: "Chronically online",
    score: (i) => Math.min(level(i.features.activeRatio, 0.85, 0.97), level(i.tweets, 2_000, 4_500)),
    taglines: ["Sen tam bir chronically online'sın!", "Wi-Fi kesilse ilk sen fark edersin."],
    description: "Twitter'da olan biten her şeyden haberin var. Bir trend doğduğunda sen zaten altına yorum yazmış oluyorsun.",
    traits: (i) => [`${n(i.tweets)} tweet`, `günlerin ${pctLoc(i.features.activeRatio)} aktif`, `${n(i.features.longestStreak)} günlük seri`] },
  { key: "reply", name: "Ment kutusu müdavimi",
    score: (i) => Math.min(level(i.features.replyRatio, 0.6, 0.82), level(i.features.distinctPeople, 250, 900)),
    taglines: ["Sen tam bir ment kutusu müdavimisin!", "Senin evin başkalarının ment kutusu."],
    description: "Tweet atmaktan çok sohbete dalıyorsun. Bir tweet'in altında muhabbet varsa orada mutlaka sen de varsın.",
    traits: (i) => [`${n(i.replies)} yanıt`, `${n(i.features.distinctPeople)} farklı kişi`, `yanıtlar tweet'lerin ${i.features.replyMultiple.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} katı`] },
  { key: "oversharer", name: "Oversharer",
    score: (i) => Math.min(level(i.features.personalShare, 0.3, 0.5), level(i.mainTweets, 300, 1_200)),
    taglines: ["Sen tam bir oversharer'sın!", "Hayatın açık kitap, sayfaları da Twitter'da."],
    description: "Bugün ne yedin, kim ne dedi, annen ne yaptı... Takipçilerin hayatını senden daha iyi biliyor olabilir.",
    traits: (i) => [`tweet'lerinin ${pctAcc(i.features.personalShare)} kendi hayatından`, `${n(i.mainTweets)} tweet`, `${pctLoc(i.features.mediaRatio)} görsel`] },
  { key: "night", name: "Gece 3 filozofu",
    score: (i) => level(i.features.nightRatio, 0.2, 0.38),
    taglines: ["Sen tam bir gece 3 filozofusun!", "Saat 3'te gelen derin düşünceler senin uzmanlığın."],
    description: "Herkes uyurken senin aklına hayatın anlamı geliyor. En iyi tweet'lerin gece yarısından sonra doğuyor.",
    traits: (i) => [`${pctAcc(i.features.nightRatio)} gece 00–05`, `${pctAcc(i.features.questionRatio)} soru`, `${n(i.tweets)} tweet`] },
  { key: "overthinker", name: "Overthinker",
    score: (i) => Math.min(level(i.features.questionRatio, 0.1, 0.2), level(i.features.nightRatio, 0.12, 0.3)),
    taglines: ["Sen tam bir overthinker'sın!", "Kafanda kurduğun senaryolar dizi olur."],
    description: "Her şeyi soruyor, her şeyi düşünüyorsun. Gece gece gelen o sorular hep senden.",
    traits: (i) => [`${pctAcc(i.features.questionRatio)} soru`, `${pctAcc(i.features.nightRatio)} gece`, `${n(i.features.analyzed)} tweet ve yanıt`] },
  { key: "delulu", name: "Delulu romantik",
    score: (i) => i.features.positiveShare >= 0.55 ? level(i.features.loveShare, 0.035, 0.08) : 0,
    taglines: ["Delulu is the solulu, değil mi?", "Sen tam bir delulu romantiksin!"],
    description: "Aşka inanıyorsun, hem de çok. Kafanda kurduğun aşk hikâyeleri Twitter'a taşıyor.",
    traits: (i) => [`${pctAcc(i.features.loveShare)} aşk ve flört`, `${p(i.features.positiveShare)} olumlu ton`, `${n(i.features.analyzed)} tweet ve yanıt`] },
  { key: "redflag", name: "Red flag dedektifi",
    score: (i) => level(i.features.loveShare + i.features.genderShare, 0.06, 0.12),
    taglines: ["Sen tam bir red flag dedektifisin!", "Bir erkeği üç tweet'ten analiz edebilirsin."],
    description: "Kızlar, erkekler, ilişkiler... Kimin red flag kimin green flag olduğunu senden iyi bilen yok.",
    traits: (i) => [`${pctAcc(i.features.loveShare)} aşk ve flört`, `${pctAcc(i.features.genderShare)} kızlar ve erkekler`, `${n(i.features.analyzed)} tweet ve yanıt`] },
  { key: "ai", name: "Yapay zekâ bağımlısı",
    score: (i) => level(i.features.techShare, 0.02, 0.05),
    taglines: ["Sen ChatGPT'ye günaydın diyenlerdensin!", "Sen tam bir yapay zekâ bağımlısısın!"],
    description: "Bir sorun mu var? Önce yapay zekâya soruyorsun. Gemini, Claude, GPT... hepsiyle aranız iyi.",
    traits: (i) => [`${pctAcc(i.features.techShare)} teknoloji`, `${n(i.features.analyzed)} tweet ve yanıt`, `${pctAcc(i.features.questionRatio)} soru`] },
  { key: "main", name: "Ana karakter",
    score: (i) => level(i.averageLikes, 40, 150),
    taglines: ["Sen bu hikâyenin ana karakterisin!", "Main character energy: sende."],
    description: "Attığın tweet'ler insanların ekranında kalıyor. Takipçilerin seni bir dizi gibi izliyor.",
    traits: (i) => [`tweet başına ${n(i.averageLikes)} beğeni`, `${n(i.mainTweets)} tweet`, `${p(i.features.positiveShare)} olumlu ton`] },
  { key: "meme", name: "Meme lordu",
    score: (i) => Math.min(level(i.features.mediaRatio, 0.22, 0.4), level(i.features.laughRatio, 0.04, 0.1)),
    taglines: ["Sen tam bir meme lordusun!", "Söze gerek yok, bir görsel her şeyi anlatır."],
    description: "Kelimeler yetmediğinde doğru meme'i bulmak senin işin. Galerin bir arşiv gibi.",
    traits: (i) => [`${pctLoc(i.features.mediaRatio)} görsel`, `${pctLoc(i.features.laughRatio)} kahkaha`, `${n(i.mainTweets)} tweet`] },
  { key: "lurker", name: "Sessiz izleyici",
    score: (i) => i.likesGiven && i.tweets < 800 ? level(i.likesGiven / Math.max(1, i.tweets), 4, 12) : 0,
    taglines: ["Sen konuşmayan ama her şeyi gören taraftasın.", "Sen tam bir lurker'sın!"],
    description: "Yazmaktan çok okuyorsun. Her şeyden haberin var ama sesini nadiren duyuruyorsun. Kaygılı değil, seçici.",
    traits: (i) => [`${n(i.likesGiven ?? 0)} beğeni attın`, `sadece ${n(i.tweets)} tweet`, `her tweet'e ${n((i.likesGiven ?? 0) / Math.max(1, i.tweets))} beğeni`] },
];

export function pickPersona(input: PersonaInput): Persona | null {
  const scored = PERSONAS.map((def) => ({ def, score: def.score(input) })).sort((a, b) => b.score - a.score);
  const best = scored[0];
  if (!best || best.score < 0.5 || input.features.analyzed < 30) return null;
  const tagline = best.def.taglines[hashString((input.username ?? "") + best.def.key) % best.def.taglines.length];
  return { key: best.def.key, name: best.def.name, tagline, description: best.def.description, traits: best.def.traits(input), match: Math.min(98, Math.round(60 + best.score * 38)), score: best.score };
}

// ─── Karne ──────────────────────────────────────────────────────────────────

export type Grade = "AA" | "BA" | "BB" | "CB" | "CC" | "DC" | "DD" | "FF";
const GRADES: Grade[] = ["FF", "DD", "DC", "CC", "CB", "BB", "BA", "AA"];
const POINTS: Record<Grade, number> = { AA: 4, BA: 3.5, BB: 3, CB: 2.5, CC: 2, DC: 1.5, DD: 1, FF: 0 };

/** 0–1 arası puanı harf notuna çevirir. */
export function gradeOf(score: number): Grade {
  return GRADES[Math.max(0, Math.min(7, Math.floor(score * 8 - 1e-9)))];
}

export interface KarneRow { subject: string; grade: Grade; detail: string; label: string; level: number }
export interface Karne { rows: KarneRow[]; gpa: number; overall: string; note: string }

/** Harf notu yerine söz: 5 efsane … 0 hiç yok. */
const LABELS: Record<Grade, [string, number]> = { AA: ["Efsane", 5], BA: ["Çok iyi", 4], BB: ["İyi", 3], CB: ["Fena değil", 2], CC: ["Orta", 2], DC: ["Az", 1], DD: ["Az", 1], FF: ["Hiç yok", 0] };
const withLabel = (row: Omit<KarneRow, "label" | "level">): KarneRow => ({ ...row, label: LABELS[row.grade][0], level: LABELS[row.grade][1] });

const curve = (value: number, max: number) => Math.max(0, Math.min(1, value / max));

export function buildKarne(input: PersonaInput & { longestStreak: number }): Karne | null {
  const f = input.features;
  if (f.analyzed < 30) return null;
  const rows: KarneRow[] = ([
    { subject: "Fav toplama", grade: gradeOf(curve(Math.sqrt(input.averageLikes), Math.sqrt(150))), detail: `tweet başına ${n(input.averageLikes)} beğeni` },
    { subject: "Ment trafiği", grade: gradeOf(curve(f.distinctPeople, 800)), detail: `${n(f.distinctPeople)} farklı kişiyle konuştun` },
    { subject: "Devam durumu", grade: gradeOf(curve(f.activeRatio, 1)), detail: `günlerin ${pctLoc(f.activeRatio)} buradaydın` },
    { subject: "Gece mesaisi", grade: gradeOf(curve(f.nightRatio, 0.3)), detail: `${pctAcc(f.nightRatio)} gece 00–05` },
    { subject: "Mizah", grade: gradeOf(curve(f.laughRatio, 0.12)), detail: `${pctLoc(f.laughRatio)} kahkaha` },
    { subject: "Görsel sanatlar", grade: gradeOf(curve(f.mediaRatio, 0.4)), detail: `${pctLoc(f.mediaRatio)} görsel` },
  ] as Array<Omit<KarneRow, "label" | "level">>).map(withLabel);
  const gpa = Math.round(rows.reduce((sum, row) => sum + POINTS[row.grade], 0) / rows.length * 100) / 100;
  const best = [...rows].sort((a, b) => POINTS[b.grade] - POINTS[a.grade])[0];
  const worst = [...rows].sort((a, b) => POINTS[a.grade] - POINTS[b.grade])[0];
  const overall = gpa >= 3.5 ? "Efsane" : gpa >= 3 ? "Çok iyi" : gpa >= 2.25 ? "İyi" : "Fena değil";
  const note = gpa >= 3.5 ? `Bu yıl Twitter'ı sen yönettin. ${best.subject} tarafında rakip tanımadın.`
    : gpa >= 2.5 ? `Güçlü bir yıl. ${best.subject} senin alanın, ${worst.subject.toLocaleLowerCase("tr-TR")} ise gelecek yılın işi.`
    : `Sakin ama keyifli bir yıl. ${best.subject} seni kurtardı.`;
  return { rows, gpa, overall, note };
}

export const GRADE_POINTS = POINTS;
