const CACHE='treinoapp-4.2.2';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./supabase.min.js','./css/app.css','./js/catalogo.js','./js/midia.js','./js/app.js','./avaliacao.js','./modelos.js','./fonts/anton.woff2','./fonts/barlow-400.woff2','./fonts/barlow-600.woff2','./fonts/barlow-700.woff2','./fonts/barlow-condensed-700i.woff2'];
// cache:'reload' = baixa do servidor, sem usar cópia antiga guardada pelo navegador
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith('treinoapp-')||k.startsWith('treino-')||k.startsWith('treinov4-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const nav=e.request.mode==='navigate',code=nav||/\.(js|css|webmanifest)$/.test(new URL(e.request.url).pathname);
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true})||(nav?await c.match('./index.html'):null);
    if(hit&&!code)return hit; // fotos, ícones e fontes: cache primeiro
    const net=fetch(e.request,code?{cache:'no-cache'}:{}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!hit)return net;
    // página, JS e CSS: rede primeiro (até 3 s); sem internet, lenta ou com erro, usa o cache
    return Promise.race([net.then(r=>r.ok?r:hit),new Promise((_,rej)=>setTimeout(rej,3000))]).catch(()=>hit);
  }));
});
