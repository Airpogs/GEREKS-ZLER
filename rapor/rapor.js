{
const R = window.R;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => n == null ? 'veri yok' : Number(n).toLocaleString('tr-TR');
const fmt1 = n => n == null ? 'veri yok' : Number(n).toLocaleString('tr-TR', {maximumFractionDigits:1, minimumFractionDigits:1});
const probe = document.createElement('i'); probe.style.display = 'none'; document.body.appendChild(probe);
const css = (v, a = 1) => { probe.style.color = `var(${v})`; const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]; return `rgba(${m[0]},${m[1]},${m[2]},${a})`; };
const KCOL = {TUTAR:'--ok', 'BELKİ':'--may', TUTMAZ:'--no'};
const LABELS = {talep:'Talep', canlilik:'Canlılık', memnuniyet:'Memnuniyet', para:'Para kazanma', rekabet:'Rekabet (az klon)', yapilabilirlik:'Solo yapılabilirlik', yakinlik:'Kat Kat yakınlığı', video:'Reklam videosu', turkiye:'Türkiye uygunluğu'};
const IMG = window.IMG || {}; const im = p => esc(IMG[p] || p);
const G = R.games;
const KK = G.find(g => g.kk);

// tema düğmesi
$('theme').addEventListener('click', () => {
  const r = document.documentElement, cur = r.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  r.dataset.theme = cur === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('kk-tema', r.dataset.theme); } catch(e) {}
  drawCharts();
});
try { const t = localStorage.getItem('kk-tema'); if (t && !document.documentElement.dataset.theme) document.documentElement.dataset.theme = t; } catch(e) {}

$('loading').remove();
$('headline').textContent = R.headline;
$('lede').textContent = R.lede;
const c = R.meta.sayilar;
$('kpis').innerHTML = [
  [fmt(G.length), 'tekil oyun incelendi'],
  [`<span class="ok">${c.TUTAR}</span>`, 'TUTAR'],
  [`<span class="may">${c['BELKİ']}</span>`, 'BELKİ'],
  [`<span class="no">${c.TUTMAZ}</span>`, 'TUTMAZ'],
  [`<span class="acc">${KK ? fmt1(KK.t) : '–'}</span>`, `Kat Kat puanı, ${KK ? KK.s : '–'}. sıra`]
].map(([b, s]) => `<div><b>${b}</b><small>${s}</small></div>`).join('');

// ölçek
{
  const el = $('scale'), lo = 2, hi = 9;
  const x = v => ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * 100);
  let h = '<div class="axis"></div>';
  for (let t = lo; t <= hi; t++) h += `<div class="tick" style="left:${x(t)}%"><span>${t}</span></div>`;
  h += `<div class="zone" style="left:${x(5)}%">BELKİ</div><div class="zone" style="left:${x(7)}%">TUTAR</div>`;
  const bins = {};
  for (const g of G) { const b = Math.round(g.t * 10); const n = bins[b] = (bins[b] || 0) + 1; h += `<i class="dot" title="${esc(g.ad)} · ${g.t}" style="left:${x(g.t)}%;top:${86 - ((n - 1) % 9) * 9.5}px;background:var(${KCOL[g.kr]})"></i>`; }
  if (KK) h += `<div class="kk" style="left:${x(KK.t)}%"><span>Kat Kat ${fmt1(KK.t)}</span></div>`;
  el.innerHTML = h;
  $('scalenote').textContent = `Her nokta bir oyun: ağırlıklı toplam puan (2–9 aralığı gösteriliyor). ${R.meta.tarih} itibarıyla mağaza verisi.`;
}

// bulgular
$('findings').innerHTML = R.findings.map(f => `<li><div><b>${esc(f.b)}</b><span>${esc(f.s)}</span></div></li>`).join('');

