/* حسابات مصنوعة على خادم Firebase المحلي: صف فيه طالبان ومعلمه. لا يعمل شيء هنا على المشروع الحقيقي. */
const J=(u,o={})=>fetch(u,{...o,headers:{'content-type':'application/json',authorization:'Bearer owner'}}).then(r=>r.json());
const FS='http://127.0.0.1:8080/v1/projects/demo-aqra/databases/(default)/documents/';
exports.docs=async n=>(await J(FS+n+'?pageSize=300')).documents||[];
exports.doc=p=>J(FS+p);
exports.ms=async sid=>JSON.parse((await exports.doc('students/'+sid)).fields?.f?.mapValue?.fields?.ms?.stringValue||'null');
exports.class=async(b,L)=>{
 await J('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-aqra/accounts',{method:'POST',body:JSON.stringify({localId:'admin-uid-1',email:'main@school.example',password:'main-pass-1'})});
 const M=await L.page(b,L.desk);M.setDefaultTimeout(15000);const K='ت'+Date.now()%1000000+process.pid%100;
 await L.login(M,'teacher','main@school.example','main-pass-1');await M.waitForSelector('#cbf',{state:'attached'});await M.click('summary:has-text("إضافة طلاب")');await M.fill('#bl',`ليلى، ${K}\nسالم، ${K}`);await M.check('#cok');await M.click('#cbf button[type=submit]');await M.waitForSelector('#bcp');
 const R=await M.$$eval('#dlg tbody tr',r=>r.map(x=>[...x.children].map(c=>c.textContent)));await M.click('#dlgClose');
 await M.click('[data-t=settings]');await M.waitForFunction(()=>document.querySelector('#cts')?.next);await M.check(`#ctf input[value="${K}"]`);await M.click('#ctf button');await M.waitForSelector('#dlg b[dir=ltr]');
 const t=[await M.textContent('#dlg p b'),await M.textContent('#dlg b[dir=ltr]')];await M.context().close();
 return {s:R.map(r=>({code:r[2],pin:r[3],sid:'s'+r[2]})),t}};
/* يدخل الطالب من جهاز جديد */
exports.enter=async(b,L,s,o)=>{const p=await L.page(b,o||L.phone);p.setDefaultTimeout(15000);await L.login(p,'student',s.code,s.pin);await p.waitForSelector('#cnm');await p.click('#dlgClose');return p};
/* يطلب من الصفحة إرسال ما عندها الآن، بدل انتظار الموعد (كل 90 ثانية) */
exports.send=async p=>{await p.evaluate(()=>window.dispatchEvent(new Event('online')));await p.waitForFunction(()=>document.querySelector('#cchip')?.dataset.s==='ok')};
exports.until=async(f,ms=12000)=>{for(const t=Date.now();Date.now()-t<ms;){const x=await f();if(x)return x;await new Promise(r=>setTimeout(r,300))}return null};
