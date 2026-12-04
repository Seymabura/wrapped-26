"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { StoryCounter } from "./StoryCounter";
import { StoryWordReveal } from "./StoryWordReveal";
import { X } from "lucide-react";
import { ShareCard } from "./ShareCard";
import { activityCopy, formatsCopy, laughCopy, loveCopy, monthCopy, nightCopy, openingCopy, peopleCopy, quietCopy, styleCopy, summaryCopy, topTweetsCopy, volumeCopy, wordsCopy, winsCopy } from "../../lib/copy";
import type { ArchiveTweet, DaySpan, RankedTweet, WrappedStats } from "../../lib/types";
import type { StoryScreenContext } from "./types";

const number = (value: number) => value.toLocaleString("tr-TR");
const months = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const monthNames = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const weekdayAdverbs: Record<string, string> = { Pazartesi: "Pazartesileri", Salı: "Salıları", Çarşamba: "Çarşambaları", Perşembe: "Perşembeleri", Cuma: "Cumaları", Cumartesi: "Cumartesileri", Pazar: "Pazarları" };

function DateSpan({ span }: { span: DaySpan }) {
  if (!span.start || !span.end) return null;
  const format = (value: string) => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" }).format(new Date(value + "T12:00:00+03:00"));
  return <span>{format(span.start)} – {format(span.end)}</span>;
}

function StoryTitle({ children, className = "" }: { children: string | number; className?: string }) {
  return <h2 className={"display-type max-w-[12ch] text-[clamp(2.6rem,10vw,5.2rem)] font-extrabold leading-[0.9] tracking-[-0.07em] " + className}><StoryWordReveal text={String(children)} /></h2>;
}

function BarSegments({ values, colors, label }: { values: number[]; colors: string[]; label: string }) {
  const reducedMotion = useReducedMotion();
  const total = values.reduce((sum, value) => sum + value, 0);
  return <div className="mt-8">
    <div className="flex h-5 overflow-hidden border border-current/35" role="img" aria-label={label}>
      {values.map((value, index) => <span key={index} className="h-full" style={{ width: (total ? value / total * 100 : 0) + "%" }}>
        <motion.span className="block h-full origin-left" style={{ backgroundColor: colors[index] }} initial={reducedMotion ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: reducedMotion ? 0 : 0.8, delay: reducedMotion ? 0 : index * 0.12, ease: "easeOut" }} />
      </span>)}
    </div>
    <div className="mt-4 grid grid-cols-3 gap-2 text-sm leading-5">
      {values.map((value, index) => <div key={index}><span className="mb-1 inline-block h-2.5 w-2.5" style={{ backgroundColor: colors[index] }} /><p className="font-bold">{number(value)}</p><p className="opacity-80">{["Ana tweet", "Cevap", "RT"][index]}</p></div>)}
    </div>
  </div>;
}

function ActivityCalendar({ archive }: { archive: ArchiveTweet[] }) {
  const formatter = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" });
  const yearFormatter = new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", year: "numeric" });
  const activeDays = new Set(archive.filter((tweet) => !tweet.isRetweet).flatMap((tweet) => {
    const date = new Date(tweet.createdAt);
    return Number.isNaN(date.getTime()) || yearFormatter.format(date) !== "2026" ? [] : [formatter.format(date)];
  }));
  const days = Array.from({ length: 365 }, (_, index) => new Date(Date.UTC(2026, 0, index + 1)).toISOString().slice(0, 10));
  return <div className="mt-7 grid grid-flow-col grid-rows-7 gap-1" role="img" aria-label={activeDays.size + " aktif gün, 2026 takviminde"}>
    {days.map((day) => <span key={day} title={day} className="aspect-square w-full" style={{ backgroundColor: activeDays.has(day) ? "currentColor" : "color-mix(in srgb, currentColor 18%, transparent)" }} />)}
  </div>;
}

