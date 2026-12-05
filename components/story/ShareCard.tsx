"use client";
/* eslint-disable @next/next/no-img-element -- yerel blob ve veri URL’leri, next/image burada kullanılamaz */

import { forwardRef, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { getShareCardDimensions, dataUrlToPngFile } from "./share-utils";
import type { WrappedStats } from "../../lib/types";

const number = (value: number) => value.toLocaleString("tr-TR");

const Poster = forwardRef<HTMLElement, { stats: WrappedStats; username: string; hidden: boolean; avatar?: string | null }>(function Poster({ stats, username, hidden, avatar }, ref) {
  const topics = stats.insights.topics.slice(0, 5);
  const people = stats.social.repliedTo.slice(0, 5);
  const hour = stats.time.activeHour === null ? "—" : `${String(stats.time.activeHour).padStart(2, "0")}:00`;
  const lists = [
    { title: "En çok konuştukların", items: topics.map((topic) => topic.label) },
    { title: "En çok yanıt verdiklerin", items: people.map((person) => "@" + person.username) },
  ];
  const facts = [["Twitter tipin", stats.persona?.name ?? stats.insights.word?.word ?? "—"], ["En yoğun saat", hour], ["En hareketli ay", stats.time.activeMonth ?? "—"], ["En uzun seri", `${number(stats.time.longestStreak.days)} gün`]];
  return <div className="share-card-window share-card-window--poster">
    <article ref={ref} className="share-poster share-poster--portrait" style={{ transform: "scale(" + (200 / 540) + ")", transformOrigin: "top left" }} aria-label="Wrapped'26 paylaşım posteri">
      <div className="share-poster-band" aria-hidden="true" />
      <div className="share-poster-content share-poster-content--wrapped">
        <header className="share-poster-header">
          <span className="display-type share-poster-brand">Wrapped&apos;26</span>
          <span className="share-poster-user">{!hidden && avatar && <img src={avatar} alt="" className="share-poster-avatar" />}{hidden ? "kullanıcı gizlendi" : username ? "@" + username.replace(/^@/, "") : "2026"}</span>
        </header>
        <h2 className="share-poster-title">{stats.insights.sentence ?? "Senin yılın, tek sayfada."}</h2>
        <div className="share-poster-metrics">
          <div><strong>{number(stats.totals.tweets)}</strong><span>tweet</span></div>
          <div><strong>{number(stats.totals.likes)}</strong><span>beğeni</span></div>
        </div>
        <div className="share-poster-lists">
          {lists.map(({ title, items }) => <section key={title}>
            <h3>{title}</h3>
            <ol>{items.length ? items.map((item, index) => <li key={item}><span>{index + 1}</span><strong>{item}</strong></li>) : <li><span>—</span><strong>Veri yok</strong></li>}</ol>
          </section>)}
        </div>
        <dl className="share-poster-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <footer className="share-poster-footer"><span>wrapped-26.vercel.app</span><strong>2026</strong></footer>
      </div>
    </article>
  </div>;
});

export function ShareCard({ stats, username, avatar }: { stats: WrappedStats; username: string; avatar?: string | null }) {
  const posterRef = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const dimensions = getShareCardDimensions("portrait");

  const createFile = async () => {
    if (!posterRef.current) throw new Error("Kart henüz hazır değil.");
    await document.fonts.ready;
    const { toPng } = await import("html-to-image");
    const options = { width: dimensions.width, height: dimensions.height, pixelRatio: dimensions.pixelRatio, style: { transform: "none", transformOrigin: "top left" } };
    // Safari ilk çizimde görselleri atlayabiliyor; ikinci çizim tam çıkıyor.
    await toPng(posterRef.current, options).catch(() => undefined);
    const dataUrl = await toPng(posterRef.current, options);
    return dataUrlToPngFile(dataUrl, "wrapped-26-poster.png");
  };

  const downloadFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  };

  const save = async () => {
    setBusy(true);
    setMessage("");
    try { downloadFile(await createFile()); setMessage("PNG kartın indirildi."); }
    catch { setMessage("Kartı oluşturamadık. Tekrar deneyebilir misin?"); }
    finally { setBusy(false); }
  };

  const share = async () => {
    setBusy(true);
    setMessage("");
    let file: File | null = null;
    try {
      file = await createFile();
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Wrapped'26" });
        setMessage("Kartın paylaşıldı.");
      } else { downloadFile(file); setMessage("Bu cihaz dosya paylaşımını desteklemiyor; PNG kartın indirildi."); }
    } catch (cause) {
      if (cause instanceof Error && cause.name === "AbortError") setMessage("");
      else if (file) { downloadFile(file); setMessage("Paylaşım açılamadı; PNG kartın indirildi."); }
      else setMessage("Kartı oluşturamadık. Tekrar deneyebilir misin?");
    } finally { setBusy(false); }
  };

  return <section className="mt-8 border-t border-current/30 pt-6" aria-labelledby="share-card-title">
    <div><h3 id="share-card-title" className="display-type text-2xl font-bold">Yılını paylaş.</h3><p className="mt-1 max-w-[48ch] text-sm leading-5">Posterini indir ya da telefonunun paylaşım menüsünü aç.</p></div>
    <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
      <input type="checkbox" checked={hidden} onChange={(event) => setHidden(event.target.checked)} className="size-5 accent-[#2B1420]" />
      Kullanıcı adını posterde gizle
    </label>
    <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
      <div className="share-preview-surface flex w-full justify-center overflow-hidden p-4 sm:w-auto"><Poster ref={posterRef} stats={stats} username={username} hidden={hidden} avatar={avatar} /></div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} disabled={busy} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#2B1420] px-5 py-3 font-bold text-[#FCE6EE] disabled:opacity-60"><Download size={18} aria-hidden="true" /> PNG kaydet</button>
        <button type="button" onClick={share} disabled={busy} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-current px-5 py-3 font-bold disabled:opacity-60"><Share2 size={18} aria-hidden="true" /> Paylaş</button>
      </div>
    </div>
    <p className="mt-3 min-h-5 text-sm" role="status" aria-live="polite">{busy ? "Kart hazırlanıyor…" : message}</p>
  </section>;
}

