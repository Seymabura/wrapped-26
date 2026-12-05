"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { X } from "lucide-react";
import { StoryCounter } from "./StoryCounter";
import { StoryWordReveal } from "./StoryWordReveal";
import { ShareCard } from "./ShareCard";
import { activityCopy, nightCopy } from "../../lib/copy";
import type { ArchiveTweet, WrappedStats } from "../../lib/types";
import type { MoodExample } from "../../lib/mood";
import type { StoryScreenContext } from "./types";

const number = (value: number) => value.toLocaleString("tr-TR");
const percent = (value: number) => "%" + Math.round(value * 100);
const shortMonths = ["O", "Ş", "M", "N", "M", "H", "T", "A", "E", "E", "K", "A"];
const monthNames = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const locative = (m: number) => {
  const map: Record<string, string> = { Ocak: "Ocak'ta", Şubat: "Şubat'ta", Mart: "Mart'ta", Nisan: "Nisan'da", Mayıs: "Mayıs'ta", Haziran: "Haziran'da", Temmuz: "Temmuz'da", Ağustos: "Ağustos'ta", Eylül: "Eylül'de", Ekim: "Ekim'de", Kasım: "Kasım'da", Aralık: "Aralık'ta" };
  return map[monthNames[m]];
};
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

function Row({ index, title, meta, side, delay = 0 }: { index: number; title: React.ReactNode; meta?: React.ReactNode; side?: React.ReactNode; delay?: number }) {
  const reducedMotion = useReducedMotion();
  return <motion.li className="rank-row" initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: reducedMotion ? 0 : 0.25 + delay * 0.08, ease: [0.2, 0.8, 0.2, 1] }}>
    <span className="rank-num">{index}</span>
    <div className="min-w-0"><p className="rank-title">{title}</p>{meta && <p className="rank-meta">{meta}</p>}</div>
    {side ? <span className="text-sm tabular-nums" style={{ color: "var(--story-muted)" }}>{side}</span> : <span />}
  </motion.li>;
}

