# Veri modeli
Çevrimdışı kayıt, sürümlü profil yedeği ve değişmeyen kelime kimlikleriyle taşınır. Sistem sözlüğü ile kullanıcının değişiklikleri ayrı tutulur. Gelecekte Supabase profilini auth.users kimliğine bağla. Kullanıcı tablolarında sahiplik kısıtları, RLS ve XP olaylarında kullanıcı ile olay anahtarını birlikte tekil tut. Göç sırasında yerel kaydı uzak kopyayı doğrulamadan silme. PROJECT_SPEC.md bölüm 22 hedef şemayı listeler.

## Yerel sürüm 1
Dexie veritabanı AuditQuest, profiles tablosu, local anahtarı. Bir işlemde profilin güncellenmiş kopyası, artan kayıt numarası ve yazan sekmenin kimliği saklanır. Geçici localStorage günlüğü sekmeye göre ayrılır. IndexedDB yazımı yalnızca beklenen önceki sürüm güncelse ilerler. Tek bir geçerli bekleyen kayıt yenilemeden sonra kurtarılır. Çakışan kopya korunur ve Profil ekranından indirilebilir. Kota yetersizse ana kayıt IndexedDB üzerinden devam eder.

- prefs, placement, notes tercihleri, seviye sonuçlarını ve taslakları saklar.
- words ve hidden sabit sözlüğe eklenen, güncellenen ve gizlenen kartlardır.
- cards sözlüğü kart başına FSRS durumunu ve her beceride doğru ile toplam sayılarını tutar.
- days İstanbul gününe göre çalışma sürelerini ve sayaçları toplar.
- paid olay anahtarlarını, xp ve bakiyeler oyun ekonomisini izler.
- lesson sorular, sıra ve bekleyen geri bildirimi, caseDraft vakadaki soru ve puanı saklar.
- cases ve bests en iyi puanları, inventory ve equipped kozmetik seçimleri saklar.

Yedek biçimi version=1. Zod nesne ve tarih doğrulaması yapar. Uygulamadan alınan yedekler şifrelenmemiştir. İçe aktarmada kullanıcı onayı alınır ve önce önceki profil indirilir.

Günlük kayıtta isteğe bağlı `missed` ve `recovered` listeleri yanlış çalışılan ve önceki günden düzeltilen kelime kimliklerini tekrar etmeden tutar. Alanı olmayan eski yedekler açılabilir. Sınav hata defteri sabit soru kimliği saklar. Önceki metin tabanlı girdiler aynı sorunun kimliğiyle eşleşir.

Rozet kimlikleri mevcut envantere eklenir. Takılan rozetin alanı isteğe bağlıdır. Haftalık ödül, İstanbul saatine göre pazartesi tarihini içeren tekil işlem anahtarıyla saklanır. Kelime paketleri kullanıcı kaydına kopyalanmaz.
