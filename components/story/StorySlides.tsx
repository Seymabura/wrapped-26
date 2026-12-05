"use client";
/* eslint-disable @next/next/no-img-element -- yerel blob ve veri URL’leri, next/image burada kullanılamaz */

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { StoryCounter } from "./StoryCounter";
import { StoryWordReveal } from "./StoryWordReveal";
import { FriendShareButton, ShareCard } from "./ShareCard";
import { pctAcc } from "../../lib/tr";
import { calendarVerdict, hourVerdict, likedVerdict, likesVerdict, monthVerdict, peopleVerdict, quietVerdict, topicVerdict, topTweetsVerdict, volumeVerdict, wordsVerdict } from "../../lib/verdicts";
import type { ArchiveTweet, RankedTweet, WrappedStats } from "../../lib/types";
import type { StoryExtras, StoryScreenContext } from "./types";

const number = (value: number) => value.toLocaleString("tr-TR");
const percent = (value: number) => "%" + Math.round(value * 100);
const shortMonths = ["O", "Ş", "M", "N", "M", "H", "T", "A", "E", "E", "K", "A"];
const monthNames = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const excerpt = (text: string, max = 140) => {
  const clean = text.replace(/^(?:@\w+\s*)+/, "").replace(/https?:\/\/\S+/g, "").trim();
  const parts = Array.from(clean);
  return parts.length > max ? parts.slice(0, max).join("").trimEnd() + "…" : clean;
};

const joinTr = (items: string[]) => items.length <= 1 ? items.join("") : items.slice(0, -1).join(", ") + " ve " + items[items.length - 1];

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

function CompactRow({ index, title, meta }: { index: number; title: React.ReactNode; meta: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  return <motion.li className="rank-row compact-rank-row" initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25, delay: reducedMotion ? 0 : index * .035 }}>
    <span className="rank-num">{index}</span><span className="rank-title truncate">{title}</span><span className="compact-rank-meta">{meta}</span>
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
  return <div className="mx-auto mt-2 aspect-square w-full max-w-[180px] sm:max-w-[220px]" role="img" aria-label={`En çok saat ${activeHour}:00 civarında yazdın`}>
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


function Verdict({ children, className = "" }: { children: string; className?: string }) {
  const reducedMotion = useReducedMotion();
  return <motion.p className={"verdict " + className} initial={reducedMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reducedMotion ? 0 : 1.1, duration: 0.45 }}>{children}</motion.p>;
}

// Görsel dosyaları yalnızca gösterilirken yerel bir nesne URL'ine çevrilir. Dosya sayısı az (en fazla 4),
// sayfa kapanınca ya da veriler silinince tarayıcı bunları bırakır.
const objectUrls = new WeakMap<File, string>();
function useObjectUrl(file: File | undefined) {
  return useMemo(() => {
    if (!file || typeof URL === "undefined") return null;
    const cached = objectUrls.get(file);
    if (cached) return cached;
    const url = URL.createObjectURL(file);
    objectUrls.set(file, url);
    return url;
  }, [file]);
}

// Ses tercihi bütün videolarda ortak: biri sesi kapatırsa sonrakiler de sessiz başlar.
let soundPreferred = true;

/** Sesli oynamayı dener; tarayıcı izin vermezse sessiz oynatır ve ses düğmesi gösterir. */
function SoundVideo({ url, className, label }: { url: string; className: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(!soundPreferred);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = !soundPreferred;
    video.play().then(() => setMuted(video.muted)).catch(() => {
      video.muted = true;
      setMuted(true);
      void video.play().catch(() => undefined);
    });
  }, [url]);
  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    soundPreferred = !video.muted;
    setMuted(video.muted);
    void video.play().catch(() => undefined);
  };
  return <>
    <video ref={ref} src={url} className={className} autoPlay loop playsInline muted={muted} aria-label={label} />
    <button type="button" data-no-capture className="video-sound" onClick={toggle} aria-label={muted ? "Sesi aç" : "Sesi kapat"}>{muted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}</button>
  </>;
}

