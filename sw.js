'use strict';
const C='carols-v8-2-4-worship1';
const SHELL=['./index.html','./v822.js?v=8.2.4-r3','./v822.css?v=8.2.4-r3','./songs.json','./app.js?v=8.2.4-r3','./church-logo.svg','./qr.png','./firebase-config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(SHELL.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data==='ACTIVATE')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(u.pathname.startsWith(new URL('worship/',self.registration.scope).pathname))return;
 e.respondWith((async()=>{const c=await caches.open(C);const key=e.request.mode==='navigate'?new URL('index.html',self.registration.scope).href:e.request;const hit=await c.match(key);if(hit&&!(e.request.mode==='navigate'&&u.searchParams.has('repair')))return hit;try{return await fetch(e.request)}catch{return new Response('Reconnect and reload.',{status:503})}})());
});
