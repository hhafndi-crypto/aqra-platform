const {chromium}=require('playwright');const fs=require('fs');const A='http://127.0.0.1:9099',PRJ='demo-aqra';
const J=(u,o={})=>fetch(u,{...o,headers:{'content-type':'application/json',authorization:'Bearer owner'}}).then(r=>r.json());
const docs=n=>J(`http://127.0.0.1:8080/v1/projects/${PRJ}/databases/(default)/documents/${n}`);
const K='صف'+Date.now()%100000;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{
 const a=await J(`${A}/identitytoolkit.googleapis.com/v1/projects/${PRJ}/accounts`,{method:'POST',body:JSON.stringify({localId:'admin-uid-1',email:'main@school.example',password:'main-pass-1'})});
 console.log('admin',a.localId||JSON.stringify(a).slice(0,150));
 const br=await chromium.launch();
 const mk=async n=>{const c=await br.newContext({acceptDownloads:true,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(8000);
  p.on('pageerror',e=>{console.log(n,'PAGEERR',e.message.slice(0,300));process.exitCode=1});
  p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/404|ERR_|preload/.test(m.text()))console.log(n,m.type(),m.text().slice(0,300))});
  await p.goto('http://localhost:8123/');return p};
 const login=async(p,tab,code,pin,stay)=>{await p.click(`[data-lt=${tab}]`);await p.fill('#lcode',code);await p.fill('#lpin',pin);if(stay)await p.check('#lstay');await p.click('#lf button[type=submit]')};
 const refused=p=>p.waitForFunction(()=>/غير صحيحة/.test(document.querySelector('#lerr')?.textContent));
 const T=await mk('T');
 await login(T,'teacher','main@school.example','bad-pass');await refused(T);ok(true,'wrong password refused');
 await login(T,'teacher','main@school.example','main-pass-1',true);await T.waitForSelector('#cbf',{state:'attached'});ok(true,'admin in');
 await T.click('summary:has-text("إضافة طلاب")');await T.fill('#bl',`اختبار أول، ${K}أ\nاختبار ثان، ${K}أ\nاختبار ثالث، ${K}ب`);await T.check('#cok');await T.click('#cbf button[type=submit]');
 await T.waitForSelector('#bcp');const rows=await T.$$eval('#dlg tbody tr',r=>r.map(x=>[...x.children].map(c=>c.textContent)));
 ok(rows.length===3&&/^\d{6}$/.test(rows[0][3]),'3 accounts made: '+rows.map(r=>r[2]));const code=rows[0][2],sid='s'+code;
 await T.click('#dlgClose');
 await T.click('[data-t=settings]');await T.waitForFunction(()=>document.querySelector('#cts')?.next);await T.check(`#ctf input[value="${K}أ"]`);await T.click('#ctf button');await T.waitForSelector('#dlg b[dir=ltr]');
 const tcode=await T.textContent('#dlg p b'),tpw=await T.textContent('#dlg b[dir=ltr]');await T.click('#dlgClose');
 await T.click('[data-t=class]');await T.click(`tr [data-open=${sid}]`);await T.click('#cpp');await T.waitForSelector('#dlg b[dir=ltr]');const ppw=await T.textContent('#dlg b[dir=ltr]');await T.click('#dlgClose');
 const A1=await mk('A1');await login(A1,'student',code,rows[0][3]);await A1.waitForSelector('#cnm');await A1.fill('#cnmi','نور');await A1.click('#cnm button');
 ok(await A1.$('.cchip'),'save status shown');
 let n=0;for(;n<90;n++){const v=await A1.evaluate(()=>{
   const t=document.querySelector('#app textarea');if(t&&!t.value){t.value='هذا نص قصير كتبه الطالب عن المدرسة والأصدقاء كل يوم.';t.dispatchEvent(new Event('input',{bubbles:true}))}
   const inp=document.querySelector('#app input[type=text]');if(inp&&!inp.value){inp.value='كتب';inp.dispatchEvent(new Event('input',{bubbles:true}))}
   if(document.querySelector('#dstart'))return 'home';
   const all=[...document.querySelectorAll('#app button')].filter(b=>b.offsetParent&&!b.disabled),plain=b=>b.textContent.trim().replace(/[\u064B-\u0652]/g,'');
   const go=all.find(b=>/^(ابدأ|التالي|تحقق|أرسل|إلى|أكمل|انتقل|تخط|هيا|لاحقا)/.test(plain(b))),o=all.find(b=>b.classList.contains('opt'));
   const b=(window.__l===1&&go)||o||go;window.__l=b===o?1:0;if(!b)return 'stuck:'+all.map(plain).join('|').slice(0,300);b.click();return ''});
  if(v==='home')break;if(v.startsWith('stuck')){console.log(v);break}await A1.waitForTimeout(120)}
 ok(await A1.$('#dstart'),'placement finished after '+n+' clicks');
 await A1.click('#tools [data-a=out]');await A1.waitForSelector('#lf');
 const left=await A1.evaluate(()=>Object.keys(localStorage));ok(!left.some(k=>/^aqra_[cn]_/.test(k)),'nothing of the student left on device: '+left);
 const d1=JSON.stringify([await docs('students'),await docs('rec'),await docs('users'),await docs('shared')]);
 ok(!/اختبار أول|اختبار ثان|نور/.test(d1),'no names on server');ok(d1.includes(sid+'_')&&/"place"/.test(d1),'progress on server');ok(!d1.includes(rows[0][3]),'no password on server');
 const B1=await mk('B1');await login(B1,'student',code,rows[0][3]);await B1.waitForSelector('#dstart',{state:'attached'});ok(true,'second device continues after placement');
 await B1.evaluate(()=>document.querySelector('#cnm')&&document.querySelector('#dlgClose').click());
 await T.click('[data-t=class]');await T.click('#cref');await T.waitForTimeout(1500);const row=await T.textContent(`tr:has([data-open=${sid}])`);ok(/اختبار أول/.test(row),'teacher row: '+row.replace(/\s+/g,' ').slice(0,150));
 await T.screenshot({path:'t-class.png',fullPage:true});
 await T.click(`tr [data-open=${sid}]`);await T.selectOption('[data-lv=read]','5');await T.waitForTimeout(4500);await T.screenshot({path:'t-student.png',fullPage:true});
 ok(/\\"read\\":5/.test(JSON.stringify(await docs('students/'+sid))),'level change reached server');
 await B1.reload();await B1.waitForSelector('#dstart',{state:'attached'});ok(true,'student session survives reload');
 const T2=await mk('T2');await login(T2,'teacher',tcode,tpw);await T2.waitForSelector('#csv');
 const rs=await T2.$$eval('[data-open]',b=>[...new Set(b.map(x=>x.dataset.open))]);ok(rs.length===2&&!rs.includes('s'+rows[2][2]),'teacher sees own class only: '+rs);ok(!await T2.$('#cbf'),'teacher has no add form');
 await T2.click('[data-t=review]');await T2.waitForTimeout(1500);const q0=await T2.$$('.wq button');console.log('works waiting: '+q0.length+' (this student skips writing; accounts2.mjs and samples.js test marking)');
 if(q0.length){const cs=await T2.$$eval('#wcur [data-c]',b=>[...new Set(b.map(x=>x.dataset.c))]);for(const c of cs)await T2.click(`#wcur [data-c="${c}"][data-v="1"]`);for(const j of await T2.$$('#wcur [data-j][data-v="1"]'))await j.click();await T2.fill('[data-note]','أحسنت، أضف مثالًا.');await T2.click('[data-end=back]');await T2.waitForTimeout(4500);await B1.reload();await B1.waitForTimeout(3500);ok(/أضف مثال/.test(await B1.textContent('#app')),'student sees the comment')}
 for(const t of ['student','lessons','map','settings','daily','naskh']){await T2.click(`[data-t=${t}]`);await T2.waitForTimeout(200)}
 const P=await mk('P');await login(P,'parent','P'+code,ppw);await P.waitForFunction(()=>!document.querySelector('#lf'));ok(true,'parent in');
 await T.click('[data-t=class]');await T.click(`tr [data-open=s${rows[1][2]}]`);await T.click('#cnp');await T.waitForSelector('#dlg b[dir=ltr]');const np=await T.textContent('#dlg b[dir=ltr]');await T.click('#dlgClose');
 const C1=await mk('C1');await login(C1,'student',rows[1][2],rows[1][3]);await refused(C1);ok(true,'old password refused after reset');
 await login(C1,'student',rows[1][2],np);await C1.waitForSelector('#cnm');ok(true,'new password works');
 await T.click('[data-t=settings]');const [dl]=await Promise.all([T.waitForEvent('download'),T.click('#cbk')]);await dl.saveAs('bk.json');const bk=JSON.parse(fs.readFileSync('bk.json'));ok(bk.db.students.length>=3&&bk.db.log.length>0,'backup has data');
 await T.screenshot({path:'t-settings.png',fullPage:true});
 await T.setInputFiles('#dxi','bk.json');await T.click('#dxy');await T.waitForFunction(()=>/استُرجع تقدّم/.test(document.querySelector('#toast')?.textContent));ok(true,'restore ran');
 await T.reload();await T.waitForSelector('.tabs');ok(true,'teacher resumes after reload');
 await T.click('#tools [data-a=out]');await T.waitForSelector('#lf');
 await T.click('[data-lt=teacher]');await T.fill('#lpin','1234');await T.click('#lf button[type=submit]');await T.waitForSelector('#gbar');ok(await T.$('[data-open=s101]'),'trial teacher 1234 still works');
 await br.close()})().catch(e=>{console.log('ERR',e.message.slice(0,700));process.exit(1)});
