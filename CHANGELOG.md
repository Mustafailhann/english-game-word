# Sürüm geçmişi

## 29 Aralık 2026 • Doğal Yapay Zekâ Seslendirme Stüdyosu (Neural TTS)

- Robotik eSpeak / `localService` seslendirmesi yerine sunucu tabanlı **`/api/tts` Doğal Yapay Zekâ Seslendirme** motoru eklendi:
  - **Stüdyo Doğal Sesler (Ücretsiz · Anahtarsız):** Ava, Andrew, Emma, Brian (Amerikan) ve Sonia, Ryan (Britanya) ile doğal SSML hız kontrolü (`0.5×–1.25×` arasında ses boğuklaşmadan yavaşlar).
  - **Otomatik Yedek Zinciri:** Edge Neural → Google WaveNet → Doğal Tarayıcı Sesi (robotik eSpeak sesleri otomatik elenir) → çevrimdışı paket.
  - **Groq Orpheus Stüdyo** sesleri (Diana, Troy, Hannah, Daniel) seçeneği eklendi.
  - **Tane Tane Dinle** artık aynı doğal yapay zekâ sesiyle önbellekli ve önceden yüklemeli (prefetch) çalışır.
- **Profil → Seslendirme Stüdyosu** (ses testi ile) ve **Dil Atölyesi** hızlı seslendirmen seçicisi eklendi.

## 29 Aralık 2026 • Dil Atölyesi Dinleme Netleştirme (Tane Tane & Kelime Analizi)

- **Tane Tane Dinle (Duraklamalı):** Kelimeler arası 360 ms duraklama ve net telaffuz (`preservesPitch = true`) ile kelimelerin birbirine karışması önlendi.
- **Kısa ve net cümle önceliği + Kelime sınırları ipucu:** Dinleme kısa cümlelerden başlar; her kelime kutusuna tıklayınca yalnızca o kelime tek başına okunur.
- **Kelime kelime analiz:** Cevap kontrolünde yakalanan kelimeler yeşil, kaçırılanlar kırmızı gösterilir; kaçırılan kelimeye tıklayınca tek başına seslendirilir.

## 28 Aralık 2026 • Akıllı Günlük Plan, Kulak Öncelikli Ders ve AI Hata Kartları

- **Bugünün Akıllı Planı (`Dashboard`):** Karar yorgunluğunu kaldırmak için Paul Nation 4×%25 dengesine göre her gün 4 adımlı (Dil Odaklı → Kulak Öncelikli Dinleme → Akıcılık → AI Üretim) otomatik rota.
- **Kulak Öncelikli (Audio-First) FSRS Dersi (`mode: 2`):** Yazıyı göstermeden önce sadece sesi çalıp anlamı seçtiren yeni ders türü; dizi ve YouTube dinleme kulağını doğrudan FSRS tekrarlarına bağlar.
- **Kişisel Hata Bankası (`FSRS Kartı Yap`):** AI Koç sohbeti, sağ alt sohbet balonu ve Yazma/Mülakat Koçundaki düzeltmeler tek tıkla kişisel FSRS kartına dönüşür ve öncelikli çalışma listesine eklenir.
- **Otomatik Sesli Yanıt & Sade Dil Atölyesi:** AI sohbetine eller serbest otomatik sesli okuma anahtarı, Dil Atölyesi’ne *Temel Beceriler / İleri Stüdyolar* gruplaması eklendi.

## 27 Aralık 2026 • Ana Menüde Özel AI Koç ve Sohbet Stüdyosu (`/#ai`)

- Sağ alt köşeye banka uygulaması tarzında sabit **AI Koç mini-hero sohbet balonu** eklendi: her ekrandan tek tıkla açılır, günlük/mesleki hızlı sohbet, *"Daha doğal"* düzeltme, sesli dinleme, mikrofon ve tam ekran geçişi sunar.
- Sol menüye (ve Profil’deki AI Koç kartına) doğrudan **AI Koç** sayfası eklendi.
- Yeni `/api/ai` uç noktası ile 3 Gemini Flash (`gemini-2.5-flash-lite`) özelliği eklendi (anahtarsız/çevrimdışı modda yerel yedekle çalışır):
  - **Canlı Sohbet Partneri:** 6 günlük ve mesleki senaryoda (Dizi/Film, Kafe, Seyahat, YouTube/Teknoloji, BT Denetimi Mülakatı, Bulgu Toplantısı) yazılı veya mikrofonla karşılıklı İngilizce sohbet + her mesajın altında *"Daha doğal söyleniş"* düzeltmesi.
  - **Altyazı / Metinden Kelime Çıkarıcı:** YouTube transkriptini veya İngilizce metni yapıştırıp tek tıkla FSRS destesine ekleme.
  - **Kişiselleştirilmiş $i+1$ Hikâye Üretici:** Seçilen konuda + zayıf kelimeleri içine katarak seviyeye uygun metin, sesli dinleme ve 3 anlama sorusu üretimi.

