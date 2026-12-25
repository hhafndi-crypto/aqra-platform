/* ليلى: من أول سبر إلى أول درس، على هاتف. ثم صفحة المعلم لها. */
const L=require('./lib.js');(async()=>{const b=await L.launch(),p=await L.page(b,L.phone);
 await L.login(p,'student','104','4444');await L.shot(p,'01-place-start');
 const c=await L.place(p,(sec,i)=>sec==='ب'&&i===2);L.ok(Object.keys(c).length>=5,'أجابت عن أقسام السبر: '+JSON.stringify(c));
 await L.tick(p,600);let s=await L.stu(p,'s104');L.ok(s.place,'حُفظ السبر');L.ok(s.ms&&s.ms.ev.mad_h,'كل بند صار دليلًا على مهارة: '+Object.entries(s.ms?.ev||{}).map(([k,v])=>k+' '+v[0].s+'/'+v[0].m).join('، '));
 await p.waitForSelector('.mscard');await L.shot(p,'02-home',{fullPage:true});console.log((await p.innerText('.mscard')).replace(/\n/g,' | '));
 for(let j=0;j<4;j++){const g=await p.$('[data-ms=go],#mgo');if(!g)break;await g.click();await L.tick(p);const S=await L.play(p,'s104',(sk)=>sk==='mad_h',async(p,q,n,st)=>{if(st.n.act==='lesson'||n===1)await L.shot(p,`03-${j}-${String(n).padStart(2,'0')}-${q.b}`)});
  console.log('جلسة',j,S.map(x=>x.b+':'+x.sk).join(' '));if(!await p.$('.drun.ms h1')){L.ok(false,'لا شاشة نتيجة');console.log(await p.innerText('#app'));break}await L.shot(p,`04-done-${j}`);console.log('  ',(await p.innerText('#app')).replace(/\n+/g,' | '));if(S.some(x=>x.b==='goal')){L.ok(S.some(x=>x.b==='alt'),'خطآن في التدريب أظهرا شرحًا آخر');break}}
 s=await L.stu(p,'s104');L.ok((s.ms.ev.mad_h||[]).some(e=>e.t==='lesson'),'وصلت إلى أول درس ونتيجته محفوظة');
 /* طالب أخطأ في كل القسم الأول: تبقى الخيارات ثلاثة في السبر، فالخياران يرفعان التخمين */
 const w=await L.page(b,L.phone);await L.login(w,'student','104','4444');await w.click('#ps');const N=[];
 for(let g=0;g<30;g++){await L.tick(w,500);const o=await w.$$('#item .opt');if(o.length){N.push(o.length);await w.click('#idk');continue}if(await w.$('#dt'))break;if(await w.$('#next')){await w.click('#next');continue}break}
 L.ok(N.length>=5&&N.every(x=>x>=3),'أسئلة السبر لا تقل عن ثلاثة خيارات لمن يخطئ كثيرًا: '+N.join('، '));
 L.ok(!p.errs.length,'لا أخطاء برمجية '+p.errs.join(' | '));await L.done(b)})().catch(e=>{console.error(e);process.exit(1)});
