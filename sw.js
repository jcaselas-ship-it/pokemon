const V='pokejuegos-v4',D='pokejuegos-datos';
const BASE=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)));self.skipWaiting()});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==D).map(x=>caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // Red primero (para recibir mejoras), caché si no hay conexión
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
  }else if(/githubusercontent\.com$|fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    // Imágenes y fuente: caché primero
    e.respondWith(caches.open(D).then(async c=>{
      const m=await c.match(r.url);if(m)return m;
      const res=await fetch(r.url,{mode:'cors'});
      if(res.ok)c.put(r.url,res.clone());
      return res;
    }));
  }
});
