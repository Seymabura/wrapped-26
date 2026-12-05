"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { StoryCounter } from "./StoryCounter";
import { StoryWordReveal } from "./StoryWordReveal";
import { X } from "lucide-react";
import { ShareCard } from "./ShareCard";
import { activityCopy, formatsCopy, laughCopy, loveCopy, monthCopy, nightCopy, openingCopy, quietCopy, styleCopy, summaryCopy, topTweetsCopy, volumeCopy, winsCopy } from "../../lib/copy";
import type { ArchiveTweet, RankedTweet, WrappedStats } from "../../lib/types";
import type { StoryScreenContext } from "./types";

const number = (value: number) => value.toLocaleString("tr-TR");
const months = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const monthNames = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const weekdayAdverbs: Record<string, string> = { Pazartesi: "Pazartesileri", Salı: "Salıları", Çarşamba: "Çarşambaları", Perşembe: "Perşembeleri", Cuma: "Cumaları", Cumartesi: "Cumartesileri", Pazar: "Pazarları" };

function StoryTitle({ children, className = "" }: { children: string | number; className?: string }) {
  return <h2 className={"story-title max-w-[22ch] text-[clamp(1.75rem,6vw,2.25rem)] font-semibold leading-[1.12] tracking-[-0.035em] " + className}><StoryWordReveal text={String(children)} /></h2>;
}

function ActivityCalendar({ archive }: { archive: ArchiveTweet[] }) {
  const formatter = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" });
  const yearFormatter = new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", year: "numeric" });
  const tweetDays = new Set(archive.filter((tweet) => !tweet.isRetweet).flatMap((tweet) => {
    const date = new Date(tweet.createdAt);
    return Number.isNaN(date.getTime()) || yearFormatter.format(date) !== "2026" ? [] : [formatter.format(date)];
  }));
  const days = Array.from({ length: 365 }, (_, index) => new Date(Date.UTC(2026, 0, index + 1)).toISOString().slice(0, 10));
  const retweetDays = new Set(archive.filter((tweet) => tweet.isRetweet).flatMap((tweet) => {
    const date = new Date(tweet.createdAt);
    return Number.isNaN(date.getTime()) || yearFormatter.format(date) !== "2026" ? [] : [formatter.format(date)];
  }));
  return <div className="mt-6 grid grid-flow-col grid-rows-7 gap-[3px]" role="img" aria-label={tweetDays.size + " tweet atılan gün, 2026 takviminde"}>
    {days.map((day, index) => <span key={day} title={day + (tweetDays.has(day) ? " · tweet" : retweetDays.has(day) ? " · yalnızca RT" : " · boş")} className="aspect-square w-full rounded-full calendar-dot" style={{ animationDelay: `${index * 3}ms`, backgroundColor: tweetDays.has(day) ? "var(--story-accent)" : "transparent", borderColor: tweetDays.has(day) ? "transparent" : retweetDays.has(day) ? "color-mix(in srgb, var(--story-accent) 55%, transparent)" : "color-mix(in srgb, currentColor 28%, transparent)", opacity: tweetDays.has(day) ? 1 : retweetDays.has(day) ? 0.5 : 1 }} />)}
  </div>;
}

function HourDial({ hours, activeHour }: { hours: number[]; activeHour: number }) {
  const reducedMotion = useReducedMotion();
  const max = Math.max(1, ...hours);
  return <div className="mx-auto mt-7 aspect-square w-full max-w-[260px]" role="img" aria-label="24 saatlik tweet kadranı">
    <svg viewBox="0 0 220 220" className="h-full w-full overflow-visible" aria-hidden="true">
      {hours.map((value, hour) => {
        const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
        const inner = 74, outer = 78 + value / max * 25;
        const x1 = 110 + Math.cos(angle) * inner, y1 = 110 + Math.sin(angle) * inner;
        const x2 = 110 + Math.cos(angle) * outer, y2 = 110 + Math.sin(angle) * outer;
        return <motion.line key={hour} x1={x1} y1={y1} x2={x2} y2={y2} stroke={hour === activeHour ? "var(--story-accent)" : "currentColor"} strokeWidth={hour === activeHour ? 3 : 1.5} strokeLinecap="round" initial={reducedMotion ? false : { opacity: 0, pathLength: 0 }} animate={{ opacity: hour === activeHour ? 1 : 0.62, pathLength: 1 }} transition={{ duration: reducedMotion ? 0 : 0.5, delay: reducedMotion ? 0 : hour * 0.012 }} />;
      })}
      <circle cx="110" cy="110" r="67" fill="none" stroke="currentColor" strokeOpacity=".15" />
      <text x="110" y="106" textAnchor="middle" className="dial-time">{activeHour.toString().padStart(2, "0")}:00</text>
      <text x="110" y="126" textAnchor="middle" className="dial-caption">EN AKTİF SAAT</text>
    </svg>
  </div>;
}

