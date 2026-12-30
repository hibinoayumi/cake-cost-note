// 電波がなくても開けるようにする。ふだんは新しいものを取りに行き、取れないときだけ手元の写しを使う
const C='cake-3',F=['./','manifest.webmanifest','icon-180.png','icon-512.png','seal.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cake-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 const own=e.request.url.startsWith(self.registration.scope);
 // 大きくて変わらない部品（シール用の書体など）は、一度取ったら手元のものを使う
 if(own&&/\/(ipagp\.ttf|pdf-lib\.min\.js|opentype\.min\.js)$/.test(e.request.url)){e.respondWith(caches.match(e.request.url).then(m=>m||fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request.url,k)))}return r})));return}
 e.respondWith(fetch(own?new Request(e.request.url,{cache:'no-store'}):e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await caches.match('./'):null)||Response.error()))});