function MediaView({ file, className, label, sound = false }: { file: File; className: string; label: string; sound?: boolean }) {
  const url = useObjectUrl(file);
  if (!url) return <div className={className + " media-placeholder"} />;
  if (!/\.mp4$/i.test(file.name)) return <img src={url} className={className} alt={label} />;
  return sound ? <SoundVideo url={url} className={className} label={label} /> : <video src={url} className={className} autoPlay muted loop playsInline aria-label={label} />;
}

const mediaWithFiles = (stats: WrappedStats, extras: StoryExtras) => stats.popularity.mediaTweets.filter((tweet) => extras.media.get(tweet.id)?.length);

function MediaSlide({ stats, media }: StoryScreenContext) {
  const items = mediaWithFiles(stats, { media }).slice(0, 4);
  const [hero, ...rest] = items as [RankedTweet, ...RankedTweet[]];
  const reducedMotion = useReducedMotion();
  return <div>
    <Kicker>Yılın görseli</Kicker>
    <Title className="mt-2">Bunu çok sevdiler.</Title>
    <motion.figure className="media-hero mt-4" initial={reducedMotion ? false : { opacity: 0, scale: 0.96, rotate: -1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>
      <MediaView file={media.get(hero.id)![0]} className="media-hero-img" label="En çok beğenilen görselli tweet'in" sound />
      <figcaption><span className="media-likes">{number(hero.likes)} beğeni</span>{excerpt(hero.text, 70) && <span className="media-caption">{excerpt(hero.text, 70)}</span>}</figcaption>
    </motion.figure>
    {rest.length > 0 && <div className="media-strip mt-3" aria-label="Diğer sevilen görsellerin">
      {rest.map((tweet, i) => <motion.div key={tweet.id} className="media-thumb" initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reducedMotion ? 0 : 0.5 + i * 0.12 }}>
        <MediaView file={media.get(tweet.id)![0]} className="media-thumb-img" label={`${number(tweet.likes)} beğenili görselli tweet`} />
        <span>{number(tweet.likes)}</span>
      </motion.div>)}
    </div>}
  </div>;
}

function WordCloud({ words }: { words: Array<{ value: string; count: number }> }) {
  const reducedMotion = useReducedMotion();
  const list = words.slice(0, 10);
  const max = list[0]?.count ?? 1;
  // Büyükten küçüğe değil, ortada en büyük olacak şekilde sırala: 9 7 5 3 1 0 2 4 6 8
  const order = [...list.keys()].sort((a, b) => (a % 2 ? -a : a) - (b % 2 ? -b : b));
  return <ul className="word-cloud mt-6" aria-label="En sık kullandığın 10 kelime">
    {order.map((i, position) => {
      const word = list[i];
      const size = 0.95 + Math.sqrt(word.count / max) * (i === 0 ? 2.6 : 1.6);
      return <motion.li key={word.value} style={{ fontSize: `${size}rem`, color: i === 0 ? "var(--story-accent)" : i < 3 ? "var(--story-text)" : "color-mix(in srgb, var(--story-text) 62%, transparent)", fontWeight: i < 3 ? 700 : 500 }}
        initial={reducedMotion ? false : { opacity: 0, scale: 0.6, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: reducedMotion ? 0 : 0.15 + position * 0.06 }}>
        {word.value}<sup>{number(word.count)}</sup>
      </motion.li>;
    })}
  </ul>;
}

function MemeSlide({ mediaSummary }: StoryScreenContext) {
  const reducedMotion = useReducedMotion();
  const [top, ...others] = mediaSummary!.reused;
  const noun = top.kind === "video" ? "videoyu" : "görseli";
  return <div>
    <Kicker>Seni anlatan meme</Kicker>
    <Title className="mt-2">{`Bu ${noun} çok kullandın.`}</Title>
    <motion.div className="meme-frame mt-4" initial={reducedMotion ? false : { opacity: 0, scale: 0.9, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 180, damping: 18 }}>
      <MediaView file={top.file} className="media-hero-img" label="En çok kullandığın görsel" sound />
      <span className="meme-count">×{top.tweetIds.length}</span>
    </motion.div>
    <Verdict className="mt-4">{`Tam ${top.tweetIds.length} farklı tweet'te kullandın. Bu artık senin imza meme'in.`}</Verdict>
    {others.length > 0 && <p className="mt-3 text-sm" style={{ color: "var(--story-muted)" }}>{others.length} görseli daha birden fazla kez kullandın.</p>}
  </div>;
}

