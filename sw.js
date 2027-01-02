// Keeps a copy of the app on the device so it opens without internet.
const V='water-v8';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','logo.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const fromCache=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'));
  const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res});
  // Use the network when it answers within 3 seconds (to get updates), otherwise the saved copy.
  e.respondWith(Promise.race([net,new Promise(ok=>setTimeout(ok,3000))]).then(res=>res||fromCache().then(m=>m||net)).catch(fromCache));
});
