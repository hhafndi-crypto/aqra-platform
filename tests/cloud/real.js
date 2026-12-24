/* المشروع الحقيقي من الموقع الحي، بحسابات تجربة أنشأها المعلم الرئيسي لهذا الغرض. كلمات السر في البيئة وحدها:
   S1=رمز:سر  S2=رمز:سر  T=رمز:سر  WAV=ملف  node tests/cloud/real.js
   يكتب في حسابات التجربة هذه وحدها. */
const L=require('../e2e/lib.js'),wait=ms=>new Promise(r=>setTimeout(r,ms)),S=process.env.LIVE||'https://hhafndi-crypto.github.io/aqra-platform/';
const [s1,s2,t]=['S1','S2','T'].map(k=>{const v=process.env[k]||'',i=v.indexOf(':');return [v.slice(0,i),v.slice(i+1)]});
(async()=>{const b=await L.launch(process.env.WAV),run='r'+Date.now().toString(36),now=()=>new Date().toISOString();
 const enter=async(o,tab,[code,pin])=>{const p=await L.page(b,o,now());p.setDefaultTimeout(20000);await p.goto(S+'?cloud=1');await p.click(`[data-lt=${tab}]`);await p.fill('#lcode',code);await p.fill('#lpin',pin);await p.click('#lf button[type=submit]');await p.waitForSelector(tab==='teacher'?'.wdash':'#cchip');await wait(800);if(await p.$('#dlg[open] #cnm'))await p.click('#dlgClose');return p};
 const A=await enter({...L.phone,permissions:['microphone']},'student',s1);L.ok(true,'الطالب الأول دخل من هاتف محاكى');const sid=await A.evaluate(()=>MS.db().students[0].id);
 if(await A.$('#ps')){await L.place(A);L.ok(await A.evaluate(()=>!!MS.db().students[0].place),'أنهى اختبار الفرز')}
 const mine=p=>p.evaluate(k=>CLW.list(MS.db().students[0].id).filter(w=>w.task.startsWith(k)).map(w=>({id:w.id,task:w.task,n:w.n,st:w.st,next:w.rv?.next,note:w.rv?.note})),run),sent=()=>A.waitForFunction(()=>/وصل إلى صندوق المعلم/.test(document.querySelector('#item').textContent));
 const draw=async n=>{await A.click('#wsc');for(let i=0;i<n;i++){const r=await (await A.waitForSelector('#wcv')).boundingBox();for(const q of [[[.75,.45],[.72,.66],[.5,.68],[.3,.66],[.27,.45]],[[.5,.85],[.503,.85]]]){await A.mouse.move(r.x+q[0][0]*r.width,r.y+q[0][1]*r.height);await A.mouse.down();for(const z of q.slice(1))await A.mouse.move(r.x+z[0]*r.width,r.y+z[1]*r.height,{steps:6});await A.mouse.up()}await A.click('#wnx');await L.tick(A,200)}await A.waitForSelector('#send');await A.click('#send')};
 await A.evaluate(k=>CLW.task({type:'hw',q:'اكتب الكلمات. ضع نقطة الباء في مكانها.',words:['بَحْر','جَبَل'],skill:'hw_ba',task:k+'-hw',crit:[]}),run);await draw(2);await sent();L.ok(true,'وصلت عينة الخط إلى المشروع الحقيقي');await L.shot(A,'real-1-sent');
 await A.evaluate(k=>CLW.task({type:'voice',q:'اقرأ الكلمات.',words:['سَمَاء','كِتَاب'],skill:'rd_word',task:k+'-rec',mute:true,crit:[],secs:20}),run);await A.click('#wrec');await wait(3500);await A.click('#wrec');await A.waitForSelector('#wau:not([hidden])');await A.evaluate(()=>document.querySelector('#wa').play());await A.waitForFunction(()=>!document.querySelector('#send').disabled);await A.click('#send');await sent();L.ok(true,'وصل التسجيل');
 /* المعلم */
 const T=await enter(L.desk,'teacher',t);L.ok(await T.evaluate(()=>MS.db().students.length)===2,'المعلم يرى طالبَي صفه وحدهما');await wait(1500);await T.click('[data-t=review]');
 const open=async k=>{const id=await T.evaluate(([u,k])=>CLW.list(u).filter(w=>w.task===k&&w.st==='sent').at(-1)?.id,[sid,run+k]);await T.click(`.wq [data-q="${id}"]`);await L.tick(T,300);return id};
 const rid=await open('-rec');await T.waitForSelector('#wcur audio');const au=await T.evaluate(async()=>{const a=document.querySelector('#wcur audio'),d=await new AudioContext().decodeAudioData(await (await fetch(a.src)).arrayBuffer());let p=0;for(const v of d.getChannelData(0))p=Math.max(p,Math.abs(v));return [p,d.duration]});L.ok(au[0]>.05,`المعلم يفتح التسجيل وفيه صوت (${au[1].toFixed(1)} ث)`);await L.shot(T,'real-2-voice',{fullPage:true});
 for(const i of [0,1])await T.click(`#wcur [data-j="${i}"][data-v="1"]`);await T.click('#wcur [data-end=ok]');await wait(1500);
 const hid=await open('-hw');await T.waitForSelector('#wcur .wmed img');L.ok(await T.evaluate(()=>{const i=document.querySelector('#wcur .wmed img');return i.decode().then(()=>i.naturalWidth>100)}),'المعلم يفتح صورة الخط');await T.click('#wcur [data-j="0"][data-v="1"]');await T.click('#wcur [data-j="1"][data-v="0"]');await T.click('#wtips button');await L.shot(T,'real-3-hw',{fullPage:true});await T.click('#wcur [data-end=back]');await wait(2500);
 /* الطالب */
 await A.reload();await A.waitForFunction(id=>CLW.list(MS.db().students[0].id).some(w=>w.id===id&&w.st==='back'),hid);let w=await mine(A);const x=w.find(y=>y.id===hid);L.ok(x.note&&x.next.length===1,'رجعت الملاحظة وكلمة جديدة: '+x.next);L.ok(w.find(y=>y.id===rid).st==='ok','ورجع اعتماد التسجيل');
 await A.evaluate(id=>CLW.again(id),hid);await A.waitForSelector('.wnote');await L.shot(A,'real-4-retry');await draw(1);await sent();L.ok((await mine(A)).length===3,'أُرسلت المحاولة الثانية، وبقيت الأولى');
 /* العزل */
 const B=await enter(L.phone,'student',s2);await wait(1500);L.ok(await B.evaluate(u=>CLW.list(u).length,sid)===0,'الطالب الثاني لا يرى أعمال الأول');const no=await B.evaluate(id=>CLW.media(id).then(u=>u?'opened':'none',e=>e.code||String(e)),hid);L.ok(/permission/.test(no),'والخادم يرفض أن يفتح ملفه: '+no);
 const anon=(await fetch('https://firestore.googleapis.com/v1/projects/learn-arabic-68bfe/databases/(default)/documents/media/'+hid)).status;L.ok(anon===403,'ومن ليس له حساب يُرفض: '+anon);
 /* جهاز ثانٍ للطالب */
 const D=await enter(L.desk,'student',s1);await wait(1500);L.ok((await mine(D)).length===3&&await D.evaluate(()=>!!MS.db().students[0].place),'الطالب نفسه على جهاز آخر: أعماله الثلاثة وتقدّمه موجودة');
 const E=[A,T,B,D].flatMap(p=>p.errs).filter(e=>!/RPC_ERROR/.test(e));L.ok(!E.length,'لا أخطاء برمجية '+E.join(' | ').slice(0,300));
 await L.done(b)})().catch(e=>{console.log('فشل ',e.message.slice(0,500));process.exit(1)});
