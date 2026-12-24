// أدوات مشتركة لاختبارات المتصفح
const {chromium,devices}=require('playwright');
exports.B=process.env.BASE||'http://localhost:8123/';
exports.ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
exports.launch=wav=>chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream',...(wav?['--use-file-for-fake-audio-capture='+wav]:[]),'--autoplay-policy=no-user-gesture-required']});
exports.page=async(b,o={})=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:1280,height:900},...o});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load|ERR_/.test(m.text())&&p.errs.push(m.text().slice(0,200)));p.ctx=c;return p};
exports.login=async(p,tab,code,pin,url='')=>{await p.goto(exports.B+url);await p.click(`[data-lt=${tab}]`);if(code!=null&&await p.$('#lcode'))await p.fill('#lcode',code);await p.fill('#lpin',pin);await p.click('#lf button[type=submit]')};
exports.write=async(p,kind='line')=>{const r=await (await p.$('#wcv,#dcv')).boundingBox();const m=async L=>{await p.mouse.move(r.x+L[0][0]*r.width,r.y+L[0][1]*r.height);await p.mouse.down();for(const q of L.slice(1))await p.mouse.move(r.x+q[0]*r.width,r.y+q[1]*r.height,{steps:6});await p.mouse.up()};
 if(kind==='dots')for(const x of[.2,.5,.8])await m([[x,.5],[x+.002,.5]]);else{await m([[.75,.45],[.72,.66],[.5,.68],[.3,.66],[.27,.45]]);await m([[.5,.85],[.503,.85]])}};
exports.phone=devices['Pixel 7'];
