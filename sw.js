const C='cogito-v54',LV='cogito-lv3',F=['./','./index.html','./cogito.js','./rois/','./rois/index.html','./rois/levels.js','./rois2/','./rois2/index.html','./rois2/levels.js','./blocs/','./blocs/index.html','./blocs/levels.js','./cube/','./cube/index.html','./cube/levels.js','./soleils/','./soleils/index.html','./soleils/levels.js','./fil/','./fil/index.html','./fil/levels.js','./pixels/','./pixels/index.html','./pixels/levels.js','./parking/','./parking/index.html','./parking/levels.js','./liens/','./liens/index.html','./liens/levels.js','./sorties/','./sorties/index.html','./sorties/levels.js','./sorties/grilles.js','./sudoku/','./sudoku/index.html','./sudoku/levels.js','./sudoku/grilles.js','./ponts/','./ponts/index.html','./ponts/levels.js','./ponts/grilles.js','./tubes/','./tubes/index.html','./tubes/levels.js','./tubes/grilles.js','./lampes/','./lampes/index.html','./lampes/levels.js','./lampes/grilles.js','./tentes/','./tentes/index.html','./tentes/levels.js','./tentes/grilles.js','./mines/','./mines/index.html','./mines/levels.js','./mines/grilles.js','./sommes/','./sommes/index.html','./sommes/levels.js','./sommes/grilles.js','./caisses/','./caisses/index.html','./caisses/levels.js','./caisses/grilles.js','./bus/','./bus/index.html','./bus/levels.js','./bus/grilles.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon.svg','./favicon-32.png'];
// Installation : toute la version est téléchargée d'un bloc (en contournant le cache HTTP de GitHub Pages) ;
// elle ne remplace l'ancienne qu'une fois complète, donc jamais de mélange d'anciens et de nouveaux fichiers.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==LV).map(x=>caches.delete(x)))));self.clients.claim()});
// Mémoire d'abord : l'app s'ouvre aussitôt, même avec une connexion faible ou absente.
// Les mises à jour arrivent par une nouvelle version de ce fichier (changer C), prise au lancement suivant.
const wait=(ms,v)=>new Promise(r=>setTimeout(()=>r(v),ms));
// Paquets de niveaux 101 à 1000 (<jeu>/lv/k.js) : jamais préchargés à l'installation, mis en cache à la première demande
// dans un cache à part (LV), conservé d'une version à l'autre (contenu figé ; changer LV si on les régénère).
const isLv=u=>/\/lv\/\d+\.js$/.test(u.pathname);
// Jeux à 1000 niveaux (ajouter ici un jeu quand ses paquets lv/2…10 existent, et le retirer de SHORT dans cogito.js).
// Tous les paquets sont aussi téléchargés en fond, à la demande d'une page ouverte (message 'lvSync', envoyé quand la page
// est chargée et au calme) : jamais pendant l'installation, donc l'ouverture n'est pas ralentie ; ceux déjà en cache sont sautés.
const LVF=[];['rois','rois2','blocs','cube','soleils','fil','pixels','parking','liens','sorties','lampes','tentes','ponts','sudoku','mines','sommes','caisses','tubes','bus'].forEach(g=>{for(let k=2;k<=10;k++)LVF.push('./'+g+'/lv/'+k+'.js')});
let lvRun=null;
function lvSync(){if(lvRun)return lvRun;
  lvRun=caches.open(LV).then(async c=>{const todo=[];for(const u of LVF)if(!(await c.match(u,{ignoreSearch:true})))todo.push(u);
    // 3 téléchargements à la fois, un échec (hors ligne) n'arrête pas les autres : on réessaiera à la prochaine session
    const next=async()=>{for(let u;(u=todo.shift());)try{const r=await fetch(new Request(u,{cache:'no-cache'}));if(r.ok)await c.put(u,r)}catch(e){}};
    await Promise.all([next(),next(),next()])}).finally(()=>{lvRun=null});
  return lvRun}
self.addEventListener('message',e=>{if(e.data==='lvSync')e.waitUntil(lvSync())});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),same=u.origin===location.origin;
  // Classement (Supabase) : toujours le réseau, jamais ce cache (sinon le classement resterait figé à sa première lecture)
  if(!same&&/\.supabase\.co$/.test(u.hostname))return;
  if(same&&isLv(u)){e.respondWith(caches.open(LV).then(c=>c.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:same}).then(hit=>{if(hit)return hit;
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r});
    if(same)return net.catch(()=>caches.match('./index.html'));
    // police Google hors cache : on n'attend pas plus de 2 s (la police système prend le relais)
    return Promise.race([net,wait(2000,null)]).then(r=>r||new Response('',{status:504})).catch(()=>new Response('',{status:504}))}))});
