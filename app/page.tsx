"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, FileText, LoaderCircle, LockKeyhole, ShieldCheck, Upload, X } from "lucide-react";
import { useAppState } from "../components/app-state";
import { isAcceptedArchiveFileName } from "../lib/parse";
import { parseFilesInWorker } from "../lib/worker-client";
import { themes } from "../lib/theme";
import type { ArchiveData } from "../lib/types";

type UploadStatus = "idle" | "processing" | "ready" | "error";
const loadingCopy = ["tweetlerin sayılıyor…", "gece 3 tweetlerin tespit ediliyor 💀", "ment attığın kişiler listeleniyor…", "2026 arşivin toparlanıyor…"];
const MAX_FILE_SIZE = 300 * 1024 * 1024;
const titleLetters = [..."Wrapped'26"];

const steps = [
  { number: "1", title: "Arşivini iste", text: "X, Ayarlar, Hesabın, İndir ve arşivle, Arşiv iste." },
  { number: "2", title: "Mail gelince indir", text: "Arşivi indirip cihazında aç. iPhone’da Dosyalar uygulamasında zip’e dokun, kendisi açılır." },
  { number: "3", title: "Üç dosyayı seç", text: "data klasöründen tweets.js, account.js ve like.js dosyalarını seç. account.js yoksa kullanıcı adını soracağız." },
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
      if (!isAcceptedArchiveFileName(file.name)) notices.push(`Bu dosyaya ihtiyacımız yok: ${file.name}`);
      else if (file.size > MAX_FILE_SIZE) notices.push(`${file.name} 300 MB sınırını aşıyor, bu dosyayı seçmedik.`);
      else selected.push(file);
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

  return <main className="min-h-screen" style={{ backgroundColor: themes.lavenderPaper.background, color: themes.lavenderPaper.text }}>
    <header className="absolute inset-x-0 top-0 z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
      <a href="#top" className="display-type text-lg font-extrabold tracking-[-0.04em] text-white" aria-label="Wrapped'26 ana sayfa">Wrapped&apos;26</a>
      <nav aria-label="Ana gezinme" className="flex items-center gap-5 text-sm font-semibold text-white">
        <Link href="/gizlilik" className="underline decoration-white/40 underline-offset-4 transition hover:decoration-white">Gizlilik</Link>
        <a href="#github" className="hidden underline decoration-white/40 underline-offset-4 transition hover:decoration-white sm:inline">GitHub yakında</a>
      </nav>
    </header>

    <section id="top" className="relative isolate flex min-h-[730px] items-center overflow-hidden px-5 pb-14 pt-28 sm:min-h-[780px] sm:px-8 lg:min-h-[820px] lg:px-12" style={{ backgroundColor: themes.cobalt.background, color: themes.cobalt.text }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="speech-bubble absolute right-[6%] top-[18%] hidden h-48 w-64 items-center justify-center xl:flex xl:h-56 xl:w-72" style={{ backgroundColor: themes.peach.background }}>
          <span className="display-type rotate-[-8deg] text-2xl font-extrabold text-[#17134A]">bu sene de</span>
          <span className="display-type absolute left-12 top-[55%] rotate-[-8deg] text-3xl font-extrabold text-[#17134A]">buradaydın.</span>
        </div>
        <span className="intro-shape absolute right-[11%] top-[56%] h-16 w-16 rounded-full" style={{ backgroundColor: themes.nightInk.shape }} />
        <span className="intro-shape intro-shape-later absolute right-[16%] top-[72%] hidden h-6 w-36 rounded-full xl:block" style={{ backgroundColor: themes.fuchsia.background }} />
        <span className="absolute bottom-[13%] right-[4%] hidden h-12 w-12 rotate-12 xl:block" style={{ backgroundColor: themes.peach.background, clipPath: "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 94%, 50% 71%, 21% 94%, 32% 57%, 2% 35%, 39% 35%)" }} />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <h1 aria-label="Wrapped'26" className="display-type max-w-[1000px] text-[clamp(4.25rem,12vw,10rem)] font-extrabold leading-[0.82] tracking-[-0.075em]">
          {titleLetters.map((letter, index) => <span key={`${letter}-${index}`} aria-hidden="true" className="intro-letter inline-block" style={{ animationDelay: `${index * 35}ms` }}>{letter === " " ? "\u00a0" : letter}</span>)}
        </h1>
        <p className="mt-8 max-w-[58ch] text-lg font-medium leading-7 text-white sm:text-xl sm:leading-8">2026&apos;da TL&apos;de ne yaptıysan, burada.</p>
        <p className="mt-2 max-w-[50ch] text-base leading-7 text-white/85 sm:text-lg">Yılın dili senin. Hikâyen de öyle.</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => filesInput.current?.click()} className="min-h-12 bg-[#F1EEFF] px-5 py-3 text-base font-bold text-[#17134A] transition-transform duration-200 hover:-translate-y-0.5">Dosyalarını seç</button>
          <button type="button" onClick={tryDemo} disabled={status === "processing" || demoLoading} className="min-h-12 border-2 border-white px-5 py-[11px] text-base font-bold text-white transition-colors hover:bg-white hover:text-[#17134A] disabled:cursor-wait disabled:opacity-60">{demoLoading ? "Demo hazırlanıyor…" : "Demo ile dene"}</button>
        </div>
        <p className="mt-5 flex items-center gap-2 text-sm font-medium text-white/90"><ShieldCheck size={17} aria-hidden="true" /> Arşivin bu cihazda kalır.</p>
      </div>
    </section>

    <section id="yukle" className="scroll-mt-6 px-5 py-16 sm:px-8 sm:py-20 lg:px-12" style={{ backgroundColor: themes.lavenderPaper.background, color: themes.lavenderPaper.text }}>
      <div className="mx-auto grid w-full max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="display-type max-w-[12ch] text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-[0.94] tracking-[-0.06em]">Dosyalarını buraya bırak.</h2>
          <p className="mt-5 max-w-[48ch] text-lg leading-7">Ya da seç. Arşiv zip’ini önce cihazında aç; buraya yalnızca `.js` dosyaları gelir.</p>
          <div className="mt-7 flex items-start gap-3 border-l-4 pl-4" style={{ borderColor: themes.cobalt.background }}>
            <LockKeyhole className="mt-1 shrink-0" size={18} aria-hidden="true" />
            <p className="max-w-[50ch] text-base leading-6">Sadece seçtiğin dosyaları okuyoruz. DM’lerine ve arşivdeki diğer dosyalara dokunmuyoruz bile.</p>
          </div>
        </div>

        <div>
          <input ref={filesInput} type="file" accept=".js,text/javascript,application/javascript" multiple className="sr-only" aria-label="tweets.js ve varsa account.js, like.js dosyalarını seç" onChange={(event) => receiveFiles(Array.from(event.currentTarget.files ?? []))} />
          <div onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={onDrop} role="group" aria-label="Arşiv dosyalarını yükleme alanı" className={`min-h-[310px] border-2 border-dashed p-5 transition-colors sm:p-8 ${dragging ? "border-[#17134A]" : "border-[#17134A]/45"}`} style={{ backgroundColor: dragging ? themes.fuchsia.background : themes.peach.background, color: themes.peach.text }}>
            {status === "processing" ? <div className="flex min-h-[265px] flex-col items-center justify-center text-center" aria-live="polite">
              <LoaderCircle size={30} className="animate-spin" aria-hidden="true" />
              <p className="mt-5 max-w-[38ch] text-xl font-bold">{progressMessage}</p>
              <p className="mt-1 text-sm">Dosyalar cihazında işleniyor.</p>
              <div className="mt-5 h-3 w-full max-w-md border border-[#17134A]" role="progressbar" aria-label="Dosya işleme ilerlemesi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
                <div className="h-full transition-[width] duration-300" style={{ width: `${progress}%`, backgroundColor: themes.cobalt.background }} />
              </div>
              <span className="tabular-numbers mt-2 text-sm font-bold">%{progress}</span>
            </div> : status === "ready" ? <div className="min-h-[265px]" aria-live="polite">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#17134A]/20 pb-4">
                <div className="flex items-start gap-3"><Check size={22} className="mt-1" aria-hidden="true" /><div><h3 className="display-type text-2xl font-bold">Arşivin hazır.</h3><p className="mt-1 text-base">Analiz bu sekmenin belleğinde.</p></div></div>
                <button type="button" onClick={reset} className="inline-flex min-h-10 items-center gap-2 border border-[#17134A] px-3 text-sm font-bold transition-colors hover:bg-[#17134A] hover:text-white" aria-label="Yüklenen verileri sil ve başa dön"><X size={16} aria-hidden="true" /> Verilerimi sil</button>
              </div>
              {!hasAccountName ? <div className="mt-6 max-w-xl">
                <label htmlFor="username" className="text-lg font-bold">Kullanıcı adını yaz</label>
                <p className="mt-1 text-base leading-6">account.js arşivinde yok. Kendine cevaplarını ayırmak için @kullanıcı adını ekle.</p>
                <div className="mt-3 flex gap-2">
                  <span className="flex h-12 items-center border border-[#17134A]/40 px-3 text-base">@</span>
                  <input id="username" value={usernameDraft} onChange={(event) => setUsernameDraft(event.target.value.replace(/^@/, ""))} onKeyDown={(event) => { if (event.key === "Enter") finishUsername(); }} autoComplete="off" spellCheck={false} placeholder="kullaniciadi" className="min-w-0 flex-1 border border-[#17134A]/40 bg-[#F1EEFF] px-3 text-base outline-none placeholder:text-[#17134A]/50 focus:border-[#2E3BFF]" />
                  <button type="button" onClick={finishUsername} disabled={!usernameDraft.trim()} className="min-h-12 px-4 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-50" style={{ backgroundColor: themes.cobalt.background }}>Tamam</button>
                </div>
              </div> : <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="border-t-4 border-[#17134A] pt-3"><p className="text-sm font-semibold">2026 tweetlerin</p><p className="display-type tabular-numbers mt-1 text-4xl font-extrabold">{stats?.totals.tweets.toLocaleString("tr-TR") ?? "—"}</p></div>
                <div className="border-t-4 border-[#2E3BFF] pt-3"><p className="text-sm font-semibold">Cevap verdiğin kişi</p><p className="display-type tabular-numbers mt-1 text-4xl font-extrabold">{stats?.social.distinctPeople.toLocaleString("tr-TR") ?? "—"}</p></div>
                <div className="border-t-4 border-[#FF3D8B] pt-3"><p className="text-sm font-semibold">Aktif gün</p><p className="display-type tabular-numbers mt-1 text-4xl font-extrabold">{stats?.time.activeDays.toLocaleString("tr-TR") ?? "—"}</p></div>
                <Link href="/wrapped" className="sm:col-span-3 inline-flex min-h-12 w-fit items-center gap-2 bg-[#17134A] px-5 py-3 text-base font-bold text-[#F1EEFF] transition-transform hover:-translate-y-0.5">Hikâyeni izle <ArrowUpRight size={18} aria-hidden="true" /></Link>
                {stats?.totals.tweets === 0 && <p className="sm:col-span-3 border-t border-[#17134A]/20 pt-4 text-lg font-semibold">2026’da hiç tweet atmamışsın. Saygı duyuyoruz, huzurlu bir yıl 🧘</p>}
              </div>}
              <p className="mt-5 text-sm">{archive?.filesRead.length ?? 0} dosya okundu.</p>
            </div> : <div className="flex min-h-[265px] flex-col items-center justify-center text-center">
              <div className="speech-bubble flex h-20 w-28 items-center justify-center" style={{ backgroundColor: themes.cobalt.background }}>
                <Upload size={26} color={themes.cobalt.text} aria-hidden="true" />
              </div>
              <p className="display-type mt-7 text-2xl font-extrabold sm:text-3xl">{dragging ? "Buraya bırak." : "Dosyalarını buraya bırak ya da seç."}</p>
              <p className="mt-2 max-w-[48ch] text-base leading-6">tweets.js gerekli. account.js ve like.js varsa birlikte seçebilirsin.</p>
              <button type="button" onClick={() => filesInput.current?.click()} className="mt-5 inline-flex min-h-12 items-center gap-2 px-5 py-3 text-base font-bold text-white transition-transform hover:-translate-y-0.5" style={{ backgroundColor: themes.nightInk.background }}><FileText size={18} aria-hidden="true" /> Dosyalarını seç</button>
            </div>}

            {fileNotices.length > 0 && <div className="mt-4 border-l-4 border-[#17134A] bg-[#F1EEFF]/70 p-3 text-sm" role="status" aria-live="polite">{fileNotices.map((notice, index) => <p key={`${notice}-${index}`}>{notice}</p>)}</div>}
            {status === "error" && <div className="mt-4 border-l-4 border-[#17134A] bg-[#F1EEFF] p-4" role="alert"><p className="text-base font-bold">Dosyayı okuyamadık.</p><p className="mt-1 break-words text-base leading-6">{error}</p><button type="button" onClick={reset} className="mt-3 underline underline-offset-4">Tekrar dene</button></div>}
          </div>
          <p className="mt-3 text-sm">Dosya başına en fazla 300 MB. Büyük dosyalar Worker’da işlenir.</p>
        </div>
      </div>
    </section>

    <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12" style={{ backgroundColor: themes.peach.background, color: themes.peach.text }}>
      <div className="mx-auto max-w-7xl">
        <h2 className="display-type max-w-[13ch] text-[clamp(2.5rem,7vw,4.75rem)] font-extrabold leading-[0.94] tracking-[-0.06em]">Arşivi aç. Üç dosyayı seç. Yılını gör.</h2>
        <div className="mt-10 grid border-t border-[#17134A]/35 md:grid-cols-3">
          {steps.map(({ number, title, text }, index) => <article key={number} className={`py-6 md:pr-7 ${index > 0 ? "md:border-l md:border-[#17134A]/25 md:pl-7" : ""} ${index < 2 ? "border-b border-[#17134A]/25 md:border-b-0" : ""}`}>
            <span className="display-type tabular-numbers inline-flex h-9 min-w-9 items-center justify-center border-2 border-[#17134A] px-2 text-sm font-extrabold">{number}</span>
            <h3 className="display-type mt-4 text-2xl font-bold">{title}</h3>
            <p className="mt-2 max-w-[42ch] text-base leading-6">{text}</p>
          </article>)}
        </div>
      </div>
    </section>

    <section id="gizlilik" className="px-5 py-14 sm:px-8 lg:px-12" style={{ backgroundColor: themes.nightInk.background, color: themes.nightInk.text }}>
      <div className="mx-auto grid max-w-7xl gap-7 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h2 className="display-type max-w-[12ch] text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-[0.94] tracking-[-0.06em]">Arşivin cihazından çıkmaz.</h2>
          <p className="mt-5 max-w-[58ch] text-lg leading-7">Sunucumuza gitmez. Emin olmak için sayfa açıldıktan sonra internetini kapat, yine çalışır.</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-base font-semibold">
          <Link href="/gizlilik" className="underline decoration-[#FFB088] decoration-2 underline-offset-4">Gizlilik nasıl çalışıyor?</Link>
          <a id="github" href="#github" className="underline decoration-[#FFB088] decoration-2 underline-offset-4">GitHub yakında</a>
        </div>
      </div>
    </section>

    <footer className="flex flex-col gap-2 px-5 py-6 text-sm font-medium sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12" style={{ backgroundColor: themes.lavenderPaper.background, color: themes.lavenderPaper.text }}>
      <span>Wrapped&apos;26</span><Link href="/gizlilik" className="underline underline-offset-4">Verin senin.</Link>
    </footer>
  </main>;
}
