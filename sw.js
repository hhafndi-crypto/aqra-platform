/* عمل الموقع دون إنترنت.
   الصفحة والملفات البرمجية: من الشبكة أولًا، فتصل كل نسخة جديدة فورًا، ومن الجهاز إذا انقطع الإنترنت أو تأخر.
   الصور والأصوات والخطوط: من الجهاز إن حُفظت. وصفحة «اليوم» ترسل قائمة ما يلزم الدرس الحالي والتالي ليُحفظ (رسالة keep). */
/* إذا تغيّر تسجيل أو صورة أو bank-times.js فارفع رقم MEDIA، وإلا بقي القديم على أجهزة الطلاب. */
const SHELL='aqra-shell-1',MEDIA='aqra-media-2',MAX=1500;
const FILES=['./','daily.css','skills-data.js','flubank-data.js','bank-times.js','bank-images.js','glossary-data.js','basics-units.js','basics.js','bank-questions.js','school-lessons.js','daily-data.js','lesson-audio.js','bashir-audio.js','audio-status.js','daily.js','review.js','dialect.js','cloud-config.js','cloud.js','samples.js','mastery-data.js','mastery.js','lib/firebase-lite.js','manifest.webmanifest','icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('aqra-')&&x!==SHELL&&x!==MEDIA).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* مشغّل الصوت يطلب جزءًا من الملف (Range)، فنقتطعه من النسخة المحفوظة */
async function part(req,res){const r=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range')||'');if(!r)return res;const b=await res.blob(),s=+r[1],e=r[2]?Math.min(+r[2],b.size-1):b.size-1;
 if(s>=b.size)return new Response('',{status:416,headers:{'Content-Range':`bytes */${b.size}`}});
 return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Length':e-s+1,'Content-Range':`bytes ${s}-${e}/${b.size}`,'Accept-Ranges':'bytes'}})}
async function put(name,key,res){try{const c=await caches.open(name);await c.put(key,res);if(name===MEDIA){const k=await c.keys();for(let i=0;i<k.length-MAX;i++)await c.delete(k[i])}}catch(e){}}
async function shell(req){const c=await caches.open(SHELL),key=req.mode==='navigate'?new URL('./',self.registration.scope).href:req.url.split('?')[0];
 const net=fetch(req).then(r=>{if(r.ok)c.put(key,r.clone()).catch(()=>{});return r}),old=await c.match(key);
 if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),4000))]).then(r=>r.status>=500?old.clone():r)}
async function media(req,e){const key=req.url.split('?')[0],hit=await caches.match(key,{cacheName:MEDIA});if(hit)return part(req,hit);
 const r=await fetch(req);if(r.status===200&&!/\.mp4$/.test(key))e.waitUntil(put(MEDIA,key,r.clone()));return r}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.match(q.url,{cacheName:MEDIA}).then(h=>h||fetch(q).then(r=>{if(r.ok||r.type==='opaque')e.waitUntil(put(MEDIA,q.url,r.clone()));return r})));
 if(u.origin!==location.origin||!q.url.startsWith(self.registration.scope))return;
 if(/\.(mp3|jpg|jpeg|png|webp)$/.test(u.pathname))return e.respondWith(media(q,e));
 if(/\.mp4$/.test(u.pathname))return;
 e.respondWith(shell(q))});
self.addEventListener('message',e=>{if(!e.data||e.data.type!=='keep')return;e.waitUntil((async()=>{const c=await caches.open(MEDIA);const L=e.data.urls.map(u=>new URL(u,self.registration.scope).href);
 while(L.length)await Promise.all(L.splice(0,6).map(async u=>{if(await c.match(u))return;try{const r=await fetch(u);if(r.status===200)await c.put(u,r)}catch(x){}}))})())});
