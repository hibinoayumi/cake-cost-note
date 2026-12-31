// 電波がなくても、弱くても開けるようにする。ふだんは新しいものを取りに行き、3秒で返事が来なければ手元の写しを使う
// C の名前は変えない（変えると、シール用の書体や元のシールの写しまで消えて、電波の弱い所で使えなくなる）
const C='cake-3',F=['./','manifest.webmanifest','icon-180.png','icon-512.png','seal.js'],WAIT=3000;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cake-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 const own=e.request.url.startsWith(self.registration.scope);
 // 大きくて変わらない部品（シール用の書体など）は、一度取ったら手元のものを使う
 if(own&&/\/(ipagp\.ttf|pdf-lib\.min\.js|opentype\.min\.js)$/.test(e.request.url)){e.respondWith(caches.match(e.request.url).then(m=>m||fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request.url,k)))}return r})));return}
 // 自分の部品は、中身が最後まで届いてから「取れた」とみる（途中で止まることがあるため）
 const net=fetch(own?new Request(e.request.url,{cache:'no-store'}):e.request).then(async r=>{const x=own?new Response(await r.arrayBuffer(),{status:r.status,statusText:r.statusText,headers:r.headers}):r;
  if(r.ok||r.type==='opaque'){const k=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return x});
 const mine=async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await caches.match('./'):null);
 e.waitUntil(net.catch(()=>{}));
 e.respondWith(new Promise(done=>{
  const t=setTimeout(async()=>{const m=await mine().catch(()=>null);if(m)done(m)},WAIT);
  net.then(r=>{clearTimeout(t);done(r)},async()=>{clearTimeout(t);done(await mine().catch(()=>null)||Response.error())})}))});
