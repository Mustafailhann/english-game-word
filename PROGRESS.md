# Durum • 24 Aralık 2026

## Çalışan özellikler
- Türkçe arayüz, karanlık ve açık tema, mobil gezinme, profil tercihleri ve 20 sorulu uyarlamalı seviye testi.
- 2.000 benzersiz kelime ve ifade, 350 ayrı iki dilli örnek, kişisel kitaplık, CSV ve JSON aktarımı. FSRS kartları altı beceride çalıştırılır. Bir ders, örnek ve geri bildirimleriyle aynı cihazda devam eder.
- Dokuz kariyer bölümü, XP ve rütbe, günlük seri, günlük ve dönemsel ödüller, sandıklar, çerçeve mağazası ve istatistikler. Pazartesi İstanbul saatine göre dönen haftalık etkinlikler ve beş takılabilir rozet bulunur. Önceki gün yanlış cevaplanan farklı kelimeler günlük düzeltme görevine girebilir.
- 15 mini oyun, 15 BT denetimi vakası, yedi okuma parçası, dinleme, konuşma ve yerel yazma taslakları. İleri vakalarda kanıt talebi, bulgu, öneri ve yöneticiye e-posta taslağı hazırlanabilir.
- Ağ, siber güvenlik ve BT denetimi akademilerinde dokuz konu dersi. 32 özgün sınav sorusu, dört zorluk, üç pratik modu, bölüm sınavı ve hata defteri. Beş İngilizce mülakat sorusu, örnek yanıtlar ve öz değerlendirme.
- Web Speech ve hazır kelime ile örnekler için her aksanda 706 yerel klip. Mikrofon kayıtları oturum belleğinde tutulur. Ses ayarı yeni kelimeyi otomatik okur veya otomatik okumayı kapatır.
- IndexedDB, sürümlü profil yedeği ve üretimde çevrimdışı PWA. İsteğe bağlı Supabase hesabı ve cihazlar arası ilerleme eşitlemesi.

## Teknik kararlar
- İlk 500 kartın içeriği, sırası ve kimliği sabit tutuldu. Yeni kartlar mevcut profilde veritabanı geçişi gerekmeden görünür. Eski bir kişisel kartla çakışan kullanılmamış yeni yerleşik kayıt o profilde listelenmez.
- Birden fazla sekme değişiklik yaptığında IndexedDB önceki sürümü karşılaştırır. Daha eski bir kopyanın yeni kaydı ezmesi engellenir. Çakışan kopya Profil bölümünden indirilebilir.
- Akademi tamamlamaları ve mülakat değerlendirmeleri mevcut başarı anahtarlarıyla saklanır. Eski sınav hata kayıtları soru kimliklerine dönüştürülebilir.
- Bölüm sınavı %75 eşiğini geçen tamamlanmış tur için bölüm başına bir kez 250 XP verir.
- Saat ve devam durumu gerçek öğrenme kayıtlarından alınır. İstanbul gününe göre sıfırlama yapılır.
- Yapılandırılmamış dış servisler temel deneyimi engellemez.

## Test kaydı
- Önce 2.000 kartlık sürüm tek başına derlendi. 17 birim ve entegrasyon testi ile 16 Playwright testi geçti. Eski kartların kontrol özeti, 1.500 yeni kartın örnekleri ve dört seçenekli soruları doğrulandı.
- Tarayıcı denemesi eski profilde ilerleme, XP, kişisel kart ve yarım dersin korunmasını doğruladı. Yeni paketteki bir banka terimi çevrimdışı açıldı.
- Son üretim derlemesi, TypeScript, ESLint, 23 birim ve entegrasyon testi ile 19 Playwright testi geçti. Haftalık ödül, takılan rozet, sekme çakışması ve yeni kartlarla iki oyun türü tarayıcıda doğrulandı. Altı ekran boyutu ve çevrimdışı yeniden açılış tekrar sınandı.

## Supabase ve GitHub
- Yerel sürümün `ffe43e8` commit’i GitHub `main` dalına gönderildi ve uzak referans doğrulandı.
- İsteğe bağlı e-posta ve parola girişi, yerel profili hesaba bağlama, yeniden bağlantıda eşitleme ve sürüm karşılaştırması eklendi. Çakışmada cihaz ve bulut kopyaları gösterilir. Seçilmeyen tam profil JSON yedeği olarak saklanır.
- PostgreSQL geçişi, RLS ile iki hesabın yalıtımı, anonim erişim ve aynı sürümü bekleyen iki yazım yerel PostgreSQL’de doğrulandı.
- Supabase HTTP test taklidiyle iki ayrı tarayıcıda ilk aktarım, çevrimdışı yenileme, çakışma, yedek indirme ve başka hesaba aktarımın engellenmesi doğrulandı. E-posta doğrulama bildirimi ve başarısız giriş de sınandı. Son kontrolde TypeScript, ESLint, her iki üretim derlemesi, 29 birim ve entegrasyon testi, 19 yerel Playwright regresyonu ve 2 Supabase tarayıcı testi geçti.

## Açık kalanlar
- 10.000 kelime hedefi, bağımsız içerik editör incelemesi, ileri seviye uzmanlık alıştırmaları ve yapay zekâ.
- Gerçek iPhone ve mikrofon donanımı üzerinde doğrulama. Tarayıcı seslerinin bulunmadığı cihazlarda hazır klipler kullanılabilir. Yeni 1.500 kart ve serbest metin için cihazın İngilizce Web Speech sesi gerekir.
- Sound ile oluşturulan ödül efekti bu ortama aktarılamadı. XP görsel olarak bildirilir.
- Kozmetik kostümler açık. Supabase için canlı test projesi bağlanmadı. Gerçek e-posta gönderimi ve bağlı projedeki Data API ile eşitleme canlı ortamda henüz doğrulanmadı.
