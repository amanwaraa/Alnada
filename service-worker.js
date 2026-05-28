const CACHE_NAME = "sales-webapp-v14-real-cashier-fix";
const ASSETS = ["./", "./index.html?v=14", "./styles.css?v=14", "./app.js?v=14", "./manifest.json", "./icon.svg", "./mobile-cashier.html?v=14"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS).catch(()=>{})).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if(event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if(url.protocol.startsWith("http") && (url.hostname.includes("gstatic.com") || url.hostname.includes("unpkg.com") || url.hostname.includes("cloudflare.com"))) return;
  event.respondWith(
    fetch(event.request).then(resp => {
      if(resp && resp.status === 200){
        const copy = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(()=>{});
      }
      return resp;
    }).catch(() => caches.match(event.request).then(cached => cached || caches.match("./index.html?v=14") || caches.match("./index.html")))
  );
});
