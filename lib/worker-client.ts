import type { ArchiveData } from "./types";

export function parseFilesInWorker(files: File[], onProgress: (progress: number, message: string) => void): Promise<ArchiveData> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("../workers/parse.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<{ type: string; progress?: number; message?: string; archive?: ArchiveData }>) => {
      const data = event.data;
      if (data.type === "progress") onProgress(data.progress ?? 0, data.message ?? "Dosya okunuyor…");
      else if (data.type === "result" && data.archive) { worker.terminate(); resolve(data.archive); }
      else if (data.type === "error") { worker.terminate(); reject(new Error(data.message ?? "Dosya okunamadı.")); }
    };
    worker.onerror = (event) => { worker.terminate(); reject(new Error(event.message || "Dosya okunurken beklenmeyen bir sorun çıktı.")); };
    worker.postMessage({ type: "parse", files });
  });
}