function HourBars({ hours }: { hours: number[] }) {
  const reducedMotion = useReducedMotion();
  const max = Math.max(1, ...hours);
  return <div className="mt-8 flex h-36 items-end gap-1" role="img" aria-label="Günün 24 saatine göre tweet sayıları">
    {hours.map((value, hour) => <div key={hour} className="flex h-full flex-1 flex-col justify-end" title={hour.toString().padStart(2, "0") + ":00 · " + number(value) + " tweet"}>
      <motion.span className="block w-full origin-bottom bg-current" style={{ height: (value / max * 100) + "%" }} initial={reducedMotion ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: reducedMotion ? 0 : 0.65, delay: reducedMotion ? 0 : hour * 0.012 }} />
    </div>)}
  </div>;
}

function MonthBars({ months: counts }: { months: number[] }) {
  const reducedMotion = useReducedMotion();
  const max = Math.max(1, ...counts);
  return <div className="mt-8 grid h-44 grid-cols-12 items-end gap-1" role="img" aria-label="Aylara göre tweet sayıları">
    {counts.map((value, index) => <div key={index} className="flex h-full min-w-0 flex-col items-center justify-end gap-2" title={monthNames[index] + " · " + number(value) + " tweet"}>
      <motion.span className="block w-full origin-bottom bg-current" style={{ height: (value / max * 100) + "%" }} initial={reducedMotion ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: reducedMotion ? 0 : 0.65, delay: reducedMotion ? 0 : index * 0.04 }} />
      <span className="text-[10px] leading-none">{months[index]}</span>
    </div>)}
  </div>;
}

function TopTweetShowcase({ tweets }: { tweets: RankedTweet[] }) {
  const reducedMotion = useReducedMotion();
  const [rank, setRank] = useState(tweets.length);
  const tweet = tweets[Math.max(0, rank - 1)];
  useEffect(() => {
    if (rank <= 1) return;
    const timer = window.setTimeout(() => setRank((value) => value - 1), rank > 3 ? 360 : 1_250);
    return () => window.clearTimeout(timer);
  }, [rank]);
  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("tr", { granularity: "grapheme" }) : null;
  const graphemes = segmenter ? Array.from(segmenter.segment(tweet.text), ({ segment }) => segment) : Array.from(tweet.text);
  const excerpt = graphemes.length > 140 ? graphemes.slice(0, 140).join("") + "…" : tweet.text;
  return <div className="mt-6">
    <p className="display-type text-6xl font-extrabold tracking-[-0.08em]">#{rank}</p>
    <AnimatePresence mode="wait" initial={false}>
      <motion.blockquote key={tweet.id} className="mt-4 border-l-4 border-current pl-4 text-xl font-semibold leading-7" initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 1.02 }} transition={{ duration: reducedMotion ? 0.12 : 0.3 }}>{excerpt}</motion.blockquote>
    </AnimatePresence>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-base"><span>{number(tweet.likes)} beğeni</span><a href={tweet.url} target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-current underline-offset-4">X&apos;te aç</a></div>
  </div>;
}

function TweetSnippet({ tweet, label }: { tweet: RankedTweet | null; label: string }) {
  if (!tweet || (label === "En çok beğenilen" ? tweet.likes <= 0 : tweet.retweets <= 0)) return null;
  const parts = typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter("tr", { granularity: "grapheme" }).segment(tweet.text), ({ segment }) => segment) : Array.from(tweet.text);
  return <article className="mt-5 border-l-4 border-current pl-4">
    <h3 className="text-sm font-bold">{label}</h3>
    <p className="mt-2 text-lg leading-6">{parts.length > 140 ? parts.slice(0, 140).join("") + "…" : tweet.text}</p>
    <p className="mt-2 text-sm">{number(label === "En çok beğenilen" ? tweet.likes : tweet.retweets)} {label === "En çok beğenilen" ? "beğeni" : "RT"}</p>
  </article>;
}

