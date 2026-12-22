// Aşama 3: Birleştir, sınıflandır, elekten geçir -> cache/games.json
import fs from 'fs';
const S = JSON.parse(fs.readFileSync('cache/search.json'));
const P = JSON.parse(fs.readFileSync('cache/play_details.json'));
const HITS = JSON.parse(fs.readFileSync('cache/play_hits.json'));
const EXTRA = fs.existsSync('cache/extra_details.json') ? JSON.parse(fs.readFileSync('cache/extra_details.json')) : {};
const REV = fs.existsSync('cache/reviews.json') ? JSON.parse(fs.readFileSync('cache/reviews.json')) : {};
const NOW = new Date('2026-12-21');
const KATKAT = 'com.airpogs.katkat';

const REL = /stack|stak|tower|towr|bloxx|block|blok|skyscraper|sky ?scraper|crane|build|kule|bina|kat kat|gökdelen|istif|apil|empilh|stapel|turm|torre|pr[ée]dio|edif|hochhaus|menara|gedung|tumpuk|susun|city|brick|tuğla|pile/i;
const TRM = {oca:0,şub:1,mar:2,nis:3,may:4,haz:5,tem:6,ağu:7,eyl:8,eki:9,kas:10,ara:11};
function parseDate(s){
  if (!s) return null;
  if (typeof s === 'number') return new Date(s);
  const m = s.match(/^(\d{1,2}) (\S+) (\d{4})$/);
  if (m){ const k = m[2].toLowerCase().slice(0,3); if (k in TRM) return new Date(+m[3], TRM[k], +m[1]); }
  const d = new Date(s); return isNaN(d) ? null : d;
}
const months = d => d ? Math.max(1, (NOW - d) / (30.44*864e5)) : null;
const days = d => d ? (NOW - d)/864e5 : null;
const clamp = (x,a=0,b=10) => Math.max(a, Math.min(b, x));
const norm = s => (s||'').toLowerCase().replace(/\u0307/g,'').replace(/[^\p{L}\p{N}\p{M} ]/gu,' ').replace(/\s+/g,' ').trim();
const key2 = t => norm(t).split(' ').filter(w=>w.length>1 && !['the','a','3d','game','games','oyunu','oyun'].includes(w)).slice(0,2).join(' ');

