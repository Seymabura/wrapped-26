import { describe, expect, it } from "vitest";
import { calculateStats, istanbulParts } from "../lib/stats";
import { normalizeTweet } from "../lib/parse";
import { snowflakeDate } from "../lib/snowflake";
import { STOPWORDS } from "../lib/stopwords";

function tweet(id: string, date: string, extra: Record<string, unknown> = {}) {
  return normalizeTweet({ tweet: { id_str: id, created_at: date, full_text: "Merhaba dünya güzel bir gün ☕️", favorite_count: "4", retweet_count: "2", entities: { hashtags: [], user_mentions: [], urls: [] }, ...extra } })!;
}

describe("2026 statistics", () => {
  it("filters by Istanbul year, including 31 Dec 2025 23:30 UTC", () => {
    const boundary = new Date("2025-12-31T23:30:00Z");
    expect(istanbulParts(boundary)?.dateKey).toBe("2026-01-01");
    const stats = calculateStats([tweet("1", boundary.toUTCString()), tweet("2", "Wed Dec 31 20:19:24 +0000 2025")]);
    expect(stats.totals.tweets).toBe(1);
  });
  it("separates retweets, replies and self replies and excludes RT engagement", () => {
    const stats = calculateStats([
      tweet("1", "Sat Jul 11 12:00:00 +0000 2026"),
      tweet("2", "Sat Jul 11 13:00:00 +0000 2026", { full_text: "RT @a: paylaşım", favorite_count: "90" }),
      tweet("3", "Sat Jul 11 14:00:00 +0000 2026", { in_reply_to_status_id_str: "1", in_reply_to_user_id_str: "other", in_reply_to_screen_name: "arkadas" }),
      tweet("4", "Sat Jul 11 15:00:00 +0000 2026", { in_reply_to_status_id_str: "3", in_reply_to_user_id_str: "me", in_reply_to_screen_name: "seyma" }),
    ], { username: "seyma", accountId: "me" });
    expect(stats.totals).toMatchObject({ tweets: 4, retweets: 1, replies: 1, selfReplies: 1, mainTweets: 1, likes: 12 });
    expect(stats.achievements.longestFlood).toBe(1);
  });
  it("groups 24-hour activity into four six-hour day parts", () => {
    const stats = calculateStats([
      tweet("10", "Fri Jul 10 21:00:00 +0000 2026"),
      tweet("11", "Sat Jul 11 03:00:00 +0000 2026"),
      tweet("12", "Sat Jul 11 09:00:00 +0000 2026"),
      tweet("13", "Sat Jul 11 15:00:00 +0000 2026"),
    ]);
    expect(stats.time.dayParts).toEqual([
      { label: "Gece", adverb: "geceleri", startHour: 0, endHour: 5, count: 1, percent: 0.25 },
      { label: "Sabah", adverb: "sabahları", startHour: 6, endHour: 11, count: 1, percent: 0.25 },
      { label: "Öğleden sonra", adverb: "öğleden sonraları", startHour: 12, endHour: 17, count: 1, percent: 0.25 },
      { label: "Akşam", adverb: "akşamları", startHour: 18, endHour: 23, count: 1, percent: 0.25 },
    ]);
  });
  it("keeps only the latest version in an edit group", () => {
    const a = tweet("10", "Sat Jul 11 12:00:00 +0000 2026", { edit_info: { initial: { editTweetIds: ["10", "11"] } }, full_text: "önceki" });
    const b = tweet("11", "Sat Jul 11 12:01:00 +0000 2026", { edit_info: { initial: { editTweetIds: ["10", "11"] } }, full_text: "sonraki" });
    const stats = calculateStats([a, b]);
    expect(stats.totals.tweets).toBe(1);
    expect(stats.popularity.topTweets[0].text).toBe("sonraki");
  });
  it("counts a snowflake date", () => {
    const timestamp = Date.parse("2026-07-11T12:00:00Z");
    const id = (((BigInt(timestamp) - BigInt(1_288_834_974_657)) << BigInt(22)) | BigInt(1)).toString();
    expect(snowflakeDate(id)?.toISOString()).toBe("2026-07-11T12:00:00.000Z");
  });
  it("cleans Turkish and English stopwords while counting emojis by grapheme", () => {
    expect(STOPWORDS.size).toBeGreaterThanOrEqual(150);
    const stats = calculateStats([tweet("1", "Sat Jul 11 12:00:00 +0000 2026", { full_text: "ve the güzel dünya ☕️☕️ 👨‍👩‍👧‍👦" })]);
    expect(stats.topics.words.map((word) => word.value)).toEqual(["dünya", "güzel"]);
    expect(stats.topics.emojis).toEqual(expect.arrayContaining([{ value: "☕️", count: 2 }, { value: "👨‍👩‍👧‍👦", count: 1 }]));
  });
  it("finds consecutive active-day streaks", () => {
    const stats = calculateStats([
      tweet("1", "Sat Jul 11 12:00:00 +0000 2026"),
      tweet("2", "Sun Jul 12 12:00:00 +0000 2026"),
      tweet("3", "Mon Jul 13 12:00:00 +0000 2026"),
    ]);
    expect(stats.time.longestStreak).toEqual({ days: 3, start: "2026-07-11", end: "2026-07-13" });
  });
  it("finds the longest consecutive self-reply flood", () => {
    const items = [
      tweet("root", "Sat Jul 11 12:00:00 +0000 2026"),
      tweet("reply-1", "Sat Jul 11 12:01:00 +0000 2026", { in_reply_to_status_id_str: "root", in_reply_to_user_id_str: "me", in_reply_to_screen_name: "seyma" }),
      tweet("reply-2", "Sat Jul 11 12:02:00 +0000 2026", { in_reply_to_status_id_str: "reply-1", in_reply_to_user_id_str: "me", in_reply_to_screen_name: "seyma" }),
      tweet("reply-3", "Sat Jul 11 12:03:00 +0000 2026", { in_reply_to_status_id_str: "reply-2", in_reply_to_user_id_str: "me", in_reply_to_screen_name: "seyma" }),
    ];
    expect(calculateStats(items, { username: "seyma", accountId: "me" }).achievements.longestFlood).toBe(3);
  });
  it("averages likes over main tweets only, not replies or retweets", () => {
    const stats = calculateStats([
      tweet("1", "Sat Jul 11 12:00:00 +0000 2026", { favorite_count: "100", retweet_count: "10" }),
      tweet("2", "Sat Jul 11 13:00:00 +0000 2026", { favorite_count: "0", in_reply_to_status_id_str: "1", in_reply_to_user_id_str: "u1", in_reply_to_screen_name: "a" }),
      tweet("3", "Sat Jul 11 14:00:00 +0000 2026", { full_text: "RT @b: x", favorite_count: "500" }),
    ], { username: "seyma", accountId: "me" });
    expect(stats.totals.mainTweets).toBe(1);
    expect(stats.totals.averageLikes).toBe(100);
    expect(stats.totals.averageRetweets).toBe(10);
  });
  it("counts distinct people replied to and the top-ten share", () => {
    const reply = (id: string, userId: string, name: string) => tweet(id, "Sat Jul 11 12:00:00 +0000 2026", { in_reply_to_status_id_str: "1", in_reply_to_user_id_str: userId, in_reply_to_screen_name: name });
    const replies = Array.from({ length: 12 }, (_, index) => reply(String(index + 2), `u${index}`, `kişi${index}`));
    const stats = calculateStats([tweet("1", "Sat Jul 11 11:00:00 +0000 2026"), ...replies], { username: "seyma", accountId: "me" });
    expect(stats.social.distinctPeople).toBe(12);
    expect(stats.social.topTenShare).toBeCloseTo(10 / 12);
    expect(stats.social.repliedTo).toHaveLength(10);
    expect(stats.social.repliedTo[0]).toEqual({ username: "kişi0", count: 1 });
  });
  it("splits days into active, retweet-only and inactive, and finds the longest break", () => {
    const stats = calculateStats([
      tweet("1", "Sat Jul 11 12:00:00 +0000 2026"),
      tweet("2", "Sun Jul 12 12:00:00 +0000 2026", { full_text: "RT @a: x" }),
      tweet("3", "Tue Jul 14 12:00:00 +0000 2026"),
    ]);
    expect(stats.time).toMatchObject({ elapsedDays: 195, activeDays: 2, onlyRetweetDays: 1, inactiveDays: 192 });
    expect(stats.time.longestBreak).toEqual({ days: 191, start: "2026-01-01", end: "2026-07-10" });
  });
  it("treats Turkish letters and their ASCII spelling as the same word", () => {
    const stats = calculateStats([tweet("1", "Sat Jul 11 12:00:00 +0000 2026", { full_text: "cok çok icin için degil guzel dunya ahahahaha" })]);
    expect(stats.topics.words.map((word) => word.value)).toEqual(["dunya", "guzel"]);
  });
  it("counts night tweets as 00:00-04:59 Istanbul time and builds label-free style lines", () => {
    const items = [
      tweet("1", "Sat Jul 11 21:30:00 +0000 2026"),
      tweet("2", "Sat Jul 11 01:59:00 +0000 2026"),
      tweet("3", "Sat Jul 11 02:00:00 +0000 2026"),
      tweet("4", "Sat Jul 11 12:00:00 +0000 2026"),
    ];
    const stats = calculateStats(items);
    expect(stats.time.nightRatio).toBe(0.5);
    expect(stats.style.join(" ")).toContain("gece 12 ile 5");
    expect(stats.style.join(" ")).not.toMatch(/Gece Kuşu|Muhtar/);
  });
});