function GallerySlide({ stats, media, mediaSummary }: StoryScreenContext) {
  const reducedMotion = useReducedMotion();
  const items = mediaWithFiles(stats, { media }).slice(4, 13);
  return <div>
    <Kicker>Galerinden 2026</Kicker>
    <Title className="mt-2">Yılın görsellerle.</Title>
    <div className="gallery-grid mt-4">
      {items.map((tweet, i) => <motion.div key={tweet.id} className="media-thumb" initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reducedMotion ? 0 : i * 0.07, duration: 0.35 }}>
        <MediaView file={media.get(tweet.id)![0]} className="media-thumb-img" label={`${number(tweet.likes)} beğenili görselli tweet`} />
        <span>{number(tweet.likes)}</span>
      </motion.div>)}
    </div>
    {mediaSummary && <p className="mt-4 text-sm" style={{ color: "var(--story-muted)" }}>Bu yıl {number(mediaSummary.photos)} tweet&apos;te fotoğraf, {number(mediaSummary.videos)} tweet&apos;te video paylaştın.</p>}
  </div>;
}

function FriendSlide({ stats, username, onPause, onResume, avatar }: StoryScreenContext) {
  const friend = stats.social.friend!;
  const since = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" }).format(new Date(friend.firstDate));
  return <div>
    <Kicker>Arkadaş kartı</Kicker>
    <Title className="mt-2">{`@${friend.username} ile 2026`}</Title>
    <p className="story-number mt-4"><StoryCounter value={friend.count} /></p>
    <p className="mt-1 text-base">yanıt yazdın. İlki: {since}.</p>
    <p className="mt-1 text-sm" style={{ color: "var(--story-muted)" }}>Bütün yanıtlarının {pctAcc(friend.share)} ona gitti.</p>
    <div className="mt-5 flex flex-col gap-3" aria-label="Ona yazdığın en sevilen yanıtlar">
      {friend.tweets.map((tweet) => <p key={tweet.id} className="friend-quote">{excerpt(tweet.text, 120)}</p>)}
    </div>
    <div className="mt-5"><FriendShareButton friend={friend} username={username} avatar={avatar} onBusy={(busy) => busy ? onPause() : onResume()} /></div>
  </div>;
}

function KarneSlide({ stats }: StoryScreenContext) {
  const karne = stats.karne!;
  const reducedMotion = useReducedMotion();
  return <div>
    <Kicker>2026 Twitter raporun</Kicker>
    <Title className="mt-2">Performansın ortada.</Title>
    <div className="karne mt-3" role="table" aria-label="Twitter karnesi">
      {karne.rows.map((row, i) => <motion.div role="row" key={row.subject} className="karne-row" initial={reducedMotion ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: reducedMotion ? 0 : 0.2 + i * 0.12 }}>
        <div role="cell"><p className="karne-subject">{row.subject}</p><p className="karne-detail">{row.detail}</p></div>
        <motion.span role="cell" className="karne-grade" style={{ color: row.level >= 4 ? "var(--story-accent)" : undefined }} initial={reducedMotion ? false : { opacity: 0, scale: 1.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reducedMotion ? 0 : 0.5 + i * 0.12, type: "spring", stiffness: 300, damping: 15 }}>{row.label}</motion.span>
      </motion.div>)}
      <div className="karne-gpa"><span>Genel durum</span><span>{karne.overall}</span></div>
    </div>
    <Verdict className="mt-3">{karne.note}</Verdict>
  </div>;
}

function PersonaSlide({ stats }: StoryScreenContext) {
  const persona = stats.persona!;
  const reducedMotion = useReducedMotion();
  return <div>
    <Kicker>Hangi Twitter tipisin?</Kicker>
    <motion.p className="persona-name mt-3" initial={reducedMotion ? false : { opacity: 0, y: 20, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}>{persona.name}</motion.p>
    <motion.p className="mt-3" initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reducedMotion ? 0 : 0.7 }}><span className="persona-match">%{persona.match} uyum</span></motion.p>
    <p className="mt-4 text-xl font-bold leading-tight">{persona.tagline}</p>
    <p className="mt-2 max-w-[34ch] text-base leading-snug" style={{ color: "var(--story-muted)" }}>{persona.description}</p>
    <ul className="evidence-list mt-4" aria-label="Bu tipin dayanağı">{persona.traits.map((trait) => <li key={trait}>{trait}</li>)}</ul>
  </div>;
}

