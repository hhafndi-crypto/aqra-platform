/* يحمّل ملفات المحتوى كما يحمّلها المتصفح، لتعمل الاختبارات على المحتوى الحقيقي لا على نسخة منه. */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..')+'/',c=vm.createContext({window:{},console});
const src=f=>fs.readFileSync(R+f,'utf8').replace(/^(const|let) /gm,'var ');
for(const f of ['bank-questions.js','flubank-data.js','lesson-audio.js','bashir-audio.js','daily-data.js','mastery-data.js'])vm.runInContext(src(f),c,{filename:f});
const line=fs.readFileSync(R+'index.html','utf8').split('\n').find(x=>x.startsWith('const BUILTIN_AUDIO='));vm.runInContext(line.replace('const ','var '),c);
const A={...c.LESSON_AUDIO,...c.BUILTIN_AUDIO,...c.BASHIR_AUDIO},key=t=>String(t).replace(/[«»"،,.؟?!:]/g,'').trim();
/* عشوائية ثابتة: النتيجة نفسها في كل تشغيل */
const rng=n=>()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const {MSCore}=require('../mastery.js');
const samples={};
const core=(o={})=>MSCore({skills:c.MSK,probe:c.MS_PROBE,bankQ:c.BANK_Q,texts:c.FLU_BANK,words:c.DAILY.map((L,i)=>[i+1,L.days.flatMap(d=>d.w||[]).map(w=>({w:w[0].replace(/^=/,''),mean:w[1]}))]),clip:(i,p)=>`§${i}:${p}`,hasAudio:t=>key(t) in A,samples:(sid,sk)=>(samples[sid]||[]).filter(x=>x.skill===sk),random:rng(7),...o});
module.exports={c,A,key,core,samples,rng};
