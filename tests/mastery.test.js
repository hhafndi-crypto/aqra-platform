/* اختبارات قواعد الإتقان. التشغيل: node --test tests/*.test.js*.test.js
   الوقت هنا محاكى: ننقل الساعة أيامًا إلى الأمام ولا ننتظرها. */
const {test}=require('node:test'),A=require('node:assert/strict'),{c,core,samples,key,A:AUD}=require('./load.js');
const DAY=864e5,T0=new Date('2026-12-25T09:00:00').getTime();
const stu=(id,read=4)=>({id,name:id,lv:{read}});
/* طالب مصنوع: weak مهارات يخطئ فيها دائمًا */
const ans=(M,items,weak=[],x={})=>items.map(it=>({it,ok:!weak.includes(it.sk),ans:weak.includes(it.sk)?(it.opts||[])[1]||'خطأ':(it.opts||[])[0]||'',...x}));
function give(M,s,t,items,A1,now){const by={};A1.forEach(a=>(by[a.it.sk]=by[a.it.sk]||[]).push(a));M.useItems(s,items,now);for(const id in by)M.push(M.M(s),id,{ts:now,t,...M.tally(by[id])})}
function probe(M,s,weak,now){const n=M.next(s,now);A.equal(n.act,'probe');const I=n.list.flatMap(id=>M.draw(s,id,2,{now}));const R=ans(M,I,weak);give(M,s,'probe',I,R,now);return {n,I,score:R.filter(a=>a.ok).length}}
/* ينفّذ القرار التالي كما ينفذه الموقع */
function step(M,s,weak,now){const n=M.next(s,now),N={verify:3,final:6,review:4,lesson:6}[n.act];if(!N)return n;const L=M.session(s,n,now),I=L.filter(x=>x.b!=='g').map(x=>x.i);if(n.act==='lesson'){const e=M.exitItem(s,n.sk,ans(M,I,weak),L.map(x=>x.i),now);if(e)I.push(e)}M.useItems(s,L.map(x=>x.i),now);give(M,s,n.act,I,ans(M,I,weak),now);n.items=I;n.all=L;return n}
const toLesson=(M,s,weak,now)=>{const L=[];for(let i=0;i<8;i++){const n=M.next(s,now);if(n.act==='lesson'){L.push(n);return L}L.push(step(M,s,weak,now))}A.fail('لم يصل إلى درس')};
/* طالب أتقن مهارة: درس اليوم، وتقويم في اليوم التالي */
function pass(M,s,id,now){const L=M.draw(s,id,6,{now,new1:2});give(M,s,'lesson',L,ans(M,L),now);const F=M.draw(s,id,6,{now:now+DAY,fresh:true,new1:2});give(M,s,'final',F,ans(M,F),now+DAY);return F}

test('المحتوى: كل بند سليم، وكل كلمة تُسمع لها تسجيل',()=>{const M=core(),ids=new Set(c.MSK.map(k=>k.id));
 for(const k of c.MSK){k.pre.forEach(p=>A.ok(ids.has(p),k.id+' ← '+p));for(const f of ['goal','crit','en','cert','model','alt','home','group','err'])A.ok(k[f],k.id+' ينقصه '+f);
  for(const i of [...M.pool(k.id),...M.guidedOf(k)]){if(i.opts){A.ok(i.opts.length>=2,k.id+' '+i.q);A.equal(new Set(i.opts).size,i.opts.length,k.id+' خيار مكرر '+i.opts);A.ok(i.opts.every(Boolean))}if((i.k==='h'||i.k==='t')&&!i.clip)A.ok(key(i.say) in AUD,k.id+' بلا تسجيل: '+i.say)}
  if(k.only!=='smp')A.ok(M.pool(k.id).filter(M.playable).length>=18,k.id+' بنوده قليلة: '+M.pool(k.id).length)}});

test('المتطلبات السابقة بلا دوران',()=>{const by=Object.fromEntries(c.MSK.map(k=>[k.id,k]));const go=(id,path)=>{A.ok(!path.includes(id),path.join('>'));by[id].pre.forEach(p=>go(p,[...path,id]))};c.MSK.forEach(k=>go(k.id,[]))});

