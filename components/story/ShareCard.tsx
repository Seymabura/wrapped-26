"use client";

import { forwardRef, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { getShareCardDimensions, dataUrlToPngFile, type ShareCardSize } from "./share-utils";
import type { WrappedStats } from "../../lib/types";

const number = (value: number) => value.toLocaleString("tr-TR");

const Poster = forwardRef<HTMLElement, { stats: WrappedStats; username: string; hidden: boolean; size: ShareCardSize }>(function Poster({ stats, username, hidden, size }, ref) {
  const isPortrait = size === "portrait";
  const scale = 200 / 540;
  const topWords = stats.topics.words.slice(0, 3).map(({ value }) => value);
  return <div className="share-card-window" style={{ width: 200, height: isPortrait ? 356 : 200 }}>
    <article
      ref={ref}
      className={"share-poster " + (isPortrait ? "share-poster--portrait" : "share-poster--square")}
      style={{ transform: "scale(" + scale + ")", transformOrigin: "top left" }}
      aria-label="Wrapped'26 paylaşım kartı önizlemesi"
    >
      <div className="share-poster-shape share-poster-shape--large" aria-hidden="true" />
      <div className="share-poster-shape share-poster-shape--small" aria-hidden="true" />
      <div className="share-poster-content">
        <header className="share-poster-header">
          <span className="display-type share-poster-brand">Wrapped&apos;26</span>
          <span className="share-poster-user">{hidden ? "kullanıcı gizlendi" : username ? "@" + username.replace(/^@/, "") : "@" + "sen"}</span>
        </header>
        {isPortrait ? <>
          <div className="share-poster-intro">2026&apos;DA TL&apos;DE</div>
          <div className="share-poster-tweets">{number(stats.totals.tweets)}</div>
          <div className="share-poster-caption">tweet attın.</div>
          <div className="share-poster-grid">
            <div><span>Beğeni</span><strong>{number(stats.totals.likes)}</strong></div>
            <div><span>Aktif gün</span><strong>{number(stats.time.activeDays)} / {number(stats.time.elapsedDays)}</strong></div>
            <div><span>En uzun seri</span><strong>{number(stats.time.longestStreak.days)} gün</strong></div>
            <div><span>En aktif saat</span><strong>{stats.time.activeHour === null ? "—" : stats.time.activeHour.toString().padStart(2, "0") + ":00"}</strong></div>
            <div><span>Konuştuğun kişi</span><strong>{number(stats.social.distinctPeople)}</strong></div>
          </div>
          <div className="share-poster-words">
            <span>Bu yılın kelimeleri</span>
            <strong>{topWords.length ? topWords.join("  ·  ") : "—"}</strong>
          </div>
        </> : <>
          <div className="share-poster-square-hero">
            <div><div className="share-poster-intro">2026&apos;DA TL&apos;DE</div><div className="share-poster-tweets">{number(stats.totals.tweets)}</div><div className="share-poster-caption">tweet attın.</div></div>
            <div className="share-poster-square-stamp" aria-hidden="true">bir<br />yıl<br />sende</div>
          </div>
          <div className="share-poster-grid share-poster-grid--square">
            <div><span>Beğeni</span><strong>{number(stats.totals.likes)}</strong></div>
            <div><span>Aktif gün</span><strong>{number(stats.time.activeDays)} / {number(stats.time.elapsedDays)}</strong></div>
            <div><span>En uzun seri</span><strong>{number(stats.time.longestStreak.days)} gün</strong></div>
            <div><span>En aktif saat</span><strong>{stats.time.activeHour === null ? "—" : stats.time.activeHour.toString().padStart(2, "0") + ":00"}</strong></div>
            <div><span>Konuştuğun kişi</span><strong>{number(stats.social.distinctPeople)}</strong></div>
          </div>
          <div className="share-poster-words">
            <span>Bu yılın kelimeleri</span>
            <strong>{topWords.length ? topWords.join("  ·  ") : "—"}</strong>
          </div>
        </>}
        <footer className="share-poster-footer"><span>Senin yılın. Senin dilin.</span><strong>wrapped26.app</strong></footer>
      </div>
    </article>
  </div>;
});

export function ShareCard({ stats, username }: { stats: WrappedStats; username: string }) {
  const posterRef = useRef<HTMLElement>(null);
  const [size, setSize] = useState<ShareCardSize>("portrait");
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const dimensions = getShareCardDimensions(size);
  const fileName = "wrapped26-" + (size === "portrait" ? "hikaye" : "kare") + ".png";

  const createFile = async () => {
    if (!posterRef.current) throw new Error("Kart henüz hazır değil.");
    await document.fonts.ready;
    const { toPng } = await import("html-to-image");
    const dataUrl = await toPng(posterRef.current, {
      width: dimensions.width,
      height: dimensions.height,
      pixelRatio: dimensions.pixelRatio,
      style: { transform: "none", transformOrigin: "top left" },
    });
    return dataUrlToPngFile(dataUrl, fileName);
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
    try {
      const file = await createFile();
      downloadFile(file);
      setMessage("PNG kartın indirildi.");
    } catch {
      setMessage("Kartı oluşturamadık. Tekrar deneyebilir misin?");
    } finally {
      setBusy(false);
    }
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
      } else {
        downloadFile(file);
        setMessage("Bu cihaz dosya paylaşımını desteklemiyor; PNG kartın indirildi.");
      }
    } catch (cause) {
      if (cause instanceof Error && cause.name === "AbortError") setMessage("");
      else if (file) {
        downloadFile(file);
        setMessage("Paylaşım açılamadı; PNG kartın indirildi.");
      } else setMessage("Kartı oluşturamadık. Tekrar deneyebilir misin?");
    } finally {
      setBusy(false);
    }
  };

  return <section className="mt-8 border-t border-current/30 pt-6" aria-labelledby="share-card-title">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h3 id="share-card-title" className="display-type text-2xl font-bold">Yılını paylaş.</h3><p className="mt-1 max-w-[48ch] text-sm leading-5">Kartı indir ya da telefonunun paylaşım menüsünü aç.</p></div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Paylaşım kartı boyutu">
        <button type="button" aria-pressed={size === "portrait"} onClick={() => setSize("portrait")} className="share-option">Hikâye · 1080 × 1920</button>
        <button type="button" aria-pressed={size === "square"} onClick={() => setSize("square")} className="share-option">Kare · 1080 × 1080</button>
      </div>
    </div>
    <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
      <input type="checkbox" checked={hidden} onChange={(event) => setHidden(event.target.checked)} className="size-5 accent-[#2E3BFF]" />
      Gizli mod: kullanıcı adlarını kartta gizle
    </label>
    <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
      <div className="share-preview-surface flex w-full justify-center overflow-hidden p-4 sm:w-auto">
        <Poster ref={posterRef} stats={stats} username={username} hidden={hidden} size={size} />
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} disabled={busy} className="inline-flex min-h-12 items-center gap-2 bg-[#17134A] px-4 py-3 font-bold text-[#F1EEFF] disabled:opacity-60"><Download size={18} aria-hidden="true" /> PNG kaydet</button>
        <button type="button" onClick={share} disabled={busy} className="inline-flex min-h-12 items-center gap-2 border-2 border-current px-4 py-[10px] font-bold disabled:opacity-60"><Share2 size={18} aria-hidden="true" /> Paylaş</button>
      </div>
    </div>
    <p className="mt-3 min-h-5 text-sm" role="status" aria-live="polite">{busy ? "Kart hazırlanıyor…" : message}</p>
  </section>;
}
