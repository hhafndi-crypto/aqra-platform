/* أدوات اختبارات المتصفح. الخادم داخل الملف نفسه، فلا يلزم تشغيل شيء قبله: node tests/e2e/two-students.js
   الوقت محاكى (page.clock): ننقل ساعة المتصفح أيامًا، ونذكر ذلك في النتائج. */
const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..');
const T={js:'text/javascript',html:'text/html',css:'text/css',mp3:'audio/mpeg',jpg:'image/jpeg',png:'image/png',webmanifest:'application/json'};
let base=process.env.BASE||'',srv=null,fails=0,n=0;
exports.block=new Set(); /* مسارات نعطلها عمدًا */
exports.up=async()=>{if(base)return base;srv=http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(R,u);if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}const z=fs.statSync(f).size,g=/bytes=(\d+)-(\d*)/.exec(q.headers.range||''),h={'content-type':T[f.split('.').pop()]||'application/octet-stream','accept-ranges':'bytes'};
  if(g){const a=+g[1],b=g[2]?+g[2]:z-1;s.writeHead(206,{...h,'content-range':`bytes ${a}-${b}/${z}`,'content-length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(s)}s.writeHead(200,{...h,'content-length':z});fs.createReadStream(f).pipe(s)});
 await new Promise(r=>srv.listen(0,r));return base=`http://localhost:${srv.address().port}/`};
exports.ok=(c,m)=>{n++;if(!c){fails++;process.exitCode=1}console.log((c?'نجح  ':'فشل  ')+m)};
exports.done=async b=>{console.log(`--- ${n-fails} من ${n} نجحت`);await b.close();srv?.close()};
exports.launch=wav=>chromium.launch({...(process.env.BASE&&!/localhost|127\.0/.test(process.env.BASE)&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}),args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream',...(wav?['--use-file-for-fake-audio-capture='+wav]:[]),'--autoplay-policy=no-user-gesture-required']});
exports.phone=devices['Pixel 7'];exports.desk={viewport:{width:1280,height:900},deviceScaleFactor:2};
exports.page=async(b,o={},at='2026-12-25T09:00:00')=>{const c=await b.newContext({serviceWorkers:'block',acceptDownloads:true,...o});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load|ERR_/.test(m.text())&&p.errs.push(m.text().slice(0,300)));
 await p.route('**/*',r=>{const u=decodeURIComponent(r.request().url());if([...exports.block].some(x=>u.includes(x)))return r.abort();return r.continue()});await p.clock.install({time:new Date(at)});p.ctx=c;return p};
exports.login=async(p,tab,code,pin)=>{await p.goto(await exports.up());await p.click(`[data-lt=${tab}]`);if(code!=null&&await p.$('#lcode'))await p.fill('#lcode',code);await p.fill('#lpin',pin);await p.click('#lf button[type=submit]')};
exports.out=async p=>{if(await p.$('#quit'))await p.click('#quit');if(!await p.$('[data-a=out]'))await p.click('[data-a=more]');await p.click('[data-a=out]');await p.waitForSelector('#lf')};
exports.db=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('aqra_v1')));
exports.stu=async(p,id)=>(await exports.db(p)).students.find(s=>s.id===id);
const tick=exports.tick=(p,ms=400)=>p.clock.runFor(ms);
/* يجيب عن بنود جلسة المهارات. wrong(id المهارة، رقم البند) = هل يخطئ؟ */
exports.play=async(p,uid,wrong=()=>false,see=()=>{})=>{const S=[];
 for(let g=0;g<60;g++){if(!await p.$('.drun.ms #item'))break;const st=await p.evaluate(u=>JSON.parse(localStorage.getItem('aqra_ms_'+u)||'null'),uid);if(!st)break;const q=st.Q[st.i],sk=q.id?q.id.split('.')[0]:'';
  const text=(await p.innerText('#item')).replace(/\s+/g,' ');S.push({b:q.b,sk,id:q.id,text});await see(p,q,S.length,st);
  if(!q.id){await p.click('#next');await tick(p);continue}
  const bad=wrong(sk,q,st);
  if(await p.$('.msopts'))await p.click(`.msopts .opt[data-i="${bad?1:0}"]`);
  else if(await p.$('#mt')){const it=await p.evaluate(id=>MS.core.itemOf(id).say,q.id);const w=it.replace(/[\u064B-\u0652\u0670]/g,'');await p.fill('#mt',bad?w.slice(1,-1)+'خ':w)}
  else{const k=await p.$$eval('#pool .tile',e=>e.length),o=[...Array(k).keys()];if(bad)o.reverse();for(const i of o)await p.click(`#pool .tile[data-i="${i}"]`)}
  await p.click('#chk');await tick(p);if(q.b==='g'){S.at(-1).fb=(await p.innerText('#fb')).replace(/\s+/g,' ');await p.click('#next');await tick(p)}}
 return S};
/* سبر البداية: wrong(القسم، رقم البند) */
exports.place=async(p,wrong=()=>false,cap={})=>{await p.click('#ps');const c={};for(let g=0;g<60;g++){await tick(p,500);if(!await p.$('#item'))break;const sec=await p.evaluate(()=>document.querySelector('.stage .on')?.textContent||'');
  if(await p.$('#item .opt')){const i=c[sec]=(c[sec]??-1)+1,A=await p.evaluate(()=>{const r=MS.run(),i=r.screens[r.i].it;return (i.q&&i.q.a!==undefined?i.q.a:i.a)});const right=A;await p.click(`#item .opt[data-i="${wrong(sec,i)?(right===0?1:0):right}"]`);await tick(p,500);continue}
  if(await p.$('#dt')){const i=c[sec]=(c[sec]??-1)+1,w=await p.evaluate(()=>{const r=MS.run();return r.screens[r.i].it.a});await p.fill('#dt',wrong(sec,i)?'بب':w);await p.click('#item .btn.pri');await tick(p,600);continue}
  if(await p.$('#skip')){await p.click('#skip');continue}
  if(await p.$('#next')){const t=await p.innerText('#item');cap.end=t;await p.click('#next');if(/خُطَّتُكَ|جَاهِزَةٌ/.test(t))break;continue}
  break}
 return c};
exports.shot=(p,f,o={})=>p.screenshot({path:(process.env.SHOTS||'/tmp/shots')+'/'+f+'.png',...o});
