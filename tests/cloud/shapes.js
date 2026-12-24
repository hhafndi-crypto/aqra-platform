/* خربشة فوق النموذج، وباء بشكل آخر الكلمة في أولها: صور مصنوعة، من هاتف الطالب إلى المعلم، ثم كلمات جديدة، ثم المحاولة الثانية.
   المنصة لا تحكم على شكل الحرف. الاختبار يتأكد أنها لا تمدح ولا تعطي درجة، وأن حكم المعلم يصل ويغيّر التدريب. */
const L=require('../e2e/lib.js'),C=require('./setup.js'),wait=ms=>new Promise(r=>setTimeout(r,ms));
const paper=(p,kind,words)=>p.evaluate(async([kind,words])=>{await document.fonts.load('200px Amiri','بحر');const c=document.createElement('canvas');c.width=1512;c.height=2016;const x=c.getContext('2d');x.fillStyle='#ebe5d9';x.fillRect(0,0,1512,2016);x.textAlign='center';x.direction='rtl';
 words.forEach((w,i)=>{const y=520+i*520,t=w.replace(/[\u064B-\u0652]/g,'');x.font='230px Amiri';
  if(kind==='scribble'){x.fillStyle='#b9b4aa';x.fillText(t,756,y);x.strokeStyle='#22335f';x.lineWidth=13;x.beginPath();x.moveTo(480,y);for(let k=0;k<70;k++)x.lineTo(756+300*Math.sin(k*2.3),y-60+120*Math.cos(k*1.7));x.stroke()}
  /* الباء مفصولة بشكل آخر الكلمة، ثم بقية الكلمة */
  else{x.fillStyle='#22335f';x.fillText(kind==='final'?t.replace(/^ب/,'ب\u200c '):t,756,y)}});
 return c.toDataURL('image/jpeg',.9)},[kind,words]).then(u=>({name:kind+'.jpg',mimeType:'image/jpeg',buffer:Buffer.from(u.split(',')[1],'base64')}));
(async()=>{const b=await L.launch(),{s:[s],t}=await C.class(b,L),sid=s.sid,A=await C.enter(b,L,s);await L.place(A);
 const T=await L.page(b,L.desk);T.setDefaultTimeout(15000);await L.login(T,'teacher',...t);await T.waitForSelector('.wdash');
 const sent=()=>A.waitForFunction(()=>/وصل إلى صندوق المعلم/.test(document.querySelector('#item').textContent));
 const mine=(p,task)=>p.evaluate(([u,k])=>CLW.list(u).filter(w=>w.task===k).sort((a,b)=>a.n-b.n).map(w=>({id:w.id,n:w.n,st:w.st,words:w.words,next:w.rv?.next,note:w.rv?.note,crit:w.rv?.crit})),[sid,task]);
 const inbox=async()=>{await T.click('[data-t=review]');if(await T.$('#wref'))await T.click('#wref');await T.waitForSelector('#wcur .wmed img');await L.tick(T,500)};
 const shape=v=>T.click(`#wcur fieldset:has(legend:has-text("شكل الحرف في موضعه")) [data-v="${v}"]`);
 for(const [kind,task,name] of [['scribble','k-a','خربشة فوق النموذج'],['final','k-b','باء آخر الكلمة في أولها']]){
  const words=task==='k-a'?['بَحْر','بِنْت']:['بَاب','بَدْر'];
  await A.evaluate(([w,k])=>CLW.task({type:'hw',q:'اكتب الكلمات. انتبه إلى الباء.',words:w,skill:'hw_ba',task:k,crit:[]}),[words,task]);
  await A.setInputFiles('#wph',await paper(A,kind,words));await A.waitForSelector('.wimg');await wait(900);await L.shot(A,'s-'+kind+'-1');
  const txt=await A.innerText('#app');L.ok(!/أحسنت|ممتاز|%|٪|درجة/.test(txt),name+': لا مدح ولا درجة عند الطالب');
  await A.click('#send');await sent();L.ok(!/أحسنت|ممتاز/.test(await A.innerText('#item')),name+': وصلت إلى المعلم، دون حكم آلي');
  await inbox();for(const i of [0,1])await T.click(`#wcur [data-j="${i}"][data-v="1"]`);await shape(0);
  await T.click('#wcur [data-end=ok]');L.ok(/سجّلت خطأ/.test(await T.innerText('#werr')),name+': المنصة تنبّه المعلم قبل اعتماد عينة فيها خطأ في الشكل');
  L.ok(!/أحسنت/.test(await T.innerText('#wtips')),name+': لا تُقترح جملة مدح مع خطأ مسجل');
  await T.click('#wtips button:has-text("شكل الحرف")');await L.shot(T,'s-'+kind+'-2',{fullPage:true});await T.click('#wcur [data-end=back]');await L.tick(T,600);
  await C.until(async()=>(await C.docs('work')).some(d=>d.name.includes('/'+sid+'_')&&d.fields.task.stringValue===task&&d.fields.st.stringValue==='back'));
  await A.reload();await A.waitForFunction(k=>CLW.list(MS.db().students[0].id).some(w=>w.task===k&&w.st==='back'),task);
  let w=await mine(A,task);L.ok(w[0].crit.some(c=>c.k==='shape'&&c.v===0)&&/شكل الحرف/.test(w[0].note),name+': وصل المعيار والملاحظة إلى الطالب');
  L.ok(new Set(w[0].next).size===2&&w[0].next.every(x=>x.startsWith('ب')&&!words.includes(x)),name+': كلمات جديدة والباء في أولها أيضًا: '+w[0].next.join('، '));
  await A.evaluate(id=>CLW.again(id),w[0].id);await A.waitForSelector('.wnote');L.ok(/شكل الحرف في موضعه/.test(await A.innerText('#item')),name+': تعليمات المحاولة الثانية عن شكل الحرف');await L.shot(A,'s-'+kind+'-3');
  await A.setInputFiles('#wph',await paper(A,'good',w[0].next));await A.waitForSelector('.wimg');await wait(900);await A.click('#send');await sent();
  await inbox();L.ok(/المحاولة ٢/.test(await T.innerText('#wcur'))&&await T.$('#wcur details:has-text("قارن بالمحاولة السابقة")'),name+': المعلم يرى المحاولة الثانية ويقارنها بالأولى');
  for(const i of [0,1])await T.click(`#wcur [data-j="${i}"][data-v="1"]`);await shape(2);await T.click('#wcur [data-end=ok]');await L.tick(T,600);
  await C.until(async()=>(await C.docs('work')).filter(d=>d.name.includes('/'+sid+'_')&&d.fields.task.stringValue===task).some(d=>d.fields.st.stringValue==='ok'));
  await A.reload();await A.waitForFunction(k=>CLW.list(MS.db().students[0].id).some(w=>w.task===k&&w.st==='ok'),task);w=await mine(A,task);L.ok(w.length===2&&w[0].st==='back'&&w[1].st==='ok',name+': اعتُمدت الثانية وبقيت الأولى')}
 const E=[...A.errs,...T.errs].filter(e=>!/RPC_ERROR/.test(e));L.ok(!E.length,'لا أخطاء برمجية '+E.join(' | ').slice(0,300));
 await L.done(b)})().catch(e=>{console.log('فشل ',e.message.slice(0,500));process.exit(1)});