test('كل بند في السبر يقود إلى مهارة لها درس',()=>{for(const L of Object.values(c.MS_PLACE))L.forEach(id=>A.ok(c.MSK.some(k=>k.id===id)));c.MS_PROBE.flat().forEach(id=>A.ok(c.MSK.some(k=>k.id===id&&k.only!=='smp')))});

test('الاختبار الحاسم: طالبان بالدرجة نفسها 8 من 10، ودرسان مختلفان',()=>{
 const M=core(),a=stu('أ'),b=stu('ب'),pa=probe(M,a,['mad_h','mad_r'].slice(1),T0),pb=probe(M,b,['ctx'],T0);
 A.equal(pa.score,8);A.equal(pb.score,8);A.deepEqual(pa.n.list,pb.n.list);
 const la=toLesson(M,a,['mad_r'],T0).at(-1),lb=toLesson(M,b,['ctx'],T0).at(-1),ka=M.BY[la.sk],kb=M.BY[lb.sk];
 A.equal(la.sk,'mad_r');A.equal(lb.sk,'ctx');
 for(const f of ['goal','crit','hint','cert'])A.notEqual(ka[f],kb[f],f);A.notDeepEqual(ka.model,kb.model);
 const ia=M.draw(a,la.sk,6).map(i=>i.id),ib=M.draw(b,lb.sk,6).map(i=>i.id);A.ok(!ia.some(x=>ib.includes(x)));A.notEqual(la.why,lb.why)});

test('عكس نمط الخطأ مع الدرجة نفسها يعكس القرار',()=>{const M=core(),a=stu('أ'),b=stu('ب');A.equal(probe(M,a,['ctx'],T0).score,8);A.equal(probe(M,b,['mad_r'],T0).score,8);
 A.equal(toLesson(M,a,['ctx'],T0).at(-1).sk,'ctx');A.equal(toLesson(M,b,['mad_r'],T0).at(-1).sk,'mad_r')});

test('الخطأ العابر لا يصنع درسًا: تحقق ناجح يزيل الشك',()=>{const M=core(),s=stu('س');probe(M,s,['mad_r'],T0);A.equal(M.status(s,'mad_r',T0).st,'doubt');const n=step(M,s,[],T0);A.equal(n.act,'verify');A.equal(M.status(s,'mad_r',T0).st,'seen')});

test('الأدلة المتعارضة تقود إلى تحقق لا إلى تغيير المسار',()=>{const M=core(),s=stu('س'),m=M.M(s);M.push(m,'mad_r',{ts:T0,t:'probe',s:2,m:2});M.push(m,'mad_r',{ts:T0+1,t:'probe',s:0,m:2});const n=M.next(s,T0+2);A.equal(n.act,'verify');A.match(n.why,/متعارضة/)});

test('طالب متقدم: لا دروس تأسيس، بل نقد الحجة',()=>{const M=core(),s=stu('م',7);let now=T0,seen=[];for(let i=0;i<60;i++){const n=M.next(s,now);if(n.act==='lesson'&&n.sk==='arg'){A.ok(!seen.some(x=>['snd','har','mad_h','bln','shp'].includes(x)),seen.join());return}
  if(n.act==='probe'){const I=n.list.flatMap(id=>M.draw(s,id,2,{now}));give(M,s,'probe',I,ans(M,I,['arg']),now)}else if(n.act==='wait')now+=DAY;else if(n.act==='sample'||n.act==='done')A.fail('توقف عند '+n.act+' '+n.sk);else step(M,s,['arg'],now);seen.push(n.sk)}A.fail('لم يصل إلى نقد الحجة: '+seen)});

test('غير المقيس ليس ضعفًا',()=>{const M=core(),s=stu('س');for(const k of c.MSK)A.equal(M.status(s,k.id,T0).st,'unk');A.equal(M.next(s,T0).act,'probe')});

test('المتطلب السابق يُفحص قبل الدرس',()=>{const M=core(),s=stu('س');M.push(M.M(s),'mad_r',{ts:T0,t:'verify',s:0,m:3});const n=M.next(s,T0);A.equal(n.act,'verify');A.equal(n.sk,'mad_h');A.equal(n.goal,'mad_r');
 M.push(M.M(s),'mad_h',{ts:T0+1,t:'verify',s:0,m:3});M.push(M.M(s),'har',{ts:T0+2,t:'verify',s:3,m:3});const x=M.next(s,T0+3);A.equal(x.act,'lesson');A.equal(x.sk,'mad_h')});

