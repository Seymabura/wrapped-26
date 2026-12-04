import Link from "next/link";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { themes } from "../../lib/theme";

export const metadata = {
  title: "Gizlilik | Wrapped'26",
  description: "Wrapped'26 arşiv dosyalarını nasıl işliyor?",
};

export default function PrivacyPage() {
  return <main className="min-h-screen" style={{ backgroundColor: themes.lavenderPaper.background, color: themes.lavenderPaper.text }}>
    <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
      <Link href="/" className="display-type text-lg font-extrabold tracking-[-0.04em]">Wrapped&apos;26</Link>
      <Link href="/" className="inline-flex items-center gap-2 text-base font-semibold underline decoration-[#2E3BFF] underline-offset-4"><ArrowLeft size={17} aria-hidden="true" /> Ana sayfa</Link>
    </header>

    <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-12" style={{ backgroundColor: themes.cobalt.background, color: themes.cobalt.text }}>
      <div className="mx-auto max-w-7xl">
        <span className="inline-flex items-center gap-2 text-base font-semibold"><LockKeyhole size={18} aria-hidden="true" /> Gizlilik, ürünün parçası.</span>
        <h1 className="display-type mt-5 max-w-[12ch] text-[clamp(3.25rem,10vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.07em]">Arşivin sende kalır.</h1>
        <p className="mt-6 max-w-[58ch] text-lg leading-7">Dosyaların cihazından çıkmıyor. Sunucumuz yok. Emin olmak için sayfa açıldıktan sonra internetini kapat, yine çalışır.</p>
      </div>
    </section>

    <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 md:gap-16">
        <article className="border-t-4 border-[#2E3BFF] pt-5">
          <h2 className="display-type text-3xl font-bold">Neleri okuyoruz?</h2>
          <p className="mt-4 max-w-[52ch] text-lg leading-7">Yalnızca senin seçtiğin şu arşiv dosyalarını tarayıcındaki Web Worker içinde açıyoruz:</p>
          <ul className="mt-4 space-y-2 text-base leading-6">
            <li><code>tweets.js</code> ve varsa devam dosyaları: <code>tweets-part1.js</code>, <code>tweets-part2.js</code>…</li>
            <li><code>account.js</code>: hesabını ve kendine cevaplarını ayırmaya yarar.</li>
            <li><code>like.js</code>: beğenilerini yaklaşık saymak için kullanılır.</li>
          </ul>
        </article>
        <article className="border-t-4 border-[#FF3D8B] pt-5">
          <h2 className="display-type text-3xl font-bold">Neleri okumuyoruz?</h2>
          <p className="mt-4 max-w-[52ch] text-lg leading-7">Zip dosyanı siteye yüklemiyorsun; önce kendi cihazında açıyorsun. DM’leri, medya dosyalarını ve seçmediğin diğer arşiv dosyalarını açmıyoruz.</p>
          <p className="mt-4 max-w-[52ch] text-base leading-6">Kabul edilen dosya başına sınır 300 MB. Farklı bir dosya seçersen adını gösterip arşiv dosyalarınla devam ediyoruz.</p>
        </article>
      </div>
    </section>

    <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-12" style={{ backgroundColor: themes.peach.background, color: themes.peach.text }}>
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="display-type max-w-[10ch] text-[clamp(2.5rem,7vw,4.75rem)] font-extrabold leading-[0.94] tracking-[-0.06em]">Nasıl emin olursun?</h2>
          <p className="mt-4 text-lg leading-7">Uçak modu testi yap.</p>
        </div>
        <ol className="space-y-5 border-l-2 border-[#17134A]/35 pl-5 text-base leading-6 sm:pl-7">
          <li>Wrapped&apos;26 sayfasını aç.</li>
          <li>İnternet bağlantını kapat.</li>
          <li>Kendi cihazında açtığın arşivden `.js` dosyalarını seç ve analizin tamamlanmasını bekle.</li>
        </ol>
      </div>
    </section>

    <section className="px-5 py-12 sm:px-8 sm:py-14 lg:px-12" style={{ backgroundColor: themes.nightInk.background, color: themes.nightInk.text }}>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex max-w-2xl items-start gap-4"><ShieldCheck size={24} className="mt-1 shrink-0" aria-hidden="true" /><p className="text-lg leading-7">Hesap açma yok. Takip kodu yok. Dosyaların sekme belleğinde kalır; sayfayı yenileyince veya “Verilerimi sil”e basınca temizlenir.</p></div>
        <Link href="/" className="text-base font-semibold underline decoration-[#FFB088] decoration-2 underline-offset-4">Wrapped&apos;26&apos;ya dön</Link>
      </div>
    </section>
  </main>;
}
