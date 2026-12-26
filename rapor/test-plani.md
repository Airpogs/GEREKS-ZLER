# Kat Kat reklam testi: adım adım plan

Hazırlanma tarihi: 26 Aralık 2026

## Bu test neyi öğrenecek?

Tek bir soruya cevap arıyoruz: **Kat Kat'ı indiren insanlar oyuna geri geliyor mu?**

- **Geri geliyorlarsa** oyun iyi demektir; sorun, insanların oyunu bulamaması. O zaman çözüm mağaza metni, video ve tanıtım.
- **Geri gelmiyorlarsa** sorun oyunun kendisinde. O zaman Kat Kat'a reklam parası harcamak boşa gider.

Şu an bunu bilmenin yolu yok, çünkü oyunda bunu ölçecek bir şey açık değil (Adım 0). 20 kişilik bir oyuncu kitlesinden de sonuç çıkmaz.

**Bu test para kazandırmaz.** Amaç yaklaşık 1.000 TL'ye bilgi satın almak; yeni oyuna 6 hafta harcamadan önce yön bulmak.

| | |
|---|---|
| Toplam süre | Yaklaşık 3 hafta |
| Reklam bütçesi | Günde 100 TL × 10 gün = **1.000 TL** (üst sınır 1.500 TL) |
| Hedef | **200–300 yükleme** |
| Senin zamanın | Hazırlık 1–2 gün, sonra günde 5 dakika |

---

## Adım 0 · Ölçümü aç (1–2 gün, ücretsiz) — en önemli adım

Oyunda istatistik altyapısı hazır ama **kapalı** (`www/js/track.js` içinde `FIREBASE_ON = false`). Kapalıyken reklamla gelen oyuncuların geri gelip gelmediğini göremezsin; test boşa gider.