test('التقويم النهائي في يوم آخر وببنود لم يرها الطالب',()=>{const M=core(),s=stu('س'),L=M.draw(s,'suk',6,{now:T0});give(M,s,'lesson',L,ans(M,L),T0);
 A.notEqual(M.next(s,T0+36e5).act,'final');const n=M.next(s,T0+DAY);A.equal(n.act,'final');A.equal(n.sk,'suk');const F=M.draw(s,'suk',6,{now:T0+DAY,fresh:true,new1:2});A.equal(F.length,6);A.ok(!F.some(i=>L.some(x=>x.id===i.id)));A.ok(F.filter(i=>i.n).length>=2)});

test('الشهادة لا تصدر لمن أنهى الأنشطة دون أداء مستقل',()=>{const M=core(),s=stu('س'),L=M.draw(s,'suk',6);give(M,s,'lesson',L,ans(M,L),T0);A.equal(M.cert(s,'suk',T0).ready,false);
 const F=M.draw(s,'suk',6,{fresh:true});M.push(M.M(s),'suk',{ts:T0+DAY,t:'final',...M.tally(ans(M,F,[],{help:1}))});A.equal(M.cert(s,'suk',T0+DAY).ready,false);A.equal(M.status(s,'suk',T0+DAY).st,'need')});

test('الشهادة لا تصدر وعينة الأداء تنتظر المراجعة، ولا لمن سمع قبل القراءة، وتصدر بعد الاعتماد',()=>{const M=core(),s=stu('ع');pass(M,s,'mad_r',T0);const now=T0+2*DAY;samples['ع']=[];A.equal(M.next(s,now).act,'sample');A.equal(M.cert(s,'mad_r',now).ready,false);
 samples['ع']=[{skill:'rd_mad',st:'sent',t:now}];A.equal(M.cert(s,'mad_r',now).ready,false);A.match(M.cert(s,'mad_r',now).list.at(-1)[1],/تنتظر المراجعة/);
 samples['ع']=[{skill:'rd_mad',st:'ok',helped:true,t:now}];A.equal(M.cert(s,'mad_r',now).ready,false);A.match(M.cert(s,'mad_r',now).list.at(-1)[1],/سُمعت الكلمات/);
 samples['ع'].push({skill:'rd_mad',st:'ok',t:now+1});A.equal(M.cert(s,'mad_r',now+2).ready,true)});

test('صوت معطل: البند لا يُحسب، ولا يصدر حكم إن قلّت البنود',()=>{const M=core(),s=stu('س'),F=M.draw(s,'snd',6,{fresh:true}),R=ans(M,F);R.slice(0,3).forEach(a=>{a.tech=1;a.ok=false});const e={ts:T0,t:'final',...M.tally(R)};A.equal(e.m,3);M.push(M.M(s),'snd',e);A.notEqual(M.status(s,'snd',T0).st,'need');A.equal(M.cert(s,'snd',T0).ready,false);
 const N=core({hasAudio:()=>false});A.equal(N.draw(s,'snd',6).length,0)});

test('النجاح في مهارة مجاورة لا يمنح شهادة',()=>{const M=core(),s=stu('س');pass(M,s,'mad_h',T0);A.equal(M.cert(s,'mad_h',T0+DAY).ready,true);A.equal(M.cert(s,'mad_r',T0+DAY).ready,false);A.equal(M.status(s,'mad_r',T0+DAY).st,'unk')});

test('جانب لم يصب فيه شيئًا يمنع الإتقان ولو بلغ 80%',()=>{const M=core(),j=M.judge('final',{s:5,m:6,asp:{'قطع':[5,5],'معنى':[0,1]}});A.equal(j.ok,false)});

test('المراجعة المؤجلة: تُطلب بعد أسبوع، والفشل يعيد الدرس بطريقة أخرى',()=>{const M=core(),s=stu('س');pass(M,s,'suk',T0);A.notEqual(M.next(s,T0+3*DAY).act,'review');let n=M.next(s,T0+9*DAY);A.equal(n.act,'review');A.equal(n.sk,'suk');
 const I=M.draw(s,'suk',4,{now:T0+9*DAY});give(M,s,'review',I,ans(M,I,['suk']),T0+9*DAY);A.equal(M.status(s,'suk',T0+9*DAY).slip,1);A.equal(M.cert(s,'suk',T0+9*DAY).ready,false)});
