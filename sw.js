'use strict';
const C='carols-v8-2-3-final-ui1';
const SHELL=['./','./index.html','./v822.js','./v822.css','./songs.json','./app.js?v=8.2.3','./church-logo.svg','./qr.png','./firebase-config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(C);await cache.addAll(SHELL.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('carols-')&&key!==C)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data==='ACTIVATE')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 event.respondWith((async()=>{
  try{
   const cache=await caches.open(C);
   const hit=await cache.match(event.request.mode==='navigate'?new URL('index.html',self.registration.scope).href:event.request);
   if(hit)return hit;
  }catch(e){console.warn('Songbook cache unavailable',e);}
  try{return await fetch(event.request);}catch(e){return new Response('Songbook unavailable offline. Reconnect and reload.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
 })());
});
