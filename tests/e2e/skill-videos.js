/* فيديو الشرح في ركن المهارات: يظهر في مهارته وحدها، وملفاه موجودان، ولا يوسّع الصفحة. SHOT=مجلد يحفظ لقطات. */
const L=require('./lib.js');(async()=>{const b=await L.launch();await L.up();
 for(const [d,o] of [['هاتف',L.phone],['حاسوب',L.desk]]){const p=await L.page(b,o);await L.login(p,'student','101','1111');await L.tick(p);
  await p.evaluate(()=>go('skills'));await L.tick(p);
  for(const [id,f] of [['s02','madd'],['s05','shadda'],['s03','']]){await p.click(`[data-sk=${id}]`);await L.tick(p);const v=await p.$$eval('#skb video',e=>e.map(x=>[x.getAttribute('src'),x.getAttribute('poster')]));
   if(!f)L.ok(!v.length,d+' '+id+': لا فيديو');
   else{const st=await p.evaluate(async v=>Promise.all(v.map(async u=>{const r=await fetch(u);return r.ok&&(await r.arrayBuffer()).byteLength>10000})),v[0]||[]);L.ok(v.length===1&&v[0][0]===`videos/${f}.mp4`&&st.every(Boolean),d+' '+id+': الفيديو وصورته موجودان');
    const pl=await p.evaluate(async()=>{const x=document.querySelector('#skb video');if(!x.canPlayType('video/mp4; codecs="avc1.640028"'))return 'لا يدعم هذا المتصفح H.264';x.muted=true;await x.play();return [x.duration,x.videoWidth].join()}).catch(e=>'خطأ '+e.message);console.log('   تشغيل:',pl);
    L.ok(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=2,d+' '+id+': لا تمرير أفقي');
    if(process.env.SHOT){await p.evaluate(()=>document.querySelector('#skb video').load());await p.waitForTimeout(400);await p.screenshot({path:`${process.env.SHOT}/${f}-${o===L.phone?'m':'d'}.png`})}}
   await p.click('#back');await L.tick(p)}
  L.ok(!p.errs.length,d+': لا أخطاء '+p.errs.join(' | '))}
 await L.done(b)})().catch(e=>{console.error(e);process.exit(1)});