test('المراجعة الناجحة تثبت المهارة',()=>{const M=core(),s=stu('س');pass(M,s,'suk',T0);const I=M.draw(s,'suk',4,{now:T0+9*DAY});give(M,s,'review',I,ans(M,I),T0+9*DAY);A.equal(M.status(s,'suk',T0+9*DAY).st,'stable');A.equal(M.cert(s,'suk',T0+9*DAY).ready,true)});

test('خطأ متكرر يغيّر الشرح',()=>{const M=core(),s=stu('س'),m=M.M(s);M.push(m,'har',{ts:T0,t:'verify',s:3,m:3});M.push(m,'suk',{ts:T0,t:'verify',s:0,m:3});A.ok(!M.next(s,T0).alt);const L=M.draw(s,'suk',6);give(M,s,'lesson',L,ans(M,L,['suk']),T0+1);const n=M.next(s,T0+2);A.equal(n.sk,'suk');A.equal(n.alt,true)});

test('اختيار المعلم يسبق المحرك، ويزول بعد الدرس',()=>{const M=core(),s=stu('س');M.M(s).pin={sk:'dta',why:'لاحظت ذلك في دفتره',ts:T0};const n=M.next(s,T0+1);A.equal(n.sk,'dta');A.match(n.why,/لاحظت ذلك/);const L=M.draw(s,'dta',6);give(M,s,'lesson',L,ans(M,L),T0+2);A.ok(!M.next(s,T0+3).pin)});

test('من ظهرت مهارته سليمة يُختبر مباشرة دون درس',()=>{const M=core(),s=stu('س');let now=T0;for(let i=0;i<40;i++){const n=M.next(s,now);if(n.act==='final')return;if(n.act==='lesson')A.ok(M.BY[n.sk].only==='smp',n.sk);if(n.act==='probe'){const I=n.list.flatMap(id=>M.draw(s,id,2,{now}));give(M,s,'probe',I,ans(M,I),now)}else return}A.fail()});

test('سجل السبر القديم دليل ضعيف لا يُحذف',()=>{const M=core(),s={...stu('ق'),place:{ts:T0-DAY,sec:{A:{s:4,m:4},B:{s:4,m:4},C:{s:3,m:4},D:{s:2,m:4}}}};A.equal(M.status(s,'har',T0).st,'seen');A.equal(M.status(s,'sen',T0).st,'doubt');A.equal(M.next(s,T0).act,'verify')});

test('دمج جهازين لا يكرر الدليل، والنتيجة واحدة',()=>{const M=core(),s=stu('س'),m=M.M(s),e=M.push(m,'suk',{ts:T0,t:'verify',s:3,m:3});M.push(m,'suk',{...e},e.id);A.equal(m.ev.suk.length,1)});

test('مجموعات الصف بحسب المهارة لا الدرجة',()=>{const M=core(),L=['1','2','3'].map(i=>({...stu(i),place:{}}));L.slice(0,2).forEach(s=>M.push(M.M(s),'suk',{ts:T0,t:'verify',s:0,m:3}));const g=M.groups(L,T0);A.equal(g[0].k.id,'suk');A.equal(g[0].who.length,2)});

test('الدرس: بمساعدة، ثم وحده، ثم موضع جديد، ثم سؤال الخروج',()=>{const M=core(),s=stu('س'),n={act:'lesson',sk:'mad_r'},L=M.session(s,n,T0);A.deepEqual(L.map(x=>x.b).join(''),'gggaaann');const e=M.exitItem(s,'mad_r',[{it:L[3].i,ok:false,ans:''}],L.map(x=>x.i),T0);A.equal(e.asp,L[3].i.asp);A.ok(!L.some(x=>x.i.id===e.id));for(const x of L)A.equal(M.itemOf(x.i.id).q,x.i.q)});

