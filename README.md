# AuditQuest

İngilizce kelime, mesleki okuma ve banka BT denetimi alıştırmaları için Türkçe arayüzlü kişisel çalışma uygulaması. İlerleme bir cihazda, tarayıcının IndexedDB alanında saklanır.

## Çalıştırma

Node.js 24 veya üzeriyle (`.nvmrc`) bağımlılıkları kur ve geliştirme sunucusunu aç.

```sh
npm ci
npm run dev
```

[AuditQuest’i aç](http://127.0.0.1:3000). Linux’ta bağımlılıklar kuruluysa `./auditquest.sh dev` de kullanılabilir.

Üretim önizlemesi için `npm run build` ve `npm start -- -p 3100` çalıştır. Çevrimdışı kullanım için [üretim sürümünü](http://127.0.0.1:3100) önce çevrimiçi aç. Tarayıcı adresi ve profili değiştiğinde ayrı bir kayıt açılır. İlerlemeyi taşımak için **Profil ve Ayarlar → JSON Yedeği Al** seçeneğini kullan.

## Kelime bankası

[Kütüphaneyi aç](http://127.0.0.1:3000/#library) ve **Kelime paketi → Yeni içerik** seçeneğini kullan. 2.000 kartın 1.500’ü yeni. [İçerik dağılımı ve kalite ölçütleri](CONTENT_GUIDELINES.md).

## Testler

```sh
npm run typecheck
npm run lint
npm test
BASE_URL=http://127.0.0.1:3100 npm run e2e
```

Playwright ortam değişkeni `CHROMIUM_PATH` verilmezse `/usr/bin/chromium` kullanır. Farklı bir sistemde Chromium’un yolunu tanımla.

[İlerleme ve test durumu](PROGRESS.md) · [Görevler](TASKS.md) · [Mimari](ARCHITECTURE.md) · [Proje metni](PROJECT_SPEC.md)

## Cihazlar arası eşitleme

Supabase seçime bağlıdır. [Kurulum, verinin nasıl korunduğu ve testler](SUPABASE.md).
