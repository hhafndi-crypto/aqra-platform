/* جهازان لطالب واحد، ومعلم يغيّر الدرس التالي في اللحظة نفسها: لا يضيع شيء من أحد. */
const L=require('../e2e/lib.js'),C=require('./setup.js');
(async()=>{const b=await L.launch(),{s:[s,s2],t}=await C.class(b,L),sid=s.sid;
 const A=await C.enter(b,L,s);await L.place(A);await C.send(A);
 const B=await C.enter(b,L,s,L.desk);
 const n=(m,k)=>(m.ev[k]||[]).filter(e=>e.t==='verify').length,play=async(p,k,u=sid)=>{await p.evaluate(k=>MS.start({act:'verify',sk:k,why:'اختبار'}),k);await L.tick(p);await L.play(p,u);await L.tick(p,600)};
 const local=(p,u=sid)=>p.evaluate(u=>MS.db().students.find(x=>x.id===u).ms,u);
 /* 1: الأول دون اتصال، والثاني يعمل ثم يخرج، ثم يعود الأول */
 await A.ctx.setOffline(true);await play(A,'wrd');L.ok(n(await local(A),'wrd')===1,'الجهاز الأول عمل دون اتصال');
 await play(B,'mad_r');await play(B,'wrd');await L.out(B);
 let m=await C.ms(sid);L.ok(n(m,'mad_r')===1&&n(m,'wrd')===1,'وصل عمل الجهاز الثاني إلى الخادم');
 const usedB=Object.keys(m.used);
 await A.ctx.setOffline(false);m=await C.until(async()=>{const x=await C.ms(sid);return n(x,'wrd')===2&&x})||await C.ms(sid);
 L.ok(n(m,'wrd')===2&&n(m,'mad_r')===1,`بعد عودة الأول: أدلة الجهازين كلها في الخادم (${n(m,'wrd')} و${n(m,'mad_r')})`);
 L.ok(usedB.every(k=>m.used[k]),'الأسئلة التي رآها على الجهاز الثاني بقيت مسجّلة');
 L.ok(Object.values(m.ev).every(x=>x.every((e,i)=>!i||x[i-1].ts<=e.ts))&&m.log.every((e,i)=>!i||m.log[i-1].ts<=e.ts),'الأدلة والقرارات مرتبة بالوقت');
 const rec=(await C.docs('rec')).filter(d=>d.name.includes('/'+sid+'_')&&d.name.endsWith('_s')).flatMap(d=>JSON.parse(d.fields.j.stringValue).log),acts=rec.filter(l=>/^ms/.test(l.id||'')).length;
 L.ok(acts===3,'سجل النشاط: ثلاث جلسات من الجهازين ('+acts+')');
 /* 2: المعلم والطالب معًا */
 const T=await L.page(b,L.desk);T.setDefaultTimeout(15000);await L.login(T,'teacher',...t);await T.waitForSelector(`tr [data-open=${sid}]`);await L.tick(T,500);
 const pin=async(k,w)=>{await T.click('[data-t=class]');await T.click(`tr [data-open=${sid}]`);await T.selectOption('[data-pin] select',k);await T.fill('[data-pin] [name=why]',w);await T.click('[data-pin] button[type=submit],[data-pin] button:not([type=button])')};
 await play(A,'sen');await C.send(A);await pin('dal','رأيته يخلط في الصف');
 m=await C.until(async()=>{const x=await C.ms(sid);return x.pin?.sk==='dal'&&x});L.ok(m,'اختيار المعلم وصل');m=await C.ms(sid);
 L.ok(n(m,'sen')===1,'عمل الطالب الذي لم يره المعلم بعد لم يُمحَ');
 await play(A,'lis');await C.send(A);m=await C.ms(sid);
 L.ok(n(m,'lis')===1&&m.pin?.sk==='dal'&&m.log.some(l=>l.act==='pin'),'عمل الطالب بعدها لم يمحُ اختيار المعلم ولا سببه');
 const nx=await A.evaluate(u=>{const x=MS.core.next(MS.db().students.find(s=>s.id===u));return [x.sk,x.pin]},sid);L.ok(nx[0]==='dal'&&nx[1],'والدرس التالي عند الطالب هو ما اختاره المعلم');
 let good=0;for(const [k,q] of [['dhz','har'],['suk','dta'],['lit','mad_h']]){await play(A,q);await Promise.all([C.send(A),pin(k,'سبب '+k)]);if(await C.until(async()=>{const x=await C.ms(sid);return x.pin?.sk===k&&n(x,q)>=1}))good++;else{const x=await C.ms(sid);console.log('   ',k,x.pin?.sk,q,n(x,q))}}
 L.ok(good===3,'ثلاث مرات في اللحظة نفسها: بقي التغييران ('+good+' من 3)');
 /* 3: لا يتبادل الجهازان الكتابة بلا نهاية */
 const D=await C.enter(b,L,s,L.desk),stamp=async()=>JSON.stringify([(await C.doc('students/'+sid)).updateTime,...(await C.docs('rec')).filter(d=>d.name.includes('/'+sid+'_')).map(d=>d.updateTime)]);
 const again=async p=>{await p.reload();await p.waitForFunction(()=>document.querySelector('#cchip')?.dataset.s==='ok');await new Promise(r=>setTimeout(r,1200))};
 await again(A);await again(D);const u1=await stamp();await again(A);await again(D);await again(A);L.ok(u1===await stamp(),'بعد أن يتفق الجهازان لا يُعاد إرسال شيء');
 const E=[...A.errs,...B.errs,...T.errs,...D.errs].filter(e=>!/RPC_ERROR|unavailable/.test(e));L.ok(!E.length,'لا أخطاء برمجية '+E.join(' | ').slice(0,300));
 await L.done(b)})().catch(e=>{console.log('فشل ',e.message.slice(0,600));process.exit(1)});
