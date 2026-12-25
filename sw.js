'use strict';
const C='carols-v8-2-4-sync';
const SHELL=['index.html','v822.js?v=8.2.4-sync','v822.css?v=8.2.4-sync','app.js?v=8.2.4-sync','songs.json','church-logo.svg','qr.png','firebase-config.js?v=8.2.4-sync','manifest.webmanifest','icon-192.png','icon-512.png'];
const url=p=>new URL(p,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(C);
 // Require the complete core shell before activating. Optional artwork cannot block the upgrade.
 const core=SHELL.slice(0,4).concat(SHELL[7]);
 await c.addAll(core.map(p=>new Request(url(p),{cache:'reload'})));
 await Promise.allSettled(SHELL.filter(p=>!core.includes(p)).map(p=>c.add(new Request(url(p),{cache:'reload'}))));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();await Promise.all((await caches.keys()).filter(k=>k.startsWith('carols-')&&k!==C).map(k=>caches.delete(k)))})()));
self.addEventListener('message',e=>{if(e.data==='ACTIVATE')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.href.startsWith(scope.href)||u.pathname.startsWith(new URL('worship/',scope).pathname))return;
 const home=e.request.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===new URL('index.html',scope).pathname);
 if(!home&&!SHELL.some(p=>url(p)===u.href))return;
 e.respondWith((async()=>{
  const c=await caches.open(C),key=home?url('index.html'):e.request;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
  try{const r=await fetch(e.request,{cache:'no-cache',signal:controller.signal});if(r.ok){try{await c.put(key,r.clone())}catch{}return r}throw Error('Network '+r.status)}
  catch{const hit=await c.match(key);return hit||new Response('Reconnect and reload.',{status:503})}finally{clearTimeout(timer)}
 })());
});