// --- Play kayıtları
const games = {};
for (const [id, d] of Object.entries({...P, ...EXTRA})){
  if (!d || d._error || !d.genreId || !d.genreId.startsWith('GAME')) continue;
  const h = HITS[id] || {groups:['manuel'],countries:[],terms:[]};
  games['p:'+id] = {
    key:'p:'+id, ad:d.title, gelistirici:d.developer, magaza:'Google Play', playId:id, iosId:null,
    indirmeBandi:d.installs || null, indirmeYaklasik:d.maxInstalls ?? null, minIndirme:d.minInstalls ?? null,
    puan:d.score ?? null, puanSayisi:d.ratings ?? null, iosPuan:null, iosPuanSayisi:null,
    cikis:parseDate(d.released), guncelleme:parseDate(d.updated),
    ucretli: d.free === false, fiyat:d.priceText || 'Ücretsiz', iap: !!d.offersIAP, iapAraligi:d.IAPRange || null, reklam: !!d.adSupported,
    kategori:d.genre, aciklama:(d.description||'').slice(0,4000), ozet:d.summary || '',
    ikon:d.icon, ekranlar:(d.screenshots||[]).slice(0,3), video:d.video||null,
    url:d.url, iosUrl:null, dilTR: d._lang==='tr' && /[ğşıİçöü]/.test(d.description||''),
    gruplar:h.groups, ulkeler:h.countries, kelimeler:h.terms, iosDiller:[]
  };
}
// --- App Store kayıtları (ülke bazında puan sayısı -> en yüksek)
const ios = {};
for (const [k, arr] of Object.entries(S)){
  if (!k.startsWith('ios|') || !Array.isArray(arr)) continue;
  const [, group, c, t] = k.split('|');
  for (const a of arr){
    if (!(a.genreIds||[]).includes('6014')) continue;
    const o = ios[a.id] ||= {a, groups:new Set(), countries:new Set(), terms:new Set(), maxRev:0, bestScore:null, scoreByC:{}};
    o.groups.add(group); o.countries.add(c); o.terms.add(t);
    o.scoreByC[c] = [a.score, a.reviews];
    if ((a.reviews||0) >= o.maxRev){ o.maxRev = a.reviews||0; o.bestScore = a.score; o.a = a; }
  }
}
const byBundle = {}, byName = {};
const devk = d => norm(d).replace(/ /g,'').slice(0,6);
for (const g of Object.values(games)){ byBundle[g.playId] = g; const kk = key2(g.ad)+'|'+devk(g.gelistirici); if (!byName[kk] || (byName[kk].indirmeYaklasik||0) < (g.indirmeYaklasik||0)) byName[kk] = g; }
for (const o of Object.values(ios)){
  const a = o.a;
  const relevant = !o.groups.has('core') || o.groups.size>1 || REL.test(a.title) || o.terms.size>=3;
  if (!relevant) continue;
  let g = byBundle[a.appId] || byName[key2(a.title)+'|'+devk(a.developer)];
  if (g && g.iosId) g = null; // aynı Play kaydına ikinci iOS kaydı bağlama
  const iosPart = { iosId:a.id, iosPuan:o.bestScore ? +o.bestScore.toFixed(2) : null, iosPuanSayisi:o.maxRev, iosUrl:(a.url||'').replace(/\?.*$/,''), iosDiller:a.languages||[], iosCikis:parseDate(a.released), iosGuncelleme:parseDate(a.updated), iosUcretli:!a.free };
  if (g){ Object.assign(g, iosPart); g.magaza = 'Her ikisi'; g.gruplar = [...new Set([...g.gruplar, ...o.groups])]; g.ulkeler=[...new Set([...g.ulkeler, ...o.countries])]; continue; }
  games['i:'+a.id] = {
    key:'i:'+a.id, ad:a.title, gelistirici:a.developer, magaza:'App Store', playId:null, ...iosPart,
    indirmeBandi:null, indirmeYaklasik:null, minIndirme:null, puan:null, puanSayisi:null,
    cikis:parseDate(a.released), guncelleme:parseDate(a.updated), ucretli:!a.free, fiyat:a.free?'Ücretsiz':(a.price+' '+a.currency),
    iap:null, iapAraligi:null, reklam:null, kategori:a.primaryGenre + ' / ' + (a.genres||[]).slice(1).join(', '),
    aciklama:(a.description||'').slice(0,4000), ozet:'', ikon:a.icon, ekranlar:(a.screenshots||[]).slice(0,3), video:null,
    url:null, dilTR:(a.languages||[]).includes('TR'), gruplar:[...o.groups], ulkeler:[...o.countries], kelimeler:[...o.terms]
  };
}

