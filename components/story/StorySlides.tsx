"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { X } from "lucide-react";
import { StoryCounter } from "./StoryCounter";
import { StoryWordReveal } from "./StoryWordReveal";
import { ShareCard } from "./ShareCard";
import { activityCopy, nightCopy } from "../../lib/copy";
import type { ArchiveTweet, WrappedStats } from "../../lib/types";
import type { StoryScreenContext } from "./types";

const number = (value: number) => value.toLocaleString("tr-TR");
const percent = (value: number) => "%" + Math.round(value * 100);
const shortMonths = ["O", "Ş", "M", "N", "M", "H", "T", "A", "E", "E", "K", "A"];
const monthNames = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const monthOf = (date: string) => {
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? null : Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Istanbul", month: "numeric" }).format(d)) - 1;
};
const excerpt = (text: string, max = 140) => {
  const clean = text.replace(/^(?:@\w+\s*)+/, "").replace(/https?:\/\/\S+/g, "").trim();
  const parts = Array.from(clean);
  return parts.length > max ? parts.slice(0, max).join("").trimEnd() + "…" : clean;
};

function Title({ children, className = "" }: { children: string; className?: string }) {
  return <h2 className={"story-title " + className}><StoryWordReveal text={children} /></h2>;
}

function Kicker({ children }: { children: string }) {
  return <p className="story-kicker">{children}</p>;
}

function Rows({ children, label }: { children: React.ReactNode; label: string }) {
  return <ol className="mt-6" aria-label={label}>{children}</ol>;
}

function Row({ index, title, meta, side, delay = 0, highlight = false }: { index: number; title: React.ReactNode; meta?: React.ReactNode; side?: React.ReactNode; delay?: number; highlight?: boolean }) {
  const reducedMotion = useReducedMotion();
  return <motion.li className="rank-row" initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: reducedMotion ? 0 : 0.25 + delay * 0.08, ease: [0.2, 0.8, 0.2, 1] }}>
    <span className="rank-num">{index}</span>
    <div className="min-w-0"><p className="rank-title" style={highlight ? { color: "var(--story-accent)" } : undefined}>{title}</p>{meta && <p className="rank-meta">{meta}</p>}</div>
    {side ? <span className="text-sm tabular-nums" style={{ color: highlight ? "var(--story-accent)" : "var(--story-muted)" }}>{side}</span> : <span />}
  </motion.li>;
}

function ActivityCalendar({ archive }: { archive: ArchiveTweet[] }) {
  const formatter = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" });
  const dayOf = (tweet: ArchiveTweet) => { const d = new Date(tweet.createdAt); return Number.isNaN(d.getTime()) ? "" : formatter.format(d); };
  const tweetDays = new Set(archive.filter((t) => !t.isRetweet).map(dayOf));
  const days = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10));
  return <div className="mt-7 grid grid-flow-col grid-rows-7 gap-[3px]" role="img" aria-label={`${tweetDays.size} gün tweet atıldı`}>
    {days.map((day, i) => <span key={day} className="calendar-dot aspect-square w-full rounded-full" style={{ animationDelay: `${i * 2}ms`, borderColor: "transparent", backgroundColor: tweetDays.has(day) ? "var(--story-accent)" : "color-mix(in srgb, currentColor 12%, transparent)" }} />)}
  </div>;
}