// grafikler
let charts = [];
function drawCharts() {
  if (!window.Chart) { document.querySelectorAll('.chartbox').forEach(b => b.innerHTML = '<p class="small mute">Grafik kütüphanesi yüklenemedi (internet bağlantısı gerekir).</p>'); return; }
  charts.forEach(ch => ch.destroy()); charts = [];
  const ink = css('--ink'), mute = css('--mute'), line = css('--line'), acc = css('--acc');
  const col = k => css(KCOL[k]);
  Chart.defaults.color = mute; Chart.defaults.font.family = 'Geist, system-ui, sans-serif'; Chart.defaults.borderColor = css('--line', .7);
  const tip = {callbacks:{label: ctx => ctx.raw.l}};
  const logT = {autoSkip:false, maxRotation:0, callback: v => { const l = Math.log10(v); if (Math.abs(l - Math.round(l)) > 1e-6) return ''; return v >= 1e6 ? (v / 1e6) + ' Mn' : v >= 1e3 ? (v / 1e3) + ' B' : String(v); }};
  const play = G.filter(g => g.ay != null && g.ay > 0);
  const sets = k => ({label:k, data: play.filter(g => g.kr === k && !g.kk).map(g => ({x:g.ay, y:g.t, l:`${g.ad}: ${fmt(g.ay)}/ay, puan ${g.t}`})), backgroundColor: css(KCOL[k], .8), pointRadius: 4});
  const kkPt = KK && KK.ay ? [{label:'Kat Kat', data:[{x:KK.ay, y:KK.t, l:`Kat Kat: ${fmt(KK.ay)}/ay, puan ${KK.t}`}], backgroundColor:acc, pointRadius:9, pointStyle:'rectRot'}] : [];
  charts.push(new Chart($('c1'), {type:'scatter', data:{datasets:[sets('TUTAR'), sets('BELKİ'), sets('TUTMAZ'), ...kkPt]}, options:{maintainAspectRatio:false, plugins:{legend:{display:false}, tooltip:tip}, scales:{x:{type:'logarithmic', ticks:logT, title:{display:true, text:'Aylık indirme (log, B = bin, Mn = milyon)'}}, y:{title:{display:true, text:'Toplam puan'}, min:2, max:9}}}}));
  // dağılım
  const bins = []; for (let b = 2; b < 9; b += .5) bins.push(b);
  const cnt = k => bins.map(b => G.filter(g => g.kr === k && g.t >= b && g.t < b + .5).length);
  charts.push(new Chart($('c2'), {type:'bar', data:{labels: bins.map(b => b.toFixed(1).replace('.', ',')), datasets:['TUTMAZ','BELKİ','TUTAR'].map(k => ({label:k, data:cnt(k), backgroundColor:col(k)}))}, options:{maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{x:{stacked:true, title:{display:true, text:'Toplam puan aralığı'}}, y:{stacked:true, title:{display:true, text:'Oyun sayısı'}}}}}));
  // türler
  const turs = [...new Set(G.map(g => g.tur))].map(t => { const a = G.filter(g => g.tur === t); return {t, n:a.length, m:a.reduce((s, g) => s + g.t, 0) / a.length}; }).sort((a, b) => b.m - a.m);
  charts.push(new Chart($('c3'), {type:'bar', data:{labels: turs.map(x => `${x.t} (${x.n})`), datasets:[{data: turs.map(x => +x.m.toFixed(2)), backgroundColor: turs.map(x => x.m >= 7 ? col('TUTAR') : x.m >= 5 ? col('BELKİ') : col('TUTMAZ'))}]}, options:{indexAxis:'y', maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{x:{min:0, max:10, title:{display:true, text:'Ortalama toplam puan'}}}}}));
  // yıl - talep
  const ys = k => ({label:k, data: play.filter(g => g.kr === k && g.cik && !g.kk).map(g => ({x: +g.cik.slice(0, 4) + (+g.cik.slice(5, 7) - 1) / 12, y: g.ay, l:`${g.ad} (${g.cik.slice(0, 4)}): ${fmt(g.ay)}/ay`})), backgroundColor: css(KCOL[k], .8), pointRadius: 4});
  const kkY = KK && KK.ay ? [{label:'Kat Kat', data:[{x:+KK.cik.slice(0, 4) + (+KK.cik.slice(5, 7) - 1) / 12, y:KK.ay, l:`Kat Kat: ${fmt(KK.ay)}/ay`}], backgroundColor:acc, pointRadius:9, pointStyle:'rectRot'}] : [];
  charts.push(new Chart($('c4'), {type:'scatter', data:{datasets:[ys('TUTAR'), ys('BELKİ'), ys('TUTMAZ'), ...kkY]}, options:{maintainAspectRatio:false, plugins:{legend:{display:false}, tooltip:tip}, scales:{x:{title:{display:true, text:'Çıkış yılı'}, ticks:{callback: v => Math.round(v)}}, y:{type:'logarithmic', ticks:logT, title:{display:true, text:'Aylık indirme (log)'}}}}}));
}
window.addEventListener('load', drawCharts);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawCharts);

