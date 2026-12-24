// وضع الجهاز الواحد: 101 يكتب ويسجل، ومعلم التجربة يراجع، ثم يعود إلى الطالب
const {B,ok,launch,page,login,write}=require('./lib');(async()=>{const b=await launch(),p=await page(b);
await login(p,'student','101','1111');await p.waitForSelector('.dh');ok(/تجربة/.test(await p.textContent('.wmode')),'mode chip for demo student');
const run=it=>p.evaluate(it=>{window.CLW_T=it},it);
await p.evaluate(()=>{});
// نفتح شاشة الخط من خلال وظيفة أعد المحاولة: نضيف عملًا معادًا
await p.evaluate(()=>{const d=JSON.parse(localStorage.aqra_v1);d.works=[{id:'s101_seed',sid:'s101',cls:d.students[0].cls,k:'hw',task:'t-ba',skill:'hw_ba',n:1,prev:'',t:Date.now()-6e5,q:'اكتب الكلمات. ضع نقطة الباء في مكانها.',words:['بَحْر','جَبَل','كِتَاب'],crit:[],info:{},st:'back',rv:{words:[{w:'جَبَل',ok:false}],crit:[],note:'ضع نقطة واحدة تحت الباء.',next:['حَبْل'],at:Date.now()},up:'local'}];localStorage.aqra_v1=JSON.stringify(d)});
await p.reload();await p.waitForSelector('[data-again]');await p.click('[data-again]');await p.waitForSelector('#wsc');await p.click('#wsc');
await p.click('#wnx');ok(await p.$('#wmsg .bad'),'empty page is not accepted');await write(p,'dots');await p.click('#wnx');ok(await p.$('#wmsg .bad'),'scattered dots alone: asks to write');await p.click('#wcl');await write(p);
await p.reload();await p.waitForTimeout(500);console.log('after reload view:',(await p.textContent('#app')).slice(0,60));
await p.evaluate(()=>window.CLW.again('s101_seed'));await p.waitForSelector('#wres');ok(true,'draft offered after reload');await p.click('#wres');await p.waitForSelector('#wcv');await p.click('#wnx');await p.waitForSelector('#send');
await p.dblclick('#send');await p.waitForSelector('#wexp');ok(/محفوظ على هذا الجهاز/.test(await p.textContent('#item,#app')),'local state shown honestly');
const n=await p.evaluate(()=>JSON.parse(localStorage.aqra_v1).works.length);ok(n===2,'double tap makes one sample ('+n+')');
await p.click('#next');await p.waitForSelector('.wcard');await p.screenshot({path:'w-student.png',fullPage:true});
ok(await p.$('.wmed img'),'student sees own picture');
await p.click('[data-a=more]');await p.click('[data-a=out]');await login(p,'teacher',null,'1234');await p.waitForSelector('.wdash');await p.screenshot({path:'w-dash.png',fullPage:true});
await p.click('[data-inbox]');await p.waitForSelector('#wcur .wmed img');ok(true,'trial teacher sees the sample');await p.screenshot({path:'w-inbox.png',fullPage:true});
await p.click('[data-end=ok]');ok(/احكم على كل كلمة/.test(await p.textContent('#werr')),'no approval without a judgement');
await p.click('[data-j="0"][data-v="0"]');await p.click('#wtips button');await p.click('[data-end=back]');await p.waitForTimeout(300);
const w=await p.evaluate(()=>JSON.parse(localStorage.aqra_v1).works.at(-1));ok(w.st==='back'&&w.rv.next.length===1&&w.rv.next[0]!=='حَبْل','returned with a new word in the same place: '+w.rv.next);
await p.click('[data-a=out]');await login(p,'student','101','1111');await p.waitForSelector('[data-again]');ok(/تحت الباء/.test(await p.textContent('.dnote')),'student sees the note');
console.log('errs',p.errs);ok(!p.errs.length,'no page errors');await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
