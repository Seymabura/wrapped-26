import { buildInsights, cleanText, fold, isLaugh, isLaughToken, topicsOf } from "./insights";
import { TOPIC_DEFS } from "./lexicon";
import { buildKarne, pickPersona } from "./persona";
import { snowflakeDate } from "./snowflake";
import { STOPWORDS, ENGLISH_STOPWORDS } from "./stopwords";
import { buildStyle } from "./style";
import type { ArchiveTweet, DaySpan, StatsSettings, WrappedStats, RankedTweet } from "./types";

const TIME_ZONE = "Europe/Istanbul";
const WEEKDAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const partsFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "long" });

export function istanbulParts(date: Date): { year: number; month: number; day: number; hour: number; dateKey: string; weekday: string } | null {
  if (Number.isNaN(date.getTime())) return null;
  const values = Object.fromEntries(partsFormatter.formatToParts(date).map(({ type, value }) => [type, value]));
  const year = Number(values.year), month = Number(values.month), day = Number(values.day), hour = Number(values.hour);
  if (![year, month, day, hour].every(Number.isFinite)) return null;
  return { year, month, day, hour, dateKey: `${values.year}-${values.month}-${values.day}`, weekday: values.weekday };
}

function parseDate(value: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function collapseEdits(tweets: ArchiveTweet[]): ArchiveTweet[] {
  const groups = new Map<string, ArchiveTweet>();
  for (const tweet of tweets) {
    const key = tweet.editGroupId ?? tweet.id;
    const existing = groups.get(key);
    const currentTime = parseDate(tweet.createdAt)?.getTime() ?? 0;
    const existingTime = existing ? parseDate(existing.createdAt)?.getTime() ?? 0 : -1;
    if (!existing || currentTime > existingTime || (currentTime === existingTime && tweet.id.localeCompare(existing.id, undefined, { numeric: true }) > 0)) groups.set(key, tweet);
  }
  return [...groups.values()];
}

function rank(values: Map<string, number>, limit: number): Array<{ value: string; count: number }> {
  return [...values.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value)).slice(0, limit);
}

function longestFloodRun(tweets: ArchiveTweet[], username?: string, accountId?: string): number {
  const normalizedUsername = username?.replace(/^@/, "").toLocaleLowerCase("tr-TR");
  const selfReplies = tweets.filter((tweet) => tweet.replyToStatusId && ((accountId && tweet.replyToUserId === accountId) || (!accountId && normalizedUsername && tweet.replyToScreenName?.toLocaleLowerCase("tr-TR") === normalizedUsername)));
  const byId = new Map(selfReplies.map((tweet) => [tweet.id, tweet]));
  const memo = new Map<string, number>();
  const lengthFrom = (tweet: ArchiveTweet): number => {
    const cached = memo.get(tweet.id);
    if (cached) return cached;
    let length = 1;
    let parent = tweet.replyToStatusId;
    const visited = new Set([tweet.id]);
    while (parent && byId.has(parent) && !visited.has(parent)) {
      visited.add(parent);
      length++;
      parent = byId.get(parent)?.replyToStatusId;
    }
    memo.set(tweet.id, length);
    return length;
  };
  return selfReplies.reduce((max, tweet) => Math.max(max, lengthFrom(tweet)), 0);
}

const FOLD_MAP: Record<string, string> = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };

/** Küçük harfe çevirir ve Türkçe karakterleri ASCII karşılığına indirir (çok = cok). */
export function foldTr(value: string): string {
  return value.toLocaleLowerCase("tr-TR").replace(/[çğıöşüâîû]/g, (ch) => FOLD_MAP[ch] ?? ch);
}

const FOLDED_STOPWORDS = new Set([...STOPWORDS, ...ENGLISH_STOPWORDS].map(foldTr));
const LAUGH_ONLY = /^[ah]{5,}$/;
const FIRST_DAY = "2026-01-01";

