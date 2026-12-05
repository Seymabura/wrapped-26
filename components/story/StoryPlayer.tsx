"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useRouter } from "next/navigation";
import { themes } from "../../lib/theme";
import { useAppState } from "../app-state";
import { getAvailableScreens } from "./story-utils";
import type { StoryScreen } from "./types";

const DEFAULT_DURATION = 7_000;

export function StoryPlayer({ screens }: { screens: StoryScreen[] }) {
  const router = useRouter();
  const { archive, username, stats, clearData } = useAppState();
  const reducedMotion = useReducedMotion();
  const availableScreens = useMemo(() => stats ? getAvailableScreens(screens, stats) : [], [screens, stats]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const downPoint = useRef<{ x: number; y: number } | null>(null);
  const holdTimer = useRef<number | null>(null);
  const held = useRef(false);
  const swipeHandled = useRef(false);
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

  useEffect(() => () => { if (holdTimer.current !== null) window.clearTimeout(holdTimer.current); }, []);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("button, a, .story-share-dialog")) return;
    downPoint.current = { x: event.clientX, y: event.clientY };
    held.current = false;
    holdTimer.current = window.setTimeout(() => {
      held.current = true;
      setPaused(true);
    }, 250);
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    if (!downPoint.current) return;
    const swipeDistance = event.clientY - downPoint.current.y;
    const target = event.target as HTMLElement;
    downPoint.current = null;
    if (target.closest(".story-manual-scroll") && Math.abs(swipeDistance) > 16) return;
    if (swipeDistance > 80) {
      swipeHandled.current = true;
      exitToHome();
      return;
    }
    if (held.current) return;
    if (target.closest("button, a, .story-share-dialog")) return;
    if (event.clientX < window.innerWidth / 2) previous();
    else next();
  };

  if (!stats) return <main className="grid min-h-dvh place-items-center bg-[#17134A] text-[#F1EEFF]" aria-live="polite"><p>Hikâyen hazırlanıyor…</p></main>;
  if (!current) return <main className="grid min-h-dvh place-items-center bg-[#F1EEFF] p-6 text-[#17134A]">
    <div className="max-w-md text-center"><p className="display-type text-3xl font-bold">Bu arşivde gösterecek hikâye verisi yok.</p>
      <div className="mt-6 flex justify-center gap-3"><button type="button" onClick={exitToHome} className="border border-current px-4 py-3 font-bold">Ana sayfaya dön</button><button type="button" onClick={() => { clearData(); router.replace("/"); }} className="bg-[#17134A] px-4 py-3 font-bold text-[#F1EEFF]">Verilerimi sil</button></div>
    </div>
  </main>;
  const theme = themes[current.theme];

  return <main
    className={"story-surround mesh-surface relative grid min-h-dvh place-items-center overflow-hidden" + (shareDialogOpen ? " story-share-mode" : "")}
    style={{ "--story-background": theme.background, "--surface": theme.background, "--story-text": theme.text, "--story-accent": theme.shape, "--mesh-a": theme.meshA, "--mesh-b": theme.meshB, "--mesh-c": theme.meshC } as React.CSSProperties}
    onPointerDown={onPointerDown}
    onPointerUp={onPointerUp}
    onPointerCancel={() => { if (holdTimer.current !== null) window.clearTimeout(holdTimer.current); downPoint.current = null; }}
    onClick={(event) => { if (swipeHandled.current) { swipeHandled.current = false; event.preventDefault(); } }}
  >
    <section className="story-stage mesh-surface relative isolate flex h-dvh w-full flex-col overflow-hidden px-6 pb-8 pt-5 sm:px-8" style={{ "--surface": theme.background, "--story-background": theme.background, "--story-text": theme.text, "--story-accent": theme.shape, "--mesh-a": theme.meshA, "--mesh-b": theme.meshB, "--mesh-c": theme.meshC, color: theme.text } as React.CSSProperties} aria-label={`Wrapped'26 hikâyesi, ${activeIndex + 1}. ekran, toplam ${availableScreens.length} ekran`}>
      <div className="relative z-30 flex items-center gap-1.5" role="progressbar" aria-label="Hikâye ilerlemesi" aria-valuemin={1} aria-valuemax={availableScreens.length} aria-valuenow={activeIndex + 1} aria-valuetext={`${activeIndex + 1} / ${availableScreens.length}${current.manualAdvance ? ", bu ekranda bekliyor" : ""}`}>
        {availableScreens.map((screen, itemIndex) => <span key={screen.id} data-manual={screen.manualAdvance || undefined} className="story-progress-segment h-1 flex-1 overflow-hidden rounded-full bg-current/20">
          <span className="story-progress-track block h-full origin-left rounded-full bg-current" style={{ transform: `scaleX(${itemIndex < activeIndex ? 1 : itemIndex === activeIndex ? progress : 0})` }} />
        </span>)}
      </div>

      <div className="relative z-30 mt-4 flex justify-end gap-2">
        <button type="button" onClick={() => setPaused((value) => !value)} className="story-control" aria-label={paused ? "Hikâyeyi sürdür" : "Hikâyeyi duraklat"}>{paused ? <Play size={19} aria-hidden="true" /> : <Pause size={19} aria-hidden="true" />}</button>
        <button type="button" onClick={exitToHome} className="story-control" aria-label="Hikâyeden çık"><X size={20} aria-hidden="true" /></button>
        <button type="button" onClick={() => { clearData(); router.replace("/"); }} className="story-control" aria-label="Verilerimi sil ve çık"><Trash2 size={18} aria-hidden="true" /></button>
      </div>

      <motion.div layout={!reducedMotion} layoutId={reducedMotion ? undefined : "wrapped-story-shape"} className="story-shared-shape pointer-events-none absolute z-0" style={{ backgroundColor: theme.shape, borderRadius: activeIndex % 2 === 0 ? "43% 57% 38% 62% / 46% 35% 65% 54%" : "58% 42% 61% 39% / 36% 58% 42% 64%", left: activeIndex % 2 === 0 ? "-18%" : "68%", top: activeIndex % 2 === 0 ? "64%" : "22%" }} transition={{ layout: { type: "spring", stiffness: 90, damping: 22 }, backgroundColor: { duration: reducedMotion ? 0 : 0.6 }, borderRadius: { duration: reducedMotion ? 0 : 0.6 } }} aria-hidden="true" />

      <div className="relative z-10 flex min-h-0 flex-1 items-center py-8" aria-live="polite" aria-atomic="true">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article key={current.id} className="story-content w-full" initial={{ opacity: 0, y: reducedMotion ? 0 : 10, scale: 1, filter: reducedMotion ? "blur(0px)" : "blur(8px)" }} animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, y: reducedMotion ? 0 : -6, scale: 1, filter: reducedMotion ? "blur(0px)" : "blur(6px)" }} transition={{ duration: reducedMotion ? 0.16 : 0.48, ease: "easeOut" }}>
            {current.render({ stats, archive: archive!, username, index: activeIndex, total: availableScreens.length, onRestart: restart, onExit: exitToHome, onPause: pause, onResume: resume })}
          </motion.article>
        </AnimatePresence>
      </div>

      {paused && <div className="absolute inset-0 z-20 grid place-items-center bg-black/25" aria-live="polite"><p className="rounded-full border border-current/50 px-5 py-2 text-sm font-bold">Duraklatıldı</p></div>}
      <p className="relative z-30 mt-auto text-center text-xs font-medium opacity-70">{current.manualAdvance ? "Okumayı bitirince dokun veya → tuşuna bas" : "İleri · dokun / →    Geri · ←"}</p>
    </section>
  </main>;
}
