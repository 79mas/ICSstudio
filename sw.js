const CACHE='icsstudio-shell-2.3.1';
const FILES=['./','./index.html','./privacy.html','./favicon.svg','./styles.css?v=2.3.1','./config.js?v=2.0.1','./engine.js?v=2.0.1','./extract.js?v=2.0.1','./files.js?v=2.0.1','./google.js?v=2.0.1','./app.js?v=2.3.1','./ai.css?v=2.1-experimental.2','./ai-bridge.js?v=2.1','./ai-ui.mjs?v=2.3-experimental','./ai-core.mjs?v=2.2-experimental','./ai-auth.mjs?v=2.2-experimental','./ai-preferences.mjs?v=2.2.2','./pwa.js?v=2.3.1','./mobile.js?v=2.3','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
const allowed=new Set(FILES.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(x=>new Request(new URL(x,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('icsstudio-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data?.type==='ICS_ACTIVATE_UPDATE')e.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;
 // Never cache OAuth callback, query parameters, provider requests, user data or downloads.
 const scope=new URL(self.registration.scope);
 if(r.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===scope.pathname+'index.html')&&(!u.search||(/^\?v=[a-zA-Z0-9._-]+$/.test(u.search)))){e.respondWith(fetch(r,{cache:'no-store'}).catch(()=>caches.match(new URL('./index.html',self.registration.scope))));return;}
 if(!allowed.has(u.href))return;e.respondWith(fetch(r).catch(()=>caches.match(r)));});
