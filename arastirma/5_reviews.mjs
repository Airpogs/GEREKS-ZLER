// Aşama 5: seçilen Play oyunları için 50'şer yorum (en yararlı + en yeni karışık)
import gplay from 'google-play-scraper';
import fs from 'fs';
const ids = process.argv.slice(2);
const FILE='cache/reviews.json';
const db = fs.existsSync(FILE)? JSON.parse(fs.readFileSync(FILE)) : {};
const sleep = ms => new Promise(r=>setTimeout(r,ms));
for (const id of ids){
  if (db[id]) continue;
  const res = [];
  for (const [country,lang] of [['us','en'],['tr','tr']]){
    try {
      const r = await gplay.reviews({appId:id, sort:gplay.sort.HELPFULNESS, num: 50, country, lang});
      res.push(...(r.data||r).map(x=>({score:x.score, text:x.text, thumbs:x.thumbsUp, date:x.date, lang})));
    } catch(e){ console.log('ERR', id, e.message); }
    await sleep(1500);
  }
  // 50 yoruma indir: önce en yararlı İngilizce + Türkçe karışık
  db[id] = res.sort((a,b)=>(b.thumbs||0)-(a.thumbs||0)).slice(0,50);
  console.log(id, db[id].length);
  fs.writeFileSync(FILE, JSON.stringify(db));
}
