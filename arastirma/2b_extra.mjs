import gplay from 'google-play-scraper'; import fs from 'fs';
const F='cache/extra_details.json'; const db = fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{};
for (const id of process.argv.slice(2)){ if (db[id]) continue;
  for (const [country,lang] of [['tr','tr'],['us','en']]){ try { db[id] = {...await gplay.app({appId:id,country,lang}), _country:country,_lang:lang}; break; } catch(e){ console.log('ERR',id,e.message);} }
  await new Promise(r=>setTimeout(r,1500)); }
fs.writeFileSync(F, JSON.stringify(db)); console.log('ok', Object.keys(db));