## 27 Aralık 2026 • Günlük & Medya İngilizcesi (Dizi, Film ve YouTube Kulağı)

- Dil Atölyesi’ne **Dizi & YouTube** sekmesi eklendi:
  - **Hızlı Konuşma & Kısaltmalar (16 kalıp):** *gonna, wanna, gotta, dunno, kinda, sorta, outta, lemme, gimme, whatcha, gotcha, shoulda/coulda/woulda, didja, ’cause* için doğal hızda (`1.0× / 1.15×`) kulak eğitimi, altyazı gizleme ve ses birleşimi açıklamaları (+15 XP).
  - **Dizi & YouTube Deyimleri (24 ifade):** *figure out, end up, turn out, hang out, catch up, run into, freak out, pull off, get the hang of, no big deal* vb. için diyalog boşluk doldurma ve tek tıkla **FSRS Desteme Ekle** (+15 XP).
- Okuma parçaları 12’den **16**’ya çıkarıldı: 4 yeni günlük yaşam, film gecesi, YouTube üretimi, kafe sohbeti ve podcast metni eklendi.
- **Akıcılık Stüdyosu**’na günlük modlar eklendi: 4/3/2 konuşmasında **Günlük & Medya (6 konu)** ve gölgelemede **Günlük / Medya** filtresi.

## 27 Aralık 2026 • Faz 4 & 5: Dallanan Denetim Simülatörü ve AI Yazma/Mülakat Koçu

- **Dallanan Denetim Simülatörü (`/#cases`):** 4 çok turlu toplantı ve e-posta itiraz senaryosu (*Eski Yönetici Hesabına İtiraz*, *Kritik Yama ve Değişiklik Dondurma*, *Acil Durum Admin Kullanımı*, *Gece Yarısı Mutabakat Farkı*). Seçilen yanıt karşı tarafın tepkisini değiştirir; tur sonunda **Teknik Doğruluk**, **İngilizce Netliği** ve **Kurumsal Nezaket** karnesi ile 60 XP verir.
- **İsteğe Bağlı AI Yazma & Mülakat Koçu (`/api/coach`):** Mülakat, Yazma ve Vaka Rapor Atölyesi’nde tek tıkla değerlendirme, 3 eksenli puanlama, Kıdemli Denetçi yeniden yazımı ve canlı İngilizce takip sorusu.
  - Sunucuda `GEMINI_API_KEY` veya Profil’de isteğe bağlı yerel anahtar varsa düşük maliyetli `gemini-2.5-flash-lite` ile çalışır.
  - Anahtar yokken veya çevrimdışıyken yerel rubrik değerlendiricisine otomatik düşerek temel deneyimi korur.

## 27 Aralık 2026 • Faz 3: Kurumsal Ton ve Kalıp Öbekleri Stüdyosu

- Dil Atölyesi’ne **Kurumsal Ton** sekmesi eklendi:
  - **Diplomatik Ton Dönüştürücü:** 12 gerçek BT denetimi/bankacılık senaryosunda sert/amatör ifadeyi kurumsal denetim İngilizcesine dönüştürme, pragmatik Türkçe açıklama ve öne çıkan kalıplar (+25 XP).
  - **Kalıp Öbekleri (Lexical Approach):** 24 yüksek frekanslı denetim ve iş kalıbı (*segregation of duties*, *dated evidence*, *compensating control*, *within the agreed SLA* vb.) için boşluk doldurma ve sesli tekrar alıştırması (+15 XP).
  - Tamamlanan ton ve kalıp alıştırmaları Paul Nation 4×%25 dengesine otomatik işlenir.

## 27 Aralık 2026 • Faz 2: Akıcılık Stüdyosu ve AI / YouTube Kelime İçe Aktarma

- Dil Atölyesi’ne **Akıcılık** sekmesi eklendi:
  - **Gölgeleme (Shadowing):** öbek vurgulu karaoke görünümü, `0.75× → 1.0× → 1.15×` hız basamakları ve eşzamanlı ses kaydı.
  - **4/3/2 Akıcılık Konuşması:** aynı denetim/mülakat konusunu `90 sn → 60 sn → 45 sn` kısalan sürelerde üç tur anlatma zamanlayıcısı ve XP ödülü.
  - Tamamlanan akıcılık turları Paul Nation 4×%25 pusulasındaki **Akıcılık Geliştirme** koluna doğrudan işlenir.
- Kütüphane’ye **AI / YouTube’dan İçe Aktar** aracı eklendi:
  - YouTube videolarından Gemini ile kelime çıkarmak için tek tıkla kopyalanabilir hazır komut.
  - JSON kod bloğu, Markdown tablo, madde/numaralı liste veya CSV çıktısını otomatik ayrıştıran akıllı motor, canlı önizleme, video etiketi ve **Ekle ve Hemen Çalış** akışı.

## 27 Aralık 2026 • Faz 1: 4×%25 Öğrenme Dengesi ve i+1 Akıllı Okuma

