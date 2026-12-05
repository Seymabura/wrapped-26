// Ekranların altındaki kısa "hüküm" cümleleri. Onedio testlerinin samimi, doğrudan "sen" diye konuşan tonunda;
// ama her biri bir sayıya bağlı. Aynı veri her zaman aynı cümleyi verir (rastgele değil).
import type { WrappedStats } from "./types";

const pick = (items: string[], seed: number) => items[Math.abs(Math.floor(seed)) % items.length];
const pct = (value: number) => "%" + Math.round(value * 100);

export function volumeVerdict(tweets: number): string {
  if (tweets >= 4_000) return pick(["Sen resmen Twitter'da yaşıyorsun. Kira ödemen lazım.", "Bu kadar tweet'le sana mavi tik değil, tapu verilmeli.", "Parmakların klavyeye değil, Twitter'a ayarlı."], tweets);
  if (tweets >= 1_500) return pick(["Sen bu sitenin müdavimisin.", "Her gün uğrayan, her şeye bir laf eden o kişi sensin.", "Twitter'ın sadık sakinlerindensin."], tweets);
  if (tweets >= 300) return pick(["Ne eksik ne fazla, tam kıvamında yazdın.", "Gerektiğinde konuşan, gerisini izleyenlerdensin."], tweets);
  return pick(["Az konuşan, öz konuşanlardansın.", "Sen daha çok izleyen taraftasın."], tweets);
}

export function calendarVerdict(ratio: number, streak: number): string {
  if (ratio >= 0.9) return `Twitter senin için uygulama değil, yaşam tarzı. ${streak} gün ara vermeden yazdın.`;
  if (ratio >= 0.6) return "Haftanın çoğu günü buradaydın. Sesin hep duyuldu.";
  if (ratio >= 0.3) return "Gelip gidenlerdensin ama geldiğinde iz bıraktın.";
  return "Sen arada bir uğrayıp ortalığı şenlendirenlerdensin.";
}

export function hourVerdict(hour: number, nightRatio: number): string {
  const time = String(hour).padStart(2, "0") + ":00";
  if (hour < 5 || nightRatio >= 0.25) return `Gece 00–05 senin mesain. Uyku kimin umurunda?`;
  if (hour >= 21) return `${time} senin prime time'ın. Günün bütün olayları o saatte yorumlanır.`;
  if (hour >= 17) return `İş çıkışı, ders çıkışı, ${time}: senin sahne saatin.`;
  if (hour >= 12) return `Öğleden sonraları sen Twitter'ın canlı yayınısın.`;
  return `Sabah kahvesiyle tweet atanlardansın. Günaydın Twitter.`;
}

export function monthVerdict(month: string, count: number, lowMonth: string): string {
  return pick([`${month} senin ayındı. ${count} tweet'le sahne tamamen sendeydi.`, `${month}'da ne oldu bilmiyoruz ama çok konuşmuşsun. ${lowMonth} ise sessiz geçti.`, `${month} ayı senin için tam bir festival.`], count);
}

export function likesVerdict(average: number): string {
  if (average >= 100) return "Sen bir fav makinesisin. Attığın her tweet'e kalp yağıyor.";
  if (average >= 30) return "Takipçilerin seni gerçekten seviyor. Bu sayılar tesadüf değil.";
  if (average >= 8) return "Beğeniler düzenli geliyor. Sadık bir kitlen var.";
  return "Beğeni az ama samimi. Kalite her zaman sayıdan önce gelir.";
}

export function topTweetsVerdict(topLikes: number): string {
  if (topLikes >= 10_000) return "Bunlar \"keşke ben atsaydım\" dedirten tweet'ler.";
  if (topLikes >= 1_000) return "Bu tweet'ler ekran görüntüsü alınıp başka yerlerde dolaştı, eminiz.";
  return "Bunlar senin en sevilen anların.";
}

export function quietVerdict(quiet: number): string {
  if (quiet <= 10) return "Sen ara vermeyi bilmezsin.";
  if (quiet <= 45) return "Arada nefes aldın ama hep geri döndün.";
  return "Uzun molalar verdin. Dönüşlerin hep olay oldu.";
}

const TOPIC_VERDICTS: Record<string, string> = {
  social: "Twitter'ı Twitter'da konuşmak senin işin. Sen bu platformun yerlisisin.",
  love: "Gönül işleri senin uzmanlık alanın. Herkes aşk tavsiyesini senden alıyor.",
  gender: "Kızlar ve erkekler arasındaki farkları en iyi sen anlatıyorsun.",
  school: "Vize, final, büt... Okul dertlerinin sesi sendin.",
  career: "Kariyerini kafaya koymuşsun. LinkedIn'e de kendin bakarsın.",
  beauty: "Makyaj ve bakım konusunda sen bir otoritesin.",
  football: "Maç günü telefonunu senden almak imkânsız.",
  politics: "Gündemi senden takip edenler var.",
  tech: "Yapay zekâyla senden daha çok konuşan yok.",
  screen: "Dizi, film, şarkı... Senin önerilerin bir liste olur.",
  food: "Yemekten bahsetmeden geçen bir günün yok.",
  sleep: "Uyku seninle küs. Herkes bunu biliyor.",
  astro: "Yükselenini sormadan kimseyle tanışmazsın.",
};
export const topicVerdict = (key: string | undefined) => (key && TOPIC_VERDICTS[key]) || "Konuştuğun konular senin aynan.";

export function wordsVerdict(word: string, count: number): string {
  return pick([`"${word}" senin imza kelimen. Bu yıl ${count} kez yazdın.`, `Seni tanıyan herkes "${word}" deyince seni hatırlar.`, `"${word}" kelimesinin telif hakkı artık sende.`], count);
}

export function peopleVerdict(share: number, top: string | undefined): string {
  if (share >= 0.4 && top) return `@${top} ile aranızdan su sızmıyor. Ekibin belli.`;
  if (top) return `@${top}, ment kutunun daimi misafiri.`;
  return "Herkesle bir sohbetin vardı.";
}

export function likedVerdict(liked: NonNullable<WrappedStats["liked"]>): string {
  if (liked.laughShare >= 0.1) return `Beğendiklerinin ${pct(liked.laughShare)}'i kahkaha. Komik tweet görünce kalbi basmadan geçemiyorsun.`;
  if (liked.count >= 5_000) return "Kalp tuşu senden yoruldu. Beğeni konusunda cömertsin.";
  return "Beğenilerin seçici. Her tweet'e kalp atmazsın.";
}