function MonthCircles({ months: counts, activeMonth }: { months: number[]; activeMonth: string | null }) {
  const reducedMotion = useReducedMotion();
  const max = Math.max(1, ...counts);
  return <div className="mt-8">
    <div className="flex items-end justify-between gap-1" role="img" aria-label="Aylara göre tweet sayıları">
      {counts.map((value, index) => {
        const active = monthNames[index] === activeMonth;
        const diameter = 10 + (value / max) * 22;
        return <div key={index} className="flex min-w-0 flex-1 flex-col items-center gap-2" title={monthNames[index] + " · " + number(value) + " tweet"}>
          <motion.span className="month-dot block rounded-full" style={{ width: diameter, height: diameter, backgroundColor: active ? "var(--story-accent)" : "color-mix(in srgb, var(--story-accent) 25%, transparent)" }} initial={reducedMotion ? false : { scale: 0.35, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 0.45, delay: reducedMotion ? 0 : index * 0.025 }} />
          <span className="text-[10px] leading-none">{months[index]}</span>
        </div>;
      })}
    </div>
    <p className="mt-6 text-sm leading-5">{counts.map((value) => value).filter((value) => value > 0).length} ay · {number(counts.reduce((sum, count) => sum + count, 0))} tweet</p>
  </div>;
}

function TopTweetShowcase({ tweets }: { tweets: RankedTweet[] }) {
  const excerpt = (text: string) => {
    const parts = typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter("tr", { granularity: "grapheme" }).segment(text), ({ segment }) => segment) : Array.from(text);
    return parts.length > 160 ? parts.slice(0, 160).join("").trimEnd() + "…" : text;
  };
  return <ol className="story-manual-scroll mt-5 space-y-0 overflow-y-auto pr-1" aria-label="En çok beğenilen 10 tweet">
    {tweets.slice(0, 10).map((tweet, index) => <li key={tweet.id} className="tweet-rank-row grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 border-t border-current/15 py-3" style={{ animationDelay: `${index * 50}ms` }}>
      <span className="font-serif text-xl tabular-nums opacity-60">{index + 1}</span>
      <div className="min-w-0"><p className="tweet-excerpt text-sm leading-5">{excerpt(tweet.text)}</p><p className="mt-1.5 text-xs tabular-nums opacity-70">{number(tweet.likes)} beğeni</p></div>
    </li>)}
  </ol>;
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
  return <ol className="mt-5 space-y-1" aria-label="En sık kullandığın kelimeler">
    {visible.map(({ value, count }, index) => {
      const ratio = count / max;
      const size = 1 + ratio * 0.55;
      return <li key={value} className="flex items-baseline gap-3 border-b border-current/10 py-1.5"><span className="w-6 shrink-0 text-xs tabular-nums opacity-55">{String(index + 1).padStart(2, "0")}</span><span className="font-medium leading-6" style={{ fontSize: `clamp(1rem, ${size}rem, 1.55rem)` }}>{value}</span><span className="ml-auto text-xs tabular-nums opacity-65">{number(count)}</span></li>;
    })}
  </ol>;
}

