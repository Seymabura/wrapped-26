"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type DragEvent } from "react";
import Link from "next/link";
import { Check, FileText, LoaderCircle, LockKeyhole, ShieldCheck, Upload, X } from "lucide-react";
import { useAppState } from "../components/app-state";
import { isAcceptedArchiveFileName } from "../lib/parse";
import { parseFilesInWorker } from "../lib/worker-client";
import { themes } from "../lib/theme";
import type { ArchiveData } from "../lib/types";

type UploadStatus = "idle" | "processing" | "ready" | "error";
const loadingCopy = ["Tweetlerin sayılıyor.", "Dosyalar taranıyor.", "Yılın toparlanıyor."];
const MAX_FILE_SIZE = 300 * 1024 * 1024;
const meshStyle = {
  "--surface": themes.cobalt.background,
  "--mesh-a": themes.cobalt.meshA,
  "--mesh-b": themes.cobalt.meshB,
  "--mesh-c": themes.cobalt.meshC,
} as CSSProperties;

const steps = [
  { number: "01", title: "Arşivini iste", text: "X ayarlarından hesap arşivini talep et." },
  { number: "02", title: "Dosyaları aç", text: "Arşiv bilgisayarına inince zip dosyasını aç." },
  { number: "03", title: "Üç dosyayı seç", text: "tweets.js, account.js ve like.js dosyalarını birlikte yükle." },
];

