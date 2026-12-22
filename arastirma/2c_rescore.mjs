// Play puanı ülkeye göre görünür: puansız oyunlar için us/in/br mağazalarını dene
import gplay from 'google-play-scraper'; import fs from 'fs';
const files = ['cache/play_details.json','cache/extra_details.json'];
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const REL = /stack|tower|bloxx|block|blok|skyscraper|crane|build|kule|bina|kat ?kat|gökdelen|istif|city|knife|helix|jump|wood|tap|ball/i;
for (const F of files){
  const db = JSON.parse(fs.readFileSync(F)); let n=0;
  for (const [id,d] of Object.entries(db)){
    if (d._error || d.score != null || d._rescored || !(d.genreId||'').startsWith('GAME') || !REL.test(d.title) || (d.minInstalls||0) < 1000) continue;
    for (const c of ['us','in']){
      try { const x = await gplay.app({appId:id, country:c, lang:'en'}); if (x.score != null){ d.score=x.score; d.ratings=x.ratings; d.histogram=x.histogram; d._scoreCountry=c; break; } } catch(e){}
      await sleep(1100+Math.random()*600);
    }
    d._rescored = true;
    if (++n%20==0){ fs.writeFileSync(F, JSON.stringify(db)); console.log(F,n); }
  }
  fs.writeFileSync(F, JSON.stringify(db)); console.log('BITTI', F, n);
}