function FormatList({ formats }: { formats: WrappedStats["formats"] }) {
  const labels = { text: "Metin", photo: "Fotoğraf", quote: "Alıntı", video: "Video", gif: "GIF" };
  const colors = { text: "#2A3BD8", photo: "#E8578A", quote: "#F4A672", video: "#8FCFB4", gif: "#A2A2C4" };
  const visible = formats.filter(({ count }) => count > 0);
  return <div className="mt-7">
    <div className="format-strip flex h-5 overflow-hidden rounded-full" role="img" aria-label={visible.map(({ type, percent }) => `${labels[type]} ${Math.round(percent)}%`).join(", ")}>
      {visible.map(({ type, percent }) => <span key={type} style={{ width: `${percent}%`, backgroundColor: colors[type] }} />)}
    </div>
    <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">{visible.map(({ type, percent }) => <li key={type} className="flex items-center gap-2 text-sm"><span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: colors[type] }} /><span>{labels[type]}</span><span className="ml-auto tabular-nums opacity-70">%{Math.round(percent)}</span></li>)}</ul>
  </div>;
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
      <div><p className="text-xs">Tweet</p><p className="serif-type mt-1 text-3xl"><StoryCounter value={stats.totals.tweets} /></p></div>
      <div><p className="text-xs">Beğeni</p><p className="serif-type mt-1 text-3xl"><StoryCounter value={stats.totals.likes} /></p></div>
      <div><p className="text-xs">Aktif gün</p><p className="serif-type mt-1 text-2xl">{number(stats.time.activeDays)} / {number(stats.time.elapsedDays)}</p></div>
      <div><p className="text-xs">En uzun seri</p><p className="serif-type mt-1 text-2xl">{number(stats.time.longestStreak.days)} gün</p></div>
      <div><p className="text-xs">En aktif saat</p><p className="serif-type mt-1 text-2xl">{stats.time.activeHour === null ? "—" : stats.time.activeHour.toString().padStart(2, "0") + ":00"}</p></div>
      <div><p className="text-xs">Yanıt verilen kişi</p><p className="serif-type mt-1 text-2xl">{number(stats.social.distinctPeople)}</p></div>
    </div>
    <div className="mt-7 flex flex-wrap gap-3">
      <button type="button" onClick={() => { onPause(); setSharing(true); }} className="min-h-12 rounded-full bg-[#E9E6F5] px-5 py-3 text-sm font-medium text-[#0E1030]">Yılını paylaş</button>
      <button type="button" onClick={onRestart} className="min-h-12 rounded-full border border-current/30 px-5 py-3 text-sm font-medium">Baştan izle</button>
      <button type="button" onClick={onExit} className="min-h-12 rounded-full bg-[#0E1030] px-5 py-3 text-sm font-medium text-[#E9E6F5]">Ana sayfaya dön</button>
    </div>
  </div>;
}

