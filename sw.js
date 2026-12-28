// Página: rede primeiro. Imagens e vídeos: cache primeiro. Os dados dela ficam no IndexedDB e não passam por aqui.
const C="treino-v2",F=["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"],I=["clips/a1.jpg", "clips/a2.jpg", "clips/a3.jpg", "clips/a4.jpg", "clips/a5.jpg", "clips/a6.jpg", "clips/agach.jpg", "clips/andar.jpg", "clips/b1.jpg", "clips/b2.jpg", "clips/b3.jpg", "clips/b4.jpg", "clips/b5.jpg", "clips/b6.jpg", "clips/b7.jpg", "clips/b8.jpg", "clips/b9.jpg", "clips/c1.jpg", "clips/c2.jpg", "clips/c3.jpg", "clips/c4.jpg", "clips/c5.jpg", "clips/c6.jpg", "clips/c7.jpg", "clips/d1.jpg", "clips/d2.jpg", "clips/d3.jpg", "clips/d4.jpg", "clips/d5.jpg", "clips/d6.jpg", "clips/d7.jpg", "clips/d8.jpg", "clips/d9.jpg", "clips/guia_costas.webp", "clips/guia_direito.webp", "clips/guia_esquerdo.webp", "clips/guia_frente.webp", "clips/hero_A.webp", "clips/hero_B.webp", "clips/hero_C.webp", "clips/hero_D.webp", "clips/hero_L.webp", "clips/livre.jpg", "clips/ma1.jpg", "clips/ma2.jpg", "clips/ma3.jpg", "clips/ma4.jpg", "clips/ma5.jpg", "clips/mb1.jpg", "clips/mb2.jpg", "clips/mb3.jpg", "clips/mb4.jpg", "clips/mb5.jpg", "clips/mc1.jpg", "clips/mc2.jpg", "clips/mc3.jpg", "clips/mc4.jpg", "clips/mc5.jpg", "clips/md3.jpg", "clips/md4.jpg", "clips/md5.jpg", "clips/prancha.jpg", "clips/st_agua.webp", "clips/st_forca.webp", "clips/st_halter.webp", "clips/st_kettle.webp"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(async c=>{await c.addAll(F);await Promise.allSettled(I.map(u=>c.add(u)))}).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("treino-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function video(q){
  const c=await caches.open(C);let r=await c.match(q.url);
  if(!r){const n=await fetch(q.url);if(n.status!==200)return n;await c.put(q.url,n.clone()).catch(()=>{});r=n}
  const h=/^bytes=(\d+)-(\d*)$/.exec(q.headers.get("range")||"");if(!h)return r;
  const b=await r.arrayBuffer(),i=+h[1],f=Math.min(h[2]?+h[2]:b.byteLength-1,b.byteLength-1);
  if(i>f)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+b.byteLength}});
  return new Response(b.slice(i,f+1),{status:206,headers:{"Content-Type":"video/mp4","Accept-Ranges":"bytes","Content-Range":`bytes ${i}-${f}/${b.byteLength}`,"Content-Length":String(f-i+1)}})}
self.addEventListener("fetch",e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
  if(u.pathname.endsWith(".mp4")){e.respondWith(video(q));return}
  const guarda=r=>{if(r.ok||r.type==="opaque"){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,k)).catch(()=>{}))}return r};
  if(u.pathname.includes("/clips/")||/^fonts\./.test(u.hostname)){e.respondWith(caches.match(q).then(r=>r||fetch(q).then(guarda)));return}
  if(u.origin===location.origin)e.respondWith(fetch(q).then(guarda).catch(async()=>await caches.match(q,{ignoreSearch:true})||(q.mode==="navigate"?await caches.match("./"):undefined)||Response.error()))});
