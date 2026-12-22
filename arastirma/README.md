# Kat Kat rakip araştırması: veri toplama betikleri

Rapor: `../rapor/index.html` (veri `../rapor/veri.js`, tablo `../rapor/oyunlar.xlsx` ve `.csv`, varsayımlar `../rapor/varsayimlar.md`).

Sıra:
1. `npm install`
2. `node 1_search.mjs` — Play + App Store aramaları (19 kelime × 7 ülke + komşu türler) → `cache/search.json` (depoda `cache/search.json.gz`; açmak için `gunzip -k cache/search.json.gz`)
3. `node 2_details.mjs` — Play detayları → `cache/play_details.json`; `node 2c_rescore.mjs` — TR'de görünmeyen puanlar için ABD/Hindistan
4. `node 3_build.mjs` — birleştirme, sınıflandırma, elek puanları → `cache/games.json`
5. `node 4_media.mjs` — ikon + 3 ekran görüntüsü → `../rapor/gorseller/`
6. `node 5_reviews.mjs <paketler>` ve `node 5b_ios_reviews.cjs` — 50'şer yorum
7. `node 6_report.mjs` — `veri.js`, `oyunlar.csv`, `oyunlar.xlsx` (metinler `metin.json`, derin analiz `derin.json`, hesaplar `icerik.mjs`)
