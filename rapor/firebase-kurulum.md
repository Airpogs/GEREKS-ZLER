# Kat Kat · Firebase'i açma rehberi

Hazırlanma tarihi: 26 Aralık 2026 · Toplam süre: senin için yaklaşık 20 dakika

Bu rehber, test planının (`rapor/test-plani.md`) **Adım 0**'ı. Amaç, oyuncuların oyuna geri gelip gelmediğini görebilmek.

## Ne hazır, ne eksik?

| Parça | Durum |
|---|---|
| Oyundaki ölçüm kodu (`www/js/track.js`) | ✅ Hazır, kapalı duruyor. 20 olay kaydediliyor: oyun başı/sonu, kat sayısı, şehir açma, reklam, satın alma… |
| Açma betiği (`tools/firebase/enable.sh`) | ✅ Hazır |
| Bugünkü kodla Firebase açıkken derleme | ✅ 26 Aralık'ta `main` (1.2.0) üzerinde deneme dosyasıyla derlendi, başarılı ([kontrol](https://github.com/Airpogs/kat-kat/actions/runs/51920018293)) |
| Ayarlar → "Kullanım verileri" düğmesi | ✅ Hazır. Firebase açılınca kendiliğinden görünür, varsayılan olarak açık. |
| Gizlilik politikası (`site/privacy.html`) | ✅ Firebase'i zaten anlatıyor |
| Veri güvenliği formu için ne işaretleneceği | ✅ `store/play-console.md` içinde yazılı (aşağıda da var) |
| **Firebase projesi ve `google-services.json` dosyası** | ❌ **Senin açman gerekiyor.** Google hesabına giriş gerektiği için bunu ben yapamıyorum. |

---

## 1. Firebase projesini aç (10 dakika)

Telefondan yapıyorsan tarayıcıda **"Masaüstü sitesi"** seçeneğini aç. Düğme adları biraz farklı olabilir; takılırsan ekran görüntüsü gönder.

1. **console.firebase.google.com** adresine git. Play Console'da kullandığın Google hesabıyla giriş yap; Google Ads'i bağlarken işin kolaylaşır.
2. **Proje oluştur** (ya da "Firebase projesi oluştur").
   - Proje adı: `Kat Kat`
   - Yapay zekâ yardımı ya da benzeri bir öneri çıkarsa kapatabilirsin, gerekmiyor.
   - **Google Analytics: Açık** bırak. Bu şart; elde tutma raporları buradan geliyor.
   - Analytics hesabı: "Default Account for Firebase" ya da yeni bir hesap açıp adını `Room 1UP` koy.
   - Analytics konumu: **Türkiye**.
   - **Proje oluştur**'a dokun ve bitmesini bekle.
3. Proje açılınca **Android** simgesine dokun (ya da "Uygulama ekle → Android").
   - Android paket adı: `com.airpogs.katkat`. **Harfi harfine aynı olmalı**; betik yanlış paket adını reddeder.
   - Uygulama takma adı: `Kat Kat`
   - SHA-1 kutusunu **boş bırak**.
   - **Uygulamayı kaydet**.
4. **google-services.json dosyasını indir.**
5. Sonraki adımlarda "SDK ekleyin" gibi kod talimatları çıkarsa **İleri** ile geç. O kısmı betik yapıyor.

## 2. Dosyayı bana ulaştır

İki yol var, hangisi kolaysa:
- **Dosyayı bu sohbete ekle** (ataç → dosya), ya da
- Dosyayı aç, **içindeki her şeyi kopyala ve sohbete yapıştır**.

Bu dosya gizli değil: Firebase'in oyuna gömülen standart ayar dosyası, şifre ya da ödeme bilgisi içermiyor. Firebase'in kendi belgeleri de böyle söylüyor.

## 3. İki küçük Analytics ayarı (5 dakika, dosyayı gönderdikten sonra da olur)

Bu ayarları **ilk oyuncular gelmeden önce** yap. Sadece yapıldıkları andan sonraki verilere işliyorlar.

**a) Veri saklama süresini uzat**
- analytics.google.com → sol altta **Yönetici** (dişli simgesi) → **Veri toplama ve değiştirme** → **Veri saklama**.
- "Etkinlik verilerini saklama" → **14 ay** → Kaydet.
- Neden: Varsayılan 2 ay. Ayrıntılı "grup" raporları 2 aydan eski veriyi göstermez.

**b) Kat ve şehir bilgisini raporlarda görünür yap**
- Aynı **Yönetici** ekranı → **Özel tanımlar**.
- **Özel boyut oluştur**: ad `Şehir`, kapsam **Etkinlik**, etkinlik parametresi `city`.
- Bir tane daha **özel boyut**: ad `Zorluk`, kapsam **Etkinlik**, parametre `difficulty`.
- **Özel metrikler** sekmesi → **Özel metrik oluştur**: ad `Kat`, kapsam **Etkinlik**, parametre `floors`, ölçü birimi **Standart**.
- Neden: Bunlar olmadan "oyuncular kaçıncı katta bırakıyor" sorusunun cevabı raporlarda görünmez.

## 4. Dosya gelince benim yapacaklarım

1. Dosyanın paket adını kontrol edeceğim (`com.airpogs.katkat`).
2. `tools/firebase/enable.sh` betiğini çalıştıracağım. Betik eklentileri kurar, Crashlytics'i ekler ve `FIREBASE_ON` ayarını `true` yapar.
3. Derleme kontrolünü gerçek dosyayla tekrar çalıştıracağım.
4. Değişikliği `main`'e alacağım ve imzalı mağaza dosyasını (AAB) GitHub'da derleteceğim. Her zamanki gibi `aab` dalına gelecek.
5. Sürüm **1.2.1** olacak, çünkü 1.2.0 25 Aralık'ta yayına çıktı. Hazırlık `kat-kat` deposundaki `firebase-1.2.1` dalında duruyor: sürüm numarası 1.2.1 yapıldı ve Play Console "Yenilikler" metni (`store/surum-1.2.1.md`) yazıldı. Firebase'in kendisi dosya gelince bu dalda açılacak.

## 5. Yükledikten sonra senin yapacakların

**a) Veri güvenliği formunu güncelle** (Play Console → Politika → Uygulama içeriği → Veri güvenliği). `store/play-console.md`'den:

| Veri türü | Ek olarak işaretle | Amaç |
|---|---|---|
| Uygulama etkinliği → Uygulama etkileşimleri | Toplanıyor (zaten işaretli) | **Analiz** ekle |
| Uygulama bilgisi ve performansı → Kilitlenme günlükleri, Teşhis | Toplanıyor (zaten işaretli) | **Analiz** ekle |
| Cihaz veya diğer kimlikler | Toplanıyor (zaten işaretli) | **Analiz** ekle |
| Finansal bilgiler → **Satın alma geçmişi** | **Toplanıyor** (yeni), paylaşılmıyor | **Analiz** |

Firebase verileri Google'a "hizmet sağlayıcı" olarak gidiyor. Bu "paylaşma" sayılmaz, sadece "toplama" sayılır. Analiz verileri isteğe bağlıdır; oyuncu Ayarlar → Kullanım verileri ile kapatabilir.

**b) Çalıştığını kontrol et**
- Yeni sürümü telefonuna kur, 2–3 oyun oyna, sonra uygulamayı kapat.
- Firebase → Analytics → **Gerçek zamanlı** ekranına bak. Uygulamalar veriyi toplu gönderdiği için görünmesi **bir saate kadar** sürebilir.
- `game_start` ve `game_over` görünüyorsa tamam, test planının Adım 1'ine geçebilirsin.