function WordCloud({ words }: { words: WrappedStats["topics"]["words"] }) {
  const visible = words.slice(0, 10);
  const max = Math.max(1, ...visible.map(({ count }) => count));
  return <div className="mt-5 flex flex-wrap items-center gap-y-1" aria-label="En sık kullandığın kelimeler">
    {visible.map(({ value, count }, index) => {
      const ratio = count / max;
      const size = 1.1 + ratio * 2.2;
      return <span key={value} className={(index ? "-ml-2 " : "") + "display-type relative inline-block font-extrabold leading-none tracking-[-0.06em]"} style={{ zIndex: visible.length - index, fontSize: "clamp(" + size + "rem, " + (5 + ratio * 12) + "vw, " + (1.6 + ratio * 2.2) + "rem)", transform: "rotate(" + ((index % 3 - 1) * 3) + "deg)" }}>{value}</span>;
    })}
  </div>;
}

function FormatList({ formats }: { formats: WrappedStats["formats"] }) {
  const reducedMotion = useReducedMotion();
  const labels = { text: "Metin", photo: "Fotoğraf", quote: "Alıntı", video: "Video", gif: "GIF" };
  return <div className="mt-7 space-y-5">{formats.filter(({ count }) => count > 0).map(({ type, count, percent }, index) => <div key={type}>
    <div className="mb-2 flex justify-between gap-3 text-base"><span className="font-semibold">{labels[type]}</span><span className="tabular-numbers">%{Math.round(percent)} · {number(count)}</span></div>
    <div className="h-3 overflow-hidden border border-current/35"><motion.div className="h-full origin-left bg-[#FFB088]" initial={reducedMotion ? false : { scaleX: 0 }} animate={{ scaleX: percent / 100 }} transition={{ duration: reducedMotion ? 0 : 0.65, delay: reducedMotion ? 0 : index * 0.1 }} /></div>
  </div>)}</div>;
}

function SummarySlide({ stats, username, onRestart, onExit, onPause, onResume }: StoryScreenContext) {
  const [sharing, setSharing] = useState(false);
  if (sharing) return <div className="story-share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-dialog-title">
    <div className="story-share-dialog-inner">
      <div className="flex items-center justify-between gap-3"><h2 id="share-dialog-title" className="display-type text-2xl font-bold">Paylaşım kartın</h2><button type="button" onClick={() => { setSharing(false); onResume(); }} className="story-control" aria-label="Paylaşım kartını kapat"><X size={20} aria-hidden="true" /></button></div>
      <ShareCard stats={stats} username={username} />
    </div>
  </div>;
  return <div>
    <p className="text-base font-bold">Wrapped&apos;26</p>
    <StoryTitle className="mt-3">Yılından kalanlar.</StoryTitle>
    <p className="mt-3 text-base">{summaryCopy(stats.totals.tweets)}</p>
    <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-6">
      <div><p className="text-sm">Tweet</p><p className="display-type mt-1 text-4xl font-extrabold"><StoryCounter value={stats.totals.tweets} /></p></div>
      <div><p className="text-sm">Beğeni</p><p className="display-type mt-1 text-4xl font-extrabold"><StoryCounter value={stats.totals.likes} /></p></div>
      <div><p className="text-sm">Aktif gün</p><p className="display-type mt-1 text-3xl font-extrabold">{number(stats.time.activeDays)} / {number(stats.time.elapsedDays)}</p></div>
      <div><p className="text-sm">En uzun seri</p><p className="display-type mt-1 text-3xl font-extrabold">{number(stats.time.longestStreak.days)} gün</p></div>
      <div><p className="text-sm">En aktif saat</p><p className="display-type mt-1 text-3xl font-extrabold">{stats.time.activeHour === null ? "—" : stats.time.activeHour.toString().padStart(2, "0") + ":00"}</p></div>
      <div><p className="text-sm">Konuştuğun kişi</p><p className="display-type mt-1 text-3xl font-extrabold">{number(stats.social.distinctPeople)}</p></div>
    </div>
    <div className="mt-7 flex flex-wrap gap-3">
      <button type="button" onClick={() => { onPause(); setSharing(true); }} className="min-h-12 bg-[#F1EEFF] px-4 py-3 font-bold text-[#17134A]">Yılını paylaş</button>
      <button type="button" onClick={onRestart} className="min-h-12 border-2 border-current px-4 py-3 font-bold">Baştan izle</button>
      <button type="button" onClick={onExit} className="min-h-12 bg-current px-4 py-3 font-bold text-[#17134A]">Ana sayfaya dön</button>
    </div>
  </div>;
}