1. **Firebase projesi aç.** console.firebase.google.com → **Proje ekle** → ad: `Kat Kat` → Google Analytics **açık** kalsın.
2. **Android uygulamasını ekle.** Paket adı `com.airpogs.katkat`. Sonunda verilen **google-services.json** dosyasını indir.
3. **Firebase'i oyunda aç.** `kat-kat` deposunda Claude Code'a şunu yaz: *"google-services.json dosyasını ekledim, tools/firebase/enable.sh ile Firebase'i aç ve yeni sürümü derle."* Betik hazır, bir kere çalışması yeter.
4. **Veri güvenliği formunu güncelle.** Play Console → Uygulama içeriği → Veri güvenliği. Ne işaretleneceği `store/play-console.md` dosyasında "Firebase açıldığında" başlığı altında yazıyor. Gizlilik politikan (`site/privacy.html`) Firebase'i zaten anlatıyor.
5. **Firebase'de iki ayar yap.** Analytics → **Özel tanımlar**: `floors` parametresini *özel metrik*, `city` parametresini *özel boyut* olarak ekle. Bunu yapmazsan "oyuncular kaçıncı katta bırakıyor" sorusunu raporlarda göremezsin. Ayar sadece eklendiği andan sonraki verilere işler, bu yüzden en başta yap.
6. **Yayınla.** Firebase **1.2.1** sürümüyle gelecek (1.2.0 25 Aralık'ta yayına çıktı). Yeni mağaza metnini (`rapor/magaza-metni.md`) beklemeden **hemen** yapıştırabilirsin. Mağazada hâlâ 12 şehirli eski metin duruyor, oyunda ise 29 şehir var.
7. **Kontrol et.** Kendi telefonunda bir oyun oyna. Firebase → Analytics → **Gerçek zamanlı** ekranında `game_start` ve `game_over` görünüyorsa tamam.

> **Test boyunca oyunu güncelleme** (çökme düzeltmesi hariç). Sürüm değişirse sonuçların hangi sürüme ait olduğu karışır.

## Adım 1 · Bedava test: 5 kişiyi izle (bir akşam)

Reklama para vermeden önce yapabileceğin en ucuz test bu.

- Oyunu hiç görmemiş 5 kişiye telefonu ver ve **hiçbir şey söyleme**.
- Not al:
  - İlk 10 saniyede ne yapacaklarını anlıyorlar mı?
  - Kaç oyun oynuyorlar?
  - Nerede yüzlerini buruşturuyorlar?
  - Telefonu kendileri mi bırakıyorlar, yoksa sen mi alıyorsun?
- 5 kişiden 3'ü aynı yerde takılıyorsa, reklama başlamadan önce orayı düzelt.

## Adım 2 · Reklam malzemesini hazırla (yarım gün)

**Videolar hazır.** `kat-kat/store/promo` klasöründe 4 Türkçe dikey video var (1080×1920, 21–22 saniye): `video-tr.mp4`, `reel-tr.mp4`, `reel-room1up-tr.mp4`, `reel-room1up-2-tr.mp4`.

1. Dördünü de Room 1UP YouTube kanalına **"Liste dışı"** olarak yükle. Google Ads videoları YouTube linkiyle alıyor.
2. Aşağıdaki metinleri kampanyaya kopyala. Karakter sınırları kontrol edildi; Google başlıkta ünlem işaretine izin vermediği için başlıklarda ünlem yok.

**Başlıklar (en fazla 30 karakter, 5 adet)**

| Metin | Karakter |
|---|---|
| Galata'yı geçebilir misin? | 26/30 |
| Tek dokunuşla kule diz | 22/30 |
| 29 şehir, tek parmak | 20/30 |
| İnternetsiz kule dizme oyunu | 28/30 |
| Çamlıca'ya ulaşabilir misin? | 28/30 |

**Açıklamalar (en fazla 90 karakter, 5 adet)**

| Metin | Karakter |
|---|---|
| Kayan katı tam üstüne getir ve dokun. Tam isabetle kulen yükselsin, Türkiye'yi gez! | 83/90 |
| Balat'tan Kapadokya'ya 29 şehir. İnternetsiz oynanır, oyun sırasında reklam yok. | 80/90 |
| Her gün yeni bir Günün kulesi: herkes aynı kuleyi deniyor. Sen kaçıncı kata çıkacaksın? | 87/90 |
| Çay molası katları yavaşlatır, nazar boncuğu bir hatanı affeder. Kolay öğren, bırakma! | 86/90 |
| Kız Kulesi, Galata, Atakule. Her kat 3 metre. Çamlıca Kulesi'ne ulaşabilecek misin? | 83/90 |

Google bu parçaları kendisi karıştırıp dener. Birkaç gün sonra hangisinin iyi gittiğini "Öğe raporu" ekranında gösterir.

## Adım 3 · Google Ads kampanyasını kur (30–45 dakika)

**Neden Google Ads?** Google Play'e doğrudan bağlı ve yüklemeleri kendisi sayıyor. Instagram ve TikTok reklamlarında yükleme saydırmak için oyuna ek kod eklemek gerekiyor; ilk test için gereksiz zahmet.

1. ads.google.com → hesap aç. Ödeme yöntemi ve fatura bilgisi ister.
2. **Yeni kampanya** → hedef: **Uygulama tanıtımı** → alt tür: **Uygulama yüklemeleri** → platform: **Android** → "Kat Kat" diye arat, uygulamanı seç.
3. **Konum:** Türkiye. **Dil:** Türkçe.
4. **Teklif:** Yüklemelere odaklan. "Hedef yükleme başı maliyet" kutusunu **boş bırak**; ilk testte Google'ın serbest çalışması daha hızlı sonuç verir.
5. **Günlük bütçe:** 100 TL.
6. **Öğeler:** Adım 2'deki 5 başlık, 5 açıklama ve 4 YouTube linki. Varsa `store/screenshots/tr` görsellerini de ekle.
7. İsteğe bağlı: Google Ads → Araçlar → **Bağlı hesaplar** → Firebase'i bağla. Böylece oyun içi olayları Google Ads'te de görürsün.

Kampanya incelemesi birkaç saatten bir güne kadar sürebilir. **İlk 2–3 gün sonuçlar dalgalı olur, panik yapma.**

## Adım 4 · Günlük takip (günde 5 dakika, 10 gün)

Her akşam şu tabloyu doldur:

| Gün | Harcama (TL) | Yükleme | Yükleme başı maliyet (TL) | Not |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| … | | | | |

- Harcama ve yükleme: **Google Ads** ana ekranı.
- Yükleme başı maliyet = harcama ÷ yükleme.

**Ne kadar bütçe gerekir?** Türkiye'de bir yüklemenin kaça mal olacağını önceden bilemeyiz; ilk 3 günde göreceksin. Hesap basit: **gereken bütçe = 250 × yükleme başı maliyet.** Örneğin yükleme 4 TL'ye geliyorsa 1.000 TL, 8 TL'ye geliyorsa 2.000 TL. Bu bir tahmin değil, sadece hesabın nasıl yapılacağını gösteren bir örnek.

**Durma kuralları:**
- Toplam harcama **1.500 TL'ye** ulaştıysa dur, o ana kadarki sonuçla karar ver.
- 3 gün sonunda toplam yükleme **30'dan azsa** videoları ya da başlıkları değiştir, ya da bana yaz.
- Firebase → **Crashlytics** ekranında çökme artıyorsa reklamı durdur ve önce hatayı düzelt.

**Neden 200–300 yükleme?** Az oyuncuyla ölçülen oran güvenilir olmaz. Gerçek oran %35 ise:

| Yükleme | Ölçtüğün oranın hata payı |
|---|---|
| 100 | ± 9 puan |
| 250 | ± 6 puan |
| 400 | ± 5 puan |

100 yüklemede %35 ölçtüysen gerçek oran %26 da olabilir, %44 de; karar vermek zor. 250'de bu aralık daralıyor.

## Adım 5 · Sonuca bak ve karar ver (reklam bittikten 7 gün sonra)

Son gün gelen oyuncunun "7. gün" verisinin oluşması için reklam bittikten sonra **7 gün bekle.**

**Bakılacak yerler (Firebase → Analytics):**

1. **Elde tutma (en önemlisi).** Gösterge panelindeki *Kullanıcıları elde tutma* kartı. Ekranın adı biraz farklı olabilir. Burada iki sayı lazım:
   - **1. gün:** İndirdikten sonraki gün oyunu tekrar açanların oranı.
   - **7. gün:** Bir hafta sonra hâlâ açanların oranı.
2. **Oyuncu başına oyun sayısı:** `game_start` sayısı ÷ kullanıcı sayısı. Bir oturumda kaç oyun oynuyorlar?
3. **Kaçıncı katta bırakıyorlar:** `game_over` → `floors`. Çoğu oyuncu 5. kattan önce düşüyorsa oyun yeni başlayan için fazla zor demektir.
4. **İlk yeni şehir açılıyor mu:** `city_unlocked` olayını gönderen oyuncu ÷ toplam oyuncu. İlk ödüle ulaşamayanlar genellikle geri gelmez.
5. **Reklamlar:** `interstitial_shown` sayısı ve `ad_watched` içinde `completed = 1` olanlar. Oyuncular ödüllü reklamı kendi isteğiyle izliyorsa bu iyi bir işaret.

**Karar tablosu**

Eşikler sektörde sık kullanılan kaba ölçüler; bizim verimizden çıkmadı. Yön bulmak için yeterli.

| 1. gün | 7. gün | Anlamı | Ne yapılmalı |
|---|---|---|---|
| **%35 ve üstü** | **%10 ve üstü** | Oyun iyi; sorun görünürlük. | Mağaza metni + düzenli Reels'e devam. Bu sayılarla Türk hiper-casual yayıncılara başvur (örneğin Rollic, Good Job Games, Ace Games); onlar reklam bütçesi koyabilir. Kendi bütçenle küçük ölçekte devam edebilirsin. |
| **%25–35** | **%5–10** | Oyun fena değil; ilk dakikalar zayıf. | Firebase'de nerede bıraktıklarına bak (3. ve 4. madde). İlk 5 dakikayı düzelt: ilk oyunlar daha kolay olsun, ilk şehir daha çabuk açılsın. Sonra aynı testi 500 TL ile tekrarla. |
| **%25'in altı** | **%5'in altı** | Oyun bu haliyle tutmuyor. | Kat Kat'a reklam parası harcamayı bırak. Küçük bakım güncellemeleriyle yayında kalsın. Enerjini sıradaki oyunun 1 haftalık prototipine ver; aynı testi orada yap. |

Sonuçlar iki satıra bölünürse (örneğin 1. gün iyi, 7. gün kötü) oyunun kısa vadede eğlenceli olduğunu ama uzun vadede oyuncuya bir sebep vermediğini gösterir. Bu durumda günlük görevler, seriler ve şehir açılma hızı gözden geçirilmeli.

## Adım 6 · Sonuçları bana getir

Şunları yaz ya da ekran görüntüsü gönder; birlikte yorumlayalım:
- Google Ads: toplam harcama, toplam yükleme, en iyi giden video.
- Firebase: 1. gün ve 7. gün elde tutma, `game_over` kat dağılımı, `city_unlocked` oranı.
- 5 kişilik izleme testinden notların.

---

## Zaman çizelgesi

| Gün | Ne yapılacak |
|---|---|
| 1–3 | Adım 0: Firebase'i aç, 1.2.0'ı yayınla, mağaza metnini güncelle. Adım 1: izleme testi. |
| 3–4 | Adım 2–3: Videoları YouTube'a yükle, kampanyayı kur. |
| 4–13 | Adım 4: Reklam açık, günde 5 dakika takip. |
| 14–20 | Reklam kapalı; 7. gün verisi oluşuyor. |
| ~21 | Adım 5–6: Karar. |
