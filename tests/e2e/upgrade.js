/* الترقية: بيانات طالب عمل على النسخة السابقة تبقى كما هي في النسخة الجديدة.
   OLD=مجلد فيه النسخة السابقة: git worktree add /tmp/oldv <commit> ثم OLD=/tmp/oldv node tests/e2e/upgrade.js */
const L=require('./lib.js'),fs=require('fs'),path=require('path');
(async()=>{const b=await L.launch(),base=await L.up(),p=await L.page(b,L.phone);let old=true;
 const T={js:'text/javascript',html:'text/html',css:'text/css'};
 await p.route(base+'**',r=>{if(!old)return r.fallback();let u=decodeURIComponent(new URL(r.request().url()).pathname);if(u==='/')u='/index.html';const f=path.join(process.env.OLD,u);return fs.existsSync(f)?r.fulfill({path:f,contentType:T[f.split('.').pop()]}):r.abort()});
 await L.login(p,'student','101','1111');await L.tick(p,800);const ver=()=>p.evaluate(()=>document.querySelector('script[src*="daily.js"]').src.split('v=')[1]||''),v0=await ver();
 /* أول خطوة في درس اليوم، ثم سجل تقدم أطول */
 const go=await p.$('.drun, [data-dl], .dgo, .dcard .btn');if(go)await go.click();await L.tick(p,800);
 await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('aqra_v1')),s=d.students.find(x=>x.id==='s101');
  d.students.push({...s,id:'x900',code:'900',pin:'9009',name:'طالب نسخة سابقة',place:{ts:Date.now()-5*864e5,profile:'يقرأ الكلمات',reason:'',sec:{A:{s:4,m:4},B:{s:1,m:4},C:{s:4,m:4},D:{s:2,m:2},E:{s:1,m:2}}},errs:{'حروف المد':3},d:null});localStorage.setItem('aqra_v1',JSON.stringify(d))});
 const A=await L.db(p);p.on('pageerror',e=>console.log((old?'قديم ':'جديد ')+e.stack.slice(0,400)));L.ok(!p.errs.length,'النسخة السابقة بلا أخطاء '+p.errs.join());p.errs.length=0;old=false;await p.reload();await L.tick(p,1200);const v1=await ver();L.ok(v0!==v1,`فتحنا النسخة الجديدة ${v1} على جهاز فيه السابقة ${v0}`);
 const B=await L.db(p),strip=o=>{const {ms,...r}=o;return JSON.stringify(r)};
 const diff=A.students.filter(s=>{const t=B.students.find(x=>x.id===s.id);return !t||['name','code','pin','lv','place','d','errs','streak','stars','badges','ex','cards'].some(k=>JSON.stringify(s[k])!==JSON.stringify(t[k]))}).map(s=>s.id);
 L.ok(!diff.length,'بيانات '+A.students.length+' طلاب بقيت كما كانت '+diff.join());
 const lost=['log','reviews','works','posts'].filter(k=>Array.isArray(A[k])&&(B[k]||[]).length<A[k].length);L.ok(!lost.length,'السجل والأعمال لم تنقص '+lost.join());
 await L.out(p);await L.login(p,'student','900','9009');await L.tick(p,800);
 const n=await p.evaluate(()=>{const s=MS.db().students.find(x=>x.id==='x900');return {n:MS.core.next(s),har:MS.core.status(s,'har').st,certs:MS.core.SK.filter(k=>MS.core.cert(s,k.id).ready).length,ev:Object.keys(s.ms.ev)}});
 L.ok(['verify','lesson'].includes(n.n.act)&&n.har==='need'&&!n.certs,'طالب من النسخة السابقة: لا يعيد السبر، وخطوته من أدلته القديمة: '+n.n.act+' '+n.n.sk+'. لا شهادة من بيانات قديمة');
 await L.shot(p,'u1-upgrade');L.ok(!p.errs.length,'لا أخطاء برمجية '+p.errs.join(' | '));await L.done(b)})().catch(e=>{console.error(e);process.exit(1)});
