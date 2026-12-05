# Wrapped'26

2026 arşivini cihazında inceleyip yılını hikâye ve paylaşım kartıyla özetle. Dosyalar tarayıcıdaki Web Worker içinde işlenir; sunucuya veya veritabanına gönderilmez.

## Geliştirme

- Node.js 24 veya uyumlu güncel LTS
- npm

```bash
npm install
npm run dev
```

Uygulama [http://localhost:3000](http://localhost:3000) adresinde açılır. X arşiv zip'ini önce cihazında aç. Ardından `data` klasöründen `tweets.js` dosyasını ve varsa `account.js` ile `like.js` dosyalarını birlikte seç veya yükleme alanına bırak. Dosya başına sınır 300 MB.

Analiz bitince **Hikâyeyi aç** ile oynatıcıya geç. İleri ve geri için ekrana dokunabilir veya ok tuşlarını kullanabilirsin. En çok beğeni alan tweet listesi kendiliğinden ilerlemez. Son ekranda 1080×1920 ya da 1080×1080 PNG kartı oluşturup indirebilir veya destekleyen cihazlarda paylaşabilirsin.

## Test verileri

`fixtures/demo/` yalnızca testlerde ve fixture üretim betiğinde kullanılan sahte kayıtlardır; uygulama bu klasöre erişmez. Yenilemek için:

```bash
npm run generate:fixture
```

## Kontroller

```bash
npm test
npm run lint
npm run build
```

## Gizlilik ve tasarım

Yalnızca seçilen `tweets*.js`, `account.js` ve `like.js` dosyaları okunur. İstatistikler sekme belleğinde hesaplanır; yenilemede silinir. Tarayıcı depolaması ve izleme kodu kullanılmaz. Üretim sürümünde nonce tabanlı CSP ve HSTS, COOP, nosniff gibi güvenlik başlıkları uygulanır. Kaynak arşivleri veya kişisel veriler repoya eklenmemelidir.

Görsel dilde Instrument Sans ve Instrument Serif, sis, gece laciverti, mürekkep mavisi, gül, kayısı ve adaçayı tonları kullanılır. Paylaşım kartları `html-to-image` ile tarayıcıda üretilir.

## Kullanılan kütüphaneler

Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, html-to-image, lucide-react ve Vitest.
