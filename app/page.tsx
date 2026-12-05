"use client";
/* eslint-disable @next/next/no-img-element -- yerel blob ve veri URL’leri, next/image burada kullanılamaz */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type DragEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, FileText, ImagePlus, LoaderCircle, LockKeyhole, ShieldCheck, Upload } from "lucide-react";
import { MEDIA_FILE, useAppState } from "../components/app-state";
import { isAcceptedArchiveFileName } from "../lib/parse";
import { parseFilesInWorker } from "../lib/worker-client";
import { themes } from "../lib/theme";
import type { ArchiveData } from "../lib/types";

type UploadStatus = "idle" | "processing" | "ready" | "error";
const loadingCopy = ["Tweetlerin sayılıyor.", "Dosyalar taranıyor.", "Yılın toparlanıyor."];
const MAX_FILE_SIZE = 300 * 1024 * 1024;
const meshStyle = { "--surface": themes.blush.background } as CSSProperties;

const steps = [
  { number: "01", title: "Arşivini iste", text: "X ayarlarından hesap arşivini talep et." },
  { number: "02", title: "Dosyaları aç", text: "Arşiv bilgisayarına inince zip dosyasını aç." },
  { number: "03", title: "Üç dosyayı seç", text: "tweets.js, account.js ve like.js dosyalarını birlikte yükle." },
];

/** Sürüklenip bırakılan klasörlerin içindeki dosyaları (adlarıyla) toplar. İçerikler burada okunmaz. */
async function readEntries(entries: FileSystemEntry[]): Promise<File[]> {
  const files: File[] = [];
  const walk = async (entry: FileSystemEntry): Promise<void> => {
    if (entry.isFile) files.push(await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject)));
    else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      let batch: FileSystemEntry[];
      do {
        batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
        for (const child of batch) await walk(child);
      } while (batch.length);
    }
  };
  for (const entry of entries) await walk(entry);
  return files;
}