function HourDial({ hours, activeHour }: { hours: number[]; activeHour: number }) {
  const reducedMotion = useReducedMotion();
  const max = Math.max(1, ...hours);
  return <div className="mx-auto mt-6 aspect-square w-full max-w-[250px]" role="img" aria-label={`En çok saat ${activeHour}:00 civarında yazdın`}>
    <svg viewBox="0 0 220 220" className="h-full w-full overflow-visible" aria-hidden="true">
      {hours.map((value, hour) => {
        const a = (hour / 24) * Math.PI * 2 - Math.PI / 2, r1 = 70, r2 = 74 + (value / max) * 32;
        return <motion.line key={hour} x1={110 + Math.cos(a) * r1} y1={110 + Math.sin(a) * r1} x2={110 + Math.cos(a) * r2} y2={110 + Math.sin(a) * r2} stroke={hour === activeHour ? "var(--story-accent)" : "currentColor"} strokeWidth={hour === activeHour ? 5 : 3} strokeLinecap="round" initial={reducedMotion ? false : { opacity: 0, pathLength: 0 }} animate={{ opacity: hour === activeHour ? 1 : 0.35, pathLength: 1 }} transition={{ duration: 0.5, delay: reducedMotion ? 0 : hour * 0.015 }} />;
      })}
      <text x="110" y="118" textAnchor="middle" className="dial-time">{String(activeHour).padStart(2, "0")}:00</text>
    </svg>
  </div>;
}

function MonthDots({ counts, top, low }: { counts: number[]; top: number; low: number }) {
  const reducedMotion = useReducedMotion();
  const max = Math.max(1, ...counts);
  return <div className="mt-8 flex items-end justify-between gap-1" role="img" aria-label="Aylara göre tweet sayıları">
    {counts.map((value, i) => {
      const size = 8 + Math.sqrt(value / max) * 26;
      return <div key={i} className="flex flex-1 flex-col items-center gap-2">
        <motion.span className="block rounded-full" style={{ width: size, height: size, backgroundColor: i === top ? "var(--story-accent)" : i === low ? "transparent" : "color-mix(in srgb, currentColor 22%, transparent)", border: i === low ? "1.5px solid currentColor" : undefined }} initial={reducedMotion ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 18, delay: reducedMotion ? 0 : 0.2 + i * 0.04 }} />
        <span className="text-[11px]" style={{ fontWeight: i === top || i === low ? 700 : 400 }}>{shortMonths[i]}</span>
      </div>;
    })}
  </div>;
}

