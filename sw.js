const CACHE='icsstudio-shell-2.3.0';
const FILES=['./','./index.html','./privacy.html','./favicon.svg','./styles.css?v=2.3','./config.js?v=2.0.1','./engine.js?v=2.0.1','./extract.js?v=2.0.1','./files.js?v=2.0.1','./google.js?v=2.0.1','./app.js?v=2.3','./ai.css?v=2.1-experimental.2','./ai-bridge.js?v=2.1','./ai-ui.mjs?v=2.3-experimental','./ai-core.mjs?v=2.2-experimental','./ai-auth.mjs?v=2.2-experimental','./ai-preferences.mjs?v=2.2.2','./pwa.js?v=2.2','./mobile.js?v=2.3','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
const allowed=new Set(FILES.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(x=>new Request(new URL(x,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('icsstudio-shell-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;
 // Never cache OAuth callback, query parameters, provider requests, user data or downloads.
 if(r.mode==='navigate'&&allowed.has(u.href)){e.respondWith(fetch(r).catch(()=>caches.match(r).then(v=>v||caches.match(new URL('./index.html',self.registration.scope)))));return;}
 if(!allowed.has(u.href))return;e.respondWith(fetch(r).catch(()=>caches.match(r)));});
