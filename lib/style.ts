export interface StyleInput {
  nonRetweets: number;
  replies: number;
  mainTweets: number;
  averageLikes: number;
  nightRatio: number;
}

/** Etiket yok: sadece gerçek rakamlardan en fazla 3 kısa cümle üretir. */
export function buildStyle(input: StyleInput): string[] {
  const lines: string[] = [];
  if (input.nonRetweets === 0) return lines;
  const replyShare = Math.round((input.replies / input.nonRetweets) * 100);
  lines.push(replyShare >= 50
    ? `Tweet'lerinin yüzde ${replyShare} kadarı yanıt. Sohbetin içindeydin.`
    : `Tweet'lerinin yüzde ${100 - replyShare} kadarı yeni bir tweet. Söze kendin başlamışsın.`);
  if (input.mainTweets > 0 && input.averageLikes >= 1) {
    lines.push(`Tweet başına ortalama ${Math.round(input.averageLikes).toLocaleString("tr-TR")} beğeni aldın.`);
  }
  const night = Math.round(input.nightRatio * 100);
  if (night >= 15) lines.push(`Tweet'lerinin yüzde ${night} kadarı gece 12 ile 5 arasında.`);
  return lines;
}
