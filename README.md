# Wrapped'26

2026 X arşivini cihazında analiz edip yılını hikâye ve paylaşım kartlarıyla özetler. Arşiv dosyaları tarayıcıda işlenir; sunucuya veya veritabanına gönderilmez.

## Geliştirme ortamı

- Node.js 24 veya uyumlu güncel LTS
- npm

```bash
npm install
npm run dev
```

Uygulama [http://localhost:3000](http://localhost:3000) adresinde açılır. `/debug` sayfası üretimde 404 döner.

Arşiv zip'ini önce cihazında aç. Ardından `data` klasöründen `tweets.js` dosyasını ve varsa `account.js` ile `like.js` dosyalarını seç veya sürükleyip bırak. Başka dosyalar seçilirse adları gösterilir; yalnızca desteklenen `.js` dosyaları okunur. Dosya başına üst sınır 300 MB. **Demo ile dene** tamamen sahte fixture verilerini kullanır.

Analiz tamamlanınca **Hikâyeni izle** bağlantısıyla `/wrapped` oynatıcısını aç. Dokunma, klavye ve duraklatma kontrolleri bulunur. Son ekranda 1080×1920 veya 1080×1080 paylaşım kartı oluşturabilir, gizli modu açabilir ve PNG indirebilir. Destekleyen telefonlarda kart, sistem paylaşım menüsüne gönderilebilir.

Dosyalar Web Worker içinde tarayıcıda ayrıştırılır; analiz durumu React belleğinde tutulur ve sayfayı yenileyince silinir. Gizlilik ayrıntıları `/gizlilik` sayfasında.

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

Yükleme hattı yalnızca kullanıcının seçtiği `tweets*.js`, `account.js` ve `like.js` dosyalarını tarayıcıdaki Web Worker içinde okur. Arşiv zip'leri uygulamaya yüklenmez. İstatistikler bellek içinde hesaplanır; localStorage, sessionStorage, IndexedDB, cookie ve izleme kodu kullanılmaz. Üretim sürümünde nonce tabanlı CSP ve HSTS, COOP, nosniff gibi ek güvenlik başlıkları uygulanır. Kaynak arşiv dosyaları ve kişisel veriler repoya eklenmemelidir.

Tasarım sistemi `lib/theme.ts` içinde beş renk temasını ve kontrast denetimini tanımlar; ana yazı tipi Bricolage Grotesque'tir. Paylaşım kartı PNG'leri `html-to-image` ile yalnızca tarayıcıda üretilir.

## Kullanılan kütüphaneler

Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, html-to-image, lucide-react ve Vitest.
