// Rapor metinleri: veriden hesaplanan istatistikler + elle yazılmış analiz
import fs from 'fs';
const tr = n => n == null ? 'veri yok' : Number(n).toLocaleString('tr-TR');
const pct = (a, f) => a.length ? Math.round(100 * a.filter(f).length / a.length) : 0;
const med = a => { const b = a.filter(x => x != null).sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
const NOW = new Date('2026-12-21');

export function stats(ctx){
  const G = ctx.final;
  const grp = k => G.filter(g => g.karar === k);
  const S = k => { const a = grp(k); return {
    n:a.length,
    yil:med(a.map(g => g.cikis || g.iosCikis ? new Date(g.cikis || g.iosCikis).getFullYear() : null)),
    reklamIap:pct(a.filter(g => g.reklam != null), g => g.reklam && g.iap),
    yalnizReklam:pct(a.filter(g => g.reklam != null), g => g.reklam && !g.iap),
    guncel:pct(a, g => { const u = [g.guncelleme, g.iosGuncelleme].filter(Boolean).map(x => new Date(x)).sort((x, y) => y - x)[0]; return u && (NOW - u) / 864e5 <= 180; }),
    puan:med(a.map(g => g.puan ?? g.iosPuan)),
    aylik:med(a.map(g => g.talepD.aylikIndirme)),
    tr:pct(a, g => g.dilTR || (g.iosDiller || []).includes('TR')),
    komsu:pct(a, g => g.komsu),
    tur:Object.entries(a.reduce((o, g) => (o[g.altTur] = (o[g.altTur] || 0) + 1, o), {})).sort((x, y) => y[1] - x[1]),
    ucretli:pct(a, g => g.ucretli),
    mp:pct(a, g => /multiplayer|online|pvp/i.test(g.aciklama)),
    kucuk:pct(a, g => (g.minIndirme ?? 0) < 1000 && (g.iosPuanSayisi ?? 0) < 5)
  }; };
  return {TUTAR:S('TUTAR'), BELKI:S('BELKİ'), TUTMAZ:S('TUTMAZ')};
}

const STOP_EN = new Set('right them where through move easy learn high controls features there make makes way like let lets the a an and or of to in on for with your you is are it its this that be as at by from can all will more new our we us have has how up out get just than over into most best fun game games free play app now one each who what not no so if any do every more only when'.split(' '));
const STOP_TR = new Set('edin edici şekilde oyunudur üste test doğru olur içinde ve ile bir bu da de için en çok gibi daha her olan ne mi ama ya veya sen seni senin kadar oyun oyunu oyunda oyunun oyna oyunlar oyunları sana şimdi tüm bütün hem çünkü sonra önce olarak var yok değil şu o ki mı mu mü onu bunu iki üç yeni edin edici şekilde oyunudur üste test doğru olur içinde'.split(' '));
export function keywords(G, lang){
  const c = {};
  for (const g of G){
    const txt = (g.ad + ' ' + g.ad + ' ' + (g.ozet || '') + ' ' + (g.aciklama || '').slice(0, 700)).toLocaleLowerCase(lang === 'tr' ? 'tr' : 'en');
    const words = txt.replace(/[^\p{L}\p{N} ]+/gu, ' ').split(/\s+/).filter(w => w.length > 2 && !(lang === 'tr' ? STOP_TR : STOP_EN).has(w) && !/^\d+$/.test(w));
    const seen = new Set();
    for (let i = 0; i < words.length; i++){
      for (const w of [words[i], i + 1 < words.length ? words[i] + ' ' + words[i + 1] : null]){
        if (!w || seen.has(w)) continue; seen.add(w); c[w] = (c[w] || 0) + 1;
      }
    }
  }
  return Object.entries(c).filter(([w, n]) => n >= 3).sort((a, b) => b[1] - a[1]);
}

export function icerik(ctx){
  const T = fs.existsSync('metin.json') ? JSON.parse(fs.readFileSync('metin.json')) : {};
  const st = stats(ctx);
  const G = ctx.final;
  const core = G.filter(g => !g.komsu);
  const topCore = [...core].sort((a, b) => (b.talepD.puan - a.talepD.puan)).slice(0, 40);
  const isTr = g => /[ğşıİ]/.test(g.aciklama) || g.dilTR;
  const kwEn = keywords(topCore.filter(g => !isTr(g)), 'en').slice(0, 28);
  const kwTr = keywords(core.filter(isTr), 'tr').slice(0, 28);
  const fmtS = s => `${s.n} oyun · medyan çıkış yılı ${s.yil ?? 'veri yok'} · medyan aylık indirme ${tr(s.aylik)} · medyan puan ${s.puan ? s.puan.toFixed(2).replace('.', ',') : 'veri yok'} · reklam + satın alma %${s.reklamIap} · son 6 ayda güncellenen %${s.guncel} · Türkçe %${s.tr} · en sık tür: ${s.tur.slice(0, 2).map(([t, n]) => `${t} (${n})`).join(', ')}`;
  return {
    headline: T.headline || 'İstifleme oyunları raporu',
    lede: T.lede || '',
    findings: T.findings || [],
    ortak: { stat1: fmtS(st.TUTAR), stat2: fmtS(st.TUTMAZ), tutan: T.tutan || [], tutmayan: T.tutmayan || [] },
    karne: { lede: T.karneLede || '', rivals: T.rivals || [], oneriler: T.oneriler || [] },
    aso: { lede: T.asoLede || '', kwEn, kwTr, boxes: T.asoBoxes || [] },
    ideas: T.ideas || [],
    nextHtml: T.nextHtml || '',
    iosHtml: T.iosHtml || '',
    methodHtml: T.methodHtml || '',
    _stats: st
  };
}
