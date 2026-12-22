// Aşama 4: ikon + ilk 3 ekran görüntüsünü rapor/gorseller/ içine indir (küçük boyutlu)
import fs from 'fs';
const OUT = '../rapor/gorseller';
fs.mkdirSync(OUT, {recursive:true});
const {final} = JSON.parse(fs.readFileSync('cache/games.json'));
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const safe = k => k.replace(/[^a-zA-Z0-9]+/g,'_');
const resize = (u, kind) => {
  if (/googleusercontent/.test(u)) return u.replace(/=[^/]*$/,'') + (kind==='ikon' ? '=s128' : '=h480');
  if (/mzstatic/.test(u)) return u.replace(/\/[^/]+$/, kind==='ikon' ? '/128x128bb.jpg' : '/270x0w.jpg');
  return u;
};
const map = fs.existsSync('cache/media.json') ? JSON.parse(fs.readFileSync('cache/media.json')) : {};
async function dl(u, name){
  if (map[name]) return map[name];
  for (let a=0;a<3;a++){
    try {
      const r = await fetch(u); if (!r.ok) throw new Error(r.status);
      const ct = r.headers.get('content-type')||''; const ext = ct.includes('png')?'png':ct.includes('webp')?'webp':'jpg';
      const f = `${name}.${ext}`; fs.writeFileSync(`${OUT}/${f}`, Buffer.from(await r.arrayBuffer()));
      return map[name] = `gorseller/${f}`;
    } catch(e){ await sleep(1500*(a+1)); }
  }
  return null;
}
const jobs = [];
for (const g of final){
  const b = safe(g.key);
  if (g.ikon) jobs.push([resize(g.ikon,'ikon'), b+'_ikon']);
  (g.ekranlar||[]).slice(0,3).forEach((s,i)=>jobs.push([resize(s,'ss'), `${b}_ss${i+1}`]));
}
let n=0;
const worker = async () => { while (jobs.length){ const [u,name] = jobs.shift(); await dl(u,name); if (++n%50==0){ console.log(n); fs.writeFileSync('cache/media.json', JSON.stringify(map)); } await sleep(250); } };
await Promise.all([worker(),worker(),worker()]);
fs.writeFileSync('cache/media.json', JSON.stringify(map));
console.log('BITTI', Object.keys(map).length);