// --- Alt tür sınıflandırma
const EXCL = /defen[cs]e|savunma|\btd\b|\bwar\b|wars\b|savaş|savas|kuşatma|siege|attack|kelime|\bword|bilgi|quiz|soru|trivia|hava trafik|labyrinth|\brpg\b|dungeon|zombi|zombie|shooter|sniper|clash|roblox|candy|subway|temple run|talking|racing|yarış|parkour|fps|horror|gun\b|battle|tower of|buster|bubble|\bgod\b|hero|legend|color tower|hanoi|ludo|chess|satranç|okey|tap out|once upon|capsa|domino|poker|qiuqiu|remi|hexa|escape|deck|signals|online crane|catcher|ufo|tap tile|tile match|tiles\b|mahjong|clicker|block out|tap away|tap out/;
function altTur(g){
  const t = norm(g.ad), d = norm(g.aciklama).slice(0,1500), k = (g.kelimeler||[]).join(' ');
  const gr = g.gruplar||[];
  if (EXCL.test(t)) return 'Konu dışı';
  if (/sort|hoop|nuts|screw|bolt|water|jam|match 3|match3|merge|2048|number|solitaire|mahjong|survive|destiny|claw|whack|smash|cash|earn money|para kazan|demolish|destroy/.test(t)) return 'Konu dışı';
  const d4 = d.slice(0,400);
  const oz = norm(g.ozet||'') + ' ' + d.slice(0,150);
  if (/merge|birleştir|sayı|number|tower defense|kule savunma|defend|claw|card game|kart oyunu/.test(oz)) return 'Konu dışı';
  if (/helix|sarmal|stack ball|black obstacle|siyah engel/.test(norm(g.ozet||'') + ' ' + d4)) return 'Tek dokunuş zamanlama';
  if (/müteahhit|muteahhit|tycoon|inşaat imparator|zengin|emlak|idle|simcity|township|simulator|simulation|simulasyon|simülasyon|manager|asmr|diy|hotel|pocket tower|tiny tower|crane rescue|crane operator|construction city|construction sim|excavator|truck/.test(t) || /tycoon|idle|simulator|simülasyon|simulasyon/.test(norm(g.ozet||'') + ' ' + d.slice(0,300))) return 'Şehir kurma';
  if (/knife|helix|stack ball|ball|climb|\btap\b|tap tap|jump|dash|color switch|\bhop\b|bounce|flappy|one touch|one tap|zigzag|twisty arrow|timing|slice/.test(t)) return 'Tek dokunuş zamanlama';
  if (/block blast|block puzzle|woodoku|blok bulmaca|jewel|sudoku|tetris|blockudoku|block crush|wood block|cube block/.test(t) || (/puzzle/.test(t) && /block|blok|cube/.test(t))) return 'Blok yerleştirme';
  if (/city builder|simcity|tiny tower|township|designer city|idle tower|tycoon|city building|şehir kur|sehir kur|town|megapolis|pocket city|idle city|build city|city island|skyscraper tycoon/.test(t) || /city builder|city building|idle tycoon/.test(k)) return 'Şehir kurma';
  if (/crane|bloxx|skyscraper|sky scraper|building|gökdelen|gokdelen|bina|tower builder|tower build|build tower|kule kur|construction|hochhaus|predio|prédio|edif|gedung|menara|tower craft|house stack|city stack|kat kat/.test(t)) return 'Vinç / bina istifleme';
  if (/stack|stapel|empilh|apil|istif|tumpuk|susun|pile|tower|kule|turm|torre/.test(t)) return 'Kule istifleme';
  if (/knife|helix|\btap\b|tap tap|jump|dash|color switch|\bhop\b|bounce|flappy|one touch|one tap|zigzag|arrow|stack ball|timing|slice/.test(t)) return 'Tek dokunuş zamanlama';
  if (gr.includes('blok-yerlestirme') && /block|blok|woodoku|ahşap|ahsap|wood|cube|tile/.test(t) && !/sort/.test(t)) return 'Blok yerleştirme';
  if (gr.includes('sehir-istifleme') && /city|tower|town|şehir|sehir|construction|tycoon|skyline|building|kule|build/.test(t)) return 'Şehir kurma';
  return 'Diğer arcade';
}
const all = Object.values(games);
all.forEach(g => g.altTur = altTur(g));

