// All for One: offline play. Keeps the game page, its icons and its lettering on the device.
// Scope is this folder only. The version below is stamped by the build; a new build replaces the old copy.
const VERSION='5d9c577d2b51',CACHE='afo-'+VERSION;
const SHELL=['./','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','favicon.png'];
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('afo-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),own=u.origin===location.origin&&u.pathname.startsWith(new URL('./',location).pathname);
  if(own){
    // The page itself: newest when online, the kept copy when not.
    if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put('./',cp))}return res}).catch(()=>caches.match('./')));return}
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r)));return;
  }
  if(FONT_HOSTS.includes(u.hostname)){
    e.respondWith(caches.open(CACHE).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{c.put(r,res.clone());return res}))));
  }
});