function SummarySlide({ stats, username, onRestart, onPause, onResume, avatar }: StoryScreenContext) {
  const [sharing, setSharing] = useState(false);
  const reducedMotion = useReducedMotion();
  const posterVariants = { hidden: {}, show: { transition: { staggerChildren: reducedMotion ? 0 : 0.06 } } };
  const itemVariants = { hidden: { opacity: 0, y: reducedMotion ? 0 : 12 }, show: { opacity: 1, y: 0, transition: { duration: reducedMotion ? 0 : 0.35, ease: "easeOut" as const } } };
  const topics = stats.insights.topics.slice(0, 5);
  const people = stats.social.repliedTo.slice(0, 5);
  if (sharing) return <div className="story-share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-dialog-title">
    <div className="story-share-dialog-inner">
      <div className="flex items-center justify-between gap-3"><h2 id="share-dialog-title" className="display-type text-2xl">Paylaşım kartın</h2><button type="button" onClick={() => { setSharing(false); onResume(); }} className="story-control" aria-label="Paylaşım kartını kapat"><X size={20} aria-hidden="true" /></button></div>
      <ShareCard stats={stats} username={username} avatar={avatar} />
    </div>
  </div>;
  const ranked = (items: string[]) => <ol className="poster-list">{items.length ? items.map((item, index) => <li key={item}><span className="poster-list-num">{index + 1}</span><span className="poster-list-title">{item}</span></li>) : <li><span className="poster-list-title opacity-60">—</span></li>}</ol>;
  const bestHour = stats.time.activeHour === null ? "—" : `${String(stats.time.activeHour).padStart(2, "0")}:00`;
  const facts: Array<[string, string]> = [["Twitter tipin", stats.persona?.name ?? stats.insights.word?.word ?? "—"], ["En yoğun saat", bestHour], ["En hareketli ay", stats.time.activeMonth ?? "—"], ["En uzun seri", `${number(stats.time.longestStreak.days)} gün`]];
  return <motion.div className="summary-poster relative z-10 flex h-full min-h-0 w-full flex-col justify-between gap-2 [&>*]:shrink-0" variants={posterVariants} initial={reducedMotion ? false : "hidden"} animate="show">
    <motion.p variants={itemVariants} className="poster-eyebrow flex items-center gap-2">{avatar && <img src={avatar} alt="" className="poster-avatar" />}<span>Wrapped&apos;26{username ? <> · @{username.replace(/^@/, "")}</> : null}</span></motion.p>
    <motion.h2 variants={itemVariants} className="poster-sentence">{stats.insights.sentence ?? "Senin yılın, tek sayfada."}</motion.h2>
    <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
      <div className="min-w-0"><p className="summary-number truncate">{number(stats.totals.tweets)}</p><p className="summary-label">tweet</p></div>
      <div className="min-w-0"><p className="summary-number truncate">{number(stats.totals.likes)}</p><p className="summary-label">beğeni</p></div>
    </motion.div>
    <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
      <section className="min-w-0" aria-label="En çok konuştukların"><h3 className="summary-label">En çok konuştukların</h3>{ranked(topics.map((topic) => topic.label))}</section>
      <section className="min-w-0" aria-label="En çok yanıt verdiklerin"><h3 className="summary-label">En çok yanıt verdiklerin</h3>{ranked(people.map((person) => "@" + person.username))}</section>
    </motion.div>
    <motion.dl variants={itemVariants} className="poster-facts">
      {facts.map(([label, value]) => <div key={label}><dt className="summary-label">{label}</dt><dd className="summary-value">{value}</dd></div>)}
    </motion.dl>
    <motion.div variants={itemVariants} className="flex gap-2 pb-6">
      <button type="button" onClick={() => { onPause(); setSharing(true); }} className="min-h-11 flex-1 rounded-full bg-[#FCE6EE] px-3 text-sm font-semibold text-[#2B1420]">Yılını paylaş</button>
      <button type="button" onClick={onRestart} className="min-h-11 flex-1 rounded-full border border-current/35 bg-[#2B1420] px-3 text-sm font-semibold">Baştan izle</button>
    </motion.div>
  </motion.div>;
}