// --- Talep
function talep(g){
  const out = {};
  const m = months(g.cikis || g.iosCikis);
  out.ay = m ? +m.toFixed(1) : null;
  if (g.indirmeYaklasik != null && m){ out.aylikIndirme = Math.round(g.indirmeYaklasik / m); }
  if (g.iosPuanSayisi != null && m){ out.iosAylikPuan = +(g.iosPuanSayisi / months(g.iosCikis || g.cikis)).toFixed(2); }
  const sp = out.aylikIndirme != null ? clamp((Math.log10(Math.max(1,out.aylikIndirme)) - 1) * 2) : null;
  const si = out.iosAylikPuan != null ? clamp((Math.log10(Math.max(0.01,out.iosAylikPuan)) + 1) * 2) : null;
  out.puan = sp != null && si != null ? Math.max(sp, si) : (sp ?? si ?? 0);
  out.kaynak = sp != null ? 'Play indirme/ay' : (si != null ? 'App Store puan sayısı/ay' : 'veri yok');
  return out;
}
function canlilik(g){
  const d = days([g.guncelleme, g.iosGuncelleme].filter(Boolean).sort((a,b)=>b-a)[0]);
  if (d == null) return 3;
  return d<=90?10: d<=180?8.5: d<=365?7: d<=730?4.5: d<=1095?3: 1.5;
}
function memnuniyet(g){
  const pairs = [[g.puan, g.puanSayisi],[g.iosPuan, g.iosPuanSayisi]].filter(([s,n])=>s && n);
  if (!pairs.length) return 5;
  const N = pairs.reduce((a,[,n])=>a+n,0); const avg = pairs.reduce((a,[s,n])=>a+s*n,0)/N;
  const base = clamp((avg - 3.0)/1.8*10);
  const w = Math.min(1, Math.log10(N+1)/3);
  let v = 5 + (base-5)*w;
  const r = REV[g.playId];
  if (r && r.length >= 10){ const pos = r.filter(x=>x.score>=4).length / r.length; v = 0.7*v + 0.3*pos*10; }
  return v;
}
function para(g){
  if (g.reklam == null && g.iap == null) return g.ucretli ? 4 : 5;
  if (g.reklam && g.iap) return 9; if (g.iap) return 6.5; if (g.reklam) return 6; if (g.ucretli) return 4; return 2;
}
const MP = /multiplayer|online|pvp|çok oyunculu|clan|guild|arena|battle royale|real-time|real time|1v1|ranked/i;
function yapilabilirlik(g){
  const base = {'Kule istifleme':9,'Vinç / bina istifleme':8.5,'Tek dokunuş zamanlama':8.5,'Blok yerleştirme':8.5,'Şehir kurma':4.5,'Diğer arcade':6.5}[g.altTur];
  let v = base; const d = g.aciklama;
  if (MP.test(d)) v -= 2.5;
  if (/simulat|realistic|gerçekçi|open world|physics engine|ragdoll/i.test(d)) v -= 1;
  if (/\b\d{3,5}\+? (levels|bölüm|seviye|level)/i.test(d)) v -= 0.8;
  if (/idle|tycoon|merge/i.test(g.ad)) v -= 0.5;
  return clamp(v);
}
function yakinlik(g){
  let v = {'Kule istifleme':9,'Vinç / bina istifleme':10,'Tek dokunuş zamanlama':6,'Blok yerleştirme':4,'Şehir kurma':6,'Diğer arcade':4}[g.altTur];
  if (g.altTur==='Şehir kurma' && /tower|kule|stack/i.test(g.ad)) v += 1;
  if (g.altTur==='Kule istifleme' && /city|bina|building|house|ev/i.test(g.aciklama.slice(0,600))) v += 0.5;
  return clamp(v);
}
function video(g){
  let v = {'Kule istifleme':9,'Vinç / bina istifleme':9,'Tek dokunuş zamanlama':8.5,'Blok yerleştirme':8,'Şehir kurma':5.5,'Diğer arcade':6}[g.altTur];
  if (MP.test(g.aciklama)) v -= 1;
  return clamp(v);
}
function turkiye(g){
  let v = 4;
  if ((g.ulkeler||[]).includes('tr')) v += 2;
  if (g.dilTR || (g.iosDiller||[]).includes('TR')) v += 2;
  if (/offline|no wifi|without internet|çevrimdışı|internetsiz/i.test(g.aciklama)) v += 1;
  if (/türk|istanbul|türkiye|anadolu|osmanlı/i.test(g.ad + ' ' + g.aciklama.slice(0,800))) v += 1;
  return clamp(v);
}
const W = {talep:.20, canlilik:.10, memnuniyet:.10, para:.15, rekabet:.10, yapilabilirlik:.15, yakinlik:.10, video:.05, turkiye:.05};
export const WEIGHTS = W;

