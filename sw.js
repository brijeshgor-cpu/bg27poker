/* BG27 Poker offline support.
   - The game page: network first (so updates arrive), falling back to the saved copy when offline.
   - Faces (Microsoft Fluent emoji) and the logo font: saved the first time they load, then served from the phone. */
const V='bg27poker-v5';
// Every BG Studios app shares the brijeshgor-cpu.github.io origin and so one Cache Storage. This worker deletes only
// its own older caches (names starting 'bg27poker-v') and reads only from its own named cache, never the global
// caches.match(), so updating it never removes another app's offline copy.
const SHELL=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter((k) => k.startsWith('bg27poker-v') && k !== V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const ASSET=u=>u.hostname==='raw.githubusercontent.com'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(ASSET(u)){
    e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r);if(hit)return hit;
      const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}));
    return;
  }
  if(u.origin===location.origin&&(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('.html'))){
    e.respondWith((async()=>{const c=await caches.open(V);
      try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),4000);
        const res=await fetch(r,{signal:ctl.signal,cache:'no-cache'});clearTimeout(t);
        if(res.ok)c.put('./index.html',res.clone());return res}
      catch(err){return (await c.match('./index.html'))||(await c.match('./'))||Response.error()}})());
  }
});