// tablo
const model = g => g.ucr ? 'Ücretli' : g.rek == null ? 'veri yok' : [g.rek ? 'Reklam' : '', g.iap ? 'Satın alma' : ''].filter(Boolean).join(' + ') || 'Yok';
const rows = G.map(g => ({...g, tur:g.tur, magaza:g.mg, model:model(g), puan: g.p ?? g.ip, karar: {TUTAR:3, 'BELKİ':2, TUTMAZ:1}[g.kr], guncel:g.gun || '', cikis:g.cik || '', aylik: g.ay ?? (g.iay != null ? g.iay : null)}));
[...new Set(G.map(g => g.tur))].sort().forEach(t => $('ft').insertAdjacentHTML('beforeend', `<option>${esc(t)}</option>`));
let sortK = 'sira', sortD = 'asc', tShown = 60;
function renderTable() {
  const q = $('q').value.toLocaleLowerCase('tr'), fk = $('fk').value, ft = $('ft').value, fm = $('fm').value;
  let a = rows.filter(g => (!q || (g.ad + ' ' + g.gel).toLocaleLowerCase('tr').includes(q)) && (!fk || g.kr === fk) && (!ft || g.tur === ft) && (!fm || g.mg === fm));
  a.sort((x, y) => { const u = x[sortK], v = y[sortK]; const r = (u == null) - (v == null) || (typeof u === 'string' ? u.localeCompare(v, 'tr') : u - v); return sortD === 'asc' ? r : -r; });
  $('count').textContent = `${a.length} oyun bulundu${a.length > tShown ? `, ilk ${tShown} tanesi gösteriliyor` : ''}`;
  $('tmore').style.display = a.length > tShown ? '' : 'none';
  $('tbl').tBodies[0].innerHTML = a.slice(0, tShown).map(g => `<tr class="${g.kk ? 'kkrow' : ''}">
    <td class="num">${g.s}</td>
    <td>${g.ic ? `<img class="ic" loading="lazy" src="${im(g.ic)}" alt="">` : ''}</td>
    <td class="name"><a href="#k-${esc(g.k)}">${esc(g.ad)}</a><small>${esc(g.gel)}</small></td>
    <td><span class="tag ${g.kr}">${g.kr}</span></td>
    <td class="num"><b>${fmt1(g.t)}</b></td>
    <td>${esc(g.tur)}${g.km ? ' <span class="small mute">(komşu)</span>' : ''}</td>
    <td>${esc(g.mg)}</td>
    <td class="num">${g.bant ? esc(g.bant) : 'veri yok'}${g.yakl != null ? `<br><span class="small mute">≈${fmt(g.yakl)}</span>` : ''}</td>
    <td class="num">${g.ay != null ? fmt(g.ay) + ' indirme' : g.iay != null ? fmt1(g.iay) + ' iOS puanı' : 'veri yok'}</td>
    <td class="num">${g.p != null ? fmt1(g.p) + ` <span class="small mute">(${fmt(g.pn)})</span>` : ''}${g.ip != null ? `<br><span class="small mute">iOS ${fmt1(g.ip)} (${fmt(g.ipn)})</span>` : ''}${g.p == null && g.ip == null ? 'veri yok' : ''}</td>
    <td>${g.cik || 'veri yok'}</td><td>${g.gun || 'veri yok'}</td><td>${esc(g.model)}</td></tr>`).join('');
}
['q', 'fk', 'ft', 'fm'].forEach(id => $(id).addEventListener('input', () => { tShown = 60; renderTable(); }));
$('tmore').addEventListener('click', () => { tShown += 200; renderTable(); });
document.querySelectorAll('#tbl th[data-k]').forEach(th => th.addEventListener('click', () => {
  const k = th.dataset.k; sortD = sortK === k && sortD === 'asc' ? 'desc' : (k === 'sira' || k === 'ad' || k === 'tur' || k === 'magaza' ? 'asc' : 'desc'); sortK = k;
  document.querySelectorAll('#tbl th').forEach(t => t.removeAttribute('data-dir')); th.dataset.dir = sortD; renderTable();
}));
renderTable();
addEventListener('claude:export', e => e.detail.setRows('#tbl', rows.map(g => ({'Sıra':g.s, 'Oyun':g.ad, 'Geliştirici':g.gel, 'Karar':g.kr, 'Puan':g.t, 'Tür':g.tur, 'Mağaza':g.mg, 'İndirme':g.bant || 'veri yok', 'Gerekçe':g.ger}))));

