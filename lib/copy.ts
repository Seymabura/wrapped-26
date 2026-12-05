type CopyLevel = "low" | "mid" | "high";

function level(value: number, lowLimit: number, highLimit: number): CopyLevel {
  return value < lowLimit ? "low" : value < highLimit ? "mid" : "high";
}

function pick<T>(items: T[], seed: number): T {
  return items[Math.min(items.length - 1, Math.floor(Math.abs(seed)) % items.length)];
}

export function volumeCopy(value: number): string {
  const variants: Record<CopyLevel, string[]> = {
    low: ["Sade bir yıl olmuş.", "Az ama öz.", "Her şeyin altına imza atmamışsın."],
    mid: ["Yılın dolu geçmiş.", "Biraz yazı, biraz sohbet.", "Düzenli bir ritim tutturmuşsun."],
    high: ["Bu yıl epey yazmışsın.", "Bir yıl, çok sayıda tweet.", "Arşivde anlatacak çok şey var."],
  };
  return pick(variants[level(value, 400, 2_000)], value / 137);
}

export function activityCopy(ratio: number): string {
  const variants: Record<CopyLevel, string[]> = {
    low: ["Aralarda kendine de vakit ayırmışsın.", "Her gün burada değildin.", "Sessiz günler de yılın parçası."],
    mid: ["Yılın çoğunda düzenli görünmüşsün.", "Bazen yazmış, bazen ara vermişsin.", "Takvimde dengeli bir ritim var."],
    high: ["Neredeyse her gün yazmışsın.", "Yılın pek az günü boş geçmiş.", "Takvimde sık sık iz bırakmışsın."],
  };
  return pick(variants[level(ratio, 0.35, 0.72)], ratio * 11);
}

export function quietCopy(days: number): string {
  const variants: Record<CopyLevel, string[]> = {
    low: ["Uzun bir ara vermemişsin.", "Aralar kısa sürmüş.", "Ritmin pek kesilmemiş."],
    mid: ["Arada nefes almışsın.", "Sessiz günler de takvime girmiş.", "Bazen uzaktan izlemişsin."],
    high: ["Uzun bir mola vermişsin.", "Yıl içinde sakin dönemler var.", "Dönüşlerin de yılın bir parçası."],
  };
  return pick(variants[level(days, 4, 20)], days / 7);
}

export function nightCopy(ratio: number): string {
  const variants: Record<CopyLevel, string[]> = {
    low: ["Gece saatleri sakindi.", "Daha çok gündüz yazmışsın.", "Gece kuşu sayılmazsın."],
    mid: ["Gece de arada yazmışsın.", "Geceyle aran fena değil.", "Gece yarısından sonra birkaç tweet var."],
    high: ["Tweetlerinin çoğu gece yarısından sonra.", "Gece saatlerinde epey aktiftin.", "Geceye de birkaç cümle bırakmışsın."],
  };
  return pick(variants[level(ratio, 0.15, 0.3)], ratio * 19);
}

export function loveCopy(likes: number): string {
  const variants: Record<CopyLevel, string[]> = {
    low: ["Her beğeni yerine ulaşmış.", "Az ama kıymetli bir karşılık.", "Birileri okumuş, beğenmiş."],
    mid: ["Yazdıkların karşılık bulmuş.", "Beğeni sayın istikrarlı.", "Bu yıl epey beğeni almışsın."],
    high: ["Beğeni sayın hayli yüksek.", "Paylaşımların geniş karşılık bulmuş.", "Arşivde çok sayıda beğeni var."],
  };
  return pick(variants[level(likes, 1_000, 50_000)], likes / 733);
}

export function laughCopy(count: number): string {
  const variants: Record<CopyLevel, string[]> = {
    low: ["Bir iki kahkaha da senden gelmiş.", "Araya birkaç gülüş serpişmiş.", "Kahkaha da kayıtlara geçmiş."],
    mid: ["Yazdıklarında neşe eksik değil.", "Gülmek için birkaç bahanen olmuş.", "Bu yıl arada kahkaha var."],
    high: ["Kahkaha sık uğramış.", "Yılın neşeli geçmiş.", "Gülüşünü sık sık yazıya dökmüşsün."],
  };
  return pick(variants[level(count, 5, 80)], count / 9);
}

export function peopleCopy(_count: number): string {
  return pick(["Yanıtların farklı kişilere ulaşmış.", "Birçok kişiye yanıt vermişsin.", "Yıl boyunca farklı kişilerle yazışmışsın."], _count);
}

export function monthCopy(_count: number): string {
  return pick(["Yazıların o ay biraz daha sıklaşmış.", "Tweet sayın o ay yükselmiş.", "Yılın en hareketli ayı olmuş."], _count);
}

export function topTweetsCopy(_count: number): string {
  return pick(["En çok beğeni alan tweetlerin.", "Bu 10 tweet daha çok beğeni almış.", "Beğenilerde öne çıkan 10 tweet."], _count);
}

export function wordsCopy(_count: number): string {
  return pick(["Sık kullandığın kelimeler.", "Yıl içinde bu kelimelere dönmüşsün.", "Tweetlerinde en sık geçenler."], _count);
}

export function formatsCopy(_count: number): string {
  return pick(["Yazma biçimlerin, yılın kısa dökümü.", "Farklı biçimlerde paylaşmışsın.", "Yıl boyunca kullandığın biçimler."], _count);
}

export function winsCopy(_value: number): string {
  return pick(["Arşivde öne çıkan birkaç sayı.", "Yılından kalan küçük notlar.", "Birkaç sayı öne çıkıyor."], _value);
}

export function styleCopy(_count: number): string {
  return pick(["Yazı dilinden kısa notlar.", "Cümlelerinde tekrar eden bir ritim var.", "Yılın yazı biçimi burada."], _count);
}

export function openingCopy(_value: number): string {
  return pick(["Bir yılın izlerine bakalım.", "Yılından kalanlara göz atalım.", "Küçük anları bir araya getirelim."], _value / 11);
}

export function summaryCopy(_value: number): string {
  return pick(["Yılından kalan birkaç sayı.", "Bir yıl, tek kısa özet.", "Bu yılın küçük bir dökümü."], _value / 17);
}
