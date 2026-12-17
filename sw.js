const C='cogito-v17',F=['./','./index.html','./cogito.js','./rois/','./rois/index.html','./blocs/','./blocs/index.html','./cube/','./cube/index.html','./soleils/','./soleils/index.html','./fil/','./fil/index.html','./pixels/','./pixels/index.html','./parking/','./parking/index.html','./liens/','./liens/index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon.svg','./favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  // même origine : toujours revalider auprès du serveur (sinon le cache HTTP de GitHub Pages sert l'ancienne version jusqu'à 10 min)
  e.respondWith(fetch(e.request,same?{cache:'no-cache'}:{}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))))});
