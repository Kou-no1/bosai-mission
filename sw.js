'use strict';
const FILES=['./','./index.html','./guide.html','./style.css','./data/content.js','./engine.js','./app.js','./manifest.webmanifest','./favicon.png','./icon-192.png','./icon-512.png','./assets/room.webp','./assets/school.webp','./assets/road.webp','./assets/town.webp','./assets/geo-fault.webp','./assets/geo-coast.webp','./assets/geo-volcano.webp','./assets/geo-slope.webp','./assets/review-quake-classroom.webp','./assets/review-quake-road.webp','./assets/review-lightning-schoolyard.webp','./assets/review-corridor-before-fire.webp','./assets/review-quake-after-classroom.webp','./assets/review-fire-call-safe.webp','./assets/family-emergency-bag.webp','./assets/family-disaster-meeting.webp','./assets/science-volcano-cutaway.webp'];
const SCOPE=new URL(self.registration.scope);
const PREFIX='manabitane-bosai-mission-scope:'+encodeURIComponent(SCOPE.pathname)+':';
const CACHE=PREFIX+'v1.0.0-rc33-dev';
const ALLOWED=new Set(FILES.map(f=>new URL(f,SCOPE).pathname));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(new URL(f,SCOPE),{cache:'reload'}))))));
// No skipWaiting: existing tabs keep the old compatible bundle until closed.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==SCOPE.origin||!ALLOWED.has(u.pathname))return;e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;if(e.request.mode==='navigate'&&(u.pathname===SCOPE.pathname||u.pathname===new URL('./index.html',SCOPE).pathname)){const shell=await c.match(new URL('./index.html',SCOPE));if(shell)return shell;}return fetch(e.request)}));});
