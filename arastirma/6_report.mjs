// Aşama 6: rapor/veri.js, oyunlar.csv, oyunlar.xlsx üret
import fs from 'fs';
import XLSX from 'xlsx';
import { icerik } from './icerik.mjs';
const {final, cloneCount, weights, toplamAday} = JSON.parse(fs.readFileSync('cache/games.json'));
const MEDIA = fs.existsSync('cache/media.json') ? JSON.parse(fs.readFileSync('cache/media.json')) : {};
const DEEP = fs.existsSync('derin.json') ? JSON.parse(fs.readFileSync('derin.json')) : {};
const REV = fs.existsSync('cache/reviews.json') ? JSON.parse(fs.readFileSync('cache/reviews.json')) : {};
function deep(g){
  const d = DEEP[g.key]; if (!d) return null;
  const r = REV[g.playId] || REV['ios:'+g.iosId] || [];
  if (r.length){
    const avg = (r.reduce((a,x)=>a+x.score,0)/r.length).toFixed(2).replace('.',',');
    const ad = r.filter(x=>/\bads?\b|advert|reklam/i.test(x.text||'')).length;
    const low = r.filter(x=>x.score<=2).length;
    d.yorumOzet = `${REV[g.playId] ? "Play'den" : "App Store ABD'den"} ${r.length} yorum (en yararlı sırası${REV[g.playId] ? ', ABD + TR' : ''}): ortalama ${avg}★, ${low} tanesi 1–2★, ${ad} tanesi reklamdan söz ediyor. En yararlı yorumlar olumsuza kayar; mağaza puanıyla karşılaştırın.`;
  }
  return d;
}
const safe = k => k.replace(/[^a-zA-Z0-9]+/g,'_');
const d10 = d => d ? new Date(d).toISOString().slice(0,10) : null;
const tr = n => n == null ? 'veri yok' : Number(n).toLocaleString('tr-TR');
const c1 = v => Number(v).toFixed(1).replace('.', ',');
const LBL = {talep:'talep', canlilik:'canlılık', memnuniyet:'oyuncu memnuniyeti', para:'para kazanma modeli', rekabet:'rekabet', yapilabilirlik:'solo yapılabilirlik', yakinlik:'Kat Kat\'a yakınlık', video:'reklam videosu gücü', turkiye:'Türkiye uygunluğu'};

function gerekce(g){
  const s = [];
  const t = g.talepD;
  if (t.aylikIndirme != null) s.push(`Play'de ${g.indirmeBandi} indirme (yaklaşık ${tr(g.indirmeYaklasik)}), çıkıştan beri ayda ortalama ~${tr(t.aylikIndirme)}.`);
  else if (t.iosAylikPuan != null) s.push(`Play kaydı bulunamadı; App Store'da ${tr(g.iosPuanSayisi)} puan (ayda ~${t.iosAylikPuan.toLocaleString('tr-TR')}), indirme verisi yok.`);
  else s.push('Talep verisi yok.');
  const sc = g.puan ?? g.iosPuan, n = g.puan != null ? g.puanSayisi : g.iosPuanSayisi;
  const upd = [g.guncelleme, g.iosGuncelleme].filter(Boolean).map(x=>new Date(x)).sort((a,b)=>b-a)[0];
  const ageDays = upd ? (new Date('2026-12-21') - upd)/864e5 : null;
  const life = ageDays == null ? 'güncelleme tarihi bilinmiyor' : ageDays <= 180 ? `son güncelleme ${d10(upd)}, aktif geliştiriliyor` : ageDays <= 730 ? `son güncelleme ${d10(upd)}, yavaşlamış` : `son güncelleme ${d10(upd)}, büyük olasılıkla terk edilmiş`;
  s.push(sc ? `Mağaza puanı ${c1(sc)} (${tr(n)} oy); ${life}.` : `Henüz mağaza puanı yok; ${life}.`);
  const e = Object.entries(g.puanlar).sort((a,b)=>b[1]-a[1]);
  const best = e.slice(0,2).map(([k,v])=>`${LBL[k]} (${c1(v)})`).join(' ve ');
  const worst = e.slice(-1)[0];
  const why = {rekabet:`aramalarda aynı alt türden ${g.klonSayisi} oyun çıktı`, talep:'indirme hızı düşük', para:g.reklam==null?'gelir modeli mağazada görünmüyor':'gelir modeli zayıf', yapilabilirlik:'tek kişiyle yapmak zor', memnuniyet:'oyuncular memnun değil', canlilik:'uzun süredir güncellenmiyor', yakinlik:'Kat Kat koduyla az ortak yanı var', turkiye:"Türkçe ya da Türkiye'ye dönük değil", video:'3 saniyede anlatması zor'}[worst[0]];
  s.push(`Güçlü yanı ${best}; zayıf yanı ${LBL[worst[0]]} (${c1(worst[1])}): ${why}.`);
  const model = g.ucretli ? 'Ücretli oyun.' : g.reklam == null ? '' : g.reklam && g.iap ? `Reklam + uygulama içi satın alma${g.iapAraligi ? ' (' + g.iapAraligi + ')' : ''} birlikte kullanılıyor.` : g.reklam ? 'Yalnızca reklamla para kazanıyor.' : g.iap ? 'Reklamsız, yalnızca satın alma.' : 'Görünür bir gelir modeli yok.';
  if (model) s.push(model);
  return s.join(' ');
}

