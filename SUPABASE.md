# Supabase kurulumu ve eşitleme

## Bağlantı

1. Supabase projesinde e-posta ile giriş sağlayıcısını aç. Kayıt sonrası e-posta doğrulaması açıksa Site URL ve Redirect URLs listesine uygulamanın adresini ekle. Yerel geliştirmede adres `http://127.0.0.1:3000/`.
2. [SQL geçişini](supabase/migrations/202612240001_auditquest_progress.sql) projenin SQL Editor ekranında çalıştır. Supabase CLI ile bağlantılı projede aynı dosya `supabase db push` üzerinden uygulanabilir. SQL geçişinden önce doğru projeyi seç.
3. `.env.example` dosyasını `.env.local` olarak kopyala. `NEXT_PUBLIC_SUPABASE_URL` ve `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` değerlerini gir. Bu değişkenler tarayıcıya açıktır. Service role veya secret anahtarlarını burada kullanma.
4. Next.js sunucusunu yeniden başlat. Üretim için bu değerlerle yeniden derle.
5. **Profil ve Ayarlar → Bulut Eşitleme** bölümünde giriş yap veya hesap oluştur. **Bu Cihazı Bağla → Eşitlemeyi Aç** seçeneğini kullan. Diğer cihazda aynı hesapla aynı adımları uygula.

## Hangi kopya kullanılır

| Durum | Davranış |
| --- | --- |
| Bulut kaydı yok, cihazda ilerleme var | Cihazdaki mevcut kayıt ilk bulut sürümü olur. |
| Bu cihaz boş, bulutta ilerleme var | Bulut kaydı cihaza indirilir. |
| Son eşitlemeden beri yalnızca cihaz değişti | Yeni yerel sürüm buluta gönderilir. |
| Son eşitlemeden beri yalnızca bulut değişti | Yeni bulut sürümü cihaza indirilir. |
| İki kopya da değişti | Kullanılacak kopyayı seç. Diğer tam kopya cihazda **Çakışma Yedekleri** altında indirilebilir kalır. |
| İki cihaz aynı bulut sürümüne yazmaya çalışıyor | Veritabanı ilkini kabul eder. İkinci cihaz en son sürümü okumalı ve gerekirse çakışma ekranı göstermelidir. |
| Bağlantı yok, oturum kapalı veya ayarlar eksik | IndexedDB’ye kaydetme ve çevrimdışı çalışma devam eder. |
| Hesap değiştirildi | Bağlı yerel profil başka hesaba gönderilmez. Başka bir hesap için ayrı tarayıcı profili kullan. |

Yeniden bağlantı, sekmenin tekrar görünür olması ve görünür sekmeyken yaklaşık 30 saniyelik aralıklar eşitleme başlatır. **Şimdi Eşitle** düğmesi de kullanılabilir. Yedek dosyasını geri yüklemek yerel profili değiştirir. Cihaz eşitlemeye bağlıysa geri yüklenen içerik bir sonraki eşitlemede yerel değişiklik sayılır.

Eşitleme tam profil üzerinden çalışır. Çakışma halinde XP, kart, not ve ders nesneleri alan düzeyinde birleştirilmez. Bu sayede harcama ve tekrar sayıları iki kez eklenmez. PostgreSQL her hesap için son 20 sürümü saklar. Çakışma yedekleri IndexedDB’de kalır ve JSON olarak indirilebilir.

## Testler

- `npm test` eski depolamadan geçiş, ilk yükleme, ikinci cihaza indirme, hesap bağlama, eski sürüme yazma ve iki çakışma seçeneğini kapsar.
- `python3 scripts/test-postgres.py` yerel PostgreSQL ile SQL geçişini, Row Level Security davranışını ve eşzamanlı yazımı sınar. Geçici sunucu yalnızca kendine ait yerel soketi dinler.
- `tests/cloud-sync.spec.ts` iki ayrı tarayıcı profili ve yerel Supabase HTTP test taklidiyle giriş, çevrimdışı kayıt, yeniden bağlantı, çakışma yedeği ve farklı hesap yalıtımını sınar. Gerçek e-posta göndermez.

Test tarayıcı senaryosunu çalıştırmak için geçici üretim derlemesine aşağıdaki test adresini ver. Bu ayarlar gerçek Supabase projesi değildir. Playwright istekleri yerel olarak karşılar.

```sh
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 \
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_auditquest_test \
npm run build
npm start -- -p 3200
```

```sh
AUDITQUEST_CLOUD_TEST=1 BASE_URL=http://127.0.0.1:3200 npm run e2e -- cloud-sync
```