function SummarySlide({ stats, username, onRestart, onPause, onResume }: StoryScreenContext) {
  const [sharing, setSharing] = useState(false);
  const reducedMotion = useReducedMotion();
  const posterVariants = { hidden: {}, show: { transition: { staggerChildren: reducedMotion ? 0 : 0.06 } } };
  const itemVariants = { hidden: { opacity: 0, y: reducedMotion ? 0 : 12 }, show: { opacity: 1, y: 0, transition: { duration: reducedMotion ? 0 : 0.35, ease: "easeOut" as const } } };
  const topics = stats.mood.topics.slice(0, 5);
  const people = stats.social.repliedTo.slice(0, 5);
  if (sharing) return <div className="story-share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-dialog-title">
    <div className="story-share-dialog-inner">
      <div className="flex items-center justify-between gap-3"><h2 id="share-dialog-title" className="display-type text-2xl">Paylaşım kartın</h2><button type="button" onClick={() => { setSharing(false); onResume(); }} className="story-control" aria-label="Paylaşım kartını kapat"><X size={20} aria-hidden="true" /></button></div>
      <ShareCard stats={stats} username={username} />
    </div>
  </div>;
  const ranked = (items: Array<{ label: string }>) => <motion.ol variants={posterVariants} className="mt-2 space-y-0.5">{items.length ? items.map((item, index) => <motion.li variants={itemVariants} key={item.label} className="rank-row summary-rank-row"><span className="rank-num">{index + 1}</span><span className="rank-title truncate">{item.label}</span></motion.li>) : <motion.li variants={itemVariants} className="rank-title text-sm opacity-60">—</motion.li>}</motion.ol>;
  const bestHour = stats.time.activeHour === null ? "—" : `${String(stats.time.activeHour).padStart(2, "0")}:00`;
  return <motion.div className="summary-poster relative z-10 flex h-full min-h-0 w-full flex-col justify-between" variants={posterVariants} initial={reducedMotion ? false : "hidden"} animate="show">
    <motion.header variants={itemVariants} className="flex items-center justify-between gap-2">
      <p className="wordmark text-base tracking-[.035em]">Wrapped&apos;26</p>
      <p className="max-w-[48%] truncate text-xs" style={{ color: "var(--story-muted)" }}>{username ? "@" + username.replace(/^@/, "") : "2026"}</p>
    </motion.header>
    <motion.h2 variants={itemVariants} className="story-title text-[clamp(1.8rem,7vw,2.4rem)]">Senin yılın.</motion.h2>
    <motion.div variants={posterVariants} className="grid grid-cols-2 gap-3">
      <motion.div variants={itemVariants} className="min-w-0"><p className="serif-type summary-number truncate">{number(stats.totals.tweets)}</p><p className="text-xs" style={{ color: "var(--story-muted)" }}>tweet</p></motion.div>
      <motion.div variants={itemVariants} className="min-w-0"><p className="serif-type summary-number truncate">{number(stats.totals.likes)}</p><p className="text-xs" style={{ color: "var(--story-muted)" }}>beğeni</p></motion.div>
    </motion.div>
    <motion.div variants={posterVariants} className="grid grid-cols-2 gap-3">
      <motion.section variants={itemVariants} className="min-w-0" aria-label="En çok konuştukların"><h3 className="summary-label">En çok konuştukların</h3>{ranked(topics.map((topic) => ({ label: topic.label })))}</motion.section>
      <motion.section variants={itemVariants} className="min-w-0" aria-label="En çok yanıt verdiklerin"><h3 className="summary-label">En çok yanıt verdiklerin</h3>{ranked(people.map((person) => ({ label: "@" + person.username })))}</motion.section>
    </motion.div>
    <motion.dl variants={posterVariants} className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-current/20 pt-3">
      {[["En yoğun saat", bestHour], ["En hareketli ay", stats.time.activeMonth ?? "—"], ["Gece tweet'i", percent(stats.time.nightRatio)], ["En uzun seri", `${number(stats.time.longestStreak.days)} gün`]].map(([label, value]) => <motion.div variants={itemVariants} key={label}><dt className="summary-label">{label}</dt><dd className="summary-value">{value}</dd></motion.div>)}
    </motion.dl>
    <motion.div variants={posterVariants} className="flex gap-2">
      <button type="button" onClick={() => { onPause(); setSharing(true); }} className="min-h-11 flex-1 rounded-full bg-[#FCE6EE] px-3 text-sm font-semibold text-[#2B1420]">Yılını paylaş</button>
      <button type="button" onClick={onRestart} className="min-h-11 flex-1 rounded-full border border-current/35 px-3 text-sm font-semibold">Baştan izle</button>
    </motion.div>
  </motion.div>;
}

