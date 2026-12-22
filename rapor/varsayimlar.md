# Varsayımlar ve Yöntem Notları

Bu dosya, araştırma sırasında soru sormadan verdiğim kararları listeler. Tarih: 21 Aralık 2026.

## Veri toplama
1. **Arama sınırı:** Google Play web araması sorgu başına genellikle 20–30 sonuç döndürüyor; "ilk 50" istendi ama Play bundan fazlasını vermiyor. App Store 50 sonuç veriyor. Elimdeki sonuç sayısı mağazanın verdiği kadardır.
2. **Komşu türler** için ayrı arama kelimeleri kullandım (yalnızca `tr` ve `us`): tek dokunuşlu zamanlama (one tap game, knife hit, helix jump…), blok yerleştirme (block blast, block puzzle, woodoku…), şehir kurma + istifleme (city builder, tiny tower, idle tower builder…). Her gruptan en yüksek talepli 10–15 oyunu aldım.
3. **Dil eşlemesi:** tr→tr, us/gb/in→en, de→de, br→pt, id→id.
4. **Oyun filtresi:** Yalnızca mağazada "oyun" kategorisinde olan kayıtlar alındı (Play `GAME_*`, App Store tür 6014). "bina", "kule", "kat kat" gibi kelimelerin getirdiği uygulama olmayan sonuçlar (TikTok, kat planı uygulamaları vb.) elendi.
5. **Alaka filtresi (ana grup):** Başlıkta istif/kule/bina/blok/vinç anlamına gelen bir kelime (çok dilli) geçen ya da ana arama kelimelerinin en az 3'ünde çıkan oyunlar alındı. Talebi neredeyse sıfır olan çok sayıdaki klonun hepsini değil, talep sırasına göre en anlamlı olanları rapora koydum (eşik aşağıda).
6. **İndirme sayısı:** Play'in gösterdiği bant (ör. "1.000+") ve sayfadaki yaklaşık gerçek sayı (`maxInstalls`) ayrı tutuldu. Aylık talep, yaklaşık gerçek sayı / çıkıştan beri geçen ay ile hesaplandı. Bu bir tahmindir: oyunların indirmesi zamana eşit yayılmaz.
7. **App Store indirme vermez.** App Store'da talep göstergesi olarak *puan sayısı / ay* kullanıldı. İki mağazanın talep ölçeği farklıdır; App Store'a özgü oyunların talep puanı ayrı bir ölçekle (logaritmik) hesaplandı ve raporda belirtildi.
8. **App Store'da reklam / uygulama içi satın alma bilgisi** arama API'sinde yok. Bu alanlar App Store'a özgü kayıtlarda "veri yok" yazıldı ve para kazanma puanı orta değer (5) ile tahmin edildi; tabloda bu işaretlendi.
9. **İki mağaza birleştirme:** Aynı oyun; normalize edilmiş başlık (ilk iki anlamlı kelime) + geliştirici adı benzerliğiyle eşleştirildi. Eşleşmeyenler ayrı kayıt olarak kaldı.
10. **Puan bilgisi olmayan oyunlar** (çok yeni ya da çok az puanlı) için memnuniyet puanı nötr (5) alındı.

## Elek mekanizması
11. Talep, canlılık, memnuniyet, para kazanma ve rekabet puanları **mağaza verisinden formülle** hesaplandı (formüller raporun "Yöntem" bölümünde).
12. Yapılabilirlik, Kat Kat'a yakınlık, reklam videosu gücü ve Türkiye uygunluğu **alt türe ve açıklamadaki işaretlere göre kural tabanlı** puanlandı (ör. açıklamada "online/PvP/multiplayer" geçerse yapılabilirlik düşer; Türkçe yerelleştirme ve TR aramasında çıkma Türkiye puanını artırır). Bunlar öznel tahminlerdir, mağaza verisi değildir.
13. Rekabet doygunluğu, veri setimizde aynı alt türde kaç oyun olduğuna göre hesaplandı (çok klon = düşük puan).
14. Gerekçeler: Tüm oyunlar için gerekçe, oyunun kendi verisinden (indirme, puan, güncelleme, model) otomatik cümlelerle üretildi. En iyi 15 oyun için açıklama, ekran görüntüleri ve 50 Play yorumu okunarak elle derin analiz yazıldı.

## Kat Kat
15. Kat Kat'ın Play kaydı: `com.airpogs.katkat` ("Kat Kat : Türkiye Kulesi", Room 1UP). 6 Aralık 2026'da çıkmış, Play'de henüz puanı yok; bu yüzden memnuniyet nötr alındı ve talep puanı "çok yeni oyun" uyarısıyla verildi.
16. **Play puanı ülkeye göre görünüyor.** Google Play bazı oyunların puanını TR mağazasında göstermiyor (ör. Stack Pop 3D: TR'de puan yok, ABD'de 3,2 / 1.272 oy). Puanı boş gelen oyunlar için sırayla ABD ve Hindistan (1.000+ indirmeli oyunlarda) mağazası denendi; ilk bulunan puan kullanıldı. Hiçbirinde yoksa "veri yok".
17. **App Store puan sayısı da ülke bazlı.** Aynı oyunun 7 ülkedeki kayıtlarından puan sayısı en yüksek olanı alındı (genelde ABD).
18. **Yorumlar:** Play'den "en yararlı" sırasıyla ABD (İngilizce) ve TR (Türkçe) yorumları çekildi, en çok beğenilen 50'si kullanıldı. Yalnızca App Store'da olan Stack Ball 3D için App Store ABD'den 50 yorum alındı. En yararlı yorumlar olumsuza kayma eğilimindedir; bu yüzden yorum ortalamaları mağaza puanından düşüktür. Derin incelenen oyunlarda memnuniyet puanına yorumlardaki 4–5 yıldız oranı %30 ağırlıkla eklendi.
19. **Sınıflandırma:** Alt türler başlık, kısa açıklama ve açıklamanın ilk satırlarına göre kural tabanlı atandı; ardından ilk sıralardaki şüpheli oyunlar tek tek kontrol edilip kurallar düzeltildi (ör. "Capsa Susun" bir kart oyunu, "Tower of God" bir RPG, "Hexa Stack" bir sıralama bulmacası, "Tap Tile" bir taş eşleştirme oyunu olduğu için elendi; "Stack Ball 3D" ve "Animal Stack 3D" Helix Jump türü olduğu için tek dokunuşa alındı).
20. **"Kat Kat" adlı oyunlar** talep eşiğine bakılmadan rapora alındı, çünkü doğrudan isim rakipleri.
21. **Sıradaki oyun önerisi** elekteki en yüksek ortalamalı türden (blok yerleştirme) ve Kat Kat'tan yeniden kullanılabilecek varlıklardan yola çıkan bir yargıdır; yol haritasındaki hedefler (1. gün tutundurma %35+, puan 4,5+) ölçüm değil hedeftir.
22. **App Store notları:** ATT izni ve yıllık 99 $ üyelik genel bilgidir; Kat Kat'ın hangi teknolojiyle yazıldığı bu çalışmada incelenmedi.
23. **Elek ağırlıklarının yarısı Room 1UP'a uygunluk** (yapılabilirlik, yakınlık, video, Türkiye) ölçüyor. Bu yüzden talebi neredeyse sıfır olan bazı yeni klonlar da BELKİ çıkabiliyor. "Pazarda tuttu mu" sorusu için tablodaki talep ve puan sütunlarına ayrıca bakın.
