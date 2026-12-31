const pages=/*PAGES*/[],name='pulse-web-2'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(name)
 for(const p of pages)if(p==='/'||!await c.match(p)){const r=await fetch(p,{cache:'no-cache'});if(r.ok)await c.put(p,r)}
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET')return
 const local=u.origin===self.location.origin
 if(local&&u.pathname==='/'){e.respondWith(fetch(e.request).catch(()=>caches.match('/')));return}
 if(!(local&&(u.pathname.startsWith('/assets/')||u.pathname==='/arquivo.html')||u.hostname==='ss.yourgamerprofile.com'&&u.pathname.startsWith('/game/covers/')))return
 e.respondWith((async()=>{const c=await caches.open(name),r=await c.match(e.request);if(r)return r
 const response=await fetch(e.request)
 if(response.ok||response.type==='opaque')await c.put(e.request,response.clone()).catch(()=>{})
 return response})())
})
