"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, FileText, LoaderCircle, LockKeyhole, ShieldCheck, Sparkles, Upload, X } from "lucide-react";
import { useAppState } from "../components/app-state";
import { parseFilesInWorker } from "../lib/worker-client";
import { isAcceptedArchiveFileName } from "../lib/parse";
import type { ArchiveData } from "../lib/types";

type UploadStatus = "idle" | "processing" | "ready" | "error";
const loadingCopy = ["tweetlerin sayılıyor…", "gece 3 tweetlerin tespit ediliyor 💀", "ment attığın kişiler listeleniyor…", "2026 arşivin toparlanıyor…"];
const MAX_FILE_SIZE = 300 * 1024 * 1024;

const steps = [
  { number: "01", icon: ArrowUpRight, title: "Arşivini iste", text: "X → Ayarlar → Hesabın → İndir ve arşivle → Arşiv iste." },
  { number: "02", icon: FileText, title: "Mailini kontrol et", text: "Arşiv hazır olunca indirip cihazında aç. iPhone’da Dosyalar uygulamasında zip’e dokun, kendisi açılır." },
  { number: "03", icon: Upload, title: "Dosyaları seç", text: "data klasöründen tweets.js, account.js ve like.js dosyalarını seç. Diğer dosyalara, DM’lerine dokunmuyoruz bile." },
];