const games = final.map(g => {
  const b = safe(g.key);
  return {
    k:b, s:g.sira, ad:g.ad, gel:g.gelistirici, mg:g.magaza, tur:g.altTur, km:g.komsu, kk:g.playId==='com.airpogs.katkat',
    bant:g.indirmeBandi, yakl:g.indirmeYaklasik, ay:g.talepD.aylikIndirme ?? null, iay:g.talepD.iosAylikPuan ?? null,
    p:g.puan!=null?+g.puan.toFixed(2):null, pn:g.puanSayisi, ip:g.iosPuan, ipn:g.iosPuanSayisi,
    cik:d10(g.cikis||g.iosCikis), gun:d10([g.guncelleme,g.iosGuncelleme].filter(Boolean).sort().slice(-1)[0]),
    ucr:g.ucretli, iap:g.iap, rek:g.reklam, kat:g.kategori,
    ic: MEDIA[b+'_ikon'] || null, ss:[1,2,3].map(i=>MEDIA[`${b}_ss${i}`]).filter(Boolean),
    url:g.url, iurl:g.iosUrl, pu:g.puanlar, t:g.toplam, kr:g.karar, ger:gerekce(g), d: deep(g),
    _raw:g
  };
});
const sayilar = {TUTAR:0,'BELKİ':0,TUTMAZ:0}; games.forEach(g=>sayilar[g.kr]++);
const ctx = {games, final, cloneCount, weights, sayilar, toplamAday};
const content = icerik(ctx);
const R = { meta:{tarih:'21 Aralık 2026', sayilar, weights, cloneCount, toplamAday}, games: games.map(({_raw, ...x})=>x), ...content };
fs.writeFileSync('../rapor/veri.js', 'window.R = ' + JSON.stringify(R) + ';\n');

// CSV + XLSX
const rows = final.map(g => ({
  'Sıra':g.sira, 'Oyun':g.ad, 'Geliştirici':g.gelistirici, 'Mağaza':g.magaza, 'Grup':g.komsu?'Komşu tür':'Ana grup (istifleme)', 'Alt tür':g.altTur,
  'Play paket adı':g.playId||'', 'App Store ID':g.iosId||'',
  'Play indirme bandı':g.indirmeBandi||'veri yok', 'Play yaklaşık indirme':g.indirmeYaklasik ?? 'veri yok',
  'Play puan':g.puan!=null?+g.puan.toFixed(2):'veri yok', 'Play puan sayısı':g.puanSayisi ?? 'veri yok',
  'App Store puan':g.iosPuan ?? 'veri yok', 'App Store puan sayısı (en yüksek ülke)':g.iosPuanSayisi ?? 'veri yok',
  'Çıkış tarihi':d10(g.cikis||g.iosCikis)||'veri yok', 'Son güncelleme':d10([g.guncelleme,g.iosGuncelleme].filter(Boolean).sort().slice(-1)[0])||'veri yok',
  'Ay (çıkıştan beri)':g.talepD.ay ?? 'veri yok', 'Aylık indirme (Play)':g.talepD.aylikIndirme ?? 'veri yok', 'Aylık puan (App Store)':g.talepD.iosAylikPuan ?? 'veri yok', 'Talep kaynağı':g.talepD.kaynak,
  'Ücretli':g.ucretli?'Evet':'Hayır', 'Fiyat':g.fiyat, 'Uygulama içi satın alma':g.iap==null?'veri yok':g.iap?'Evet':'Hayır', 'Satın alma aralığı':g.iapAraligi||'', 'Reklam':g.reklam==null?'veri yok':g.reklam?'Evet':'Hayır',
  'Kategori':g.kategori||'', 'Türkçe':g.dilTR||(g.iosDiller||[]).includes('TR')?'Evet':'Hayır', 'Arandığı ülkeler':(g.ulkeler||[]).join(' '),
  ...Object.fromEntries(Object.entries(g.puanlar).map(([k,v])=>['P: '+LBL[k], v])),
  'Toplam puan':g.toplam, 'Karar':g.karar, 'Gerekçe':games.find(x=>x._raw===g).ger,
  'Play URL':g.url||'', 'App Store URL':g.iosUrl||'', 'İkon URL':g.ikon||'', 'Ekran 1':g.ekranlar[0]||'', 'Ekran 2':g.ekranlar[1]||'', 'Ekran 3':g.ekranlar[2]||'',
  'Açıklama':(g.aciklama||'').replace(/\s+/g,' ').slice(0,1500)
}));
const ws = XLSX.utils.json_to_sheet(rows);
ws['!cols'] = Object.keys(rows[0]).map(k => ({wch: Math.min(40, Math.max(8, k.length+2))}));
ws['!autofilter'] = {ref: ws['!ref']};
const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Oyunlar');
const ws2 = XLSX.utils.json_to_sheet(Object.entries(weights).map(([k,v])=>({'Ölçüt':LBL[k], 'Ağırlık':v})));
XLSX.utils.book_append_sheet(wb, ws2, 'Ağırlıklar');
XLSX.writeFile(wb, '../rapor/oyunlar.xlsx');
fs.writeFileSync('../rapor/oyunlar.csv', '\ufeff' + XLSX.utils.sheet_to_csv(ws, {FS:';'}));
console.log('rapor yazıldı', games.length, sayilar);