function Quote({ tweet, label }: { tweet: MoodExample; label: string }) {
  const m = monthOf(tweet.date);
  return <figure className="quote-card mt-6">
    <blockquote className="text-[1.3rem] font-medium leading-snug tracking-[-0.015em]">{excerpt(tweet.text, 200)}</blockquote>
    <figcaption className="mt-3 text-sm" style={{ color: "var(--story-muted)" }}>{label} · {number(tweet.likes)} beğeni{m !== null ? " · " + monthNames[m] : ""}</figcaption>
  </figure>;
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

function ToneLine({ tones }: { tones: Array<number | null> }) {
  const reducedMotion = useReducedMotion();
  const pts = tones.map((v, i) => (v === null ? null : { x: 10 + i * (300 / 11), v })).filter(Boolean) as Array<{ x: number; v: number }>;
  if (pts.length < 3) return null;
  const min = Math.min(...pts.map((p) => p.v)), max = Math.max(...pts.map((p) => p.v)), span = max - min || 1;
  const y = (v: number) => 70 - ((v - min) / span) * 56;
  const d = pts.map((p, i) => (i ? "L" : "M") + p.x.toFixed(1) + " " + y(p.v).toFixed(1)).join(" ");
  const best = pts.reduce((a, b) => (b.v > a.v ? b : a)), worst = pts.reduce((a, b) => (b.v < a.v ? b : a));
  return <svg viewBox="0 0 320 96" className="mt-7 w-full overflow-visible" role="img" aria-label="Aylara göre ruh hâli çizgisi">
    <motion.path d={d} fill="none" stroke="var(--story-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={reducedMotion ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: "easeInOut", delay: 0.3 }} />
    <circle cx={best.x} cy={y(best.v)} r="5" fill="var(--story-accent)" />
    <circle cx={worst.x} cy={y(worst.v)} r="5" fill="var(--story-background)" stroke="currentColor" strokeWidth="1.5" />
    {shortMonths.map((m, i) => <text key={i} x={10 + i * (300 / 11)} y="92" textAnchor="middle" fontSize="10" fill="currentColor" opacity=".6">{m}</text>)}
  </svg>;
}

function SummarySlide({ stats, username, onRestart, onExit, onPause, onResume }: StoryScreenContext) {
  const [sharing, setSharing] = useState(false);
  const mood = stats.mood;
  if (sharing) return <div className="story-share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-dialog-title">
    <div className="story-share-dialog-inner">
      <div className="flex items-center justify-between gap-3"><h2 id="share-dialog-title" className="display-type text-2xl">Paylaşım kartın</h2><button type="button" onClick={() => { setSharing(false); onResume(); }} className="story-control" aria-label="Paylaşım kartını kapat"><X size={20} aria-hidden="true" /></button></div>
      <ShareCard stats={stats} username={username} />
    </div>
  </div>;
  const cells: Array<[string, string]> = [
    ["Tweet", number(stats.totals.tweets)],
    ["Aldığın beğeni", number(stats.totals.likes)],
    ["Gece tweet'leri", percent(stats.time.nightRatio)],
    ["Konuştuğun kişi", number(stats.social.distinctPeople)],
  ];
  const extras: Array<[string, string]> = [];
  if (mood.obsession) extras.push(["Yılın konusu", mood.obsession.label]);
  if (mood.loveMonth !== null) extras.push(["Flört mevsimi", monthNames[mood.loveMonth]]);
  if (mood.feelings[0]) extras.push(["Baskın duygun", mood.feelings[0].label]);
  if (stats.time.activeMonth) extras.push(["En hareketli ay", stats.time.activeMonth]);
  return <div>
    <p className="wordmark text-lg">Wrapped&apos;26{username ? <span className="font-normal opacity-70"> · @{username}</span> : null}</p>
    <Title className="mt-2">Senin yılın.</Title>
    <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5">
      {cells.map(([k, v]) => <div key={k}><dt className="text-sm" style={{ color: "var(--story-muted)" }}>{k}</dt><dd className="serif-type mt-0.5 text-[2.4rem] leading-none">{v}</dd></div>)}
    </dl>
    <dl className="mt-6 border-t border-current/15">
      {extras.map(([k, v]) => <div key={k} className="flex items-baseline justify-between gap-4 border-b border-current/15 py-2.5"><dt className="text-sm" style={{ color: "var(--story-muted)" }}>{k}</dt><dd className="text-right text-lg font-semibold">{v}</dd></div>)}
    </dl>
    <div className="mt-6 flex flex-wrap gap-2.5">
      <button type="button" onClick={() => { onPause(); setSharing(true); }} className="min-h-12 rounded-full bg-[#FCEDEF] px-5 text-sm font-semibold text-[#2B1420]">Yılını paylaş</button>
      <button type="button" onClick={onRestart} className="min-h-12 rounded-full border border-current/30 px-5 text-sm font-medium">Baştan izle</button>
      <button type="button" onClick={onExit} className="min-h-12 rounded-full px-4 text-sm font-medium underline underline-offset-4">Ana sayfa</button>
    </div>
  </div>;
}

export const storySlides = [
  {
    id: "opening", theme: "blushTop" as const, durationMs: 5_000,
    render: ({ username }: StoryScreenContext) => <div className="pt-24">
      <p className="story-kicker">{username ? "@" + username : "2026"}</p>
      <h1 className="mt-2 text-[clamp(3.6rem,17vw,6.2rem)] font-bold leading-[.86] tracking-[-0.06em]" style={{ fontVariationSettings: '"wdth" 75' }}><StoryWordReveal text="Wrapped'26" /></h1>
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
      <Title className="mt-2">{`En çok ${String(stats.time.activeHour).padStart(2, "0")}:00 civarı yazdın.`}</Title>
      <HourDial hours={stats.time.hours} activeHour={stats.time.activeHour!} />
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
        {stats.mood.topics.slice(0, 5).map((t, i) => <Row key={t.key} index={i + 1} delay={i} title={t.label} meta={`${number(t.count)} tweet${t.peakMonth !== null ? " · en çok " + locative(t.peakMonth) : ""}`} />)}
      </Rows>
      <p className="mt-4 text-sm" style={{ color: "var(--story-muted)" }}>Konular tweet&apos;lerindeki kelimelerden tahmin edildi.</p>
    </div>,
  },
  {
    id: "feelings", theme: "stoneLow" as const,
    isAvailable: (s: WrappedStats) => s.mood.feelings.length >= 2,
    render: ({ stats }: StoryScreenContext) => {
      const tones = stats.mood.monthlyTone;
      const valid = tones.map((v, i) => [v, i] as const).filter(([v]) => v !== null) as Array<readonly [number, number]>;
      const best = valid.length ? valid.reduce((a, b) => (b[0] > a[0] ? b : a))[1] : null;
      return <div>
        <Kicker>Ruh hâlin</Kicker>
        <Title className="mt-2">{best !== null ? `En neşeli ayın ${monthNames[best]}.` : "Yılın duyguları."}</Title>
        <ToneLine tones={tones} />
        <Rows label="Tweet'lerindeki duygular">
          {stats.mood.feelings.slice(0, 4).map((f, i) => <Row key={f.key} index={i + 1} delay={i} title={f.label} side={`${number(f.count)}`} />)}
        </Rows>
      </div>;
    },
  },
  {
    id: "funniest", theme: "blushTop" as const,
    isAvailable: (s: WrappedStats) => Boolean(s.mood.funniest),
    render: ({ stats }: StoryScreenContext) => <div className="pt-14">
      <Kicker>{`${number(stats.mood.feelings.find((f) => f.key === "laugh")?.count ?? 0)} tweet'inde güldün`}</Kicker>
      <Title className="mt-2">En komik hâlin</Title>
      <Quote tweet={stats.mood.funniest!} label="En çok beğenilen kahkahan" />
    </div>,
  },
  {
    id: "dramatic", theme: "stone" as const,
    isAvailable: (s: WrappedStats) => Boolean(s.mood.dramatic),
    render: ({ stats }: StoryScreenContext) => <div>
      <Kicker>Biraz drama</Kicker>
      <Title className="mt-2">Yılın en dramatik anı</Title>
      <Quote tweet={stats.mood.dramatic!} label="Dram puanı en yüksek tweet" />
    </div>,
  },
  {
    id: "love-season", theme: "blush" as const,
    isAvailable: (s: WrappedStats) => s.mood.loveMonth !== null,
    render: ({ stats }: StoryScreenContext) => {
      const love = stats.mood.topics.find((t) => t.key === "love");
      return <div>
        <Kicker>Flört mevsimi</Kicker>
        <p className="story-number mt-3">{monthNames[stats.mood.loveMonth!]}</p>
        <Title className="mt-3">aşk ve flört en çok gündemindeydi.</Title>
        {love && <p className="mt-4 text-base" style={{ color: "var(--story-muted)" }}>Yıl boyunca {number(love.count)} tweet&apos;inde crush, flört ya da sevgili geçti.</p>}
      </div>;
    },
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