type Friend = NonNullable<WrappedStats["social"]["friend"]>;
const cleanReply = (text: string) => text.replace(/^(?:@\w+\s*)+/, "").replace(/https?:\/\/\S+/g, "").trim();

const FriendPoster = forwardRef<HTMLElement, { friend: Friend; username: string; avatar?: string | null }>(function FriendPoster({ friend, username, avatar }, ref) {
  const since = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long" }).format(new Date(friend.firstDate));
  return <div className="share-card-offscreen" aria-hidden="true">
    <article ref={ref} className="share-poster share-poster--portrait friend-poster">
      <div className="share-poster-band" aria-hidden="true" />
      <div className="share-poster-content share-poster-content--wrapped">
        <header className="share-poster-header"><span className="display-type share-poster-brand">Wrapped&apos;26</span><span className="share-poster-user">arkadaş kartı</span></header>
        <div>
          
          {avatar && <img src={avatar} alt="" className="friend-poster-avatar" />}
          <p className="friend-poster-pair">@{username.replace(/^@/, "")} <span>×</span> @{friend.username}</p>
          <p className="friend-poster-number">{number(friend.count)}</p>
          <p className="friend-poster-label">yanıt · ilki {since}</p>
        </div>
        <div className="friend-poster-quotes">{friend.tweets.map((tweet) => <blockquote key={tweet.id}>“{cleanReply(tweet.text).slice(0, 120)}”</blockquote>)}</div>
        <footer className="share-poster-footer"><span>wrapped-26.vercel.app</span><strong>2026</strong></footer>
      </div>
    </article>
  </div>;
});

export function FriendShareButton({ friend, username, avatar, onBusy }: { friend: Friend; username: string; avatar?: string | null; onBusy?: (busy: boolean) => void }) {
  const ref = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const save = async () => {
    if (!ref.current) return;
    setBusy(true); onBusy?.(true);
    try {
      await document.fonts.ready;
      const { toPng } = await import("html-to-image");
      await toPng(ref.current, { width: 540, height: 960, pixelRatio: 2 }).catch(() => undefined);
      const dataUrl = await toPng(ref.current, { width: 540, height: 960, pixelRatio: 2 });
      const file = dataUrlToPngFile(dataUrl, `wrapped-26-${friend.username}.png`);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url; link.download = file.name;
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
      setDone(true);
    } finally { setBusy(false); onBusy?.(false); }
  };
  return <>
    <FriendPoster ref={ref} friend={friend} username={username} avatar={avatar} />
    <button type="button" onClick={save} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--story-text)] px-5 text-sm font-semibold text-[var(--story-background)] disabled:opacity-60"><Download size={16} aria-hidden="true" /> {busy ? "Hazırlanıyor…" : done ? "İndirildi, tekrar indir" : "Kartı indir"}</button>
  </>;
}