function WordCard({ stats }: StoryScreenContext) {
  const word = stats.insights.word!;
  const reducedMotion = useReducedMotion();
  return <div>
    <Kicker>Seni bu yıl bir kelimeyle anlatsak</Kicker>
    <motion.p className="word-hero mt-3" initial={reducedMotion ? false : { opacity: 0, y: 18, letterSpacing: "0.02em" }} animate={{ opacity: 1, y: 0, letterSpacing: "-0.045em" }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>{word.word}</motion.p>
    <motion.p className="mt-4 max-w-[30ch] text-lg leading-snug" initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reducedMotion ? 0 : 0.6, duration: 0.5 }}>{word.sentence}</motion.p>
    <ul className="evidence-list mt-6" aria-label="Bu kelimenin dayanağı">
      {word.evidence.map((line, i) => <motion.li key={line} initial={reducedMotion ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: reducedMotion ? 0 : 0.9 + i * 0.12, duration: 0.35 }}>{line}</motion.li>)}
    </ul>
    {word.second && <p className="mt-5 text-sm" style={{ color: "var(--story-muted)" }}>ve biraz da <b style={{ color: "var(--story-text)" }}>{word.second.toLocaleLowerCase("tr-TR")}</b></p>}
  </div>;
}

export const storySlides = [
  {
    id: "opening", theme: "blushTop" as const, durationMs: 9_000,
    render: ({ username }: StoryScreenContext) => <div className="pt-24">
      <p className="story-kicker">{username ? "@" + username : "2026"}</p>
      <h1 className="mt-2 text-[clamp(3.6rem,17vw,6.2rem)] font-bold leading-[.86] tracking-[-0.025em]" style={{ fontVariationSettings: '"wdth" 75' }}><StoryWordReveal text="Wrapped'26" /></h1>
      <p className="mt-5 max-w-[24ch] text-xl leading-snug">Bir yılın tweet&apos;leri, tek hikâyede.</p>
    </div>,
  },
  {
    id: "volume", theme: "stone" as const, durationMs: 8_000,
    isAvailable: (s: WrappedStats) => s.totals.tweets > 0,
    render: ({ stats }: StoryScreenContext) => <div>
      <Kicker>Bu yıl</Kicker>
      <p className="story-number mt-3"><StoryCounter value={stats.totals.tweets} /></p>
      <Title className="mt-3">tweet attın.</Title>
      <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-current/15 pt-4">
        {([["Tweet", stats.totals.mainTweets], ["Yanıt", stats.totals.replies + stats.totals.selfReplies], ["RT", stats.totals.retweets]] as const).map(([k, v]) => <div key={k}><dt className="text-sm" style={{ color: "var(--story-muted)" }}>{k}</dt><dd className="serif-type mt-1 text-3xl">{number(v)}</dd></div>)}
      </dl>
      <Verdict className="mt-6">{volumeVerdict(stats.totals.tweets)}</Verdict>
    </div>,
  },
  {
    id: "first-tweet", theme: "peach" as const, durationMs: 9_000,
    isAvailable: (s: WrappedStats) => Boolean(s.popularity.firstTweet),
    render: ({ stats }: StoryScreenContext) => {
      const tweet = stats.popularity.firstTweet!;
      const date = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(tweet.date));
      return <div>
        <Kicker>Her şey böyle başladı</Kicker>
        <Title className="mt-2">{"2026'ya bu tweet'le girdin."}</Title>
        <blockquote className="quote-card quote-card-large mt-6"><p>{excerpt(tweet.text, 200)}</p><footer>{date} · {number(tweet.likes)} beğeni</footer></blockquote>
      </div>;
    },
  },
  {
    id: "calendar", theme: "stoneLow" as const,
    isAvailable: (s: WrappedStats) => s.time.activeDays > 0,
    render: ({ stats, archive }: StoryScreenContext) => <div>
      <Kicker>Takvim</Kicker>
      <Title className="mt-2">{`Yılın ${number(stats.time.activeDays)} gününde yazdın.`}</Title>
      
      <ActivityCalendar archive={archive.tweets} />
      <p className="mt-5 text-base">En uzun seri <b>{number(stats.time.longestStreak.days)} gün</b></p>
      <Verdict className="mt-4">{calendarVerdict(stats.time.elapsedDays ? stats.time.activeDays / stats.time.elapsedDays : 0, stats.time.longestStreak.days)}</Verdict>
    </div>,
  },
  {
    id: "quiet-days", theme: "blush" as const, durationMs: 8_000,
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
      <Verdict className="mt-4">{quietVerdict(stats.time.inactiveDays + stats.time.onlyRetweetDays)}</Verdict>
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
      <ol className="mt-1" aria-label="Günün saat dilimlerine göre tweet sayıları">
        {[...stats.time.dayParts].sort((a, b) => b.count - a.count).map((part, i) => <CompactRow key={part.label} index={i + 1} title={<span style={i === 0 ? { color: "var(--story-accent)" } : undefined}>{part.label}</span>} meta={<span style={i === 0 ? { color: "var(--story-accent)" } : undefined}>{number(part.count)} · {percent(part.percent)}</span>} />)}
      </ol>
      <Verdict className="mt-3">{hourVerdict(stats.time.activeHour!, stats.time.nightRatio)}</Verdict>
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
      return <div>
        <Kicker>Aylar</Kicker>
        <Title className="mt-2">{`En hareketli ayın ${monthNames[top]}.`}</Title>
        <p className="mt-3 text-base" style={{ color: "var(--story-muted)" }}>{number(counts[top])} tweet. En sessiz ayın {monthNames[low]}, {number(counts[low])} tweet.</p>
        <MonthDots counts={counts} top={top} low={low} />
        <Verdict className="mt-6">{monthVerdict(monthNames[top], counts[top], monthNames[low])}</Verdict>
      </div>;
    },
  },
  {
    id: "likes", theme: "stone" as const, durationMs: 8_000,
    isAvailable: (s: WrappedStats) => s.totals.likes > 0,
    render: ({ stats }: StoryScreenContext) => <div>
      <Kicker>Etkileşim</Kicker>
      <p className="story-number mt-3"><StoryCounter value={stats.totals.likes} /></p>
      <Title className="mt-3">beğeni topladın.</Title>
      <p className="mt-4 text-base" style={{ color: "var(--story-muted)" }}>Tweet başına ortalama {number(Math.round(stats.totals.averageLikes))} beğeni{stats.totals.retweetsReceived > 0 ? `, toplam ${number(stats.totals.retweetsReceived)} RT.` : "."}</p>
      <Verdict className="mt-5">{likesVerdict(stats.totals.averageLikes)}</Verdict>
    </div>,
  },
  {
    id: "liked", theme: "dusk" as const, durationMs: 11_000,
    isAvailable: (s: WrappedStats) => Boolean(s.liked && s.liked.topics.length),
    render: ({ stats }: StoryScreenContext) => {
      const liked = stats.liked!;
      return <div>
        <Kicker>Kalp attıkların</Kicker>
        <p className="story-number mt-3"><StoryCounter value={liked.count} /></p>
        <Title className="mt-2">tweet beğendin.</Title>
        <ol className="mt-5" aria-label="En çok beğendiğin konular">
          {liked.topics.map((topic, i) => <Row key={topic.key} index={i + 1} delay={i} title={topic.label} side={number(topic.count)} highlight={i === 0} />)}
        </ol>
        {liked.repliesToYou > 0 && <p className="mt-3 text-sm" style={{ color: "var(--story-muted)" }}>Sana yazılan <b style={{ color: "var(--story-text)" }}>{number(liked.repliesToYou)}</b> yanıtı da beğendin.</p>}
        <Verdict className="mt-4">{likedVerdict(liked)}</Verdict>
      </div>;
    },
  },
  {
    id: "top-ten", theme: "blushTop" as const, durationMs: 14_000,
    isAvailable: (s: WrappedStats) => s.popularity.topTweets.some((t) => t.likes > 0),
    render: ({ stats }: StoryScreenContext) => <div>
      <Title>En çok sevilen 10 tweet</Title>
      <p className="verdict verdict-small mt-1">{topTweetsVerdict(stats.popularity.topTweets[0]?.likes ?? 0)}</p>
      <ol className="compact-rank-list mt-2" aria-label="En çok beğenilen 10 tweet">
        {stats.popularity.topTweets.slice(0, 10).map((t, i) => <CompactRow key={t.id} index={i + 1} title={<span title={t.text}>{excerpt(t.text, 500)}</span>} meta={`${number(t.likes)} beğeni`} />)}
      </ol>
    </div>,
  },
  {
    id: "most-rt", theme: "stone" as const, durationMs: 10_000,
    // Not: X arşivi tweet başına gelen yanıt (ment) sayısını tutmuyor; bu yüzden "en çok ment alan tweet" ekranı yok.
    isAvailable: (s: WrappedStats) => (s.popularity.mostRetweeted?.retweets ?? 0) >= 3,
    render: ({ stats }: StoryScreenContext) => {
      const tweet = stats.popularity.mostRetweeted!;
      return <div>
        <Kicker>En çok RT alan tweet&apos;in</Kicker>
        <p className="story-number mt-3"><StoryCounter value={tweet.retweets} /></p>
        <Title className="mt-2">kez paylaşıldı.</Title>
        <blockquote className="quote-card mt-6"><p className="text-lg leading-snug">{excerpt(tweet.text, 180)}</p><footer className="mt-3 text-sm" style={{ color: "var(--story-muted)" }}>{number(tweet.retweets)} RT · {number(tweet.likes)} beğeni</footer></blockquote>
      </div>;
    },
  },
  {
    id: "media", theme: "blushTop" as const, durationMs: 11_000,
    isAvailable: (s: WrappedStats, extras: StoryExtras) => mediaWithFiles(s, extras).length > 0,
    render: (context: StoryScreenContext) => <MediaSlide {...context} />,
  },
  {
    id: "meme", theme: "peach" as const, durationMs: 11_000,
    isAvailable: (_: WrappedStats, extras: StoryExtras) => (extras.mediaSummary?.reused[0]?.tweetIds.length ?? 0) >= 2,
    render: (context: StoryScreenContext) => <MemeSlide {...context} />,
  },
  {
    id: "gallery", theme: "stone" as const, durationMs: 10_000,
    isAvailable: (s: WrappedStats, extras: StoryExtras) => mediaWithFiles(s, extras).length >= 10,
    render: (context: StoryScreenContext) => <GallerySlide {...context} />,
  },
  {
    id: "topics", theme: "peach" as const, durationMs: 12_000,
    isAvailable: (s: WrappedStats) => s.insights.topics.length >= 2,
    render: ({ stats }: StoryScreenContext) => <div>
      <Title>En çok konuştukların</Title>
      <Rows label="En çok konuştuğun konular">
        {stats.insights.topics.slice(0, 5).map((t, i) => <Row key={t.key} index={i + 1} delay={i} title={t.label} meta={t.keywords.length ? `çoğu ${joinTr(t.keywords)}` : undefined} side={`${number(t.count)}`} highlight={i === 0} />)}
      </Rows>
      <Verdict className="mt-4">{topicVerdict(stats.insights.topics[0]?.key)}</Verdict>
    </div>,
  },
  {
    id: "loves", theme: "blush" as const, durationMs: 12_000,
    isAvailable: (s: WrappedStats) => s.insights.loves.length > 0,
    render: ({ stats }: StoryScreenContext) => <div>
      <Kicker>Bu yıl sevdiklerin</Kicker>
      <Title className="mt-2">{`Listenin başında ${stats.insights.loves[0].item} var.`}</Title>
      <ol className="mt-6" aria-label="Bu yıl sevgiyle bahsettiğin şeyler">
        {stats.insights.loves.map((love, i) => <Row key={love.category} index={i + 1} delay={i} title={<><span className="love-category">{love.label}</span> {love.item}</>} meta={love.positive >= 2 ? `${number(love.positive)} tweet'te sevgiyle bahsettin` : `${number(love.tweets)} tweet'te bahsettin`} highlight={i === 0} />)}
      </ol>
    </div>,
  },
  {
    id: "words", theme: "stoneLow" as const, durationMs: 11_000,
    isAvailable: (s: WrappedStats) => s.topics.words.length >= 3,
    render: ({ stats }: StoryScreenContext) => <div>
      <Kicker>Kelime dağarcığın</Kicker>
      <Title className="mt-2">En sık kelimelerin</Title>
      <WordCloud words={stats.topics.words} />
      <Verdict className="mt-6">{wordsVerdict(stats.topics.words[0].value, stats.topics.words[0].count)}</Verdict>
    </div>,
  },
  {
    id: "people", theme: "peach" as const, durationMs: 14_000,
    isAvailable: (s: WrappedStats) => s.social.distinctPeople > 0,
    render: ({ stats }: StoryScreenContext) => <div>
      <Title>En çok yanıt verdiğin 10 kişi</Title>
      <p className="verdict verdict-small mt-1">{peopleVerdict(stats.social.topTenShare, stats.social.repliedTo[0]?.username)}</p>
      <ol className="compact-rank-list mt-2" aria-label="En çok yanıt verdiğin 10 kişi">
        {stats.social.repliedTo.slice(0, 10).map((p, i) => <CompactRow key={p.username} index={i + 1} title={"@" + p.username} meta={`${number(p.count)} yanıt`} />)}
      </ol>
    </div>,
  },
  {
    id: "friend", theme: "blush" as const, durationMs: 14_000,
    isAvailable: (s: WrappedStats) => Boolean(s.social.friend && s.social.friend.count >= 5),
    render: (context: StoryScreenContext) => <FriendSlide {...context} />,
  },
  {
    id: "mentions", theme: "stone" as const, durationMs: 10_000,
    isAvailable: (s: WrappedStats) => Boolean(s.mentions),
    render: ({ stats }: StoryScreenContext) => {
      const m = stats.mentions!;
      const rate = m.liked ? m.answered / m.liked : 0;
      return <div>
        <Kicker>Sana gelen ment&apos;ler</Kicker>
        <p className="story-number mt-3"><StoryCounter value={m.answered} /></p>
        <Title className="mt-2">ment&apos;e cevap yazdın.</Title>
        <p className="mt-4 text-base">Beğendiğin {number(m.liked)} ment&apos;in <b>{pctAcc(rate)}ne</b> de cevap verdin.</p>
        <Verdict className="mt-5">{rate >= 0.6 ? "Sen ment'leri cevapsız bırakmayanlardansın. Altın kalpli." : rate >= 0.3 ? "Bazen beğenip geçiyorsun, bazen sohbete dalıyorsun." : "Beğeniyorsun ama cevap yazmaya üşeniyorsun. Klasik."}</Verdict>
        <p className="mt-4 text-xs" style={{ color: "var(--story-muted)" }}>X arşivi sana gelen bütün ment&apos;leri tutmuyor. Sadece beğendiklerine bakabildik.</p>
      </div>;
    },
  },
  {
    id: "karne", theme: "peach" as const, durationMs: 13_000,
    isAvailable: (s: WrappedStats) => Boolean(s.karne),
    render: (context: StoryScreenContext) => <KarneSlide {...context} />,
  },
  {
    id: "persona", theme: "dusk" as const, durationMs: 12_000,
    isAvailable: (s: WrappedStats) => Boolean(s.persona),
    render: (context: StoryScreenContext) => <PersonaSlide {...context} />,
  },
  {
    id: "one-word", theme: "blushTop" as const, durationMs: 12_000,
    isAvailable: (s: WrappedStats) => Boolean(s.insights.word),
    render: (context: StoryScreenContext) => <WordCard {...context} />,
  },
  {
    id: "summary", theme: "dusk" as const,
    isAvailable: (s: WrappedStats) => s.totals.tweets > 0,
    render: (context: StoryScreenContext) => <SummarySlide {...context} />,
  },
];
