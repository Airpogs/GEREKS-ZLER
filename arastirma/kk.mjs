import gplay from 'google-play-scraper';
for (const id of ['com.airpogs.katkat','app.katkat.game','com.kaanalasar.katkat']){
 const d = await gplay.app({appId:id, country:'tr', lang:'tr'});
 console.log('=====',id, d.title,'|',d.developer,'|',d.installs, d.maxInstalls,'| score',d.score,'ratings',d.ratings,'| rel',d.released,'upd',new Date(d.updated).toISOString().slice(0,10),'| ads',d.adSupported,'iap',d.offersIAP,d.IAPRange,'|',d.genre,'| ver',d.version);
 console.log(d.summary); console.log(d.description.slice(0,1500));
 console.log(d.screenshots.length, d.video);
 await new Promise(r=>setTimeout(r,1500));
}
