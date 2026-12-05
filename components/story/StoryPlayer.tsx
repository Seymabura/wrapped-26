"use client";
/* eslint-disable @next/next/no-img-element -- yerel blob ve veri URL’leri, next/image burada kullanılamaz */

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download, Pause, Play, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useRouter } from "next/navigation";
import { themes } from "../../lib/theme";
import { GradientBand } from "./GradientBand";
import { useAppState } from "../app-state";
import { getAvailableScreens } from "./story-utils";
import { dataUrlToPngFile } from "./share-utils";
import { classifyGesture } from "./gesture";
import type { StoryScreen } from "./types";

const DEFAULT_DURATION = 9_000;

export function StoryPlayer({ screens }: { screens: StoryScreen[] }) {
  const router = useRouter();
  const { archive, username, stats, clearData, media, mediaSummary, avatar } = useAppState();
  const reducedMotion = useReducedMotion();
  const availableScreens = useMemo(() => stats ? getAvailableScreens(screens, stats, { media, mediaSummary }) : [], [screens, stats, media, mediaSummary]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const downPoint = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const stageRef = useRef<HTMLElement>(null);
  const [capturing, setCapturing] = useState(false);
  const activeIndex = Math.min(index, Math.max(0, availableScreens.length - 1));
  const current = availableScreens[activeIndex];
  const duration = current?.durationMs ?? DEFAULT_DURATION;
  const progress = current?.manualAdvance ? 0 : Math.min(1, elapsed / duration);

  const exitToHome = useCallback(() => router.push("/"), [router]);
  const next = useCallback(() => {
    setIndex(Math.min(activeIndex + 1, availableScreens.length - 1));
    setElapsed(0);
  }, [activeIndex, availableScreens.length]);
  const previous = useCallback(() => {
    setIndex(Math.max(0, activeIndex - 1));
    setElapsed(0);
  }, [activeIndex]);
  const restart = useCallback(() => {
    setIndex(0);
    setElapsed(0);
    setPaused(false);
  }, []);
  const pause = useCallback(() => { setPaused(true); setShareDialogOpen(true); }, []);
  const resume = useCallback(() => { setShareDialogOpen(false); setPaused(false); }, []);

  useEffect(() => {
    if (!stats) router.replace("/");
  }, [router, stats]);

  useEffect(() => {
    if (paused || !current || current.manualAdvance) return;
    const startedAt = performance.now() - elapsed;
    const timer = window.setInterval(() => {
      const nextElapsed = performance.now() - startedAt;
      if (nextElapsed >= duration) {
        if (index >= availableScreens.length - 1) {
          setElapsed(duration);
          setPaused(true);
        } else {
          setIndex((currentIndex) => Math.min(currentIndex + 1, availableScreens.length - 1));
          setElapsed(0);
        }
      } else setElapsed(nextElapsed);
    }, 50);
    return () => window.clearInterval(timer);
  }, [availableScreens.length, current, duration, elapsed, index, paused]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typingTarget = target?.closest("input, textarea, select, [contenteditable='true']");
      if (typingTarget) return;
      if (event.key === "ArrowRight") { event.preventDefault(); next(); }
      if (event.key === "ArrowLeft") { event.preventDefault(); previous(); }
      if (event.code === "Space" && !target?.closest("button, a")) { event.preventDefault(); setPaused((value) => !value); }
      if (event.key === "Escape") exitToHome();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exitToHome, next, previous]);

  // O anki ekranı PNG olarak indirir. Kontroller ve ilerleme çubuğu görüntüye girmez.
  const downloadScreen = async () => {
    if (!stageRef.current || capturing) return;
    const wasPaused = paused;
    setPaused(true);
    setCapturing(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 80));
      await document.fonts.ready;
      const { toPng } = await import("html-to-image");
      const options = { pixelRatio: 2, cacheBust: false, filter: (node: Node) => !(node instanceof HTMLElement && node.dataset.noCapture !== undefined) };
      // Safari ilk çizimde görselleri (profil fotoğrafı gibi) atlayabiliyor; ikinci çizim tam çıkıyor.
      await toPng(stageRef.current, options).catch(() => undefined);
      const dataUrl = await toPng(stageRef.current, options);
      const file = dataUrlToPngFile(dataUrl, `wrapped-26-${String(activeIndex + 1).padStart(2, "0")}-${current.id}.png`);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url; link.download = file.name;
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    } finally {
      setCapturing(false);
      if (!wasPaused) setPaused(false);
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("button, a, .story-share-dialog")) return;
    downPoint.current = { x: event.clientX, y: event.clientY };
    moved.current = false;
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!downPoint.current) return;
    const distance = Math.hypot(event.clientX - downPoint.current.x, event.clientY - downPoint.current.y);
    if (distance > 10) moved.current = true;
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (!downPoint.current) return;
    const target = event.target as HTMLElement;
    const start = downPoint.current;
    downPoint.current = null;
    if (target.closest("button, a, .story-share-dialog")) return;
    const action = classifyGesture({ start, end: { x: event.clientX, y: event.clientY }, viewportWidth: window.innerWidth, moved: moved.current });
    moved.current = false;
    if (action === "previous") previous();
    if (action === "next") next();
  };

  if (!stats) return <main className="grid min-h-dvh place-items-center bg-[#2B1420] text-[#FCE6EE]" aria-live="polite"><p>Hikâyen hazırlanıyor…</p></main>;
  if (!current) return <main className="grid min-h-dvh place-items-center bg-[#FCE6EE] p-6 text-[#2B1420]">
    <div className="max-w-md text-center"><p className="display-type text-3xl font-bold">Bu arşivde gösterecek hikâye verisi yok.</p>
      <div className="mt-6 flex justify-center gap-3"><button type="button" onClick={exitToHome} className="border border-current px-4 py-3 font-bold">Ana sayfaya dön</button><button type="button" onClick={() => { clearData(); router.replace("/"); }} className="bg-[#2B1420] px-4 py-3 font-bold text-[#FCE6EE]">Verilerimi sil</button></div>
    </div>
  </main>;
  const theme = themes[current.theme];

  return <main
    className={"story-surround relative grid min-h-dvh place-items-center overflow-hidden" + (shareDialogOpen ? " story-share-mode" : "")}
    style={{ "--story-background": theme.background, "--story-text": theme.text, "--story-accent": theme.accent, "--story-muted": theme.muted } as React.CSSProperties}
    onPointerDown={onPointerDown}
    onPointerMove={onPointerMove}
    onPointerUp={onPointerUp}
    onPointerCancel={() => { downPoint.current = null; moved.current = false; }}
  >
    <section ref={stageRef} data-capturing={capturing || undefined} data-dark={theme.background === "#2B1420" || undefined} className="story-stage relative isolate flex h-dvh w-full max-w-[34rem] flex-col overflow-hidden px-6 pb-7 pt-5 transition-colors duration-500 sm:my-4 sm:h-[min(100dvh-2rem,920px)] sm:rounded-[28px] sm:px-8" style={{ "--story-background": theme.background, "--story-text": theme.text, "--story-accent": theme.accent, "--story-muted": theme.muted, color: theme.text } as React.CSSProperties} aria-label={`Wrapped'26 hikâyesi, ${activeIndex + 1}. ekran, toplam ${availableScreens.length} ekran`}>
      <div data-no-capture className="relative z-30 flex items-center gap-1.5" role="progressbar" aria-label="Hikâye ilerlemesi" aria-valuemin={1} aria-valuemax={availableScreens.length} aria-valuenow={activeIndex + 1} aria-valuetext={`${activeIndex + 1} / ${availableScreens.length}${current.manualAdvance ? ", bu ekranda bekliyor" : ""}`}>
        {availableScreens.map((screen, itemIndex) => <span key={screen.id} data-manual={screen.manualAdvance || undefined} className="story-progress-segment h-1 flex-1 overflow-hidden rounded-full bg-current/20">
          <span className="story-progress-track block h-full origin-left rounded-full bg-current" style={{ transform: `scaleX(${itemIndex < activeIndex ? 1 : itemIndex === activeIndex ? progress : 0})` }} />
        </span>)}
      </div>

      <div className="relative z-30 mt-4 flex items-center justify-end gap-2">
        
        {avatar && <img data-no-capture src={avatar} alt="" className="story-avatar mr-auto" />}
        {current.id !== "summary" && <button type="button" data-no-capture onClick={() => void downloadScreen()} className="story-control" aria-label="Bu ekranı resim olarak indir" disabled={capturing}><Download size={18} aria-hidden="true" /></button>}
        <button type="button" data-no-capture onClick={() => setPaused((value) => !value)} className="story-control" aria-label={paused ? "Hikâyeyi sürdür" : "Hikâyeyi duraklat"}>{paused ? <Play size={19} aria-hidden="true" /> : <Pause size={19} aria-hidden="true" />}</button>
        <button type="button" data-no-capture onClick={exitToHome} className="story-control" aria-label="Hikâyeden çık"><X size={20} aria-hidden="true" /></button>
        <button type="button" data-no-capture onClick={() => { clearData(); router.replace("/"); }} className="story-control" aria-label="Verilerimi sil ve çık"><Trash2 size={18} aria-hidden="true" /></button>
      </div>

      <AnimatePresence initial={false}>
        <motion.div key={current.id + "-band"} className="absolute inset-0 z-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.6 }}>
          <GradientBand theme={theme} height={current.id === "opening" ? "42%" : current.id === "summary" ? "10%" : "14%"} />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 flex min-h-0 flex-1 items-center py-8" aria-live="polite" aria-atomic="true">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article key={current.id} className={"story-content w-full" + (current.id === "summary" ? " summary-story-content" : "")} initial={{ opacity: 0, y: reducedMotion ? 0 : 10, scale: 1, filter: reducedMotion ? "blur(0px)" : "blur(8px)" }} animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, y: reducedMotion ? 0 : -6, scale: 1, filter: reducedMotion ? "blur(0px)" : "blur(6px)" }} transition={{ duration: reducedMotion ? 0.16 : 0.48, ease: "easeOut" }}>
            {current.render({ stats, archive: archive!, username, index: activeIndex, total: availableScreens.length, onRestart: restart, onExit: exitToHome, onPause: pause, onResume: resume, media, mediaSummary, avatar })}
          </motion.article>
        </AnimatePresence>
      </div>

      {capturing && <>
        <div className="capture-badge absolute left-6 top-6 z-30">{avatar && <img src={avatar} alt="" />}<span>{username ? "@" + username.replace(/^@/, "") : "Wrapped'26"}</span></div>
        <p className="capture-watermark absolute bottom-4 right-6 z-30">wrapped-26.vercel.app</p>
      </>}
      {paused && !capturing && current.id !== "summary" && <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-black/15 backdrop-blur-[2px]" aria-live="polite"><p className="rounded-full border border-current/50 px-5 py-2 text-sm font-bold">Duraklatıldı</p></div>}
      {(current.manualAdvance || activeIndex < 2) && <p data-no-capture className="relative z-30 mt-auto text-center text-xs font-medium opacity-70">{current.manualAdvance ? "Bitince dokun" : "Dokun · ileri"}</p>}
    </section>
  </main>;
}
