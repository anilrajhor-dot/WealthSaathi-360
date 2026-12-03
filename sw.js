/* WealthSaathi 360 service worker v2.2.0
   - Caches only the app shell (page, manifest, icons, optional vendor/OCR files). Your financial data lives in IndexedDB and is never put in this cache.
   - index.html is fetched network-first so updates arrive; the cached copy is used when offline.
   - A new version waits until you press "Update now" in the app (safe activation); it never swaps silently mid-use. */
const VERSION='ws360-2.2.0';
const OCR='ws360-ocr';const OCR_FILES=['vendor/tesseract/tesseract.min.js','vendor/tesseract/worker.min.js','vendor/tesseract/tesseract-core.wasm.js','vendor/tesseract/tesseract-core-simd.wasm.js','vendor/tesseract/tesseract-core-lstm.wasm.js','vendor/tesseract/tesseract-core-simd-lstm.wasm.js','vendor/tesseract/lang/eng.traineddata'];
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(Promise.all([caches.open(VERSION).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>null)))),caches.open(OCR).then(c=>Promise.all(OCR_FILES.map(u=>c.match(u).then(h=>h||fetch(u).then(r=>r.ok?c.put(u,r):null)).catch(()=>null))))]))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ws360-')&&k!==VERSION&&k!==OCR).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  const isPage=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
  if(isPage){e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put('./index.html',cp))}return res}).catch(()=>caches.match('./index.html').then(x=>x||caches.match('./'))));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(c=>c||fetch(r).then(res=>{if(res&&res.ok&&/\/vendor\//.test(u.pathname)){const cp=res.clone();caches.open(OCR).then(x=>x.put(r,cp))}return res})))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(cs=>cs.length?cs[0].focus():self.clients.openWindow('./')))});