export const storySlides = [
  {
    id: "opening", theme: "cobalt" as const, durationMs: 6_000,
    render: ({ stats }: StoryScreenContext) => <div className="max-w-[11ch]"><p className="display-type text-sm font-bold">Wrapped&apos;26</p><h1 className="display-type mt-5 text-[clamp(3rem,12vw,6rem)] font-extrabold leading-[0.9] tracking-[-0.07em]"><StoryWordReveal text="2026'yı paketledik." /></h1><p className="mt-6 text-xl leading-8"><StoryWordReveal text={openingCopy(stats.totals.tweets)} /></p></div>,
  },
  {
    id: "volume", theme: "nightInk" as const,
    isAvailable: (stats: WrappedStats) => stats.totals.tweets > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Hacim</p><p className="display-type mt-3 text-[clamp(4rem,20vw,8rem)] font-extrabold leading-none tracking-[-0.08em]"><StoryCounter value={stats.totals.tweets} /></p><StoryTitle className="mt-4">Tweet attın.</StoryTitle><p className="mt-5 text-lg leading-7">{volumeCopy(stats.totals.tweets)}</p><BarSegments values={[stats.totals.mainTweets, stats.totals.replies + stats.totals.selfReplies, stats.totals.retweets]} colors={["#FFB088", "#FF3D8B", "#2E3BFF"]} label={number(stats.totals.mainTweets) + " ana tweet, " + number(stats.totals.replies + stats.totals.selfReplies) + " cevap, " + number(stats.totals.retweets) + " RT"} /></div>,
  },
  {
    id: "calendar", theme: "lavenderPaper" as const,
    isAvailable: (stats: WrappedStats) => stats.time.activeDays > 0,
    render: ({ stats, archive }: StoryScreenContext) => {
      const ratio = stats.time.elapsedDays ? stats.time.activeDays / stats.time.elapsedDays : 0;
      return <div><p className="text-base font-bold">Takvim</p><StoryTitle className="mt-4">{stats.time.elapsedDays + " günün " + stats.time.activeDays + "’inde buradaydın."}</StoryTitle><p className="mt-4 text-lg leading-7">{activityCopy(ratio)}</p><p className="mt-5 text-base font-semibold">Art arda {number(stats.time.longestStreak.days)} gün tweet attın. <DateSpan span={stats.time.longestStreak} /></p><ActivityCalendar archive={archive.tweets} /></div>;
    },
  },
  {
    id: "quiet-days", theme: "fuchsia" as const,
    isAvailable: (stats: WrappedStats) => stats.time.inactiveDays > 0 || stats.time.onlyRetweetDays > 0 || stats.time.longestBreak.days > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Sessiz günler</p><StoryTitle className="mt-5">Bazen timeline&apos;dan çıktın.</StoryTitle><p className="mt-6 text-[clamp(1.5rem,6vw,2.5rem)] font-bold leading-tight">{number(stats.time.inactiveDays)} gün hiç tweet yoktu, {number(stats.time.onlyRetweetDays)} gün sadece RT attın.</p><p className="mt-5 text-lg">En uzun aran {number(stats.time.longestBreak.days)} gün. <DateSpan span={stats.time.longestBreak} /></p><p className="mt-4 text-base">{quietCopy(stats.time.inactiveDays + stats.time.onlyRetweetDays)}</p></div>,
  },
  {
    id: "hour", theme: "cobalt" as const,
    isAvailable: (stats: WrappedStats) => stats.time.activeHour !== null,
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Saat</p><p className="display-type mt-4 text-[clamp(5rem,23vw,9rem)] font-extrabold leading-none tracking-[-0.08em]">{stats.time.activeHour?.toString().padStart(2, "0")}:00</p><p className="mt-4 text-lg">En aktif saatin. {nightCopy(stats.time.nightRatio)}</p><HourBars hours={stats.time.hours} /><div className="mt-2 flex justify-between text-xs"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></div>,
  },
  {
    id: "month-weekday", theme: "peach" as const,
    isAvailable: (stats: WrappedStats) => Boolean(stats.time.activeMonth),
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Ay ve gün</p><StoryTitle className="mt-4">{(stats.time.activeMonth ?? "Bu ay") + " senin ayındı."}</StoryTitle><MonthBars months={stats.time.months} /><p className="mt-4 text-base">{monthCopy(Math.max(0, ...stats.time.months))}</p><p className="mt-5 text-xl font-bold">{stats.time.activeWeekday ? weekdayAdverbs[stats.time.activeWeekday] + " bir başkaydın." : "Her güne ayrı bir şey sığdırdın."}</p></div>,
  },
  {
    id: "love", theme: "fuchsia" as const,
    isAvailable: (stats: WrappedStats) => stats.totals.likes > 0 || stats.totals.retweetsReceived > 0,
    render: ({ stats }: StoryScreenContext) => {
      const headlineValue = stats.totals.likes > 0 ? stats.totals.likes : stats.totals.retweetsReceived;
      return <div><p className="text-base font-bold">Aldığın sevgi</p><p className="display-type mt-5 text-[clamp(3.5rem,17vw,7rem)] font-extrabold leading-none tracking-[-0.08em]"><StoryCounter value={headlineValue} /></p><StoryTitle className="mt-3">{stats.totals.likes > 0 ? "beğeni." : "RT."}</StoryTitle><p className="mt-5 text-lg">{loveCopy(stats.totals.likes)}{stats.totals.averageLikes > 0 && <> Ana tweet başına ortalama {number(Math.round(stats.totals.averageLikes))} beğeni.</>}</p>{stats.totals.likes > 0 && stats.totals.retweetsReceived > 0 && <p className="mt-4 text-base">Bir de {number(stats.totals.retweetsReceived)} RT aldın.</p>}</div>;
    },
  },
  {
    id: "top-ten", theme: "nightInk" as const, durationMs: 15_000,
    isAvailable: (stats: WrappedStats) => stats.popularity.topTweets.some(({ likes }) => likes > 0),
    render: ({ stats }: StoryScreenContext) => {
      const tweets = stats.popularity.topTweets.filter(({ likes }) => likes > 0);
      return <div><p className="text-base font-bold">En çok beğenilenler</p><StoryTitle className="mt-3">{"Top " + tweets.length + "."}</StoryTitle><p className="mt-3 text-base">{topTweetsCopy(tweets.length)}</p><TopTweetShowcase tweets={tweets} /></div>;
    },
  },
  {
    id: "words", theme: "lavenderPaper" as const,
    isAvailable: (stats: WrappedStats) => stats.topics.words.length > 0 || stats.topics.emojis.length > 0 || stats.topics.hashtags.reduce((sum, tag) => sum + tag.count, 0) >= 3,
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Kelimelerin</p><StoryTitle className="mt-4">Sende en çok bunlar vardı.</StoryTitle><p className="mt-3 text-base">{wordsCopy(stats.topics.words.length)}</p>{stats.topics.words.length > 0 && <WordCloud words={stats.topics.words} />}{stats.topics.emojis.length > 0 && <div className="mt-6 flex flex-wrap gap-3 text-4xl" aria-label="En çok kullandığın emojiler">{stats.topics.emojis.map(({ value, count }) => <span key={value} title={number(count) + " kullanım"}>{value}</span>)}</div>}{stats.topics.hashtags.reduce((sum, tag) => sum + tag.count, 0) >= 3 && <p className="mt-5 text-base font-semibold">{stats.topics.hashtags.slice(0, 5).map(({ value }) => "#" + value).join("  ")}</p>}</div>,
  },
  {
    id: "laugh", theme: "peach" as const,
    isAvailable: (stats: WrappedStats) => stats.achievements.laughTweets > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Kahkaha</p><p className="display-type mt-5 text-[clamp(4rem,20vw,8rem)] font-extrabold leading-none tracking-[-0.08em]"><StoryCounter value={stats.achievements.laughTweets} /></p><StoryTitle className="mt-3">tweet&apos;inde kahkaha attın.</StoryTitle><p className="mt-5 text-xl font-semibold">{laughCopy(stats.achievements.laughTweets)}</p></div>,
  },
  {
    id: "people", theme: "cobalt" as const,
    isAvailable: (stats: WrappedStats) => stats.social.distinctPeople > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Çevren</p><p className="display-type mt-5 text-[clamp(4rem,18vw,7rem)] font-extrabold leading-none tracking-[-0.08em]"><StoryCounter value={stats.social.distinctPeople} /></p><StoryTitle className="mt-3">farklı kişiyle konuştun.</StoryTitle><p className="mt-4 text-lg">{peopleCopy(stats.social.distinctPeople)}</p>{stats.social.repliedTo.length > 0 && <><p className="mt-5 text-base leading-6">Cevaplarının %{Math.round(stats.social.topFiveShare * 100)} kadarı {stats.social.repliedTo.length === 5 ? "şu beş kişiye" : "bu kişilere"} gitti:</p><ol className="mt-3 space-y-1 text-base font-semibold">{stats.social.repliedTo.slice(0, 5).map(({ username, count }, index) => <li key={username}><span className="mr-2 opacity-70">{index + 1}.</span>@{username} <span className="font-normal">· {number(count)} cevap</span></li>)}</ol></>}</div>,
  },
  {
    id: "formats", theme: "nightInk" as const,
    isAvailable: (stats: WrappedStats) => stats.formats.some(({ count }) => count > 0),
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Formatın</p><StoryTitle className="mt-4">Nasıl paylaştın?</StoryTitle><p className="mt-3 text-base">{formatsCopy(stats.formats.reduce((sum, format) => sum + format.count, 0))}</p><FormatList formats={stats.formats} /></div>,
  },
  {
    id: "small-wins", theme: "fuchsia" as const,
    isAvailable: (stats: WrappedStats) => (stats.popularity.mostLiked?.likes ?? 0) > 0 || (stats.popularity.mostRetweeted?.retweets ?? 0) > 0 || stats.achievements.longestFlood > 1 || (stats.achievements.likedTweets ?? 0) > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Küçük başarılar</p><StoryTitle className="mt-4">Arşivde kalan rekorlar.</StoryTitle><p className="mt-3 text-base">{winsCopy((stats.popularity.mostLiked?.likes ?? 0) + (stats.popularity.mostRetweeted?.retweets ?? 0) + stats.achievements.longestFlood + (stats.achievements.likedTweets ?? 0))}</p><TweetSnippet tweet={stats.popularity.mostLiked} label="En çok beğenilen" /><TweetSnippet tweet={stats.popularity.mostRetweeted} label="En çok RT alan" />{stats.achievements.longestFlood > 1 && <p className="mt-5 text-lg">En uzun flood&apos;un {number(stats.achievements.longestFlood)} tweet sürdü.</p>}{stats.achievements.likedTweets !== null && stats.achievements.likedTweets > 0 && <p className="mt-5 text-lg">Yaklaşık {number(stats.achievements.likedTweets)} tweet beğendin.<span className="mt-2 block text-sm leading-5 opacity-75">Arşiv beğenme tarihini tutmuyor; tweet&apos;in atıldığı tarihe göre sayıyoruz.</span></p>}</div>,
  },
  {
    id: "style", theme: "lavenderPaper" as const,
    isAvailable: (stats: WrappedStats) => stats.style.length > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Senin tarzın</p><p className="mt-3 text-base">{styleCopy(stats.style.length)}</p><div className="mt-7 space-y-5">{stats.style.slice(0, 3).map((line, index) => <p key={index + "-" + line} className="display-type text-[clamp(2rem,8vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.06em]"><StoryWordReveal text={line} /></p>)}</div></div>,
  },
  {
    id: "summary", theme: "cobalt" as const,
    isAvailable: (stats: WrappedStats) => stats.totals.tweets > 0 || stats.totals.likes > 0 || stats.time.activeDays > 0 || stats.social.distinctPeople > 0,
    render: (context: StoryScreenContext) => <SummarySlide {...context} />,
  },
];