export default function Home() {
  const router = useRouter();
  const { archive, username, setArchive, setUsername, clearData, media, addMedia, avatar, setAvatarFile } = useAppState();
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState(loadingCopy[0]);
  const [dragging, setDragging] = useState(false);
  const [usernameDraft, setUsernameDraft] = useState("");
  const [fileNotices, setFileNotices] = useState<string[]>([]);
  const filesInput = useRef<HTMLInputElement>(null);
  const mediaFolderInput = useRef<HTMLInputElement>(null);
  const mediaFilesInput = useRef<HTMLInputElement>(null);
  const avatarInput = useRef<HTMLInputElement>(null);
  const [mediaNotice, setMediaNotice] = useState("");

  // Sadece adı tweets_media düzenine uyan görseller tutulur; içerikleri yalnızca ekranda gösterilirken okunur.
  const receiveMedia = useCallback((files: File[]) => {
    const matching = files.filter((file) => MEDIA_FILE.test(file.name));
    const added = addMedia(matching);
    setMediaNotice(added ? `${added.toLocaleString("tr-TR")} görsel eklendi. Hikâyende en çok beğenilenler görünecek.` : "Bu klasörde arşiv görseli bulamadık. data içindeki tweets_media klasörünü seç.");
  }, [addMedia]);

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
    // Sadece görsel geldiyse arşivi silme, görselleri ekle.
    if (!files.some((file) => isAcceptedArchiveFileName(file.name))) {
      if (files.some((file) => MEDIA_FILE.test(file.name))) { receiveMedia(files); return; }
    }
    clearData();
    setUsernameDraft("");
    const selected: File[] = [];
    const notices: string[] = [];
    const mediaFiles = files.filter((file) => MEDIA_FILE.test(file.name));
    for (const file of files) {
      if (MEDIA_FILE.test(file.name)) continue;
      if (!isAcceptedArchiveFileName(file.name)) notices.push(`Bu dosyaya ihtiyacımız yok: ${file.name}`);
      else if (file.size > MAX_FILE_SIZE) notices.push(`${file.name} 300 MB sınırını aşıyor, bu dosyayı seçmedik.`);
      else selected.push(file);
    }
    setFileNotices(notices);
    if (mediaFiles.length) receiveMedia(mediaFiles);
    if (!selected.length) {
      setStatus("error");
      setError("tweets.js dosyasını seç. Arşivi açtıktan sonra data klasöründe bulabilirsin.");
      return;
    }
    void startParse(selected);
  }, [clearData, receiveMedia, startParse]);

  const reset = () => {
    clearData();
    setStatus("idle");
    setError("");
    setFileNotices([]);
    setProgress(0);
    setUsernameDraft("");
    setMediaNotice("");
    if (filesInput.current) filesInput.current.value = "";
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const entries = Array.from(event.dataTransfer.items ?? []).map((item) => item.webkitGetAsEntry?.()).filter((entry): entry is FileSystemEntry => Boolean(entry));
    if (entries.some((entry) => entry.isDirectory)) void readEntries(entries).then(receiveFiles);
    else receiveFiles(Array.from(event.dataTransfer.files));
  };

  const hasAccountName = Boolean(archive?.account?.username || username);

  return <main className="min-h-screen bg-[#FCE6EE] text-[#2B1420]">
    <section className="mesh-surface min-h-[720px] px-5 pb-14 pt-5 sm:px-8 sm:pt-7" style={meshStyle}>
      <header className="mesh-content mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link href="/" className="font-medium tracking-[-0.03em]" aria-label="Wrapped'26 ana sayfa">Wrapped&apos;26</Link>
        <nav aria-label="Ana gezinme" className="flex items-center gap-5 text-sm">
          <Link href="/gizlilik" className="underline decoration-current/30 underline-offset-4 transition hover:decoration-current">Gizlilik</Link>
          <a href="https://github.com/Seymabura/wrapped-26" target="_blank" rel="noopener noreferrer" className="underline decoration-current/30 underline-offset-4 transition hover:decoration-current">GitHub</a>
        </nav>
      </header>

      <div className="mesh-content mx-auto flex w-full max-w-6xl min-w-0 flex-col items-center pt-24 text-center sm:pt-32">
        <p className="text-sm font-medium text-[#2B1420]/65">2026 · kişisel yıl özeti</p>
        <h1 className="serif-type mt-3 text-[clamp(2.75rem,7vw,5rem)] leading-[1.02] tracking-[-0.035em]">Yılından kalanlar.</h1>
        <p className="mt-4 w-full max-w-[44ch] text-base leading-6 text-[#2B1420]/80">Tweetlerini, alışkanlıklarını ve küçük anlarını tek bir hikâyede gör.</p>

        <input ref={filesInput} type="file" accept=".js,text/javascript,application/javascript,image/*,video/mp4" multiple className="sr-only" aria-label="tweets.js, account.js ve like.js dosyalarını seç" onChange={(event) => receiveFiles(Array.from(event.currentTarget.files ?? []))} />
        <input ref={mediaFolderInput} type="file" multiple className="sr-only" aria-label="tweets_media klasörünü seç" {...{ webkitdirectory: "", directory: "" }} onChange={(event) => receiveMedia(Array.from(event.currentTarget.files ?? []))} />
        <input ref={avatarInput} type="file" accept="image/*" className="sr-only" aria-label="Profil fotoğrafını seç" onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) setAvatarFile(file); }} />
        <input ref={mediaFilesInput} type="file" multiple accept="image/*,video/mp4" className="sr-only" aria-label="Arşiv görsellerini seç" onChange={(event) => receiveMedia(Array.from(event.currentTarget.files ?? []))} />
        <div onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={onDrop} role="group" aria-label="Arşiv dosyalarını yükleme alanı" className={`mt-10 w-full min-w-0 max-w-[720px] rounded-2xl border border-dashed p-5 text-left backdrop-blur-sm transition-colors sm:p-8 ${dragging ? "border-[#D93B73] bg-white/70" : "border-[#2B1420]/30 bg-white/45"}`}>
          {status === "processing" ? <div className="flex min-h-[210px] flex-col items-center justify-center text-center" aria-live="polite">
            <LoaderCircle size={24} className="animate-spin" aria-hidden="true" />
            <p className="mt-4 text-base font-medium">{progressMessage}</p>
            <p className="mt-1 text-sm text-[#2B1420]/65">Dosyaların cihazında işleniyor.</p>
            <div className="mt-5 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-[#2B1420]/10" role="progressbar" aria-label="Dosya işleme ilerlemesi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <div className="h-full rounded-full bg-[#D93B73] transition-[width] duration-300" style={{ width: `${progress}%` }} />
            </div>
            <span className="tabular-numbers mt-2 text-xs text-[#2B1420]/65">%{progress}</span>
          </div> : status === "ready" ? <div className="min-h-[210px]" aria-live="polite">
            <div className="flex flex-col items-center gap-5 py-8 text-center">
              <div className="flex items-center gap-3"><Check size={20} aria-hidden="true" /><h2 className="text-xl font-medium">Arşivin hazır.</h2></div>
              <p className="text-base text-[#2B1420]/75">Yılın seni bekliyor.</p>
              {!hasAccountName ? <form className="w-full max-w-sm" onSubmit={(event) => { event.preventDefault(); if (usernameDraft.trim()) { setUsername(usernameDraft); router.push("/wrapped"); } }}>
                <label htmlFor="username" className="sr-only">Kullanıcı adın</label>
                <div className="mb-3 flex gap-2 text-left">
                  <span className="flex h-11 items-center rounded-lg border border-[#2B1420]/20 px-3 text-sm">@</span>
                  <input id="username" value={usernameDraft} onChange={(event) => setUsernameDraft(event.target.value.replace(/^@/, ""))} autoComplete="off" spellCheck={false} placeholder="kullaniciadi" className="min-w-0 flex-1 rounded-lg border border-[#2B1420]/20 bg-white/70 px-3 text-base outline-none placeholder:text-[#2B1420]/45 focus:border-[#D93B73]" />
                </div>
                <button type="submit" disabled={!usernameDraft.trim()} className="inline-flex min-h-14 w-full items-center justify-center rounded-full bg-[#2B1420] px-6 text-base font-semibold text-[#FCE6EE] transition hover:bg-[#3D202D] disabled:cursor-not-allowed disabled:opacity-50">Wrapped&apos;ını aç</button>
              </form> : <Link href="/wrapped" className="inline-flex min-h-14 w-full max-w-sm items-center justify-center rounded-full bg-[#2B1420] px-6 text-base font-semibold text-[#FCE6EE] transition hover:bg-[#3D202D]">Wrapped&apos;ını aç</Link>}
              <div className="w-full max-w-sm border-t border-[#2B1420]/15 pt-5 text-left">
                <div className="mb-4 flex items-center gap-3">
                  
                  {avatar ? <img src={avatar} alt="Profil fotoğrafın" className="size-11 rounded-full object-cover" /> : <span className="grid size-11 place-items-center rounded-full border border-dashed border-[#2B1420]/35 text-xs">foto</span>}
                  <div className="min-w-0"><p className="text-sm font-semibold">Profil fotoğrafın</p><button type="button" onClick={() => avatarInput.current?.click()} className="text-sm text-[#2B1420]/70 underline underline-offset-4">{avatar ? "Değiştir" : "Ekle (data/profile_media içinde)"}</button></div>
                </div>
                <p className="text-sm font-semibold">İstersen görsellerini de ekle</p>
                <p className="mt-1 text-sm leading-5 text-[#2B1420]/70">Arşivdeki <b>data/tweets_media</b> klasörünü seç. En çok beğenilen görselli tweet&apos;lerin hikâyede görünür. Klasörü buraya sürükleyip bırakabilirsin de. Görseller cihazından çıkmaz.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => mediaFolderInput.current?.click()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#2B1420]/35 px-4 text-sm font-medium"><ImagePlus size={16} aria-hidden="true" /> Klasörü seç</button>
                  <button type="button" onClick={() => mediaFilesInput.current?.click()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#2B1420]/20 px-4 text-sm text-[#2B1420]/75">Telefondan tek tek seç</button>
                </div>
                {(mediaNotice || media.size > 0) && <p className="mt-2 text-sm text-[#2B1420]/75" role="status">{mediaNotice || `${media.size.toLocaleString("tr-TR")} tweet'in görseli hazır.`}</p>}
              </div>
              <button type="button" onClick={reset} className="text-sm text-[#2B1420]/65 underline underline-offset-4">Verileri sil</button>
            </div>
          </div> : <div className="flex min-h-[210px] flex-col items-center justify-center text-center">
            <Upload size={24} strokeWidth={1.5} aria-hidden="true" />
            <p className="mt-4 w-full text-center text-base font-medium">tweets.js, account.js ve like.js dosyalarını buraya bırak</p>
            <p className="mt-1 w-full max-w-[42ch] text-center text-sm leading-5 text-[#2B1420]/65">tweets.js gerekli. Diğer ikisi varsa birlikte seçebilirsin.</p>
            <button type="button" onClick={() => filesInput.current?.click()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2B1420] px-5 py-2 text-sm font-medium text-[#FCE6EE] transition hover:bg-[#D93B73]"><FileText size={16} aria-hidden="true" /> Dosyaları seç</button>
          </div>}
          {fileNotices.length > 0 && <div className="mt-4 border-l-2 border-[#D93B73] bg-white/60 p-3 text-sm" role="status" aria-live="polite">{fileNotices.map((notice, index) => <p key={`${notice}-${index}`}>{notice}</p>)}</div>}
          {status === "error" && <div className="mt-4 border-l-2 border-[#D93B73] bg-white/70 p-4" role="alert"><p className="text-sm font-semibold">Dosyayı okuyamadık.</p><p className="mt-1 break-words text-sm leading-5">{error}</p><button type="button" onClick={reset} className="mt-3 text-sm underline underline-offset-4">Tekrar dene</button></div>}
        </div>
        <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-[#2B1420]/70"><LockKeyhole size={14} aria-hidden="true" /> Dosyaların cihazında kalır. <Link href="/gizlilik" className="underline underline-offset-4">Gizlilik ayrıntıları</Link></p>
      </div>
    </section>

    <section className="px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm text-[#2B1420]/60">Başlamak için</p>
        <h2 className="serif-type mt-2 text-3xl leading-tight sm:text-4xl">Üç kısa adım.</h2>
        <div className="mt-8 grid border-t border-[#2B1420]/15 md:grid-cols-3">
          {steps.map(({ number, title, text }, index) => <article key={number} className={`py-5 md:pr-7 ${index > 0 ? "md:border-l md:border-[#2B1420]/15 md:pl-7" : ""} ${index < 2 ? "border-b border-[#2B1420]/15 md:border-b-0" : ""}`}>
            <span className="serif-type text-xl text-[#D93B73]">{number}</span>
            <h3 className="mt-3 text-base font-medium">{title}</h3>
            <p className="mt-1 max-w-[42ch] text-sm leading-5 text-[#2B1420]/70">{text}</p>
          </article>)}
        </div>
      </div>
    </section>

    <footer className="border-t border-[#2B1420]/10 px-5 py-5 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 text-sm text-[#2B1420]/65 sm:flex-row sm:items-center sm:justify-between">
        <span>Wrapped&apos;26 · Senin yılın, senin cihazında.</span>
        <span className="flex items-center gap-2"><ShieldCheck size={15} aria-hidden="true" /> Yüklediğin arşiv sunucuya gönderilmez.</span>
      </div>
    </footer>
  </main>;
}