function tokenize(text: string): Array<{ key: string; shown: string }> {
  const cleaned = text.replace(/https?:\/\/\S+/gi, " ").replace(/@[\w\p{L}_]+/gu, " ").replace(/#[\w\p{L}_]+/gu, " ");
  const words = cleaned.toLocaleLowerCase("tr-TR").match(/[\p{L}]+/gu) ?? [];
  return words.filter((word) => [...word].length >= 2).map((word) => ({ key: foldTr(word), shown: word }))
    .filter(({ key }) => !FOLDED_STOPWORDS.has(key) && !LAUGH_ONLY.test(key));
}

function countEmojis(texts: string[]): Array<{ value: string; count: number }> {
  const counts = new Map<string, number>();
  if (typeof Intl.Segmenter === "undefined") return [];
  const segmenter = new Intl.Segmenter("tr", { granularity: "grapheme" });
  for (const text of texts) for (const { segment } of segmenter.segment(text)) {
    if (/\p{Extended_Pictographic}/u.test(segment)) counts.set(segment, (counts.get(segment) ?? 0) + 1);
  }
  return rank(counts, 5);
}

const dayNumber = (key: string) => Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10))) / 86_400_000;
const dayKey = (value: number) => new Date(value * 86_400_000).toISOString().slice(0, 10);

function longestRun(present: (day: number) => boolean, from: number, to: number): DaySpan {
  let best: DaySpan = { days: 0, start: null, end: null };
  let runStart = from, runLength = 0;
  for (let day = from; day <= to; day++) {
    if (present(day)) {
      if (runLength === 0) runStart = day;
      runLength++;
      if (runLength > best.days) best = { days: runLength, start: dayKey(runStart), end: dayKey(day) };
    } else runLength = 0;
  }
  return best;
}