test('التدريب يترك بنودًا جديدة للتقويم النهائي في كل مهارة',()=>{const M=core();for(const k of c.MSK.filter(k=>k.only!=='smp')){const s=stu('س');for(const n of [{act:'verify',sk:k.id},{act:'lesson',sk:k.id},{act:'lesson',sk:k.id,alt:true}])M.useItems(s,M.session(s,n,T0).map(x=>x.i),T0);A.ok(M.freshCount(s,k.id,T0)>=6,k.id+' '+M.freshCount(s,k.id,T0))}});

test('الكتابة: المهارة المقصودة وحدها هي التي تُحسب',()=>{const M=core(),T=(tgt,say,v)=>M.typed({tgt,say},v);A.equal(T('mad','كِتَابٌ','كتاب').ok,true);A.equal(T('mad','كِتَابٌ','كتب').ok,false);A.deepEqual(T('mad','طَالِبٌ','تالب'),{ok:true,other:1});A.equal(T('last','مَدْرَسَةٌ','مدرسه').ok,false);A.equal(T('last','مَدْرَسَةٌ','مدرصة').ok,true);A.equal(T('al','الشَّمْسُ','اشمس').ok,false);A.equal(T('first','أَحْمَدُ','احمد').ok,false);A.equal(T('mad','كِتَابٌ','').ok,false)});

test('محاكاة 60 طالبًا مدة 80 يومًا: لا توقف ولا دوران، ولا شهادة بلا دليل',()=>{const R=require('./load.js').rng(3),M=core();let certs=0,stuck=0;
 for(let j=0;j<60;j++){const s=stu('x'+j,1+j%7),p={};c.MSK.forEach(k=>p[k.id]=.35+R()*.65);let now=T0,idle=0;
  for(let d=0;d<80;d++,now+=DAY){let did=0;const seen={};for(let t=0;t<4;t++){const n=M.next(s,now+t*6e5);if(!['probe','verify','lesson','final','review'].includes(n.act)||M.BY[n.sk]?.only==='smp'){if(n.act==='lesson'||n.act==='sample'){samples[s.id]=samples[s.id]||[];samples[s.id].push({skill:M.BY[n.sk].smp.id,st:R()<.7?'ok':'back',t:now+t*6e5+1});did++;continue}break}
    const key2=n.act+n.sk;seen[key2]=(seen[key2]||0)+1;A.ok(seen[key2]<=2,'دوران: '+key2+' '+n.why);
    const at=now+t*6e5,L=M.session(s,n,at);A.ok(L.length,'جلسة فارغة '+n.act+' '+n.sk);if(n.act==='final')A.ok(L.every(x=>!M.M(s).used[x.i.id]||at-M.M(s).used[x.i.id]>30*DAY));const I=L.filter(x=>x.b!=='g').map(x=>x.i),r=I.map(it=>({it,ok:R()<p[it.sk],ans:'x'}));
    if(n.act==='lesson')p[n.sk]=Math.min(.98,p[n.sk]+.12);give(M,s,n.act,I,r,at+2);M.useItems(s,L.map(x=>x.i),at);did++}
   if(!did)idle++}
  for(const k of c.MSK){const x=M.cert(s,k.id,now);if(x.ready){certs++;const L=M.M(s).ev[k.id]||[];if(k.only!=='smp')A.ok(L.some(e=>e.t==='final'&&!e.help&&e.s/e.m>=.8&&e.m>=5),k.id)}}
  if(idle>60)stuck++}
 console.log('   شهادات:',certs,'طلاب بلا عمل أكثر الأيام:',stuck);A.ok(certs>60);A.ok(stuck<20)});

test('كل سؤال عن نص يظهر معه ما يكفي للجواب',()=>{const M=core({clip:(i,a,b)=>[i,a,b]}),wc=t=>t.trim().split(/\s+/).length,T=c.FLU_BANK;
 for(const id of ['ctx','inf','lit','main'])for(const i of M.pool(id).filter(x=>x.long)){const whole=T.some(t=>t.paras.join(' ')===i.show);A.ok(whole||wc(i.show)>=30,id+' نص قصير: '+i.q+' ← '+i.show)}
 for(const i of M.pool('lis')){const [t,a,b]=i.clip,all=T[t].paras,q=c.BANK_Q[t].listen.find(x=>x.q===i.q);A.ok(q.p>=a&&q.p<=b,'المقطع لا يحوي الجواب: '+i.q);A.ok(b-a===all.length-1||wc(all.slice(a,b+1).join(' '))>=25,i.q)}});
