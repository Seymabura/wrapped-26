// Yüzdelere doğru Türkçe eki getirir: %91'i, %6'sı, %30'u, %40'ı; %91'inde, %6'sında, %30'unda.
const UNITS: Array<[string, boolean]> = [["ı", false], ["i", false], ["i", true], ["ü", false], ["ü", false], ["i", false], ["ı", true], ["i", true], ["i", false], ["u", false]];
const TENS: Array<[string, boolean]> = [["ı", false], ["u", false], ["i", true], ["u", false], ["ı", false], ["i", true], ["ı", false], ["i", false], ["i", false], ["ı", false]];

/** Sayının okunuşunun son hecesine göre [ünlü, ünlüyle mi bitiyor]. */
function lastSound(value: number): [string, boolean] {
  if (value === 0) return ["ı", false];
  if (value === 100) return ["ü", false];
  if (value % 10) return UNITS[value % 10];
  return TENS[Math.floor(value / 10) % 10];
}

const OPEN: Record<string, string> = { "ı": "a", "i": "e", "u": "a", "ü": "e" };

/** Belirtme / iyelik: "%91'i", "%6'sı". */
export function pctAcc(ratio: number): string {
  const value = Math.round(ratio * 100);
  const [vowel, endsWithVowel] = lastSound(value);
  return `%${value}'${endsWithVowel ? "s" : ""}${vowel}`;
}

/** Bulunma: "%91'inde", "%6'sında". */
export function pctLoc(ratio: number): string {
  const value = Math.round(ratio * 100);
  const [vowel, endsWithVowel] = lastSound(value);
  return `%${value}'${endsWithVowel ? "s" : ""}${vowel}nd${OPEN[vowel]}`;
}