- İstatistikler sayfasına **Paul Nation 4×%25 Öğrenme Dengesi** pusulası (Anlam Odaklı Girdi, Anlam Odaklı Çıktı, Dil Odaklı Çalışma, Akıcılık Geliştirme) ve tek tıkla eksik kolu güçlendirme yönlendirmesi eklendi.
- Okuma modülüne **Krashen $i+1$ Anlaşılırlık Motoru** eklendi: her metnin anlaşılırlık yüzdesi (*İdeal i+1*, *Akıcılık metni*, *Zorlayıcı*), seviyeye en uygun metin önerisi, metin içinde pekişmemiş +1 terim vurgusu ve tek tıkla öncelikli çalışma listesine ekleme.

## 26 Aralık 2026 • Hazırlık skoru, haftalık özet ve seri koruması

- İstatistikler sayfasına **Mülakat ve Denetim Hazırlığı** (%0–100, dört sütun: mesleki kelime, denetim vakaları, akademi, mülakat pratiği) ve **Haftalık Özet** (son 7 gün vs önceki 7 gün) panelleri eklendi.
- Ana sayfada dünkü seri bugün risk altındaysa **Serini koru** uyarısı ve hızlı tekrar bağlantısı gösterilir.
- Profil sayfasına tarayıcı bildirim izni ve test bildirimi kartı eklendi.

## 25 Aralık 2026 • İçerik genişletmesi, bağlamlı ders ve telaffuz ölçümü

- Sınav bankası 32’den 48 soruya, okuma parçaları 7’den 12’ye (B1–B2 mesleki metinler), mülakat soruları 5’ten 10’a çıkarıldı.
- Yeni “Bağlam” ders türü (`mode: 4`) eklendi: kelimeler denetim ve iş cümleleri içinde boşluk doldurma olarak çalışılır, yedek/geri yükleme şemasıyla uyumludur.
- Dil Atölyesi konuşma sekmesine tarayıcı destekli konuşma tanıma ve %0–100 telaffuz eşleşme puanı eklendi (desteklenmeyen tarayıcılarda ses kaydı ve öz değerlendirme korunur).

## 24 Aralık 2026 • Zayıf nokta analizi ve CI

- İstatistikler sayfasına “Zayıf noktalar ve öneriler” paneli: en zayıf beceri, en zayıf kategori, az keşfedilen hedef alan ve en zayıf kelimeler. Her öneri tek tıkla ilgili derse veya alıştırmaya götürür.
- Yeni “Zayıf” ders türü: hata oranı, FSRS hatırlama olasılığı, son yanıt ve “zor” işaretine göre en zayıf kartlar seçilir. Akıllı Tekrar sayfasından da açılabilir.
- GitHub Actions: typecheck, lint, birim testleri, üretim derlemesi ve Playwright.
- Node.js 24 gereksinimi `.nvmrc` ve `engines` ile sabitlendi. Test betiği `--test-isolation` bayrağı nedeniyle Node 22’de çalışmıyordu.
- Playwright, sistemde Chromium yoksa kendi tarayıcısını kullanır.

## 24 Aralık 2026 • Supabase hesapları ve eşitleme

- İsteğe bağlı e-posta ve parola girişi, cihaz bağlantısı ve çevrimdışı çalışma sonrası eşitleme.
- Satır düzeyi güvenlik, karşılaştırmalı sürüm yazımı ve 20 sürümlük bulut geçmişi.
- İki farklı kopya değiştiğinde açık seçim ve seçilmeyen kopya için indirilebilir yedek.
- Yerel PostgreSQL ve iki ayrı Playwright tarayıcı profiliyle doğrulama.

## 24 Aralık 2026 • Kelime bankası genişletmesi

- Kelime bankası 500’den 2.000’e çıktı. 150 yeni özgün çift dilli bağlam ve kütüphaneye paket filtresi eklendi.
- İlk 500 kart, devam eden dersler, kişisel kartlar ve eski yedekler korundu.
- Uzun örnekler cümle oyununda gruplandırılır. Boşluk doldurmada aynı terimin bütün geçişleri gizlenir.
- Haftalık dönüşümlü etkinlikler ve beş takılabilir rozet eklendi.
- Eşzamanlı sekme yazımları için sürüm karşılaştırması ve indirilebilir kurtarma kopyası eklendi.

## 0.1.0 • 24 Aralık 2026

- Yerel öğrenme döngüsü, 500 kart, FSRS, kariyer haritası, görevler ve 15 mini oyun.
- 15 denetim vakası, ileri vakalarda kaydedilen İngilizce rapor taslakları ve yedi okuma parçası.
- Dokuz akademi dersi, 32 sınav sorusu, zorluk ve kategori filtreleri, tekil bölüm sınavı ödülü.
- Beş mülakat alıştırması ve kaydedilen öz değerlendirme.
- Dünkü hatalar için tekil düzeltme sayacı, eski hata defterinin yedek uyumluluğu ve çevrimdışı üretim önizlemesi.
