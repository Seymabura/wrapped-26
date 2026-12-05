import Link from "next/link";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { themes } from "../../lib/theme";

const mesh = (theme: (typeof themes)[keyof typeof themes]) => ({
  "--surface": theme.background,
  "--mesh-a": theme.meshA,
  "--mesh-b": theme.meshB,
  "--mesh-c": theme.meshC,
  color: theme.text,
} as React.CSSProperties);

export const metadata = {
  title: "Gizlilik | Wrapped'26",
  description: "Wrapped'26 arşiv dosyalarını nasıl işliyor?",
};

export default function PrivacyPage() {
  return <main className="min-h-screen bg-[#E9E6F5] text-[#0E1030]">
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
      <Link href="/" className="font-medium tracking-[-0.03em]">Wrapped&apos;26</Link>
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4"><ArrowLeft size={16} aria-hidden="true" /> Ana sayfa</Link>
    </header>

    <section className="mesh-surface px-5 py-16 sm:px-8 sm:py-20" style={mesh(themes.cobalt)}>
      <div className="mesh-content mx-auto max-w-6xl">
        <span className="inline-flex items-center gap-2 text-sm"><LockKeyhole size={16} aria-hidden="true" /> Gizlilik notu</span>
        <h1 className="serif-type mt-4 max-w-[18ch] text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.04] tracking-[-0.03em]">Arşivin sende kalır.</h1>
        <p className="mt-5 max-w-[52ch] text-base leading-6 opacity-80">Dosyaların cihazından çıkmaz. İstersen sayfa açıldıktan sonra internetini kapatıp deneyebilirsin.</p>
      </div>
    </section>

    <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:gap-16">
        <article className="border-t border-[#0E1030]/20 pt-5">
          <h2 className="serif-type text-3xl">Neleri okuyoruz?</h2>
          <p className="mt-4 max-w-[50ch] text-base leading-6">Yalnızca seçtiğin arşiv dosyalarını tarayıcıda, Web Worker içinde açıyoruz:</p>
          <ul className="mt-4 space-y-2 text-base leading-6">
            <li><code>tweets.js</code> ve varsa devam dosyaları: <code>tweets-part1.js</code>, <code>tweets-part2.js</code>…</li>
            <li><code>account.js</code>: hesabını ve kendine yazdığın yanıtları ayırmaya yarar.</li>
            <li><code>like.js</code>: beğenilerini yaklaşık saymak için kullanılır.</li>
          </ul>
        </article>
        <article className="border-t border-[#0E1030]/20 pt-5">
          <h2 className="serif-type text-3xl">Neleri okumuyoruz?</h2>
          <p className="mt-4 max-w-[52ch] text-base leading-6">Zip dosyan önce kendi cihazında açılır. DM’leri, medya dosyalarını ve seçmediğin diğer arşiv dosyalarını okumuyoruz.</p>
          <p className="mt-4 max-w-[52ch] text-sm leading-5">Her dosya için sınır 300 MB. Desteklenmeyen dosyaların adını gösteriyoruz.</p>
        </article>
      </div>
    </section>

    <section className="mesh-surface px-5 py-12 sm:px-8 sm:py-16" style={mesh(themes.peach)}>
      <div className="mesh-content mx-auto grid max-w-6xl gap-10 md:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="serif-type max-w-[14ch] text-[clamp(2.25rem,6vw,3.5rem)] leading-tight">Nasıl emin olursun?</h2>
          <p className="mt-3 text-base leading-6">Bağlantıyı kesip deneyebilirsin.</p>
        </div>
        <ol className="space-y-5 border-l border-[#0E1030]/25 pl-5 text-sm leading-5 sm:pl-7">
          <li>Wrapped&apos;26 sayfasını aç.</li>
          <li>İnternet bağlantını kapat.</li>
          <li>Kendi cihazında açtığın arşivden `.js` dosyalarını seç ve analizin tamamlanmasını bekle.</li>
        </ol>
      </div>
    </section>

    <section className="mesh-surface px-5 py-12 sm:px-8 sm:py-14" style={mesh(themes.nightInk)}>
      <div className="mesh-content mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex max-w-2xl items-start gap-4"><ShieldCheck size={22} className="mt-1 shrink-0" aria-hidden="true" /><p className="text-base leading-6">Hesap açma yok. Takip kodu yok. Dosyaların sekme belleğinde kalır; sayfayı yenileyince veya “Verilerimi sil”e basınca temizlenir.</p></div>
        <Link href="/" className="text-base font-semibold underline decoration-[#FFB088] decoration-2 underline-offset-4">Wrapped&apos;26&apos;ya dön</Link>
      </div>
    </section>
  </main>;
}
