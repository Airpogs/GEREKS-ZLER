const store = require('app-store-scraper'); const fs = require('fs');
(async()=>{ const db = JSON.parse(fs.readFileSync('cache/reviews.json'));
 const {final} = JSON.parse(fs.readFileSync('cache/games.json'));
 for (const g of final.slice(0,15).filter(g=>!g.playId && g.iosId)){
   try { const r = await store.reviews({id:g.iosId, country:'us', sort:store.sort.HELPFUL, page:1});
     db['ios:'+g.iosId] = r.slice(0,50).map(x=>({score:x.score, text:(x.title?x.title+'. ':'')+x.text, thumbs:null, lang:'en'})); console.log(g.ad, r.length);
   } catch(e){ console.log('ERR', e.message); }
   await new Promise(r=>setTimeout(r,1500)); }
 fs.writeFileSync('cache/reviews.json', JSON.stringify(db)); })();
