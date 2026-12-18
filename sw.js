const C='cogito-v39',F=['./','./index.html','./cogito.js','./rois/','./rois/index.html','./rois/levels.js','./blocs/','./blocs/index.html','./blocs/levels.js','./cube/','./cube/index.html','./cube/levels.js','./soleils/','./soleils/index.html','./soleils/levels.js','./fil/','./fil/index.html','./fil/levels.js','./pixels/','./pixels/index.html','./pixels/levels.js','./parking/','./parking/index.html','./parking/levels.js','./liens/','./liens/index.html','./liens/levels.js','./sorties/','./sorties/index.html','./sorties/levels.js','./sorties/grilles.js','./sudoku/','./sudoku/index.html','./sudoku/levels.js','./sudoku/grilles.js','./ponts/','./ponts/index.html','./ponts/levels.js','./ponts/grilles.js','./tubes/','./tubes/index.html','./tubes/levels.js','./tubes/grilles.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon.svg','./favicon-32.png'];
// Installation : toute la version est téléchargée d'un bloc (en contournant le cache HTTP de GitHub Pages) ;
// elle ne remplace l'ancienne qu'une fois complète, donc jamais de mélange d'anciens et de nouveaux fichiers.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
// Mémoire d'abord : l'app s'ouvre aussitôt, même avec une connexion faible ou absente.
// Les mises à jour arrivent par une nouvelle version de ce fichier (changer C), prise au lancement suivant.
const wait=(ms,v)=>new Promise(r=>setTimeout(()=>r(v),ms));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  e.respondWith(caches.match(e.request,{ignoreSearch:same}).then(hit=>{if(hit)return hit;
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r});
    if(same)return net.catch(()=>caches.match('./index.html'));
    // police Google hors cache : on n'attend pas plus de 2 s (la police système prend le relais)
    return Promise.race([net,wait(2000,null)]).then(r=>r||new Response('',{status:504})).catch(()=>new Response('',{status:504}))}))});