// kartlar
function card(g, deep) {
  const shots = [0, 1, 2].map(i => g.ss && g.ss[i] ? `<img loading="lazy" src="${im(g.ss[i])}" alt="${esc(g.ad)} ekran görüntüsü ${i + 1}">` : '<div class="none">görsel yok</div>').join('');
  const bars = Object.entries(LABELS).map(([k, l]) => `<span>${l}</span><span class="b"><i style="width:${g.pu[k] * 10}%"></i></span><span class="v">${fmt1(g.pu[k])}</span>`).join('');
  const d = g.d;
  const deepH = deep && d ? `<dl class="deep">
    <dt>Oyun döngüsü</dt><dd>${esc(d.dongu)}</dd>
    <dt>Para kazanma</dt><dd>${esc(d.para)}</dd>
    <dt>Kanca</dt><dd>${esc(d.kanca)}</dd>
    <dt>Oyuncular seviyor</dt><dd>${esc(d.olumlu)}${(d.qp || []).map(q => `<q>${esc(q)}</q>`).join('')}</dd>
    <dt>Oyuncular şikâyet ediyor</dt><dd>${esc(d.olumsuz)}${(d.qn || []).map(q => `<q>${esc(q)}</q>`).join('')}</dd>
    ${d.ders ? `<dt>Kat Kat için ders</dt><dd>${esc(d.ders)}</dd>` : ''}
    ${d.yorumOzet ? `<dd class="small mute">${esc(d.yorumOzet)}</dd>` : ''}
  </dl>` : '';
  const links = [g.url ? `<a href="${esc(g.url)}">Google Play</a>` : '', g.iurl ? `<a href="${esc(g.iurl)}">App Store</a>` : ''].filter(Boolean).join(' · ');
  return `<article class="card${g.kk ? ' kk' : ''}" id="k-${esc(g.k)}">
    <div class="ch">${g.ic ? `<img loading="lazy" src="${im(g.ic)}" alt="">` : '<span></span>'}<div><h3>${g.s}. ${esc(g.ad)}</h3><span class="small mute">${esc(g.gel)} · ${esc(g.tur)}</span></div><div class="sc">${fmt1(g.t)}<br><span class="tag ${g.kr}">${g.kr}</span></div></div>
    <div class="shots">${shots}</div>
    <div class="facts"><span>${g.bant ? 'Play ' + esc(g.bant) : 'Play: veri yok'}</span><span>${g.ay != null ? '≈' + fmt(g.ay) + '/ay' : g.iay != null ? 'iOS ' + fmt1(g.iay) + ' puan/ay' : ''}</span><span>${g.p != null ? '★ ' + fmt1(g.p) : g.ip != null ? 'iOS ★ ' + fmt1(g.ip) : 'puan yok'}</span><span>Çıkış ${g.cik || 'veri yok'}</span><span>Güncelleme ${g.gun || 'veri yok'}</span><span>${esc(model(g))}</span></div>
    <div class="bars">${bars}</div>
    <p>${esc(g.ger)}</p>
    ${deepH}
    <div class="small">${links}</div>
  </article>`;
}
const top = G.filter(g => g.d).sort((a, b) => a.s - b.s);
$('top15').innerHTML = top.map(g => card(g, true)).join('');
let shown = 24;
const restAll = () => G.filter(g => !g.d && (!$('cf').value || g.kr === $('cf').value));
function renderRest() { const a = restAll(); $('rest').innerHTML = a.slice(0, shown).map(g => card(g, false)).join(''); $('morebtn').style.display = a.length > shown ? '' : 'none'; $('morebtn').textContent = `Daha fazla göster (${a.length - shown} kaldı)`; }
$('morebtn').addEventListener('click', () => { shown += 36; renderRest(); });
$('cf').addEventListener('input', () => { shown = 24; renderRest(); });
renderRest();
// tablodan karta bağlantı: kart gizliyse aç
addEventListener('click', e => { const a = e.target.closest('a[href^="#k-"]'); if (!a) return; const id = a.getAttribute('href').slice(1); if (!document.getElementById(id)) { $('cf').value = ''; shown = 9999; renderRest(); } });
addEventListener('click', e => { const a = e.target.closest('a[href^="#k-"]'); if (a && $('tbl').contains(a)) { e.preventDefault(); document.getElementById(a.getAttribute('href').slice(1))?.scrollIntoView(); } });

