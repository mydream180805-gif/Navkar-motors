const F=["./","index.html","style.css","app.js","config.js","manifest.json","icon-192.png","icon-512.png","logo.jpg"];
self.addEventListener("install",e=>e.waitUntil(caches.open("v5").then(c=>c.addAll(F))));
self.addEventListener("fetch",e=>{if(e.request.method!="GET"||new URL(e.request.url).origin!=location.origin)return;
e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open("v5").then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
