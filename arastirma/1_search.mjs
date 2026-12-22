// Aşama 1: Play + App Store aramaları (anahtar kelime x ülke), önbellekli ve yavaş
import gplay from 'google-play-scraper';
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const store = require('app-store-scraper');

const CORE = ['stack','stack tower','tower stack','building stack','tower builder','city bloxx','tower bloxx','stack 3d','block stack','skyscraper builder','crane game','kat kat','bina','kule','gökdelen','istifleme','apilar','empilhar','stapeln'];
const NEIGHBOR = {
  'tek-dokunus': ['one tap game','tap timing game','knife hit','helix jump','hyper casual tap'],
  'blok-yerlestirme': ['block blast','block puzzle','woodoku','block puzzle jewel'],
  'sehir-istifleme': ['city builder','tiny tower','tower city builder','idle tower builder','city building game']
};
const COUNTRIES = ['tr','us','gb','de','br','in','id'];
const LANG = {tr:'tr',us:'en',gb:'en',de:'de',br:'pt',in:'en',id:'id'};
const FILE = 'cache/search.json';
const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : {};
const sleep = ms => new Promise(r=>setTimeout(r,ms));
let delay = 1300;

async function run(key, fn){
  if (db[key]) return;
  for (let a=0;a<5;a++){
    try { db[key] = await fn(); fs.writeFileSync(FILE, JSON.stringify(db)); await sleep(delay + Math.random()*700); return; }
    catch(e){ console.log('ERR', key, e.message); delay = Math.min(delay*1.6, 15000); await sleep(delay*2); }
  }
  db[key] = {error:true}; fs.writeFileSync(FILE, JSON.stringify(db));
}
const jobs = [];
for (const c of COUNTRIES) for (const t of CORE) jobs.push({group:'core', t, c});
for (const [g,ts] of Object.entries(NEIGHBOR)) for (const t of ts) for (const c of ['tr','us']) jobs.push({group:g,t,c});
let i=0;
for (const j of jobs){
  i++;
  await run(`play|${j.group}|${j.c}|${j.t}`, async()=> (await gplay.search({term:j.t, num:50, country:j.c, lang:LANG[j.c]})).map(x=>({appId:x.appId,title:x.title,developer:x.developer,icon:x.icon,score:x.score,free:x.free})));
  await run(`ios|${j.group}|${j.c}|${j.t}`, async()=> (await store.search({term:j.t, num:50, country:j.c, lang:LANG[j.c]})));
  if (i%10==0) console.log(`${i}/${jobs.length} delay=${delay}`);
}
console.log('BITTI', Object.keys(db).length);
