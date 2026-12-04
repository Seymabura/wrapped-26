type CopyLevel = "low" | "mid" | "high";

function level(value: number, lowLimit: number, highLimit: number): CopyLevel {
  return value < lowLimit ? "low" : value < highLimit ? "mid" : "high";
}

export function volumeCopy(value: number): string {
  const variants = {
    low: ["Az ama öz. Bu yıl her şeyin altına imza atmadın.", "TL'de ara ara göründün, iz bıraktın.", "Sakin bir yayın akışı tutturdun."],
    mid: ["TL'de düzenli bir mesain varmış.", "Bu yıl timeline'da epey vardın.", "Biraz yazı, biraz sohbet. Tam kararında."],
    high: ["Timeline'a yıl boyu içerik aktı.", "Bir roman çıkardı bu mesai.", "Yılın sessiz geçmemiş. Belli."],
  } satisfies Record<CopyLevel, string[]>;
  const options = variants[level(value, 400, 2_000)];
  return options[Math.min(options.length - 1, Math.floor(value / 137) % options.length)];
}

export function activityCopy(ratio: number): string {
  const variants = {
    low: ["Aralarda kendi hayatına da bakmışsın.", "TL'ye ara verdiğin günler bolca var.", "Burada her gün yoktun. Gayet iyi."],
    mid: ["Yılın iyi bir kısmında buradaydın.", "TL ile aranda düzenli bir bağ var.", "Bazen geldin, bazen akışına bıraktın."],
    high: ["Neredeyse her gün buradaydın.", "TL mesaisi yılın çoğuna yayıldı.", "Takvimdeki yerin sağlam."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(ratio, 0.35, 0.72)][Math.min(2, Math.floor(ratio * 11) % 3)];
}

export function quietCopy(days: number): string {
  const variants = {
    low: ["Uzun bir kayboluş yok. İstikrarlıydın.", "TL'den çok uzak kalmamışsın.", "Aralar kısa, dönüşler hızlı."],
    mid: ["Biraz nefes almışsın.", "Arada timeline'dan uzaklaşmışsın.", "Çevrimdışı günler de takvime girmiş."],
    high: ["Uzun bir mola iyi gelmiş olabilir.", "TL'den uzak kaldığın günler az değil.", "Dönüşün de en az gidişin kadar önemli."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(days, 4, 20)][Math.min(2, Math.floor(days / 7) % 3)];
}

export function nightCopy(ratio: number): string {
  const variants = {
    low: ["Gece kuşu sayılmazsın. Saatlerin daha makul.", "Gece vardiyası pek sana göre değil.", "Gece saatlerinde timeline sakindi."],
    mid: ["Gece vardiyasında da epey aktiftin.", "Geceyle aran fena değilmiş.", "Gece yarısından sonra da birkaç tweet var."],
    high: ["Tweet'lerinin önemli bir kısmı gece 12 ile 5 arası. İyi misin?", "Gece 12–5 arası timeline seninmiş.", "Gece mesaisi bayağı yoğun geçmiş."],
  } satisfies Record<CopyLevel, string[]>;
  const options = variants[level(ratio, 0.15, 0.3)];
  return options[Math.min(2, Math.floor(ratio * 19) % 3)];
}

export function loveCopy(likes: number): string {
  const variants = {
    low: ["Küçük ama kıymetli bir kalabalık.", "Her beğeni yerine ulaşmış.", "Etkileşim az, karşılığı var."],
    mid: ["Paylaştıkların karşılık bulmuş.", "TL'den güzel bir sevgi dönmüş.", "Beğeniler bu yıl boş geçmemiş."],
    high: ["Timeline sana kalp bırakmış.", "Beğeni hanesi bayağı dolu.", "Bu kadar kalp tesadüf değil."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(likes, 1_000, 50_000)][Math.min(2, Math.floor(likes / 733) % 3)];
}

export function laughCopy(count: number): string {
  const variants = {
    low: ["Bir iki kahkaha da senden gelmiş.", "Gülüşünü timeline'a bırakmışsın.", "Araya kahkaha serpiştirmişsin."],
    mid: ["Timeline'da neşeyi eksik etmemişsin.", "Kahkaha da içerik planına dahilmiş.", "Gülmek için birkaç bahanen olmuş."],
    high: ["Kahkaha mesaisi tam gaz.", "TL'nin neşe kontenjanı sende.", "Ahahaha'nın resmi temsilcisi."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(count, 5, 80)][Math.min(2, Math.floor(count / 9) % 3)];
}

export function peopleCopy(count: number): string {
  const variants = {
    low: ["Az kişi, bol muhabbet.", "Sohbetin küçük bir çevrede dönmüş.", "Tanıdık isimlerle bolca konuşmuşsun."],
    mid: ["Cevapların epey kişiye ulaşmış.", "Timeline'da çevren genişlemiş.", "Muhabbetin farklı köşelere uzanmış."],
    high: ["TL'de neredeyse herkesle selamlaşmışsın.", "Cevap ağın kocaman.", "Çevren timeline kadar geniş."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(count, 20, 200)][Math.min(2, Math.floor(count / 13) % 3)];
}

export function monthCopy(count: number): string {
  const variants = {
    low: ["O ay timeline biraz daha hareketlenmiş.", "En çok yazdığın ay belli oldu.", "Yılın ritmi o ay hızlandı."],
    mid: ["O ay timeline'da hareket vardı.", "Yılın temposu o ay yükseldi.", "Takvimde en dolu ayın o."],
    high: ["O ay timeline'a damga vurmuşsun.", "Yılın en yoğun mesaisi o aya sığmış.", "O ay için timeline sana yer açmış."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(count, 20, 150)][Math.min(2, Math.floor(count / 17) % 3)];
}

export function topTweetsCopy(count: number): string {
  const variants = {
    low: ["Birkaç tweet öne çıktı.", "En çok karşılık bulanların burada.", "Bu paylaşımlar biraz daha parladı."],
    mid: ["Bu tweetler diğerlerinden ayrıldı.", "Timeline bu paylaşımlara daha çok döndü.", "Beğenilerde öne çıkanlar bunlar."],
    high: ["Bunlar yılın hitleri.", "Timeline'ın favorileri belli oldu.", "En çok alkış alan tweetlerin."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(count, 3, 8)][Math.min(2, count % 3)];
}

export function wordsCopy(count: number): string {
  const variants = {
    low: ["Az kelime, net bir imza.", "Sık kullandıkların hemen belli.", "Birkaç kelime bu yılı özetliyor."],
    mid: ["Kelimelerin bu yılın izini taşıyor.", "En sık döndüğün kelimeler burada.", "Bunlar timeline'daki tekrarların."],
    high: ["Bu kelimeler timeline'ın ana kadrosu.", "Sözlüğünün yıldızları burada.", "Kelime dağarcığın bu yıl mesaideymiş."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(count, 4, 10)][Math.min(2, count % 3)];
}

export function formatsCopy(count: number): string {
  const variants = {
    low: ["Kısa ve sade paylaşmışsın.", "Metin ağırlıklı bir yıl.", "Fazla formata girmemişsin."],
    mid: ["Birkaç format arasında gidip geldin.", "Timeline'da çeşit var.", "Yazı da var, görsel de."],
    high: ["Timeline tam bir yayın akışı.", "Format yelpazen geniş.", "Her türden içerik çıkmış."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(count, 100, 1_000)][Math.min(2, Math.floor(count / 83) % 3)];
}

export function winsCopy(value: number): string {
  const variants = {
    low: ["Küçük bir rekor da rekor.", "Arşivde birkaç özel an kalmış.", "Bu yılın minik başarıları."],
    mid: ["Bazı paylaşımlar epey yol almış.", "Arşivde öne çıkan anlar var.", "Bu yıl birkaç güzel rekor bırakmış."],
    high: ["Rekorlar dosyaya sığmamış.", "Arşivde büyük anlar birikmiş.", "Bu başarılar yılın özetine girmiş."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(value, 5, 50)][Math.min(2, Math.floor(value / 7) % 3)];
}

export function styleCopy(count: number): string {
  const variants = {
    low: ["Sana dair kısa bir not.", "Tarzının bir cümlelik özeti.", "Bu yılın yazı ritmin."],
    mid: ["Yazıların bir ritim tutturmuş.", "Tarzın birkaç cümlede belli.", "Bu yılki sesin burada."],
    high: ["Yazı dilin net bir iz bırakmış.", "Tarzın baştan sona hissediliyor.", "Bu yılın dilini kendin kurmuşsun."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(count, 2, 3)][Math.min(2, count - 1)];
}

export function openingCopy(value: number): string {
  const variants = {
    low: ["2026'nın küçük anlarına bakalım.", "Bu yılın izlerini açıyoruz.", "Hazırsan, yılın hikâyesi başlıyor."],
    mid: ["2026'yı paketledik. Hazırsan açıyoruz.", "Bir yıl, bir sürü tweet. Başlayalım.", "Yılın timeline'ı hazır. Açıyoruz."],
    high: ["2026'yı paketledik. Hazırsan açıyoruz.", "Bir yılın bütün mesaisi burada.", "Bu timeline'ın bir sezonu var. Başlayalım."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(value, 400, 2_000)][Math.min(2, Math.floor(value / 101) % 3)];
}

export function summaryCopy(value: number): string {
  const variants = {
    low: ["Yılın sende bıraktığı iz bu.", "Küçük bir arşiv, sana ait bir yıl.", "Her rakamın arkasında bir an var."],
    mid: ["Bütün bu anlar senin yılın.", "Bir sürü küçük an, tek bir hikâye.", "Timeline'ın yıl sonu notu."],
    high: ["Büyük bir yıl, bir sürü iz.", "Bu kadar an tek ekrana zor sığdı.", "Timeline mesainin kısa özeti."],
  } satisfies Record<CopyLevel, string[]>;
  return variants[level(value, 400, 2_000)][Math.min(2, Math.floor(value / 97) % 3)];
}
