'use strict';
const C='carols-v8-2-2';
// One complete shell per release. Never mix network HTML with an older cached script.
const SHELL=['./','./index.html','./v822.js','./v822.css','./songs.json','./app.js?v=8.2.2','./qr.png','./firebase-config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(C).then(cache=>cache.addAll(SHELL))));
self.addEventListener('message',event=>{if(event.data==='ACTIVATE')self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil(Promise.all([
 self.clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('carols-')&&key!==C).map(key=>caches.delete(key))))
])));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 event.respondWith(caches.open(C).then(async cache=>{
  if(event.request.mode==='navigate')return (await cache.match('./index.html','./v822.js','./v822.css'))||fetch(event.request);
  const hit=await cache.match(event.request);if(hit)return hit;
  // Missing optional assets should not poison the coherent cached shell.
  try{return await fetch(event.request)}catch{return Response.error()}
 }));
});