export const storySlides = [
  {
    id: "opening", theme: "cobalt" as const, durationMs: 6_000,
    render: ({ stats }: StoryScreenContext) => <div className="max-w-[30ch]"><p className="story-kicker">Wrapped&apos;26 · 2026</p><h1 className="display-type mt-4 text-[clamp(1.75rem,6vw,2.25rem)] font-semibold leading-[1.12] tracking-[-0.035em]"><StoryWordReveal text="Bir yılın izleri." /></h1><p className="mt-3 max-w-[42ch] text-base leading-6"><StoryWordReveal text={openingCopy(stats.totals.tweets)} /></p></div>,
  },
  {
    id: "volume", theme: "nightInk" as const,
    isAvailable: (stats: WrappedStats) => stats.totals.tweets > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="story-kicker">Yılın toplamı</p><p className="story-number mt-3"><StoryCounter value={stats.totals.tweets} /></p><StoryTitle className="mt-2">Tweet attın.</StoryTitle><p className="mt-4 text-base leading-6">{volumeCopy(stats.totals.tweets)}</p><dl className="mt-6 grid grid-cols-3 gap-3 border-t border-current/15 pt-4">{[["Tweet", stats.totals.mainTweets], ["Yanıt", stats.totals.replies + stats.totals.selfReplies], ["RT", stats.totals.retweets]].map(([label, value]) => <div key={String(label)}><dt className="text-xs opacity-70">{label}</dt><dd className="serif-type mt-1 text-2xl tabular-nums">{number(Number(value))}</dd></div>)}</dl></div>,
  },
  {
    id: "calendar", theme: "lavenderPaper" as const,
    isAvailable: (stats: WrappedStats) => stats.time.activeDays > 0,
    render: ({ stats, archive }: StoryScreenContext) => {
      const ratio = stats.time.elapsedDays ? stats.time.activeDays / stats.time.elapsedDays : 0;
      return <div><p className="story-kicker">Takvim</p><StoryTitle className="mt-3">{`${number(stats.time.activeDays)} günde yazdın.`}</StoryTitle><p className="mt-3 text-sm leading-5">{activityCopy(ratio)}</p><ActivityCalendar archive={archive.tweets} /><p className="mt-4 text-sm">En uzun seri · {number(stats.time.longestStreak.days)} gün</p></div>;
    },
  },
  {
    id: "quiet-days", theme: "fuchsia" as const,
    isAvailable: (stats: WrappedStats) => stats.time.inactiveDays > 0 || stats.time.onlyRetweetDays > 0 || stats.time.longestBreak.days > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="story-kicker">Sessiz günler</p><StoryTitle className="mt-3">Arada durup nefes aldın.</StoryTitle><p className="mt-5 text-base leading-6">{number(stats.time.inactiveDays)} gün tweet yoktu. {number(stats.time.onlyRetweetDays)} gün yalnızca RT attın.</p><p className="mt-4 text-base">En uzun ara · {number(stats.time.longestBreak.days)} gün</p><p className="mt-3 text-sm">{quietCopy(stats.time.inactiveDays + stats.time.onlyRetweetDays)}</p></div>,
  },
  {
    id: "hour", theme: "cobalt" as const,
    isAvailable: (stats: WrappedStats) => stats.time.activeHour !== null,
    render: ({ stats }: StoryScreenContext) => <div><p className="story-kicker">Saatler</p><StoryTitle className="mt-2">Yazıların günün hangi vaktinde?</StoryTitle><HourDial hours={stats.time.hours} activeHour={stats.time.activeHour!} /><p className="mx-auto max-w-[34ch] text-center text-sm leading-5">{nightCopy(stats.time.nightRatio)}</p></div>,
  },
  {
    id: "month-weekday", theme: "peach" as const,
    isAvailable: (stats: WrappedStats) => Boolean(stats.time.activeMonth),
    render: ({ stats }: StoryScreenContext) => <div><p className="story-kicker">Aylar</p><StoryTitle className="mt-3">{`En hareketli ayın ${stats.time.activeMonth ?? "belli"}.`}</StoryTitle><MonthCircles months={stats.time.months} activeMonth={stats.time.activeMonth} /><p className="mt-4 text-sm">{monthCopy(Math.max(0, ...stats.time.months))}</p><p className="mt-4 text-sm">{stats.time.activeWeekday ? weekdayAdverbs[stats.time.activeWeekday] + " daha çok yazdın." : "Her güne ayrı bir şey sığdırdın."}</p></div>,
  },
  {
    id: "love", theme: "fuchsia" as const,
    isAvailable: (stats: WrappedStats) => stats.totals.likes > 0 || stats.totals.retweetsReceived > 0,
    render: ({ stats }: StoryScreenContext) => {
      const headlineValue = stats.totals.likes > 0 ? stats.totals.likes : stats.totals.retweetsReceived;
      return <div><p className="story-kicker">Etkileşim</p><p className="story-number mt-3"><StoryCounter value={headlineValue} /></p><StoryTitle className="mt-2">{stats.totals.likes > 0 ? "beğeni." : "RT."}</StoryTitle><p className="mt-4 text-base leading-6">{loveCopy(stats.totals.likes)}{stats.totals.averageLikes > 0 && <> Tweet başına ortalama {number(Math.round(stats.totals.averageLikes))} beğeni.</>}</p>{stats.totals.likes > 0 && stats.totals.retweetsReceived > 0 && <p className="mt-3 text-sm">Ayrıca {number(stats.totals.retweetsReceived)} RT aldın.</p>}</div>;
    },
  },
  {
    id: "top-ten", theme: "nightInk" as const, manualAdvance: true,
    isAvailable: (stats: WrappedStats) => stats.popularity.topTweets.some(({ likes }) => likes > 0),
    render: ({ stats }: StoryScreenContext) => {
      const tweets = stats.popularity.topTweets.slice(0, 10);
      return <div><p className="story-kicker">En çok beğeni alanlar</p><StoryTitle className="mt-2">{`İlk ${tweets.length} tweetin.`}</StoryTitle><p className="mt-2 text-sm">{topTweetsCopy(tweets.length)}</p><TopTweetShowcase tweets={tweets} /></div>;
    },
  },
  {
    id: "words", theme: "lavenderPaper" as const,
    isAvailable: (stats: WrappedStats) => stats.topics.words.length > 0 || stats.topics.emojis.length > 0 || stats.topics.hashtags.reduce((sum, tag) => sum + tag.count, 0) >= 3,
    render: ({ stats }: StoryScreenContext) => <div><p className="story-kicker">Kelimelerin</p><StoryTitle className="mt-3">Sık kullandıkların.</StoryTitle><WordCloud words={stats.topics.words} />{stats.topics.emojis.length > 0 && <div className="mt-5 flex flex-wrap gap-3 text-2xl" aria-label="En çok kullandığın emojiler">{stats.topics.emojis.map(({ value, count }) => <span key={value} title={number(count) + " kullanım"}>{value}</span>)}</div>}{stats.topics.hashtags.reduce((sum, tag) => sum + tag.count, 0) >= 3 && <p className="mt-4 text-sm font-semibold">{stats.topics.hashtags.slice(0, 5).map(({ value }) => "#" + value).join("  ")}</p>}</div>,
  },
  {
    id: "laugh", theme: "peach" as const,
    isAvailable: (stats: WrappedStats) => stats.achievements.laughTweets > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="story-kicker">Kahkaha</p><p className="story-number mt-3"><StoryCounter value={stats.achievements.laughTweets} /></p><StoryTitle className="mt-2">tweetinde kahkaha attın.</StoryTitle><p className="mt-4 text-base">{laughCopy(stats.achievements.laughTweets)}</p></div>,
  },
  {
    id: "people", theme: "cobalt" as const,
    isAvailable: (stats: WrappedStats) => stats.social.distinctPeople > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="story-kicker">Kişiler</p><StoryTitle className="mt-3">{`${number(stats.social.distinctPeople)} farklı kişiye yanıt verdin.`}</StoryTitle>{stats.social.repliedTo.length > 0 && <><p className="mt-3 text-sm">Yanıtlarının yüzde {Math.round(stats.social.topTenShare * 100)}&apos;i bu 10 kişiye gitti.</p><ol className="mt-4 space-y-0">{stats.social.repliedTo.map(({ username, count }) => <li key={username} className="flex items-center gap-3 border-t border-current/15 py-2"><span className="grid size-8 shrink-0 place-items-center rounded-full border border-current/25 text-xs font-semibold">{username.slice(0, 1).toLocaleUpperCase("tr-TR")}</span><span className="min-w-0 flex-1 truncate text-sm">@{username}</span><span className="text-xs tabular-nums opacity-70">{number(count)} yanıt</span></li>)}</ol></>}</div>,
  },
  {
    id: "formats", theme: "nightInk" as const,
    isAvailable: (stats: WrappedStats) => stats.formats.some(({ count }) => count > 0),
    render: ({ stats }: StoryScreenContext) => <div><p className="story-kicker">Format</p><StoryTitle className="mt-3">Nasıl paylaştın?</StoryTitle><p className="mt-2 text-sm">{formatsCopy(stats.formats.reduce((sum, format) => sum + format.count, 0))}</p><FormatList formats={stats.formats} /></div>,
  },
  {
    id: "small-wins", theme: "fuchsia" as const,
    isAvailable: (stats: WrappedStats) => (stats.popularity.mostLiked?.likes ?? 0) > 0 || (stats.popularity.mostRetweeted?.retweets ?? 0) > 0 || stats.achievements.longestFlood > 1 || (stats.achievements.likedTweets ?? 0) > 0,
    render: ({ stats }: StoryScreenContext) => <div><p className="text-base font-bold">Küçük başarılar</p><StoryTitle className="mt-4">Arşivde kalan rekorlar.</StoryTitle><p className="mt-3 text-base">{winsCopy((stats.popularity.mostLiked?.likes ?? 0) + (stats.popularity.mostRetweeted?.retweets ?? 0) + stats.achievements.longestFlood + (stats.achievements.likedTweets ?? 0))}</p><TweetSnippet tweet={stats.popularity.mostLiked} label="En çok beğenilen" /><TweetSnippet tweet={stats.popularity.mostRetweeted} label="En çok RT alan" />{stats.achievements.longestFlood > 1 && <p className="mt-5 text-lg">En uzun flood&apos;un {number(stats.achievements.longestFlood)} tweet sürdü.</p>}{stats.achievements.likedTweets !== null && stats.achievements.likedTweets > 0 && <p className="mt-5 text-lg">Yaklaşık {number(stats.achievements.likedTweets)} tweet beğendin.<span className="mt-2 block text-sm leading-5 opacity-75">Arşiv beğenme tarihini tutmuyor; tweet&apos;in atıldığı tarihe göre sayıyoruz.</span></p>}</div>,
  },
  {
    id: "style", theme: "lavenderPaper" as const,
    isAvailable: (stats: WrappedStats) => stats.style.length > 0,
      render: ({ stats }: StoryScreenContext) => <div><p className="story-kicker">Yazı dilin</p><p className="mt-3 text-sm">{styleCopy(stats.style.length)}</p><div className="mt-4 space-y-2">{stats.style.slice(0, 2).map((line, index) => <p key={index + "-" + line} className="display-type text-[clamp(1.05rem,4.2vw,1.35rem)] font-medium leading-[1.2] tracking-[-0.025em]">{line}</p>)}</div></div>,
  },
  {
    id: "summary", theme: "cobalt" as const,
    isAvailable: (stats: WrappedStats) => stats.totals.tweets > 0 || stats.totals.likes > 0 || stats.time.activeDays > 0 || stats.social.distinctPeople > 0,
    render: (context: StoryScreenContext) => <SummarySlide {...context} />,
  },
];