export function calculateStats(input: ArchiveTweet[], settings: StatsSettings = {}, likes: Array<{ tweetId: string; text?: string }> | null = null): WrappedStats {
  const unique = collapseEdits(input);
  const yearTweets = unique.filter((tweet) => {
    const date = parseDate(tweet.createdAt);
    return date !== null && istanbulParts(date)?.year === 2026;
  });
  const timed = yearTweets.flatMap((tweet) => {
    const date = parseDate(tweet.createdAt);
    const parts = date ? istanbulParts(date) : null;
    return date && parts ? [{ tweet, date, parts }] : [];
  });
  const retweets = yearTweets.filter((tweet) => tweet.isRetweet);
  const nonRetweets = yearTweets.filter((tweet) => !tweet.isRetweet);
  const isSelfReply = (tweet: ArchiveTweet) => Boolean(tweet.replyToStatusId && ((settings.accountId && tweet.replyToUserId === settings.accountId) || (!settings.accountId && settings.username && tweet.replyToScreenName?.toLocaleLowerCase("tr-TR") === settings.username.replace(/^@/, "").toLocaleLowerCase("tr-TR"))));
  const selfReplies = nonRetweets.filter(isSelfReply);
  const otherReplies = nonRetweets.filter((tweet) => tweet.replyToStatusId && !isSelfReply(tweet));
  const mainTweets = nonRetweets.filter((tweet) => !tweet.replyToStatusId);

  // Zaman: tweetler ve yanıtlar (RT hariç). RT günleri ayrıca sayılır.
  const hours = Array(24).fill(0) as number[];
  const monthCounts = Array(12).fill(0) as number[];
  const weekdayCounts = new Map<string, number>();
  const activeDays = new Set<number>(), retweetDays = new Set<number>(), allDays = new Set<number>();
  let activeCount = 0, nightCount = 0;
  for (const { tweet, parts } of timed) {
    const day = dayNumber(parts.dateKey);
    allDays.add(day);
    if (tweet.isRetweet) { retweetDays.add(day); continue; }
    activeDays.add(day);
    activeCount++;
    if (parts.hour < 5) nightCount++;
    hours[parts.hour]++;
    monthCounts[parts.month - 1]++;
    const weekday = WEEKDAYS[new Date(`${parts.dateKey}T12:00:00+03:00`).getUTCDay()];
    weekdayCounts.set(weekday, (weekdayCounts.get(weekday) ?? 0) + 1);
  }
  const firstDay = dayNumber(FIRST_DAY);
  const lastDay = allDays.size ? Math.max(...allDays) : firstDay - 1;
  const elapsedDays = allDays.size ? lastDay - firstDay + 1 : 0;
  const emptySpan: DaySpan = { days: 0, start: null, end: null };
  const longestStreak = elapsedDays ? longestRun((day) => activeDays.has(day), firstDay, lastDay) : emptySpan;
  const longestBreak = elapsedDays ? longestRun((day) => !allDays.has(day), firstDay, lastDay) : emptySpan;
  const onlyRetweetDays = [...retweetDays].filter((day) => !activeDays.has(day)).length;
  const inactiveDays = Math.max(0, elapsedDays - allDays.size);
  const nightRatio = activeCount ? nightCount / activeCount : 0;
  const monthTop = monthCounts.indexOf(Math.max(0, ...monthCounts));
  const hourTop = hours.indexOf(Math.max(0, ...hours));
  const dayPartRanges = [
    { label: "Gece", adverb: "geceleri", startHour: 0, endHour: 5 },
    { label: "Sabah", adverb: "sabahları", startHour: 6, endHour: 11 },
    { label: "Öğleden sonra", adverb: "öğleden sonraları", startHour: 12, endHour: 17 },
    { label: "Akşam", adverb: "akşamları", startHour: 18, endHour: 23 },
  ];
  const timedTweetCount = hours.reduce((sum, count) => sum + count, 0);
  const dayParts = dayPartRanges.map((part) => {
    const count = hours.slice(part.startHour, part.endHour + 1).reduce((sum, hourCount) => sum + hourCount, 0);
    return { ...part, count, percent: timedTweetCount ? count / timedTweetCount : 0 };
  });

  // Etkileşim ortalamaları yalnızca yanıtsız tweetleri kapsar.
  const totalLikes = nonRetweets.reduce((sum, tweet) => sum + tweet.favoriteCount, 0);
  const mainLikes = mainTweets.reduce((sum, tweet) => sum + tweet.favoriteCount, 0);
  const mainRetweets = mainTweets.reduce((sum, tweet) => sum + tweet.retweetCount, 0);
  const averageLikes = mainTweets.length ? mainLikes / mainTweets.length : 0;
  const averageRetweets = mainTweets.length ? mainRetweets / mainTweets.length : 0;
  const mediaTypeOf = (tweet: ArchiveTweet): RankedTweet["mediaType"] => tweet.mediaTypes.includes("video") ? "video" : tweet.mediaTypes.includes("animated_gif") ? "gif" : tweet.mediaTypes.includes("photo") ? "photo" : undefined;
  const rankedTweets: RankedTweet[] = nonRetweets.map((tweet) => ({ id: tweet.id, text: tweet.text, likes: tweet.favoriteCount, retweets: tweet.retweetCount, date: tweet.createdAt, url: `https://x.com/i/status/${tweet.id}`, mediaType: mediaTypeOf(tweet) }));
  const mainIds = new Set(mainTweets.map((tweet) => tweet.id));
  const mediaTweets = rankedTweets.filter((tweet) => tweet.mediaType).sort((a, b) => b.likes - a.likes).slice(0, 24);
  const firstTweet = rankedTweets.filter((tweet) => mainIds.has(tweet.id) && tweet.text.replace(/https?:\/\/\S+/g, "").trim().length >= 8)
    .sort((a, b) => (parseDate(a.date)?.getTime() ?? 0) - (parseDate(b.date)?.getTime() ?? 0))[0] ?? null;
  const topTweets = [...rankedTweets].sort((a, b) => b.likes - a.likes).slice(0, 10);

  // Konular: kelimeler Türkçe karakterden bağımsız sayılır, en sık yazım gösterilir.
  const wordCounts = new Map<string, number>(), wordVariants = new Map<string, Map<string, number>>(), hashtags = new Map<string, number>();
  for (const tweet of nonRetweets) {
    for (const { key, shown } of tokenize(tweet.text)) {
      wordCounts.set(key, (wordCounts.get(key) ?? 0) + 1);
      const variants = wordVariants.get(key) ?? new Map<string, number>();
      variants.set(shown, (variants.get(shown) ?? 0) + 1);
      wordVariants.set(key, variants);
    }
    for (const hashtag of tweet.hashtags) {
      const key = hashtag.toLocaleLowerCase("tr-TR");
      hashtags.set(key, (hashtags.get(key) ?? 0) + 1);
    }
  }
  const words = rank(wordCounts, 15).map(({ value, count }) => {
    const shown = [...(wordVariants.get(value) ?? [])].sort((a, b) => b[1] - a[1])[0]?.[0] ?? value;
    return { value: shown, count };
  });

  // Yanıt verilen kişiler; yanıt başındaki otomatik @etiketler ayrıca sayılmaz.
  const people = new Map<string, { name?: string; count: number }>();
  for (const tweet of otherReplies) {
    const key = tweet.replyToUserId ?? tweet.replyToScreenName?.toLocaleLowerCase("tr-TR");
    if (!key) continue;
    const entry = people.get(key) ?? { name: tweet.replyToScreenName, count: 0 };
    entry.count++;
    entry.name ??= tweet.replyToScreenName;
    people.set(key, entry);
  }
  const rankedPeople = [...people.values()].sort((a, b) => b.count - a.count);
  const repliesToOthers = rankedPeople.reduce((sum, person) => sum + person.count, 0);
  const namedPeople = rankedPeople.filter((person): person is { name: string; count: number } => Boolean(person.name));
  const repliedTo = namedPeople.slice(0, 10).map((person) => ({ username: person.name, count: person.count }));
  // Arkadaş kartı: en çok yanıt verdiğin kişiye yazdıkların.
  const friendEntry = [...people.entries()].filter(([, person]) => person.name).sort((a, b) => b[1].count - a[1].count)[0];
  const friendReplies = friendEntry ? otherReplies.filter((tweet) => (tweet.replyToUserId ?? tweet.replyToScreenName?.toLocaleLowerCase("tr-TR")) === friendEntry[0]) : [];
  const friendTweets = friendReplies.map((tweet) => ({ id: tweet.id, text: tweet.text, likes: tweet.favoriteCount, retweets: tweet.retweetCount, date: tweet.createdAt, url: `https://x.com/i/status/${tweet.id}` }))
    // Kartta anlamlı cümleler olsun: en az 3 gerçek kelime, sadece kahkaha değil, gündem değil.
    .filter((tweet) => cleanText(tweet.text).split(/\s+/).filter((word) => /\p{L}{2,}/u.test(word) && !isLaughToken(fold(word))).length >= 3 && !topicsOf(tweet.text).topics.includes("politics"));
  const firstFriendDate = friendReplies.map((tweet) => tweet.createdAt).sort((a, b) => (parseDate(a)?.getTime() ?? 0) - (parseDate(b)?.getTime() ?? 0))[0];
  const topTenShare = repliesToOthers ? repliedTo.reduce((sum, person) => sum + person.count, 0) / repliesToOthers : 0;

  const formatsCounts = { text: 0, photo: 0, video: 0, gif: 0, quote: 0 };
  for (const tweet of nonRetweets) {
    if (tweet.urls.some((url) => /(?:x|twitter)\.com\/[^/]+\/status\//i.test(url))) formatsCounts.quote++;
    else if (tweet.mediaTypes.includes("photo")) formatsCounts.photo++;
    else if (tweet.mediaTypes.includes("video")) formatsCounts.video++;
    else if (tweet.mediaTypes.includes("animated_gif")) formatsCounts.gif++;
    else formatsCounts.text++;
  }
  const formatRows = Object.entries(formatsCounts).map(([type, count]) => ({ type: type as WrappedStats["formats"][number]["type"], count, percent: nonRetweets.length ? count / nonRetweets.length * 100 : 0 }));
  const viewValues = yearTweets.map((tweet) => tweet.views).filter((view): view is number => view !== undefined);
  const yearLikes = likes ? likes.filter((like) => { const date = snowflakeDate(like.tweetId); return Boolean(date && istanbulParts(date)?.year === 2026); }) : null;
  const likedTweets = yearLikes ? yearLikes.length : null;
  let liked: WrappedStats["liked"] = null;
  if (yearLikes && yearLikes.length >= 20) {
    const counts = new Map<string, number>();
    let laughs = 0, repliesToYou = 0;
    const handle = settings.username?.replace(/^@/, "").toLocaleLowerCase("tr-TR");
    for (const like of yearLikes) {
      const text = like.text ?? "";
      if (handle && text.toLocaleLowerCase("tr-TR").startsWith("@" + handle)) repliesToYou++;
      for (const key of topicsOf(text).topics) counts.set(key, (counts.get(key) ?? 0) + 1);
      if (isLaugh(text)) laughs++;
    }
    const topics = TOPIC_DEFS.filter((def) => def.key !== "politics").map((def) => ({ key: def.key, label: def.label, count: counts.get(def.key) ?? 0 })).filter((topic) => topic.count > 0).sort((a, b) => b.count - a.count).slice(0, 3);
    liked = { count: yearLikes.length, topics, repliesToYou, laughShare: laughs / yearLikes.length };
  }
  // Sana gelen ment'ler: arşivde toplam sayı yok; sadece beğendiklerin bilinir. Onlardan kaçına yanıt yazdığına bakılır.
  let mentions: WrappedStats["mentions"] = null;
  const handleForMentions = settings.username?.replace(/^@/, "").toLocaleLowerCase("tr-TR");
  if (yearLikes && handleForMentions) {
    const likedMentionIds = new Set(yearLikes.filter((like) => (like.text ?? "").toLocaleLowerCase("tr-TR").startsWith("@" + handleForMentions)).map((like) => like.tweetId));
    const answeredIds = new Set(otherReplies.filter((tweet) => tweet.replyToStatusId && likedMentionIds.has(tweet.replyToStatusId)).map((tweet) => tweet.replyToStatusId));
    if (likedMentionIds.size >= 10) mentions = { liked: likedMentionIds.size, answered: answeredIds.size };
  }
  const longestFlood = longestFloodRun(yearTweets, settings.username, settings.accountId);
  const topDayPart = timedTweetCount ? [...dayParts].sort((a, b) => b.count - a.count)[0] : null;
  const insights = buildInsights(nonRetweets.map((tweet) => ({ text: tweet.text, isReply: Boolean(tweet.replyToStatusId), hasMedia: tweet.mediaTypes.length > 0 })), {
    username: settings.username, mainTweets: mainTweets.length, replies: otherReplies.length + selfReplies.length, distinctPeople: people.size, topTenShare, nightRatio,
    activeDays: activeDays.size, elapsedDays, longestStreak: longestStreak.days, longestFlood, topDayPart,
  });
  const style = buildStyle({ nonRetweets: nonRetweets.length, replies: otherReplies.length + selfReplies.length, mainTweets: mainTweets.length, averageLikes, nightRatio });
  const personaInput = { features: insights.features, tweets: yearTweets.length, mainTweets: mainTweets.length, replies: otherReplies.length + selfReplies.length, averageLikes, likesGiven: likedTweets, likedMentions: null, answeredMentions: null, username: settings.username };
  const persona = pickPersona(personaInput);
  const karne = buildKarne({ ...personaInput, longestStreak: longestStreak.days });
  return {
    totals: { tweets: yearTweets.length, mainTweets: mainTweets.length, replies: otherReplies.length, selfReplies: selfReplies.length, retweets: retweets.length, likes: totalLikes, mainLikes, retweetsReceived: nonRetweets.reduce((sum, tweet) => sum + tweet.retweetCount, 0), averageLikes, averageRetweets },
    time: { activeDays: activeDays.size, elapsedDays, onlyRetweetDays, inactiveDays, longestStreak, longestBreak, activeMonth: monthCounts.some(Boolean) ? MONTHS[monthTop] : null, activeWeekday: rank(weekdayCounts, 1)[0]?.value ?? null, activeHour: activeCount ? hourTop : null, hours, dayParts, months: monthCounts, nightRatio },
    popularity: { topTweets, mostLiked: topTweets[0] ?? null, mostRetweeted: [...rankedTweets].sort((a, b) => b.retweets - a.retweets)[0] ?? null, mediaTweets, firstTweet },
    liked,
    topics: { words, hashtags: rank(hashtags, 10), emojis: countEmojis(nonRetweets.map((tweet) => tweet.text)) },
    social: { distinctPeople: people.size, topTenShare, repliedTo, friend: friendEntry && firstFriendDate ? { username: friendEntry[1].name!, count: friendEntry[1].count, share: repliesToOthers ? friendEntry[1].count / repliesToOthers : 0, firstDate: firstFriendDate, tweets: [...friendTweets].sort((a, b) => b.likes - a.likes).slice(0, 2) } : null },
    mentions,
    persona,
    karne,
    formats: formatRows,
    achievements: { longestFlood, likedTweets },
    views: viewValues.length ? viewValues.reduce((sum, value) => sum + value, 0) : null,
    style,
    insights,
  };
}
