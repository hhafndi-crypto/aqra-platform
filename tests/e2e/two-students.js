/* الاختبار الحاسم في المتصفح: طالبان بالدرجة نفسها (8 من 10) في السبر نفسه، ثم عكس نمط الخطأ، ثم طالب متقدم.
   الطلاب مصنوعون للاختبار. نكتبهم في ذاكرة المتصفح، ثم يعمل كل شيء من الشاشة. */
const L=require('./lib.js'),fs=require('fs');
const run=async(b,name,read,weak,tag)=>{const p=await L.page(b,L.phone);await p.goto(await L.up());
 await p.evaluate(([n,r])=>{const d=JSON.parse(localStorage.getItem('aqra_v1')),x=JSON.parse(JSON.stringify(d.students.find(s=>s.id==='s104')));Object.assign(x,{id:'s201',code:'201',name:n,pin:'1111',place:{ts:Date.now(),profile:'طالب اختبار',reason:'',sec:{}},start:x.lv});Object.keys(x.lv).forEach(k=>x.lv[k]=r);d.students.push(x);localStorage.setItem('aqra_v1',JSON.stringify(d))},[name,read]);
 await L.login(p,'student','201','1111');const o={name,sessions:[],p};
 for(let j=0;j<10;j++){const g=await p.$('[data-ms=go],#mgo');if(!g)break;await g.click();await L.tick(p);const S=await L.play(p,'s201',sk=>weak.includes(sk),async(p,q,n,st)=>{if(st.n.act==='lesson'){await L.shot(p,`${tag}-${String(n).padStart(2,'0')}-${q.b}`)}});
  const s=await L.stu(p,'s201');o.sessions.push(S);if(!o.score){const E=Object.values(s.ms.ev).flat().filter(e=>e.t==='probe');o.score=E.reduce((a,e)=>a+e.s,0)+'/'+E.reduce((a,e)=>a+e.m,0);o.items=S.map(x=>x.id).length}
  if(S.some(x=>x.b==='goal')){o.lesson=S;o.sk=S.find(x=>x.sk).sk;o.after=(await p.innerText('#app')).split('\n').filter(Boolean);o.skill=await p.evaluate(id=>{const k=MS.core.BY[id];return {n:k.n,goal:k.goal,crit:k.crit,hint:k.hint,alt:k.alt.title,cert:k.cert,home:k.home}},o.sk);o.state=s;break}}
 return o};
(async()=>{const b=await L.launch();const A=await run(b,'الطالب أ',4,['mad_r'],'A'),B=await run(b,'الطالب ب',4,['ctx'],'B');
 console.log('السبر:',A.score,B.score);L.ok(A.score==='8/10'&&B.score==='8/10','الدرجة نفسها عند الطالبين: 8 من 10');
 L.ok(A.sk==='mad_r'&&B.sk==='ctx',`درسان مختلفان: ${A.skill?.n} / ${B.skill?.n}`);for(const k of ['goal','crit','hint','alt','cert','home'])L.ok(A.skill[k]!==B.skill[k],'يختلف: '+k);
 const ids=o=>o.lesson.map(x=>x.id).filter(Boolean);L.ok(!ids(A).some(i=>ids(B).includes(i)),`لا سؤال مشترك بين الدرسين (${ids(A).length} و${ids(B).length})`);L.ok(A.after.join()!==B.after.join(),'المهمة التالية مختلفة');
 L.ok(!A.p.errs.length&&!B.p.errs.length,'لا أخطاء برمجية '+[...A.p.errs,...B.p.errs]);
 const A2=await run(b,'الطالب أ',4,['ctx'],'Ax'),B2=await run(b,'الطالب ب',4,['mad_r'],'Bx');L.ok(A2.score===B2.score&&A2.score==='8/10'&&A2.sk==='ctx'&&B2.sk==='mad_r','عكسنا الخطأ مع الدرجة نفسها، فانعكس القرار');
 const Cc=await run(b,'الطالب ج',7,['arg'],'C');L.ok(Cc.sk==='arg','المتقدم وصل إلى: '+Cc.skill?.n+'، بعد '+Cc.sessions.length+' جلسات، ونتيجة سبره '+Cc.score);
 fs.writeFileSync('/tmp/two.json',JSON.stringify([A,B,A2,B2,Cc].map(({p,state,...x})=>x),null,1));await L.done(b)})().catch(e=>{console.error(e);process.exit(1)});