export default function Home() {
  const { archive, username, stats, setArchive, setUsername, clearData } = useAppState();
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState(loadingCopy[0]);
  const [dragging, setDragging] = useState(false);
  const [usernameDraft, setUsernameDraft] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);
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
      setError(cause instanceof Error ? cause.message : "Dosya okunamadı. Bir X arşiv dosyası seçtiğinden emin ol.");
    }
  }, [acceptArchive]);

  const receiveFiles = useCallback((files: File[]) => {
    if (!files.length) return;
    clearData();
    setUsernameDraft("");
    const selected: File[] = [];
    const notices: string[] = [];
    for (const file of files) {
      if (!isAcceptedArchiveFileName(file.name)) {
        notices.push(`Bu dosyaya ihtiyacımız yok: ${file.name}`);
      } else if (file.size > MAX_FILE_SIZE) {
        notices.push(`${file.name} 300 MB sınırını aşıyor, bu dosyayı seçmedik.`);
      } else {
        selected.push(file);
      }
    }
    setFileNotices(notices);
    if (!selected.length) {
      setStatus("error");
      setError("tweets.js dosyasını seçmedin. Arşivi açtıktan sonra data klasörünün içinde.");
      return;
    }
    void startParse(selected);
  }, [clearData, startParse]);

  const tryDemo = useCallback(async () => {
    clearData();
    setUsernameDraft("");
    setFileNotices([]);
    setDemoLoading(true);
    setError("");
    setProgress(0);
    setStatus("processing");
    try {
      const names = ["tweets.js", "tweets-part1.js", "account.js", "like.js"];
      const files = await Promise.all(names.map(async (name) => {
        const response = await fetch(`/demo/${name}`);
        if (!response.ok) throw new Error("Demo verisi açılamadı. Sayfayı yenileyip tekrar dene.");
        return new File([await response.blob()], name, { type: "text/javascript" });
      }));
      const result = await parseFilesInWorker(files, (value, message) => {
        setProgress(value);
        if (message) setProgressMessage(message);
      });
      acceptArchive(result);
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : "Demo yüklenemedi. Birazdan tekrar deneyebilir misin?");
    } finally {
      setDemoLoading(false);
    }
  }, [acceptArchive, clearData]);

  const reset = () => {
    clearData();
    setStatus("idle");
    setError("");
    setFileNotices([]);
    setProgress(0);
    setUsernameDraft("");
    setDemoLoading(false);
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

  return <main className="relative isolate min-h-screen overflow-hidden bg-[#0A0A0F] text-[#F4F5F7]">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-60 left-[52%] h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-[#144B6B]/20 blur-[120px]" />
      <div className="absolute right-[-11rem] top-[38rem] h-[26rem] w-[26rem] rounded-full bg-[#C9F269]/[0.07] blur-[110px]" />
      <div className="noise absolute inset-0 opacity-[0.035]" />
    </div>

    <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
      <a href="#top" className="flex items-center gap-2.5" aria-label="Wrapped'26 ana sayfa">
        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#C9F269] font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-[#11140D]">W</span>
        <span className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold tracking-tight">Wrapped&apos;26</span>
      </a>
      <a href="#gizlilik" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/20 hover:text-white sm:px-4 sm:text-sm">
        <LockKeyhole size={14} aria-hidden="true" /> Gizlilik önce
      </a>
    </header>

    <section id="top" className="mx-auto grid w-full max-w-7xl items-center gap-10 px-5 pb-16 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:px-12 lg:pb-24 lg:pt-20">
      <div className="max-w-2xl">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#C9F269]/20 bg-[#C9F269]/[0.07] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6F59B]">
          <Sparkles size={13} aria-hidden="true" /> 2026 sezon finali
        </div>
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-[3.6rem] font-bold leading-[0.98] tracking-[-0.065em] sm:text-7xl lg:text-[5.5rem]">
          Wrapped<span className="text-[#C9F269]">&apos;26</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-300 sm:text-xl">2026&apos;da TL&apos;de neler yaptın, hepsini çıkardık.</p>
        <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-500 sm:text-base">Bir yılın tweetleri, küçük zaferleri ve “bunu niye gece 3’te yazdım” anları. Hepsi tek bir hikâyede.</p>
        <a href="#yukle" className="mt-8 inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-[#C9F269] px-5 py-3 text-sm font-bold text-[#11140D] shadow-[0_10px_40px_rgba(201,242,105,0.12)] transition hover:-translate-y-0.5 hover:bg-[#D5FA83] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9F269]">
          Arşivini yükle <ArrowDown size={16} aria-hidden="true" />
        </a>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-[#C9F269]" aria-hidden="true" /> Dosyan cihazından çıkmaz</span>
          <span>Sunucu yok, hesap açmak yok</span>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[27rem] lg:mr-0">
        <div aria-hidden="true" className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-[#C9F269]/10 via-transparent to-[#67C9F2]/10 blur-2xl" />
        <div className="relative overflow-hidden rounded-[1.8rem] border border-white/10 bg-[#111219]/90 p-5 shadow-[0_32px_100px_rgba(0,0,0,0.4)] sm:p-6">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">kişisel sezon finalin</p>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold">Timeline, ama sayılarla.</p>
            </div>
            <span className="rounded-lg border border-white/10 px-2.5 py-1 font-mono text-[10px] text-zinc-400">26 / 26</span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#17191D] p-4">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">ana karakter enerjisi</p>
              <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold">%100</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]"><div className="h-full w-[78%] rounded-full bg-[#C9F269]" /></div>
            </div>
            <div className="rounded-2xl bg-[#17191D] p-4">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">gece vardiyası</p>
              <p className="mt-3 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold">03:17<span className="ml-1 text-sm font-medium text-zinc-500">AM</span></p>
              <div className="mt-3 flex h-1.5 items-end gap-1">
                {[25, 42, 34, 60, 48, 78, 55, 90, 68, 100, 62, 80, 46, 72, 38, 56, 28, 45, 33, 67].map((height, i) => <span key={i} className={`w-full rounded-full ${i === 9 ? "bg-[#F0A15A]" : "bg-white/20"}`} style={{ height: `${height}%` }} />)}
              </div>
            </div>
          </div>
          <div className="mt-3 rounded-2xl border border-white/[0.07] bg-[#14151A] p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">yılın kelime bulutu</p>
              <span className="text-[10px] text-zinc-600">sadece sana özel</span>
            </div>
            <div className="mt-4 flex min-h-20 flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center font-[family-name:var(--font-space-grotesk)]">
              <span className="text-2xl font-bold text-[#C9F269]">bence</span><span className="text-sm text-zinc-400">ya</span><span className="text-lg font-semibold text-[#75C7EB]">arkadaşlar</span><span className="text-xs text-zinc-500">şaka</span><span className="text-base font-medium text-[#F0A15A]">haklısın</span><span className="text-xs text-zinc-500">aynen</span><span className="text-xl font-bold text-white">kanka</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-[10px] text-zinc-600">
            <span>tamamen cihazında hesaplanır</span><span>01 — 13</span>
          </div>
        </div>
        <div className="absolute -bottom-4 -left-3 hidden rounded-xl border border-white/10 bg-[#17191D] px-3.5 py-2.5 text-xs text-zinc-300 shadow-xl sm:block">
          <span className="mr-2 text-[#C9F269]">✳</span> Bu sene de buradaydın.
        </div>
      </div>
    </section>

    <section className="mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8 lg:px-12 lg:pb-24">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9F269]">3 kısa adım</p><h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-tight sm:text-3xl">Arşivini al, yılını gör.</h2></div>
        <span className="hidden text-xs text-zinc-600 sm:block">Yaklaşık 2 dakika</span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {steps.map(({ number, icon: Icon, title, text }) => <article key={number} className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:border-white/[0.14] hover:bg-white/[0.04] sm:p-6">
          <div className="flex items-center justify-between"><span className="font-mono text-xs text-zinc-600">{number}</span><span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#16181D] text-zinc-300 group-hover:text-[#C9F269]"><Icon size={16} aria-hidden="true" /></span></div>
          <h3 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-zinc-500">{text}</p>
        </article>)}
      </div>
    </section>

    <section id="yukle" className="mx-auto w-full max-w-7xl scroll-mt-8 px-5 pb-20 sm:px-8 lg:px-12 lg:pb-28">
      <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-16">
        <div className="max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#75C7EB]">sıra sende</p>
          <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight sm:text-4xl">Dosyanı bırak.<br />Gerisini biz sayalım.</h2>
          <p className="mt-4 text-sm leading-6 text-zinc-500">Arşivini cihazında açıp yalnızca ilgili .js dosyalarını seç. Analiz tarayıcında, arka planda çalışır.</p>
          <button type="button" onClick={tryDemo} disabled={status === "processing" || demoLoading} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.07] disabled:cursor-wait disabled:opacity-60">
            {demoLoading ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Sparkles size={16} className="text-[#C9F269]" aria-hidden="true" />}
            Demo ile dene <ArrowRight size={14} aria-hidden="true" />
          </button>
          <p className="mt-2 pl-1 text-[11px] text-zinc-600">Sahte veriler kullanır; gerçek arşivine dokunmaz.</p>
        </div>

        <div>
          <input ref={filesInput} type="file" accept=".js,text/javascript,application/javascript" multiple className="sr-only" aria-label="tweets.js ve varsa account.js, like.js dosyalarını seç" onChange={(event) => receiveFiles(Array.from(event.currentTarget.files ?? []))} />

          <div onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={onDrop} role="group" aria-label="Arşiv yükleme alanı" className={`rounded-[1.6rem] border border-dashed p-5 transition sm:p-7 ${dragging ? "border-[#C9F269]/70 bg-[#C9F269]/[0.055]" : "border-white/15 bg-[#111219]/70"}`}>
            {status === "processing" ? <div className="flex min-h-64 flex-col items-center justify-center text-center" aria-live="polite">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C9F269]/20 bg-[#C9F269]/[0.08] text-[#C9F269]"><LoaderCircle size={24} className="animate-spin" aria-hidden="true" /></span>
              <p className="mt-5 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold">{progressMessage}</p>
              <p className="mt-1 max-w-sm truncate text-xs text-zinc-500">{progress < 97 ? "Dosyalar cihazında işleniyor" : "İstatistikler hazırlanıyor"}</p>
              <div className="mt-6 h-2 w-full max-w-sm overflow-hidden rounded-full bg-white/[0.08]" role="progressbar" aria-label="Arşiv işleme ilerlemesi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
                <div className="h-full rounded-full bg-[#C9F269] transition-[width] duration-300" style={{ width: `${progress}%` }} />
              </div>
              <span className="mt-2 font-mono text-xs text-zinc-500">%{progress}</span>
            </div> : status === "ready" && stats ? <div className="min-h-64" aria-live="polite">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C9F269]/10 text-[#C9F269]"><Check size={20} aria-hidden="true" /></span><div><p className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold">Arşivin hazır.</p><p className="mt-0.5 text-xs text-zinc-500">İşlem cihazında tamamlandı.</p></div></div>
                <button type="button" onClick={reset} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs text-zinc-500 transition hover:bg-white/[0.06] hover:text-white" aria-label="Yüklenen verileri sil ve başa dön"><X size={14} aria-hidden="true" /> Verilerimi sil</button>
              </div>
              {!hasAccountName ? <div className="mt-6 rounded-xl border border-[#F0A15A]/20 bg-[#F0A15A]/[0.06] p-4">
                <label htmlFor="username" className="text-sm font-semibold">Bir küçük bilgi daha</label>
                <p className="mt-1 text-xs leading-5 text-zinc-500">Arşivinde hesap dosyası yok. Kendine cevaplarını ayırt etmek için kullanıcı adını yaz.</p>
                <div className="mt-3 flex gap-2">
                  <span className="flex h-11 items-center rounded-xl border border-white/10 bg-black/20 px-3 text-sm text-zinc-500">@</span>
                  <input id="username" value={usernameDraft} onChange={(event) => setUsernameDraft(event.target.value.replace(/^@/, ""))} onKeyDown={(event) => { if (event.key === "Enter") finishUsername(); }} autoComplete="off" spellCheck={false} placeholder="kullaniciadi" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-3 text-sm text-white outline-none placeholder:text-zinc-700 focus:border-[#C9F269]/50" />
                  <button type="button" onClick={finishUsername} disabled={!usernameDraft.trim()} className="rounded-xl bg-[#C9F269] px-4 text-sm font-bold text-[#11140D] disabled:cursor-not-allowed disabled:opacity-40">Tamam</button>
                </div>
              </div> : <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white/[0.04] p-3.5"><p className="text-[10px] uppercase tracking-wider text-zinc-500">2026 tweetlerin</p><p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold">{stats.totals.tweets.toLocaleString("tr-TR")}</p></div>
                <div className="rounded-xl bg-white/[0.04] p-3.5"><p className="text-[10px] uppercase tracking-wider text-zinc-500">cevap verdiğin kişi</p><p className="mt-1 truncate font-[family-name:var(--font-space-grotesk)] text-2xl font-bold">{stats.social.distinctPeople.toLocaleString("tr-TR")}</p></div>
                <div className="col-span-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5 sm:col-span-1"><p className="text-[10px] uppercase tracking-wider text-zinc-500">okunan dosyalar</p><p className="mt-1 text-sm font-semibold">{archive?.filesRead.length ?? 0} dosya</p></div>
                {stats.totals.tweets === 0 && <p className="col-span-full rounded-xl border border-[#75C7EB]/15 bg-[#75C7EB]/[0.05] p-3.5 text-sm text-zinc-300">2026’da hiç tweet atmamışsın. Saygı duyuyoruz, huzurlu bir yıl 🧘</p>}
              </div>}
              {!hasAccountName && stats?.totals.tweets === 0 && <p className="mt-4 rounded-xl bg-white/[0.04] p-3.5 text-sm text-zinc-300">2026’da hiç tweet atmamışsın. Saygı duyuyoruz, huzurlu bir yıl 🧘</p>}
            </div> : <>
              <div className="flex min-h-40 flex-col items-center justify-center text-center">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl transition ${dragging ? "bg-[#C9F269]/15 text-[#C9F269]" : "bg-white/[0.055] text-zinc-300"}`}><Upload size={21} aria-hidden="true" /></span>
                <p className="mt-4 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold">{dragging ? "Tamam, buraya bırak." : "Arşivini buraya bırak"}</p>
                <p className="mt-1 text-xs text-zinc-500">.js dosyaları · birden fazla seçebilir ya da sürükleyip bırakabilirsin</p>
              </div>
              <div className="grid gap-2">
                <button type="button" onClick={() => filesInput.current?.click()} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#F4F5F7] px-4 py-3 text-sm font-bold text-[#111216] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9F269]">
                  <FileText size={17} aria-hidden="true" /> Dosyalarını seç
                </button>
              </div>
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#75C7EB]/10 bg-[#75C7EB]/[0.045] px-3.5 py-3 text-[11px] leading-5 text-zinc-400">
                <LockKeyhole size={14} className="mt-0.5 shrink-0 text-[#75C7EB]" aria-hidden="true" />
                <p><span className="font-semibold text-zinc-200">Sadece seçtiğin arşiv dosyalarını okuyoruz.</span> tweets.js zorunlu; account.js ve like.js yoksa sorun değil. Diğer dosyalara, DM’lerine dokunmuyoruz bile.
                </p>
              </div>
            </>}

            {fileNotices.length > 0 && <div className="mt-4 space-y-1 rounded-xl border border-[#F0A15A]/20 bg-[#F0A15A]/[0.06] p-3 text-xs text-[#F7C19B]" role="status" aria-live="polite">
              {fileNotices.map((notice, index) => <p key={`${notice}-${index}`}>{notice}</p>)}
            </div>}

            {status === "error" && <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#F07C72]/20 bg-[#F07C72]/[0.07] p-4" role="alert">
              <X size={17} className="mt-0.5 shrink-0 text-[#F07C72]" aria-hidden="true" />
              <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-[#FFD0CC]">Bu dosyayı okuyamadık.</p><p className="mt-1 break-words text-xs leading-5 text-zinc-400">{error}</p></div>
              <button type="button" onClick={reset} className="shrink-0 rounded-lg px-2 py-1 text-xs text-zinc-400 hover:bg-white/[0.07] hover:text-white">Tekrar dene</button>
            </div>}
          </div>
          <p className="mt-3 text-center text-[11px] text-zinc-600">{status === "ready" ? "Verilerin yalnızca bu sekmenin belleğinde duruyor." : "Dosya başına en fazla 300 MB · büyük dosyalar Worker’da işlenir."}</p>
        </div>
      </div>
    </section>

    <section id="gizlilik" className="border-y border-white/[0.07] bg-[#0E1013]">
      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-8 sm:px-8 md:grid-cols-[auto_1fr_auto] md:items-center lg:px-12">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C9F269]/15 bg-[#C9F269]/[0.06] text-[#C9F269]"><ShieldCheck size={20} aria-hidden="true" /></span>
        <div><h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold">Gizlilik sözü kısa ve net.</h2><p className="mt-1 max-w-3xl text-xs leading-5 text-zinc-500 sm:text-sm">Dosyan cihazından hiç çıkmıyor. Sunucumuz yok. Emin olmak için sayfa açıldıktan sonra internetini kapat, yine çalışır.</p></div>
        <a href="#acik-kaynak" className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-[#C9F269]">Açık kaynak · yakında <ArrowUpRight size={13} aria-hidden="true" /></a>
      </div>
    </section>

    <footer id="acik-kaynak" className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-6 text-[11px] text-zinc-600 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
      <span>Wrapped&apos;26 · 2026’nın TL özeti.</span><span>Verin senin. Nokta.</span>
    </footer>
  </main>;
}
