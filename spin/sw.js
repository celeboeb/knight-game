const root=new URL('./',self.location.href)
const cacheName='spin-1.4-'+root.pathname
const assets=['','index.html','classic.html','game.js','render.js','peer.js','app.webmanifest','icon.png'].map(f=>new URL(f,root).href)
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 url.search=''
 if(e.request.method!=='GET'||!assets.includes(url.href))return
 e.respondWith(fetch(e.request).catch(()=>caches.open(cacheName).then(c=>c.match(url.href))))
}
