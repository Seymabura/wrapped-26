# Wrapped'26

Türk X kullanıcılarının 2026 arşivini tarayıcıda analiz edip hikâye formatında özetleyen proje. Dosyalar cihazdan çıkmadan işlenir; sunucuya, veritabanına veya takip servisine gönderilmez.

## Geliştirme ortamı

- Node.js 24 veya uyumlu güncel LTS
- npm

```bash
npm install
npm run dev
```

Uygulama [http://localhost:3000](http://localhost:3000) adresinde açılır. Faz 1 veri hattı özeti yalnızca geliştirme modunda `/debug` sayfasındadır.

Arşiv zip'ini önce cihazında aç. Sonra `tweets.js` ile varsa `account.js` ve `like.js` dosyalarını birlikte seç veya sürükleyip bırak. **Demo ile dene** tamamen sahte fixture verilerini kullanır. Dosyalar Web Worker içinde tarayıcıda ayrıştırılır; analiz durumu React belleğinde tutulur ve yenilemede silinir. Gizlilik ayrıntıları `/gizlilik` sayfasında.

## Demo arşivini üretme

```bash
npm run generate:fixture
```

Komut `fixtures/demo/` içine 2026 ve 2025 tweetleri, hesap ve beğeni dosyalarını yazar. Bu kayıtlar tamamen sahtedir.

## Kontroller

```bash
npm test
npm run lint
npm run build
```

## Gizlilik yaklaşımı

Yükleme hattı yalnızca kullanıcının seçtiği `tweets*.js`, `account.js` ve `like.js` dosyalarını tarayıcıdaki Web Worker içinde okur. Arşiv zip'leri uygulamaya yüklenmez. İstatistikler bellek içinde hesaplanır; tarayıcı depolaması ve izleme kodu kullanılmaz. Üretim sürümünde nonce tabanlı CSP ve ek güvenlik başlıkları uygulanır. Tasarım sistemi `lib/theme.ts` içinde WCAG AA kontrastı hedefleyen beş renk temasını tanımlar; ana yazı tipi Bricolage Grotesque'tir.

## Kullanılan kütüphaneler

Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, html-to-image, lucide-react ve Vitest.