// ortak
const st = R.ortak;
$('ortakStats').textContent = st.stat1; $('ortakStats2').textContent = st.stat2;
$('tutan').innerHTML = st.tutan.map(x => `<li><b>${esc(x.b)}</b> ${esc(x.s)}</li>`).join('');
$('tutmayan').innerHTML = st.tutmayan.map(x => `<li><b>${esc(x.b)}</b> ${esc(x.s)}</li>`).join('');

// karne
{
  const K = R.karne; $('karneLede').textContent = K.lede;
  const riv = K.rivals.map(k => G.find(g => g.k === k)).filter(Boolean);
  const all = [KK, ...riv].filter(Boolean);
  $('cmpTotal').innerHTML = all.map(g => `<div class="row ${g.kk ? 'kk' : ''}"><span>${esc(g.ad)}</span><span class="b"><i style="width:${g.t * 10}%"></i></span><b>${fmt1(g.t)}</b></div>`).join('');
  $('cmpTbl').innerHTML = `<thead><tr><th>Ölçüt</th>${all.map(g => `<th class="num">${esc(g.kk ? 'Kat Kat' : g.ad.split(/[:\-–(]/)[0].trim())}</th>`).join('')}</tr></thead><tbody>${Object.entries(LABELS).map(([k, l]) => `<tr><td>${l} <span class="small mute">%${Math.round(R.meta.weights[k] * 100)}</span></td>${all.map(g => `<td class="num" style="${g.kk ? 'color:var(--acc);font-weight:700' : ''}">${fmt1(g.pu[k])}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('oneriler').innerHTML = K.oneriler.map(o => `<li><b>${esc(o.b)}</b> ${esc(o.s)} <span class="small mute">${esc(o.etki || '')}</span></li>`).join('');
}
// aso
{
  const A = R.aso; $('asoLede').textContent = A.lede;
  $('kwEn').innerHTML = '<span class="small mute" style="border:0;background:none">İngilizce:</span>' + A.kwEn.map(([w, n]) => `<span>${esc(w)} <b>${n}</b></span>`).join('');
  $('kwTr').innerHTML = '<span class="small mute" style="border:0;background:none">Türkçe:</span>' + A.kwTr.map(([w, n]) => `<span>${esc(w)} <b>${n}</b></span>`).join('');
  $('asoBox').innerHTML = A.boxes.map(b => `<div class="aso"><h3>${esc(b.baslik)}</h3>${b.items.map(([l, v]) => `<div class="lbl">${esc(l)}</div><div class="val">${esc(v)}</div>`).join('')}</div>`).join('');
}
// fikirler
$('ideas').innerHTML = R.ideas.map((x, i) => `<div class="idea"><div><b>${i + 1}. ${esc(x.ad)}</b><p>${esc(x.konsept)}</p><p class="mute">${esc(x.neden)}</p></div><div class="t">${esc(x.sure)}<br><span class="small mute">tahmini süre</span></div></div>`).join('');
$('next').innerHTML = R.nextHtml;
$('ios').innerHTML = R.iosHtml;
$('method').innerHTML = R.methodHtml;
$('foot').textContent = `Hazırlayan: Claude Code, Room 1UP için · Veri tarihi ${R.meta.tarih} · Kaynak: Google Play ve App Store herkese açık mağaza sayfaları (google-play-scraper, app-store-scraper). Sayılar mağazaların gösterdiği değerlerdir; tahminler yöntem bölümünde açıklanmıştır.`;
}
