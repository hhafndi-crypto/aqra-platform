// حسابات مركزية على خادم محلي: طالب بهاتف ← معلم بحاسوب ← طالب، وانقطاع وعزل
const {B,ok,launch,page,login,write,phone}=require('./lib');const fs=require('fs');const J=(u,o={})=>fetch(u,{...o,headers:{'content-type':'application/json',authorization:'Bearer owner'}}).then(r=>r.json());
const docs=async n=>(await J('http://127.0.0.1:8080/v1/projects/demo-aqra/databases/(default)/documents/'+n+'?pageSize=300')).documents||[];
const K='ت'+Date.now()%100000;(async()=>{
await J('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-aqra/accounts',{method:'POST',body:JSON.stringify({localId:'admin-uid-1',email:'main@school.example',password:'main-pass-1'})});
const b=await launch('/tmp/voice.wav'),M=await page(b);M.setDefaultTimeout(9000);
await login(M,'teacher','main@school.example','main-pass-1');await M.waitForSelector('#cbf',{state:'attached'});await M.click('summary:has-text("إضافة طلاب")');await M.fill('#bl',`ليلى، ${K}أ\nسالم، ${K}أ\nمريم، ${K}ب`);await M.check('#cok');await M.click('#cbf button[type=submit]');await M.waitForSelector('#bcp');
const R=await M.$$eval('#dlg tbody tr',r=>r.map(x=>[...x.children].map(c=>c.textContent)));await M.click('#dlgClose');const [c1,p1]=[R[0][2],R[0][3]],[c2,p2]=[R[1][2],R[1][3]],sid='s'+c1;
const mkT=async k=>{await M.click('[data-t=settings]');await M.waitForFunction(()=>document.querySelector('#cts')?.next);await M.check(`#ctf input[value="${K}${k}"]`);await M.click('#ctf button');await M.waitForSelector('#dlg b[dir=ltr]');const r=[await M.textContent('#dlg p b'),await M.textContent('#dlg b[dir=ltr]')];await M.click('#dlgClose');return r};
const t1=await mkT('أ');await M.waitForTimeout(600);const t2=await mkT('ب');
await M.click('[data-t=class]');await M.click(`tr [data-open=${sid}]`);await M.click('#cpp');await M.waitForSelector('#dlg b[dir=ltr]');const pp=await M.textContent('#dlg b[dir=ltr]');await M.click('#dlgClose');
fs.writeFileSync('acc.json',JSON.stringify({c1,p1,c2,p2,t1,t2,pp,sid}));
const A=await page(b,{...phone,permissions:['microphone']});A.setDefaultTimeout(9000);await login(A,'student',c1,p1);await A.waitForSelector('#cnm');await A.fill('#cnmi','ليلى');await A.click('#cnm button');
const HW={type:'hw',q:'اكتب الكلمات. ضع نقطة الباء في مكانها.',words:['بَحْر','جَبَل','كِتَاب'],skill:'hw_ba',task:'t1',crit:[]};
const draw=async()=>{await A.click('#wsc');for(let i=0;i<3;i++){await write(A);await A.click('#wnx')}await A.waitForSelector('#send')};
// انقطاع أثناء الإرسال
await A.evaluate(it=>CLW.task(it),HW);await draw();await A.ctx.setOffline(true);await A.click('#send');await A.waitForSelector('#wexp');await A.waitForTimeout(700);
ok(/بانتظار الاتصال/.test(await A.textContent('#item')),'offline: «بانتظار الاتصال»');ok(!/وصل إلى/.test(await A.textContent('#item')),'offline: no receipt');await A.screenshot({path:'e1-offline.png'});ok((await docs('work')).every(d=>!d.name.includes(sid+'_')),'nothing on the server yet');
await A.ctx.setOffline(false);await A.waitForFunction(()=>/وصل إلى صندوق المعلم/.test(document.querySelector('#item').textContent),{timeout:20000});ok(true,'back online: sent by itself');await A.screenshot({path:'e2-sent.png'});
let w=(await docs('work')).filter(d=>d.name.includes(sid+'_'));ok(w.length===1,'one sample on the server');const md=(await docs('media')).find(d=>d.name.endsWith(w[0].name.split('/').pop()));ok(md,'its file is on the server, bytes '+Math.round(md.fields.b.bytesValue.length*.75));
// تسجيل
await A.evaluate(()=>CLW.task({type:'voice',q:'اقرأ الكلمات بصوت واضح.',words:['سَمَاء','كِتَاب'],skill:'rd_word',task:'t2',mute:true,crit:[],secs:20}));
ok(!await A.$('#wtg .w'),'target words are not tappable');await A.click('#wtry');await A.waitForFunction(()=>/الميكروفون يعمل/.test(document.querySelector('#wmsg').textContent),{timeout:9000});ok(await A.isDisabled('#send'),'mic trial is not sendable');
await A.click('#wrec');await A.waitForTimeout(3000);await A.click('#wrec');await A.waitForSelector('#wau:not([hidden])');ok(await A.isDisabled('#send'),'send is closed before listening');await A.evaluate(()=>document.querySelector('#wa').play());await A.waitForFunction(()=>!document.querySelector('#send').disabled);await A.screenshot({path:'e3-voice.png'});await A.dblclick('#send');await A.waitForFunction(()=>/وصل إلى صندوق المعلم/.test(document.querySelector('#item').textContent),{timeout:20000});ok(true,'voice sent');
// إغلاق الصفحة في منتصف الرفع
await A.evaluate(it=>CLW.task({...it,task:'t3'}),HW);await draw();await A.ctx.setOffline(true);await A.click('#send');await A.waitForSelector('#wexp');await A.waitForTimeout(500);await A.ctx.setOffline(false);await A.goto('about:blank');await A.goto(B);await A.waitForSelector('.dh, #ps',{timeout:15000});await A.waitForTimeout(3500);
w=(await docs('work')).filter(d=>d.name.includes(sid+'_'));ok(w.length===3,'closed the page before sending, reopened: arrives, no copies ('+w.length+')');
// المعلم
const T=await page(b);T.setDefaultTimeout(9000);await login(T,'teacher',...t1);await T.waitForSelector('.wdash');await T.waitForTimeout(2000);await T.click('[data-t=review]');await T.waitForSelector('.wq button');ok((await T.$$('.wq button')).length===3,'teacher inbox has 3');
await T.reload();await T.waitForSelector('.tabs');await T.click('[data-t=review]');await T.waitForSelector('#wcur .wmed img, #wcur .wmed audio');ok(true,'still there after refresh');
const open=async t=>{await T.click(`.wq button:has-text("${t}")`);await T.waitForTimeout(300)};
await open('قراءة كلمات');await T.waitForSelector('#wcur audio');const au=await T.evaluate(async()=>{const a=document.querySelector('#wcur audio');await a.play();await new Promise(r=>setTimeout(r,900));const b=await (await fetch(a.src)).arrayBuffer(),d=await new AudioContext().decodeAudioData(b),c=d.getChannelData(0);let p=0;for(const v of c)p=Math.max(p,Math.abs(v));return {t:a.currentTime,p,d:d.duration}});ok(au.t>.3&&au.p>.05,'recording plays with sound at the teacher '+JSON.stringify(au));await T.screenshot({path:'e4-teacher-voice.png',fullPage:true});
await T.click('[data-j="0"][data-v="1"]');await T.click('[data-j="1"][data-v="1"]');await T.click('[data-end=ok]');await T.waitForTimeout(800);
await open('نقطة الباء');await T.waitForSelector('#wcur .wmed img');await T.click('#wcur .wmed img');await T.waitForSelector('.wzoom img');ok(true,'opens large');await T.click('#dlgClose');
await T.click('[data-j="0"][data-v="1"]');await T.click('[data-j="1"][data-v="0"]');await T.click('[data-j="2"][data-v="1"]');await T.click('#wtips button');await T.screenshot({path:'e5-teacher-hw.png',fullPage:true});await T.click('[data-end=back]');await T.waitForTimeout(1500);
// الطالب
await A.goto(B);await A.waitForSelector('.dh, #ps');await A.waitForTimeout(3000);const h=await A.evaluate(()=>CLW.home?1:0);await A.evaluate(()=>document.querySelector('#app')&&CLW.list);await A.evaluate(()=>{});
const L=await A.evaluate(s=>CLW.list(s).map(w=>[w.skill,w.st,w.rv?.note,w.rv?.next]),sid);console.log(JSON.stringify(L));ok(L.some(x=>x[0]==='hw_ba'&&x[1]==='back'&&x[3].length===1),'student got the note and one new word');ok(L.some(x=>x[0]==='rd_word'&&x[1]==='ok'),'student got the approval');
const rid=await A.evaluate(s=>CLW.list(s).find(w=>w.st==='back').id,sid);await A.evaluate(id=>CLW.again(id),rid);await A.waitForSelector('.wnote');await A.screenshot({path:'e6-retry.png'});await A.click('#wsc');await write(A);await A.click('#wnx');await A.click('#send');await A.waitForFunction(()=>/وصل إلى صندوق المعلم/.test(document.querySelector('#item').textContent),{timeout:20000});await A.click('#next');await A.waitForSelector('.wcard');await A.waitForTimeout(800);await A.screenshot({path:'e7-works.png',fullPage:true});ok((await A.$$('.wcard')).length===4,'earlier attempts kept');
await T.click('#wref');await T.waitForTimeout(1500);ok(/المحاولة ٢/.test(await T.textContent('#tv'))||(await T.$$('.wq button')).length===2,'second attempt reached the teacher');
// العزل
const X=await page(b);X.setDefaultTimeout(9000);await login(X,'teacher',...t2);await X.waitForSelector('.wdash');await X.waitForTimeout(1500);await X.click('[data-t=review]');await X.waitForTimeout(500);ok(!await X.$('.wq button'),'other teacher sees nothing');
const deny=await X.evaluate(async id=>{const u=await CLW.media(id).catch(e=>e.code);return String(u)},w[0].name.split('/').pop());ok(/permission/.test(deny),'other teacher cannot open the file: '+deny);
const P=await page(b);P.setDefaultTimeout(9000);await login(P,'parent','P'+c1,pp);await P.waitForSelector('.wcard');await P.waitForTimeout(1500);ok(await P.$('.wcard img, .wcard audio'),'parent opens own child work');await P.screenshot({path:'e8-parent.png',fullPage:true});
// جهاز مشترك
await A.click('[data-a=more]');await A.click('[data-a=out]');await A.waitForSelector('#lf');const left=await A.evaluate(()=>new Promise(r=>{const q=indexedDB.open('aqra-work');q.onsuccess=()=>{const g=q.result.transaction('m').objectStore('m').getAllKeys();g.onsuccess=()=>r(g.result)}}));ok(!left.length,'no files left after logout: '+left);
await login(A,'student',c2,p2);await A.waitForSelector('#cnm');await A.click('#dlgClose');ok((await A.evaluate(s=>CLW.list(s).length,sid))===0,'second student on the same phone sees nothing of the first');
for(const [n,p] of Object.entries({M,A,T,X,P}))if(p.errs.length)console.log(n,p.errs);ok(![M,A,T,X,P].some(p=>p.errs.some(e=>!/permission|INTERNET|offline/i.test(e))),'no page errors');await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)})
