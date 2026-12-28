const VERSION='v3.2';
const SHELL='marvelatlas-shell-'+VERSION, IMAGES='marvelatlas-images-v3';
const root=new URL('./',self.location.href);
const files=['./','index.html','style.css?v=3.2','characters.js?v=3.2','knowledge.js?v=3.2','v2-data.js?v=3.2','v3-data.js?v=3.2','app.js?v=3.2','register-sw.js?v=3.2','manifest.webmanifest','icon-192.png','icon-512.png'];
const maxImages=40;
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(cache=>cache.addAll(files.map(f=>new Request(new URL(f,root).href,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('marvelatlas-')&&k!==SHELL&&k!==IMAGES).map(k=>caches.delete(k)));await self.clients.claim();
})()));
async function cacheImage(request){
 const cache=await caches.open(IMAGES),saved=await cache.match(request);if(saved)return saved;
 const res=await fetch(request);
 if(res.ok||res.type==='opaque'){
  try{await cache.put(request,res.clone());const keys=await cache.keys();while(keys.length>maxImages)await cache.delete(keys.shift())}catch(e){}
 }
 return res;
}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(r.mode==='navigate'&&u.origin===root.origin&&u.pathname.startsWith(root.pathname)){
  // Prefer the network to get the latest version. Cached shell is a fallback.
  e.respondWith(fetch(r,{cache:'no-store'}).catch(()=>caches.open(SHELL).then(c=>c.match(new URL('./',root).href))));return;
 }
 if(u.origin===root.origin&&u.pathname.startsWith(root.pathname)&&files.some(f=>new URL(f,root).href===u.href)){
  e.respondWith((async()=>{const c=await caches.open(SHELL),saved=await c.match(r);return saved||fetch(r)})());return;
 }
 if(u.origin==='https://cdn.jsdelivr.net'&&u.pathname.startsWith('/gh/akabab/superhero-api@0.3.0/api/images/lg/')&&r.destination==='image'){
  e.respondWith(cacheImage(r));return;
 }
 // No caching of camera files, object URLs, OCR photos, external pages, requests or user data.
});