export default function Home() {
  const { archive, username, stats, setArchive, setUsername, clearData } = useAppState();
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState(loadingCopy[0]);
  const [dragging, setDragging] = useState(false);
  const [usernameDraft, setUsernameDraft] = useState("");
  const [fileNotices, setFileNotices] = useState<string[]>([]);
  const filesInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status !== "processing") return;
    let index = 0;
    const timer = window.setInterval(() => {
      index = (index + 1) % loadingCopy.length;
      setProgressMessage(loadingCopy[index]);
    }, 1_700);
    return () => window.clearInterval(timer);
  }, [status]);

  const acceptArchive = useCallback((result: ArchiveData) => {
    setArchive(result);
    setStatus("ready");
  }, [setArchive]);

  const startParse = useCallback(async (files: File[]) => {
    setError("");
    setProgress(0);
    setStatus("processing");
    try {
      const result = await parseFilesInWorker(files, (value, message) => {
        setProgress(value);
        if (message) setProgressMessage(message);
      });
      acceptArchive(result);
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : "Dosyayı okuyamadık. X arşivinden bir JavaScript dosyası seç.");
    }
  }, [acceptArchive]);

  const receiveFiles = useCallback((files: File[]) => {
    if (!files.length) return;
    clearData();
    setUsernameDraft("");
    const selected: File[] = [];
    const notices: string[] = [];
    for (const file of files) {
      if (!isAcceptedArchiveFileName(file.name)) notices.push(`Bu dosyaya ihtiyacımız yok: ${file.name}`);
      else if (file.size > MAX_FILE_SIZE) notices.push(`${file.name} 300 MB sınırını aşıyor, bu dosyayı seçmedik.`);
      else selected.push(file);
    }
    setFileNotices(notices);
    if (!selected.length) {
      setStatus("error");
      setError("tweets.js dosyasını seç. Arşivi açtıktan sonra data klasöründe bulabilirsin.");
      return;
    }
    void startParse(selected);
  }, [clearData, startParse]);

  const reset = () => {
    clearData();
    setStatus("idle");
    setError("");
    setFileNotices([]);
    setProgress(0);
    setUsernameDraft("");
    if (filesInput.current) filesInput.current.value = "";
  };

  const finishUsername = () => {
    if (usernameDraft.trim()) setUsername(usernameDraft);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    receiveFiles(Array.from(event.dataTransfer.files));
  };

  const hasAccountName = Boolean(archive?.account?.username || username);

  return <main className="min-h-screen bg-[#E9E6F5] text-[#0E1030]">
    <section className="mesh-surface min-h-[720px] px-5 pb-14 pt-5 sm:px-8 sm:pt-7" style={meshStyle}>
      <header className="mesh-content mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link href="/" className="font-medium tracking-[-0.03em]" aria-label="Wrapped'26 ana sayfa">Wrapped&apos;26</Link>
        <nav aria-label="Ana gezinme" className="flex items-center gap-5 text-sm">
          <Link href="/gizlilik" className="underline decoration-current/30 underline-offset-4 transition hover:decoration-current">Gizlilik</Link>
          <a href="https://github.com/Seymabura/wrapped-26" target="_blank" rel="noopener noreferrer" className="underline decoration-current/30 underline-offset-4 transition hover:decoration-current">GitHub</a>
        </nav>
      </header>

      <div className="mesh-content mx-auto flex w-full max-w-6xl min-w-0 flex-col items-center pt-24 text-center sm:pt-32">
        <p className="text-sm font-medium text-[#0E1030]/65">2026 · kişisel yıl özeti</p>
        <h1 className="serif-type mt-3 text-[clamp(2.75rem,7vw,5rem)] leading-[1.02] tracking-[-0.035em]">Yılından kalanlar.</h1>
        <p className="mt-4 w-full max-w-[44ch] text-base leading-6 text-[#0E1030]/80">Tweetlerini, alışkanlıklarını ve küçük anlarını tek bir hikâyede gör.</p>

        <input ref={filesInput} type="file" accept=".js,text/javascript,application/javascript" multiple className="sr-only" aria-label="tweets.js, account.js ve like.js dosyalarını seç" onChange={(event) => receiveFiles(Array.from(event.currentTarget.files ?? []))} />
        <div onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={onDrop} role="group" aria-label="Arşiv dosyalarını yükleme alanı" className={`mt-10 w-full min-w-0 max-w-[720px] rounded-2xl border border-dashed p-5 text-left backdrop-blur-sm transition-colors sm:p-8 ${dragging ? "border-[#2A3BD8] bg-white/70" : "border-[#0E1030]/30 bg-white/45"}`}>
          {status === "processing" ? <div className="flex min-h-[210px] flex-col items-center justify-center text-center" aria-live="polite">
            <LoaderCircle size={24} className="animate-spin" aria-hidden="true" />
            <p className="mt-4 text-base font-medium">{progressMessage}</p>
            <p className="mt-1 text-sm text-[#0E1030]/65">Dosyaların cihazında işleniyor.</p>
            <div className="mt-5 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-[#0E1030]/10" role="progressbar" aria-label="Dosya işleme ilerlemesi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <div className="h-full rounded-full bg-[#2A3BD8] transition-[width] duration-300" style={{ width: `${progress}%` }} />
            </div>
            <span className="tabular-numbers mt-2 text-xs text-[#0E1030]/65">%{progress}</span>
          </div> : status === "ready" ? <div className="min-h-[210px]" aria-live="polite">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0E1030]/15 pb-4">
              <div className="flex items-start gap-3"><Check size={20} className="mt-1" aria-hidden="true" /><div><h2 className="text-xl font-medium">Arşivin hazır.</h2><p className="mt-1 text-sm text-[#0E1030]/65">Analiz bu sekmenin belleğinde.</p></div></div>
              <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#0E1030]/25 px-4 text-sm font-medium transition hover:bg-white/60" aria-label="Yüklenen verileri sil ve başa dön"><X size={15} aria-hidden="true" /> Verileri sil</button>
            </div>
            {!hasAccountName ? <div className="mt-5 max-w-xl">
              <label htmlFor="username" className="text-base font-medium">Kullanıcı adını yaz</label>
              <p className="mt-1 text-sm leading-5 text-[#0E1030]/70">account.js yoksa kendi yanıtlarını ayırmak için @kullanıcı adını ekle.</p>
              <div className="mt-3 flex gap-2">
                <span className="flex h-11 items-center rounded-lg border border-[#0E1030]/20 px-3 text-sm">@</span>
                <input id="username" value={usernameDraft} onChange={(event) => setUsernameDraft(event.target.value.replace(/^@/, ""))} onKeyDown={(event) => { if (event.key === "Enter") finishUsername(); }} autoComplete="off" spellCheck={false} placeholder="kullaniciadi" className="min-w-0 flex-1 rounded-lg border border-[#0E1030]/20 bg-white/70 px-3 text-base outline-none placeholder:text-[#0E1030]/45 focus:border-[#2A3BD8]" />
                <button type="button" onClick={finishUsername} disabled={!usernameDraft.trim()} className="min-h-11 rounded-full bg-[#0E1030] px-5 text-sm font-medium text-[#E9E6F5] disabled:cursor-not-allowed disabled:opacity-50">Tamam</button>
              </div>
            </div> : <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div><p className="text-xs text-[#0E1030]/65">Tweet</p><p className="serif-type mt-1 text-3xl">{stats?.totals.tweets.toLocaleString("tr-TR") ?? "—"}</p></div>
              <div><p className="text-xs text-[#0E1030]/65">Yanıt verilen kişi</p><p className="serif-type mt-1 text-3xl">{stats?.social.distinctPeople.toLocaleString("tr-TR") ?? "—"}</p></div>
              <div><p className="text-xs text-[#0E1030]/65">Aktif gün</p><p className="serif-type mt-1 text-3xl">{stats?.time.activeDays.toLocaleString("tr-TR") ?? "—"}</p></div>
              <Link href="/wrapped" className="inline-flex min-h-11 w-fit items-center rounded-full bg-[#0E1030] px-5 py-2 text-sm font-medium text-[#E9E6F5] transition hover:bg-[#2A3BD8]">Hikâyeyi aç</Link>
              {stats?.totals.tweets === 0 && <p className="sm:col-span-3 border-t border-[#0E1030]/15 pt-4 text-base">2026’da tweet yok. Bu da başlı başına bir yıl özeti.</p>}
            </div>}
            <p className="mt-5 text-xs text-[#0E1030]/60">{archive?.filesRead.length ?? 0} dosya okundu.</p>
          </div> : <div className="flex min-h-[210px] flex-col items-center justify-center text-center">
            <Upload size={24} strokeWidth={1.5} aria-hidden="true" />
            <p className="mt-4 w-full text-center text-base font-medium">tweets.js, account.js ve like.js dosyalarını buraya bırak</p>
            <p className="mt-1 w-full max-w-[42ch] text-center text-sm leading-5 text-[#0E1030]/65">tweets.js gerekli. Diğer ikisi varsa birlikte seçebilirsin.</p>
            <button type="button" onClick={() => filesInput.current?.click()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0E1030] px-5 py-2 text-sm font-medium text-[#E9E6F5] transition hover:bg-[#2A3BD8]"><FileText size={16} aria-hidden="true" /> Dosyaları seç</button>
          </div>}
          {fileNotices.length > 0 && <div className="mt-4 border-l-2 border-[#E8578A] bg-white/60 p-3 text-sm" role="status" aria-live="polite">{fileNotices.map((notice, index) => <p key={`${notice}-${index}`}>{notice}</p>)}</div>}
          {status === "error" && <div className="mt-4 border-l-2 border-[#E8578A] bg-white/70 p-4" role="alert"><p className="text-sm font-semibold">Dosyayı okuyamadık.</p><p className="mt-1 break-words text-sm leading-5">{error}</p><button type="button" onClick={reset} className="mt-3 text-sm underline underline-offset-4">Tekrar dene</button></div>}
        </div>
        <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-[#0E1030]/70"><LockKeyhole size={14} aria-hidden="true" /> Dosyaların cihazında kalır. <Link href="/gizlilik" className="underline underline-offset-4">Gizlilik ayrıntıları</Link></p>
      </div>
    </section>

    <section className="px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm text-[#0E1030]/60">Başlamak için</p>
        <h2 className="serif-type mt-2 text-3xl leading-tight sm:text-4xl">Üç kısa adım.</h2>
        <div className="mt-8 grid border-t border-[#0E1030]/15 md:grid-cols-3">
          {steps.map(({ number, title, text }, index) => <article key={number} className={`py-5 md:pr-7 ${index > 0 ? "md:border-l md:border-[#0E1030]/15 md:pl-7" : ""} ${index < 2 ? "border-b border-[#0E1030]/15 md:border-b-0" : ""}`}>
            <span className="serif-type text-xl text-[#2A3BD8]">{number}</span>
            <h3 className="mt-3 text-base font-medium">{title}</h3>
            <p className="mt-1 max-w-[42ch] text-sm leading-5 text-[#0E1030]/70">{text}</p>
          </article>)}
        </div>
      </div>
    </section>

    <footer className="border-t border-[#0E1030]/10 px-5 py-5 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 text-sm text-[#0E1030]/65 sm:flex-row sm:items-center sm:justify-between">
        <span>Wrapped&apos;26 · Senin yılın, senin cihazında.</span>
        <span className="flex items-center gap-2"><ShieldCheck size={15} aria-hidden="true" /> Yüklediğin arşiv sunucuya gönderilmez.</span>
      </div>
    </footer>
  </main>;
}
