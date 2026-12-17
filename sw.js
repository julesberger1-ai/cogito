const C='cogito-v21',F=['./','./index.html','./cogito.js','./rois/','./rois/index.html','./rois/levels.js','./blocs/','./blocs/index.html','./blocs/levels.js','./cube/','./cube/index.html','./cube/levels.js','./soleils/','./soleils/index.html','./soleils/levels.js','./fil/','./fil/index.html','./fil/levels.js','./pixels/','./pixels/index.html','./pixels/levels.js','./parking/','./parking/index.html','./parking/levels.js','./liens/','./liens/index.html','./liens/levels.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon.svg','./favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  // même origine : toujours revalider auprès du serveur (sinon le cache HTTP de GitHub Pages sert l'ancienne version jusqu'à 10 min)
  e.respondWith(fetch(e.request,same?{cache:'no-cache'}:{}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))))});