export const storySlides = [
  {
    id: "opening", theme: "blushTop" as const, durationMs: 5_000,
    render: ({ username }: StoryScreenContext) => <div className="pt-24">
      <p className="story-kicker">{username ? "@" + username : "2026"}</p>
      <h1 className="mt-2 text-[clamp(3.6rem,17vw,6.2rem)] font-bold leading-[.86] tracking-[-0.025em]" style={{ fontVariationSettings: '"wdth" 75' }}><StoryWordReveal text="Wrapped'26" /></h1>
      <p className="mt-5 max-w-[24ch] text-xl leading-snug">Bir yılın tweet&apos;leri, tek hikâyede.</p>
    </div>,
  },
  {
    id: "volume", theme: "stone" as const,
    isAvailable: (s: WrappedStats) => s.totals.tweets > 0,
    render: ({ stats }: StoryScreenContext) => <div>
      <Kicker>Bu yıl</Kicker>
      <p className="story-number mt-3"><StoryCounter value={stats.totals.tweets} /></p>
      <Title className="mt-3">tweet attın.</Title>
      <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-current/15 pt-4">
        {([["Tweet", stats.totals.mainTweets], ["Yanıt", stats.totals.replies + stats.totals.selfReplies], ["RT", stats.totals.retweets]] as const).map(([k, v]) => <div key={k}><dt className="text-sm" style={{ color: "var(--story-muted)" }}>{k}</dt><dd className="serif-type mt-1 text-3xl">{number(v)}</dd></div>)}
      </dl>
    </div>,
  },
  {
    id: "calendar", theme: "stoneLow" as const,
    isAvailable: (s: WrappedStats) => s.time.activeDays > 0,
    render: ({ stats, archive }: StoryScreenContext) => <div>
      <Kicker>Takvim</Kicker>
      <Title className="mt-2">{`Yılın ${number(stats.time.activeDays)} gününde yazdın.`}</Title>
      <p className="mt-3 text-base" style={{ color: "var(--story-muted)" }}>{activityCopy(stats.time.elapsedDays ? stats.time.activeDays / stats.time.elapsedDays : 0)}</p>
      <ActivityCalendar archive={archive.tweets} />
      <p className="mt-5 text-base">En uzun seri <b>{number(stats.time.longestStreak.days)} gün</b></p>
    </div>,
  },
  {
    id: "quiet-days", theme: "blush" as const,
    isAvailable: (s: WrappedStats) => s.time.inactiveDays > 0 || s.time.onlyRetweetDays > 0,
    render: ({ stats }: StoryScreenContext) => <div>
      <Kicker>Sessiz günler</Kicker>
      <p className="story-number mt-3"><StoryCounter value={stats.time.inactiveDays + stats.time.onlyRetweetDays} /></p>
      <Title className="mt-3">gün sessizdin.</Title>
      <Rows label="Sessiz günlerin ayrıntısı">
        <Row index={stats.time.inactiveDays} title="gün hiç yazmadın" delay={0} />
        <Row index={stats.time.onlyRetweetDays} title="gün sadece RT attın" delay={1} />
        {stats.time.longestBreak.days > 0 && <Row index={stats.time.longestBreak.days} title="gün süren en uzun aran" delay={2} />}
      </Rows>
    </div>,
  },
  {
    id: "hour", theme: "peach" as const,
    isAvailable: (s: WrappedStats) => s.time.activeHour !== null,
    render: ({ stats }: StoryScreenContext) => <div>
      <Kicker>Saatler</Kicker>
      <Title className="mt-2">{`En çok ${[...stats.time.dayParts].sort((a, b) => b.count - a.count)[0]?.adverb} yazdın.`}</Title>
      <p className="mt-2 text-sm" style={{ color: "var(--story-muted)" }}>En yoğun saatin {String(stats.time.activeHour).padStart(2, "0")}:00.</p>
      <HourDial hours={stats.time.hours} activeHour={stats.time.activeHour!} />
      <Rows label="Günün saat dilimlerine göre tweet sayıları">
        {[...stats.time.dayParts].sort((a, b) => b.count - a.count).map((part, i) => <Row key={part.label} index={i + 1} delay={i} title={part.label} meta={`${number(part.count)} tweet`} side={percent(part.percent)} highlight={i === 0} />)}
      </Rows>
      <p className="mx-auto max-w-[32ch] text-center text-base">{nightCopy(stats.time.nightRatio)} Tweet&apos;lerinin <b>{percent(stats.time.nightRatio)}</b>&apos;i gece 00–05 arası.</p>
    </div>,
  },
  {
    id: "months", theme: "blushTop" as const,
    isAvailable: (s: WrappedStats) => Boolean(s.time.activeMonth),
    render: ({ stats }: StoryScreenContext) => {
      const counts = stats.time.months;
      const top = counts.indexOf(Math.max(...counts));
      const active = counts.map((v, i) => [v, i]).filter(([v]) => v > 0);
      const low = active.reduce((a, b) => (b[0] < a[0] ? b : a), active[0] ?? [0, top])[1];
      return <div className="pt-16">
        <Kicker>Aylar</Kicker>
        <Title className="mt-2">{`En hareketli ayın ${monthNames[top]}.`}</Title>
        <p className="mt-3 text-base" style={{ color: "var(--story-muted)" }}>{number(counts[top])} tweet. En sessiz ayın {monthNames[low]}, {number(counts[low])} tweet.</p>
        <MonthDots counts={counts} top={top} low={low} />
      </div>;
    },
  },
  {
    id: "likes", theme: "stone" as const,
    isAvailable: (s: WrappedStats) => s.totals.likes > 0,
    render: ({ stats }: StoryScreenContext) => <div>
      <Kicker>Etkileşim</Kicker>
      <p className="story-number mt-3"><StoryCounter value={stats.totals.likes} /></p>
      <Title className="mt-3">beğeni topladın.</Title>
      <p className="mt-4 text-base" style={{ color: "var(--story-muted)" }}>Tweet başına ortalama {number(Math.round(stats.totals.averageLikes))} beğeni{stats.totals.retweetsReceived > 0 ? `, toplam ${number(stats.totals.retweetsReceived)} RT.` : "."}</p>
    </div>,
  },
  {
    id: "top-ten", theme: "blushTop" as const, manualAdvance: true,
    isAvailable: (s: WrappedStats) => s.popularity.topTweets.some((t) => t.likes > 0),
    render: ({ stats }: StoryScreenContext) => <div className="pt-12">
      <Title>En çok sevilenler</Title>
      <ol className="story-manual-scroll mt-4" aria-label="En çok beğenilen 10 tweet">
        {stats.popularity.topTweets.slice(0, 10).map((t, i) => {
          const m = monthOf(t.date);
          return <Row key={t.id} index={i + 1} delay={i} title={<span className="line-clamp-2 text-[1.05rem] font-medium leading-snug">{excerpt(t.text, 120)}</span>} meta={`${number(t.likes)} beğeni${m !== null ? " · " + monthNames[m] : ""}`} />;
        })}
      </ol>
    </div>,
  },
  {
    id: "topics", theme: "peach" as const,
    isAvailable: (s: WrappedStats) => s.mood.topics.length >= 2,
    render: ({ stats }: StoryScreenContext) => <div>
      <Title>En çok konuştukların</Title>
      <Rows label="En çok konuştuğun konular">
        {stats.mood.topics.slice(0, 5).map((t, i) => <Row key={t.key} index={i + 1} delay={i} title={t.label} meta={`${number(t.count)} tweet`} side={percent(t.share)} />)}
      </Rows>
      <p className="mt-4 text-sm" style={{ color: "var(--story-muted)" }}>Konular tweet&apos;lerindeki kelimelerden tahmin edildi.</p>
    </div>,
  },
  {
    id: "words", theme: "peach" as const,
    isAvailable: (s: WrappedStats) => s.topics.words.length >= 3,
    render: ({ stats }: StoryScreenContext) => <div>
      <Title>En sık kelimelerin</Title>
      <Rows label="En sık kullandığın kelimeler">
        {stats.topics.words.slice(0, 5).map((w, i) => <Row key={w.value} index={i + 1} delay={i} title={w.value} side={number(w.count)} />)}
      </Rows>
      {stats.topics.emojis.length > 0 && <p className="mt-5 text-3xl tracking-widest" aria-label="En sık emojilerin">{stats.topics.emojis.slice(0, 5).map((e) => e.value).join(" ")}</p>}
    </div>,
  },
  {
    id: "people", theme: "stone" as const, manualAdvance: true,
    isAvailable: (s: WrappedStats) => s.social.distinctPeople > 0,
    render: ({ stats }: StoryScreenContext) => <div className="pt-12">
      <Kicker>{`${number(stats.social.distinctPeople)} farklı kişiye yanıt verdin`}</Kicker>
      <Title className="mt-2">En çok konuştukların</Title>
      <ol className="story-manual-scroll mt-4" aria-label="En çok yanıt verdiğin kişiler">
        {stats.social.repliedTo.map((p, i) => <Row key={p.username} index={i + 1} delay={i} title={"@" + p.username} side={`${number(p.count)} yanıt`} />)}
      </ol>
    </div>,
  },
  {
    id: "summary", theme: "dusk" as const,
    isAvailable: (s: WrappedStats) => s.totals.tweets > 0,
    render: (context: StoryScreenContext) => <SummarySlide {...context} />,
  },
];