// --- Eleme: talep sırasına göre anlamlı set
all.forEach(g => { g.talepD = talep(g); });
const isCore = g => g.gruplar.includes('core') || g.gruplar.includes('manuel');
let core = all.filter(g => isCore(g) && REL.test(g.ad) && ['Kule istifleme','Vinç / bina istifleme'].includes(g.altTur));
const neighborGroups = {'Tek dokunuş zamanlama':'tek-dokunus','Blok yerleştirme':'blok-yerlestirme','Şehir kurma':'sehir-istifleme'};
// ana grupta çekirdek: minimum sinyal (Play 1000+ indirme ya da App Store 5+ puan) ya da Kat Kat / Türkçe isimdeşleri
const sig = g => (g.minIndirme||0) >= 1000 || (g.iosPuanSayisi||0) >= 5 || g.playId===KATKAT || /kat ?kat/i.test(g.ad);
core = core.filter(sig);
const coreSet = new Set(core.map(g=>g.key));
let neighbors = [];
for (const [tur] of Object.entries(neighborGroups)){
  const pool = all.filter(g => g.altTur===tur && !coreSet.has(g.key)).sort((a,b)=>b.talepD.puan - a.talepD.puan || (b.indirmeYaklasik||0)-(a.indirmeYaklasik||0));
  neighbors.push(...pool.slice(0,15).map(g=>({...g, komsu:true})));
}
const nbKeys = new Set(neighbors.map(g=>g.key));
const namesakes = all.filter(g => /kat ?kat/i.test(g.ad) && !coreSet.has(g.key) && !nbKeys.has(g.key) && g.altTur!=='Konu dışı' && /kule|bina|kat|tower|stack|inşaat|müteahhit|gökdelen/i.test(g.ad + ' ' + g.aciklama.slice(0,300)));
const final = [...core.map(g=>({...g, komsu:false})), ...neighbors, ...namesakes.map(g=>({...g, komsu:!['Kule istifleme','Vinç / bina istifleme'].includes(g.altTur)}))];

// --- Rekabet doygunluğu: veri setinde aynı alt türdeki oyun sayısı (ana grup için gerçek klon sayısı = alaka filtresinden geçen tüm kayıtlar)
const cloneCount = {};
for (const g of all) if (g.altTur!=='Konu dışı' && g.altTur!=='Diğer arcade') cloneCount[g.altTur] = (cloneCount[g.altTur]||0)+1;
function rekabet(g){ const n = cloneCount[g.altTur] || 1; let v = clamp(10 - 1.4*Math.log2(Math.max(1,n/8)), 1, 10); if (/türk|istanbul|türkiye/i.test(g.ad)) v = clamp(v+1.5); return v; }

for (const g of final){
  const s = {
    talep:g.talepD.puan, canlilik:canlilik(g), memnuniyet:memnuniyet(g), para:para(g), rekabet:rekabet(g),
    yapilabilirlik:yapilabilirlik(g), yakinlik:yakinlik(g), video:video(g), turkiye:turkiye(g)
  };
  for (const k in s) s[k] = +s[k].toFixed(1);
  g.puanlar = s;
  g.toplam = +Object.entries(W).reduce((a,[k,w])=>a + w*s[k], 0).toFixed(2);
  g.karar = g.toplam >= 7 ? 'TUTAR' : g.toplam >= 5 ? 'BELKİ' : 'TUTMAZ';
  g.klonSayisi = cloneCount[g.altTur];
}
final.forEach(g=>{ if (g.altTur==='Şehir kurma') g.altTur='Şehir / inşa simülasyonu'; });
final.sort((a,b)=>b.toplam-a.toplam);
final.forEach((g,i)=>g.sira=i+1);
fs.writeFileSync('cache/games.json', JSON.stringify({final, cloneCount, weights:W, toplamAday:all.length}, null, 0));
const c = {TUTAR:0,'BELKİ':0,TUTMAZ:0}; final.forEach(g=>c[g.karar]++);
console.log('toplam aday oyun', all.length, '| rapordaki', final.length, '| ana', core.length, '| komşu', neighbors.length, c, cloneCount);
console.log(final.slice(0,25).map(g=>`${g.sira}. ${g.toplam} ${g.karar} ${g.ad} [${g.altTur}] ${g.indirmeBandi||'-'} ios:${g.iosPuanSayisi??'-'}`).join('\n'));
const kk = final.find(g=>g.playId===KATKAT); console.log('KATKAT', kk && kk.sira, kk && kk.toplam, kk && kk.puanlar);
