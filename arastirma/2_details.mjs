// Aşama 2: Aday Play uygulamalarının detaylarını çek (önbellekli)
import gplay from 'google-play-scraper';
import fs from 'fs';
const S = JSON.parse(fs.readFileSync('cache/search.json'));
const FILE='cache/play_details.json';
const db = fs.existsSync(FILE)? JSON.parse(fs.readFileSync(FILE)) : {};
const sleep = ms => new Promise(r=>setTimeout(r,ms));
export const REL = /stack|stak|tower|towr|bloxx|block|blok|skyscraper|sky ?scraper|crane|build|kule|bina|kat kat|katlı|gökdelen|istif|apil|empilh|stapel|turm|torre|pr[ée]dio|edif|hochhaus|menara|gedung|tumpuk|susun|city|bloc|cube|brick|tuğla|höhe|pile|balance/i;
const cand = {};
for (const [k,arr] of Object.entries(S)){
  if (!k.startsWith('play|') || !Array.isArray(arr)) continue;
  const [,group,c,t] = k.split('|');
  for (const a of arr){
    const o = cand[a.appId] ||= {appId:a.appId,title:a.title,groups:new Set(),countries:new Set(),terms:new Set()};
    o.groups.add(group); o.countries.add(c); o.terms.add(t);
  }
}
const EXCL = /defen[cs]e|savunma|\btd\b|\bwar\b|wars\b|savaş|kuşatma|siege|attack|kelime|\bword|bilgi|quiz|soru|trivia|zombi|zombie|shooter|sniper|clash|roblox|candy|subway|temple run|talking|racing|yarış|parkour|horror/i;
const NB = {'tek-dokunus':/knife|helix|\btap\b|jump|dash|switch|\bhop\b|bounce|flappy|one touch|one tap|zigzag|arrow|stack ball|timing|slice/i, 'blok-yerlestirme':/block|blok|woodoku|ahşap|wood|cube/i, 'sehir-istifleme':/city|tower|town|şehir|construction|tycoon|skyline|building|kule|build/i};
const list = Object.values(cand).filter(o => !EXCL.test(o.title) && ((o.groups.has('core') && REL.test(o.title)) || [...o.groups].some(g=>NB[g] && NB[g].test(o.title)) || o.appId.includes('katkat')));
console.log('aday', Object.keys(cand).length, 'secilen', list.length);
let delay=1100, n=0;
for (const o of list){
  n++;
  if (db[o.appId]) continue;
  const tries = [...(o.countries.has('tr')?[['tr','tr']]:[]), ['us','en'], [ [...o.countries][0], 'en']];
  let ok=false;
  for (const [country,lang] of tries){
    try { const d = await gplay.app({appId:o.appId, country, lang}); db[o.appId] = {...d, _country:country, _lang:lang}; ok=true; break; }
    catch(e){ if (/429|503|Too Many/i.test(e.message)) { delay=Math.min(delay*1.7,20000); console.log('yavasla',delay); await sleep(delay*3);} }
    await sleep(500);
  }
  if (!ok) db[o.appId] = {_error:true};
  if (n%20==0){ fs.writeFileSync(FILE, JSON.stringify(db)); console.log(n,'/',list.length); }
  await sleep(delay + Math.random()*800);
}
fs.writeFileSync(FILE, JSON.stringify(db));
// adaylarin arama izlerini de yaz
fs.writeFileSync('cache/play_hits.json', JSON.stringify(Object.fromEntries(Object.values(cand).map(o=>[o.appId,{groups:[...o.groups],countries:[...o.countries],terms:[...o.terms]}]))));
console.log('BITTI');
