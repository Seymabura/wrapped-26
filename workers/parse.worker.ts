/// <reference lib="webworker" />
import { buildArchiveData, isAcceptedArchiveFileName } from "../lib/parse";

type Input = { type: "parse"; files: File[] };
const workerScope = self as DedicatedWorkerGlobalScope;

function readFileText(file: File, onProgress: (loaded: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (event) => onProgress(event.loaded);
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(new Error(`${file.name} okunamadı.`));
    reader.onabort = () => reject(new Error(`${file.name} okuma işlemi durduruldu.`));
    reader.readAsText(file);
  });
}

workerScope.onmessage = async (event: MessageEvent<Input>) => {
  if (event.data?.type !== "parse") return;
  const { files } = event.data;
  try {
    const inputs: Array<{ name: string; text: string }> = [];
    const selected = files.filter((file) => isAcceptedArchiveFileName(file.name)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const oversized = selected.find((file) => file.size > 300 * 1024 * 1024);
    if (oversized) throw new Error(`${oversized.name} 300 MB sınırını aşıyor. Daha küçük dosyaları seç.`);
    let bytesDone = 0;
    const totalBytes = Math.max(1, selected.reduce((sum, file) => sum + file.size, 0));
    for (const file of selected) {
      const text = await readFileText(file, (loaded) => {
        const percent = Math.round(5 + (bytesDone + loaded) / totalBytes * 90);
        workerScope.postMessage({ type: "progress", progress: Math.min(percent, 95), message: `${file.name} okunuyor…` });
      });
      inputs.push({ name: file.name, text });
      bytesDone += file.size;
      workerScope.postMessage({ type: "progress", progress: Math.round(5 + bytesDone / totalBytes * 90), message: `${file.name} okundu` });
    }
    workerScope.postMessage({ type: "progress", progress: 97, message: "Tweetler düzenleniyor…" });
    const archive = buildArchiveData(inputs);
    workerScope.postMessage({ type: "progress", progress: 100, message: "Tamamlandı" });
    workerScope.postMessage({ type: "result", archive });
  } catch (error) {
    workerScope.postMessage({ type: "error", message: error instanceof Error ? error.message : "Dosya okunurken beklenmeyen bir sorun çıktı." });
  }
};

export {};
