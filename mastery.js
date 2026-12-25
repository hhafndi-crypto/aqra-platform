/* محرك المهارات: من إجابة الطالب إلى الدرس التالي، ثم الإتقان والشهادة.
   القسم الأول (MSCore) منطق خالص بلا شاشة، وتختبره tests/mastery.test.js.
   القسم الثاني (AqraMastery) الشاشات. المحتوى كله في mastery-data.js.

   سجل الطالب في s.ms = {ev:{مهارة:[دليل…]}, used:{بند:وقت}, log:[قرار…], pin:{sk,why,ts}}
   الدليل: {id,ts,t:النوع,s,m,asp:{جانب:[صحيح,الكل]},n1:[صحيح,الكل],w:[[السؤال,ما اختاره,الصواب]],help,tech,re,old}
   حالة المهارة لا تُحفظ، بل تُحسب دائمًا من الأدلة، فلا تختلف بين جهازين. */
const MS_RULE={probe:2,verify:3,lesson:6,final:6,review:4,pass:.8,passReview:.75,minFinal:5,reviewDays:7,stableDays:30,reuseDays:30};
function MSCore(O){
 const RULE=MS_RULE,DAY=864e5,SK=O.skills,BY=Object.fromEntries(SK.map(k=>[k.id,k])),rnd=O.random||Math.random;
 const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const day=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
 const hash=t=>{let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
 const passMark=()=>Math.max(RULE.pass,(O.mastery?.()||80)/100);

 /* ---------- البنود ---------- */
 const pools={};
 function norm(k,it,lvl,g){const o={...it,sk:k.id,lvl};if(o.k==='t')o.tgt=k.tgt;o.id=k.id+'.'+hash([o.k,o.q,o.say||'',o.show||'',o.pic||'',(o.opts||o.parts||[]).join('|'),g||''].join('~'));return o}
 function bankItems(k){const Q=O.bankQ||{},T=O.texts||[],out=[];
  /* الفقرة في بعض النصوص سطر قصير لا يكفي للجواب: نوسّعها بجاراتها حتى تبلغ min كلمة. والسؤال الذي لا فقرة له سؤال عن النص كله. */
  const len=(i,a,b)=>T[i].paras.slice(a,b+1).join(' ').trim().split(/\s+/).length;
  const span=(i,p,min,lo=0,hi=T[i].paras.length-1)=>{let a=p,b=p;for(let f=1;len(i,a,b)<min&&(a>lo||b<hi);f^=1)if(f?b<hi:a<=lo)b++;else a--;return [a,b]};
  /* رقم البند يُحسب من فقرته وحدها كما كان، فلا يضيع سجل ما رآه الطالب */
  const add=(i,q,x,show)=>{const o=[q.opts[q.a],...q.opts.filter((_,j)=>j!==q.a)],b=T[i],it=norm(k,{k:'c',asp:k.basp,q:q.q,opts:o,...x},b.think);if(show)it.show=show;out.push(it)};
  const read=(i,q,n)=>{const P=T[i].paras,[a,b]=k.whole||q.p==null?[0,P.length-1]:span(i,q.p,30);add(i,q,{show:k.whole?P.join(' '):P[q.p||0],long:1,n},P.slice(a,b+1).join(' '))};
  if(k.bank==='listen')Object.keys(Q).forEach(i=>(Q[i].listen||[]).forEach(q=>{const p=q.p||0,c=O.clip(+i,...span(+i,p,30,...(Q[i].clip&&p>=Q[i].clip[0]&&p<=Q[i].clip[1]?Q[i].clip:[])));if(c)add(+i,q,{k:'h',clip:c,n:q.p?1:0})}));
  else if(k.bank==='detail')Object.keys(Q).forEach(i=>Q[i].read.forEach(q=>{if(q.k==='detail')read(+i,q,q.p?1:0)}));
  else if(Array.isArray(k.bank))k.bank.forEach(r=>{const [i,j]=r.split('.').map(Number),q=Q[i]?.read[j];if(q)read(i,q,1)});
  return out}
 function dailyItems(k){const out=[];(O.words||[]).forEach(([lvl,W])=>W.forEach((w,i)=>{const o=[1,2,3,4,5].map(d=>W[(i+d)%W.length]).filter(x=>x.mean!==w.mean&&x.w!==w.w).slice(0,2);if(o.length<2)return;const rev=i%3===2;
   out.push(norm(k,rev?{k:'c',asp:'من المعنى',q:'أَيُّ كَلِمَةٍ لَهَا هَذَا الْمَعْنَى؟',en:'Which word has this meaning?',show:w.mean,opts:[w.w,...o.map(x=>x.w)],n:1}:{k:'c',asp:'من الكلمة',q:'مَا مَعْنَى الْكَلِمَةِ؟',en:'What does the word mean?',show:w.w,opts:[w.mean,...o.map(x=>x.mean)]},lvl))}));return out}
 function pool(id){if(pools[id])return pools[id];const k=BY[id];const own=k.items.map(i=>norm(k,i,Math.min(3,Math.max(1,k.b))));
  const all=[...own,...(k.bank?bankItems(k):[]),...(k.gen==='daily'?dailyItems(k):[])],seen=new Set();return pools[id]=all.filter(i=>!seen.has(i.id)&&seen.add(i.id))}
 const guidedOf=k=>(k.guided||[]).map(i=>norm(k,i,1,'g'));
 /* بند السمع لا يُستعمل إلا إذا كان له تسجيل غير معطوب */
 const playable=i=>i.k!=='h'&&i.k!=='t'?true:i.clip?true:!!O.hasAudio(i.say);
 const band=s=>{const r=s.lv?.read||1;return r<=2?0:r<=4?1:r<=6?2:3};
 /* اختيار n بندًا: من كل جانب، والجديد أولًا، وما يقارب مستوى الطالب. new1: أقل عدد من بنود «الموضع الجديد» */
 /* keep: كم بندًا لم يره الطالب نتركه للتقويم النهائي، فلا يستهلكه التدريب */
 function draw(s,id,n,{now=Date.now(),fresh=false,new1=0,only=null,skip=[],focus=[],keep=0}={}){
  const U=M(s).used,b=band(s),skipS=new Set(skip.map(x=>x.id||x));
  let P=pool(id).filter(i=>playable(i)&&!skipS.has(i.id)&&(!only||only(i)));
  const isNew=i=>!U[i.id]||now-U[i.id]>RULE.reuseDays*DAY;let spare=P.filter(isNew).length-keep;
  if(fresh)P=P.filter(isNew);
  const want=Math.min(3,Math.max(1,b)),score=i=>(isNew(i)?0:1e3)+Math.abs((i.lvl||1)-want)*10+rnd()*5,L=shuffle(P).map(i=>[score(i),i]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),out=[];
  const asps=[...new Set(L.map(i=>i.asp))],order=[...focus.filter(a=>asps.includes(a)),...shuffle(asps.filter(a=>!focus.includes(a)))];
  const take=f=>{const j=L.findIndex(i=>f(i)&&(!keep||spare>0||!isNew(i)));if(j<0)return false;const i=L.splice(j,1)[0];if(isNew(i))spare--;out.push(i);return true};
  const cnt=a=>out.filter(i=>i.asp===a).length;
  for(let q=0;q<new1&&out.length<n;q++){const o=[...order].sort((x,y)=>cnt(x)-cnt(y));if(!o.some(a=>take(i=>i.n&&i.asp===a)))break}
  while(out.length<n){const o=[...order].sort((x,y)=>cnt(x)-cnt(y));if(!(keep&&new1&&o.some(a=>take(i=>!i.n&&i.asp===a)))&&!o.some(a=>take(i=>i.asp===a)))break}
  /* مجموعة صغيرة استُهلكت: التدريب أولى من التوقف */
  while(out.length<n&&L.length&&keep)out.push(L.shift());
  return out}
 const freshCount=(s,id,now)=>{const U=M(s).used;return pool(id).filter(i=>playable(i)&&(!U[i.id]||now-U[i.id]>RULE.reuseDays*DAY)).length};
 const itemOf=id=>{const k=BY[id.split('.')[0]];return k&&(pool(k.id).find(i=>i.id===id)||guidedOf(k).find(i=>i.id===id))||null};
 /* بنود الجلسة بحسب القرار: b مرحلة البند (g بمساعدة، a وحده، n موضع جديد، c تقويم) */
 function session(s,n,now=Date.now()){const k=BY[n.sk],D=(c,o)=>draw(s,n.sk,c,{now,...o});
  if(n.act==='probe')return shuffle(n.list.flatMap(id=>draw(s,id,RULE.probe,{now,keep:6}))).map(i=>({b:'c',i}));
  if(n.act==='verify')return D(RULE.verify,{keep:6,focus:status(s,n.sk,now).focus}).map(i=>({b:'c',i}));
  if(n.act==='review')return D(RULE.review,{new1:1}).map(i=>({b:'c',i}));
  if(n.act==='final')return D(RULE.final,{fresh:true,new1:2}).map(i=>({b:'c',i}));
  const own=n.alt?[]:guidedOf(k).filter(playable),g=own.length?own:D(3,{keep:9,only:i=>!i.n}),f=status(s,n.sk,now).focus;
  const a=D(RULE.lesson-1,{keep:6,new1:2,skip:g,focus:f});
  return [...g.map(i=>({b:'g',i})),...a.filter(i=>!i.n).map(i=>({b:'a',i})),...a.filter(i=>i.n).map(i=>({b:'n',i}))]}
 /* سؤال الخروج: من الجانب الأضعف في ما أجابه الطالب وحده */
 function exitItem(s,id,A,skip,now=Date.now()){const e=tally(A),w=Object.entries(e.asp).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1])[0];return draw(s,id,1,{now,keep:6,skip,focus:w?[w[0]]:[]})[0]||null}
 /* الكتابة: نحكم على المهارة المقصودة وحدها، وننبّه إلى الحرف الآخر دون أن نحسبه */
 const letters=t=>String(t).replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[^\u0621-\u064A]/g,'');
 function typed(it,val){const a=letters(it.say),b=letters(val);if(a===b)return {ok:true};if(!b||Math.abs(a.length-b.length)>2)return {ok:false};
  const f={mad:x=>x.slice(1).replace(/[^اوي]/g,''),last:x=>x.slice(-1),al:x=>/^ال/.test(x)?'ال'+x[2]:x[0],first:x=>x[0]}[it.tgt];
  let d=0;for(let i=0;i<Math.max(a.length,b.length);i++)if(a[i]!==b[i])d++;
  return f&&f(a)===f(b)&&(a.length!==b.length||d<=1)?{ok:true,other:1}:{ok:false}}

 /* ---------- سجل الطالب ---------- */
 function M(s){if(!s.ms)s.ms={ev:{},used:{},log:[]};const m=s.ms;m.ev=m.ev||{};m.used=m.used||{};m.log=m.log||[];
  /* سجل قديم فيه درجات الأقسام وحدها: يبقى دليلًا ضعيفًا، ويُستكمل بسبر قصير */
  if(!m.old&&s.place){m.old=1;const has=Object.keys(m.ev).length;if(!has)Object.entries({A:'snd',B:'har',C:'wrd',D:'sen',E:'lit'}).forEach(([k,id])=>{const r=s.place.sec?.[k];if(r&&r.m)push(m,id,{ts:s.place.ts||0,t:'place',s:r.s,m:r.m,old:1},'o'+k)})}
  return m}
 let seq=0;
 function push(m,id,e,eid){e.id=eid||'e'+e.ts.toString(36)+(seq++).toString(36)+Math.floor(rnd()*1e4).toString(36);const L=m.ev[id]=m.ev[id]||[];if(L.some(x=>x.id===e.id))return e;L.push(e);L.sort((a,b)=>a.ts-b.ts);while(L.length>14){const j=L.findIndex(x=>!['final','review'].includes(x.t));L.splice(j<0?0:j,1)}return e}
 function decide(s,sk,act,why,now){const m=M(s),last=m.log[m.log.length-1];if(last&&last.sk===sk&&last.act===act&&last.why===why&&day(last.ts)===day(now))return;m.log.push({id:'d'+now.toString(36)+(seq++).toString(36),ts:now,sk,act,why});if(m.log.length>60)m.log.splice(0,m.log.length-60)}
 function useItems(s,items,now){const U=M(s).used;items.forEach(i=>{U[i.id||i]=now});const K=Object.keys(U);if(K.length>700)K.sort((a,b)=>U[a]-U[b]).slice(0,K.length-700).forEach(k=>delete U[k])}

 /* نتيجة مجموعة إجابات: [{it, ok, ans, help, tech}] */
 function tally(A){const e={s:0,m:0,asp:{},n1:[0,0],w:[],help:0,tech:0};
  A.forEach(a=>{if(a.tech){e.tech++;return}if(a.help){e.help++;}const ok=a.ok===true&&!a.help;e.m++;if(ok)e.s++;const p=e.asp[a.it.asp]=e.asp[a.it.asp]||[0,0];p[1]++;if(ok)p[0]++;if(a.it.n){e.n1[1]++;if(ok)e.n1[0]++}
   if(!ok&&e.w.length<4)e.w.push([String(a.it.k==='h'&&!a.it.clip?a.it.say:a.it.k==='t'?a.it.say:a.it.pic?a.it.pic:a.it.long?a.it.q:a.it.show||a.it.q).slice(0,90),String(a.ans||'').slice(0,60),String(a.it.k==='t'?a.it.say.replace(/[\u064B-\u0652\u0670]/g,''):a.it.k==='o'?a.it.parts.join(' + '):a.it.opts[0]).slice(0,60)])});
  if(!e.help)delete e.help;if(!e.tech)delete e.tech;if(!e.n1[1])delete e.n1;if(!e.w.length)delete e.w;return e}
 /* هل يكفي هذا الدليل للنجاح؟ وإن لم يكفِ فلماذا؟ */
 function judge(t,e){const need=t==='final'?RULE.minFinal:t==='review'?3:t==='lesson'?5:t==='verify'?2:1;
  if(e.m<need)return {ok:null,why:e.tech?'تعطّل صوت بعض البنود، فلا نحكم حتى تُعاد':'البنود المجابة أقل من الحد المطلوب'};
  const r=e.s/e.m;
  if(t==='probe'||t==='verify')return {ok:e.s===e.m,why:`${e.s} من ${e.m}`};
  if(t==='review')return {ok:r>=RULE.passReview,why:`${e.s} من ${e.m}`};
  if(e.re&&t==='final')return {ok:null,why:'بنود سبق أن رآها الطالب، فلا تُحسب للإتقان'};
  const zero=Object.entries(e.asp||{}).filter(([,x])=>x[1]>0&&x[0]===0).map(x=>x[0]);
  if(r<passMark())return {ok:false,why:`${e.s} من ${e.m}، والمطلوب ${Math.round(passMark()*100)}%`};
  if(t==='final'&&zero.length)return {ok:false,why:'لم يصب في جانب: '+zero.join('، ')};
  if(t==='final'&&e.n1&&!e.n1[0])return {ok:false,why:'لم يطبّق المهارة في موضع جديد'};
  return {ok:true,why:`${e.s} من ${e.m}`}}

 /* ---------- حالة المهارة ---------- */
 const samplesOf=(s,k)=>k.smp?(O.samples?.(s.id,k.smp.id)||[]).slice().sort((a,b)=>a.t-b.t):[];
 function status(s,id,now=Date.now()){
  const k=BY[id],L=M(s).ev[id]||[],o={id,st:'unk',fails:0,n:0,last:0,due:0,focus:[],ev:L,was:null};let first=null,pos=0,posN=0;
  for(const e of L){if(e.t==='place'||e.t==='probe'){o.n+=e.m;o.last=e.ts;
    if(!e.m)continue;const all=e.s===e.m;
    if(['ok','stable'].includes(o.st)){if(!all)o.conflict=1,o.st='doubt';continue}
    if(['need','near'].includes(o.st))continue;
    if(all){posN+=e.m;if(o.st==='unk'&&posN>=2&&!(e.old&&e.m<4))o.st='seen'}
    else{if(o.st==='seen')o.conflict=1;o.st=e.m>=4&&e.s<=1?'need':'doubt'}}
   else{const j=judge(e.t,e);o.last=e.ts;o.n+=e.m||0;
    if(e.t==='teacher'){o.st=e.to;o.by='teacher';o.why=e.why;continue}
    if(j.ok===null){o.hold=j.why;continue}o.hold=null;
    o.focus=Object.entries(e.asp||{}).filter(([,x])=>x[0]<x[1]).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(x=>x[0]);
    if(e.t==='verify'){o.conflict=0;if(j.ok){if(o.st!=='ok'&&o.st!=='stable')o.st=o.passed?'ok':'seen'}else{o.st='need';if(o.passed)o.slip=1}}
    if(e.t==='lesson'){if(j.ok)o.st='near';else{o.st='need';o.fails++}}
    if(e.t==='final'){if(j.ok){o.st='ok';o.passed=e.ts;o.fails=0;o.slip=0;o.due=e.ts+RULE.reviewDays*DAY;o.final=e}else{o.st='need';o.fails++}}
    if(e.t==='review'&&o.passed){if(j.ok){o.st='stable';o.due=e.ts+RULE.stableDays*DAY;o.kept=e}else{o.st='need';o.slip=1;o.due=0}}}
   if(!first&&o.st!=='unk')first=o.st}
  o.was=first;
  if(k.smp){const S=samplesOf(s,k),x=S[S.length-1];o.smp=S;const good=S.filter(y=>y.st==='ok'&&!y.helped).pop();o.smpOk=good||null;
   if(k.only==='smp'){o.n+=S.length;if(x){o.last=Math.max(o.last,x.t);o.st=good&&(x.st==='ok'||x.st==='sent')?'ok':x.st==='sent'?'wait':x.st==='weak'?'near':'need';o.fails=S.filter(y=>y.st==='back').length;if(good&&o.st==='ok')o.passed=good.t}else if(L.some(e=>e.t==='lesson'))o.st='near'}
   else if(['ok','stable'].includes(o.st)&&!good)o.needSmp=x&&x.st==='sent'?'wait':'send'}
  o.suff=!o.n?0:o.final||o.smpOk?3:o.n>=5?2:1;
  if(o.suff&&now-o.last>45*DAY)o.stale=1;
  return o}
 const all=(s,now)=>Object.fromEntries(SK.map(k=>[k.id,status(s,k.id,now)]));

 /* ---------- القرار التالي ----------
    الترتيب: اختيار المعلم، ثم مراجعة حان وقتها، ثم التحقق من الشك، ثم التقويم النهائي، ثم الدرس، ثم عينة، ثم سبر المجهول. */
 function lookup(s){const b=band(s),A=[...new Set([...(O.probe[b]||[]),...SK.filter(k=>k.b<=b).map(k=>k.id)])];return A.filter(id=>BY[id].b<=b)}
 function next(s,now=Date.now()){
  const m=M(s),T=all(s,now),order=lookup(s),rank=id=>{const i=order.indexOf(id);return i<0?99:i};
  const R=(act,id,why,x)=>({act,sk:id,why,...x}),nm=id=>`«${BY[id].n}»`;
  const lastW=id=>{const L=M(s).ev[id]||[];for(let i=L.length-1;i>=0;i--)if(L[i].w)return L[i].w[0];return null};
  const lessonFor=(id,why)=>{const k=BY[id];
   for(const p of k.pre){const q=T[p];if(k.only==='smp'||BY[p].only==='smp')continue;
    if(q.st==='need')return R('lesson',p,`${nm(id)} تحتاج أولًا إلى ${nm(p)}، ولم تثبت بعد`,{goal:id});
    if(q.st==='unk'||q.st==='doubt')return R('verify',p,`نتحقق من المتطلب السابق ${nm(p)} قبل درس ${nm(id)}`,{goal:id})}
   return R('lesson',id,why,{alt:T[id].fails>0,ex:lastW(id)})};
  if(m.pin&&BY[m.pin.sk]){const q=T[m.pin.sk],d=(M(s).ev[m.pin.sk]||[]).some(e=>e.ts>m.pin.ts&&e.t==='lesson')||(q.smp||[]).some(x=>x.t>m.pin.ts);if(!d)return R('lesson',m.pin.sk,'اختاره المعلم: '+(m.pin.why||'بلا سبب مكتوب'),{pin:1,alt:q.fails>0})}
  const by=f=>SK.map(k=>k.id).filter(id=>f(T[id],BY[id])).sort((a,b)=>rank(a)-rank(b));
  const due=by(o=>['ok','stable'].includes(o.st)&&o.due&&o.due<=now&&BY[o.id].only!=='smp');
  if(due.length)return R('review',due[0],`مرّ أسبوع أو أكثر على إتقان ${nm(due[0])}، فنتأكد أنها ثابتة`);
  const doubt=by(o=>o.st==='doubt');
  if(doubt.length){const id=doubt[0];return R('verify',id,T[id].conflict?`الأدلة على ${nm(id)} متعارضة، فنتحقق قبل تغيير المسار`:`أخطأ في ${nm(id)} في السبر، فنتأكد هل هو نمط أم خطأ عابر`,{ex:lastW(id)})}
  const fin=by((o,k)=>o.st==='near'&&k.only!=='smp');
  const dry=id=>freshCount(s,id,now)<RULE.minFinal;
  const ready=fin.filter(id=>{if(dry(id))return false;const L=T[id].ev.filter(e=>e.t==='lesson');return !L.length||day(L[L.length-1].ts)!==day(now)});
  if(ready.length)return R('final',ready[0],`أنهى درس ${nm(ready[0])} في يوم سابق، وحان التقويم النهائي ببنود لم يرها`);
  const smp=by(o=>o.needSmp==='send');
  if(smp.length)return R('sample',smp[0],`اجتاز التقويم النهائي في ${nm(smp[0])}، وبقيت عينة أداء يعتمدها المعلم`);
  const back=by((o,k)=>k.only==='smp'&&(o.st==='near'||o.st==='need'));
  if(back.length)return R(T[back[0]].st==='near'?'sample':'lesson',back[0],T[back[0]].st==='near'?`العينة السابقة في ${nm(back[0])} غير كافية أو لم تُرسل`:`أعاد المعلم عينة ${nm(back[0])} للتحسين`,{alt:T[back[0]].st==='need'});
  const need=by((o,k)=>o.st==='need'&&k.only!=='smp');
  const recent=m.log.filter(l=>l.act==='lesson').slice(-3),smpNew=order.filter(id=>BY[id].only==='smp'&&T[id].st==='unk'&&BY[id].pre.every(p=>BY[p].only!=='smp'||['ok','stable'].includes(T[p].st)));
  if(smpNew.length&&recent.length===3&&!recent.some(l=>BY[l.sk]?.only==='smp'))return R('lesson',smpNew[0],`بعد ثلاثة دروس، نأخذ عينة أداء في ${nm(smpNew[0])}`);
  /* درسان في اليوم للمهارة الواحدة يكفيان، ثم نعمل على غيرها أو نعود غدًا */
  const full=id=>(m.ev[id]||[]).filter(e=>e.t==='lesson'&&day(e.ts)===day(now)).length>1;let later=null;
  for(const id of need){const x=lessonFor(id,T[id].slip?`كان قد أتقن ${nm(id)} ثم تراجع، فنعود إليها بطريقة أخرى`:T[id].fails?`تعثر في ${nm(id)}، فنغيّر طريقة الشرح والأمثلة`:`ثبت بالتحقق أن الخطأ نمط في ${nm(id)}: ${BY[id].err}`);if(x.act!=='lesson'||!full(x.sk))return x;later=later||x.sk}
  const unk=order.filter(id=>T[id].st==='unk'&&BY[id].only!=='smp');
  if(unk.length)return {act:'probe',sk:unk[0],list:unk.slice(0,5),why:'مهارات لم تُقَس بعد، فلا نعدّها ضعفًا ولا إتقانًا'};
  if(smpNew.length)return R('lesson',smpNew[0],`عينة أداء أولى في ${nm(smpNew[0])}`);
  const seen=order.filter(id=>T[id].st==='seen'&&BY[id].only!=='smp'&&!dry(id)).sort((a,b)=>BY[b].b-BY[a].b);
  if(seen.length)return R('final',seen[0],`ظهرت ${nm(seen[0])} سليمة في السبر، فنختبرها مباشرة دون درس`);
  if(later)return R('wait',later,`تدرّب اليوم مرتين على ${nm(later)}، ونعود إليها غدًا`,{rest:1});
  if(fin.length)return dry(fin[0])?R('wait',fin[0],`لم تبقَ بنود جديدة تكفي لتقويم ${nm(fin[0])}، فيقيّمها المعلم بنفسه أو ننتظر`,{dry:1}):R('wait',fin[0],`التقويم النهائي في ${nm(fin[0])} غدًا، لأنه يكون في يوم غير يوم الدرس`);
  const up=SK.filter(k=>k.b===band(s)+1&&T[k.id].st==='unk'&&k.only!=='smp');
  if(up.length)return {act:'probe',sk:up[0].id,list:up.slice(0,5).map(k=>k.id),why:'أتقن ما في مستواه، فنفتح له مهارات أعلى'};
  return R('done','', 'لا خطوة مطلوبة الآن')}

 /* ---------- الشهادة ---------- */
 function cert(s,id,now=Date.now()){const k=BY[id],o=status(s,id,now),L=[];const add=(ok,t)=>L.push([!!ok,t]);
  if(k.only!=='smp'){add(!!o.passed&&!o.slip&&o.st!=='doubt',`تقويم نهائي مستقل: ${RULE.final} أسئلة جديدة، و${Math.round(passMark()*100)}٪ صحيحة على الأقل، بلا مساعدة`);
   if(pool(id).some(i=>i.n)&&!Array.isArray(k.bank))add(!!o.final?.n1?.[0]||(!!o.passed&&!o.final?.n1),'تطبيق المهارة في موضع جديد')}
  if(k.smp){const x=o.smp[o.smp.length-1];add(!!o.smpOk&&!o.slip,'عينة أداء يعتمدها المعلم'+(x&&!o.smpOk?x.st==='sent'?' (وصلت وتنتظر المراجعة)':x.st==='weak'?' (العينة السابقة غير كافية)':x.helped?' (سُمعت الكلمات قبل القراءة، فتُعاد)':' (أُعيدت للتحسين)':''))}
  return {ready:L.every(x=>x[0]),list:L,o}}

 /* ---------- ما يخص الصف ---------- */
 function groups(list,now){return SK.map(k=>({k,who:list.filter(s=>s.place||s.ms).filter(s=>status(s,k.id,now).st==='need')})).filter(g=>g.who.length>1).sort((a,b)=>b.who.length-a.who.length)}
 return {SK,BY,RULE,pool,guidedOf,draw,M,push,decide,useItems,tally,judge,status,all,next,cert,groups,band,playable,day,hash,samplesOf,freshCount,itemOf,session,exitItem,typed}}
if(typeof module!=='undefined')module.exports={MSCore,MS_RULE};

/* ================= الشاشات ================= */
function AqraMastery(P){
 const {S,$,$$,esc,words,now,stu,go,save,toast,modal,render,speak,ar}=P,W=P.works,DAY=864e5;
 const C=MSCore({skills:MSK,probe:MS_PROBE,bankQ:typeof BANK_Q==='undefined'?{}:BANK_Q,texts:FLU_BANK,words:P.daily.words3(),clip:(i,a,b)=>P.daily.clipOf(i,a,b),hasAudio:t=>P.hasAudio(t),mastery:()=>P.db().settings.mastery,samples:(sid,sk)=>W.list(sid,{skill:sk})});
 const K=C.BY,nm=id=>K[id]?.n||id,fmt=t=>P.fmtDate(t);
 const D=t=>String(t).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 const TN={place:'سبر البداية',probe:'سبر قصير',verify:'تحقق',lesson:'أداء مستقل في الدرس',final:'التقويم النهائي',review:'مراجعة مؤجلة',teacher:'قرار المعلم'};
 const ST={unk:['لم تُقَس بعد',''],doubt:['تحتاج إلى تحقق','warn'],seen:['ظهرت سليمة، ولم تُثبَت','ok'],need:['يعمل عليها','bad'],near:['أنهى درسها، وبقي التقويم','warn'],wait:['عينة تنتظر المعلم','warn'],ok:['أتقنها','ok'],stable:['أتقنها وثبتت','ok']};
 const SM={unk:'لم نسألك عنها بعد',doubt:'نتأكد منها قريبًا',seen:'تبدو جيدًا فيها',need:'تتعلمها الآن',near:'أنهيت درسها، وبقي التقويم الأخير',wait:'عملك عند المعلم',ok:'أتقنتها',stable:'أتقنتها وما زلت تتذكرها'};
 /* الطلاب التجريبيون (101 إلى 105): أدلة مصنوعة، ليرى المعلم المسار كاملًا من أول دخول.
    مريم وخالد: الدرجة نفسها 8 من 10، والخطأ مختلف. ويوسف متقدم، وعنده شهادة تنتظر الاعتماد. */
 const DEMO={s102:[['lis',2],['mad_r',2],['sen',2],['wrd',2],['ctx',0]],s105:[['lis',2],['ctx',2],['sen',2],['wrd',2],['mad_r',0]],s103:[['ctx',2],['main',2],['dhz',2],['lit',2],['arg',0]]};
 function demo(s){if(!s||s.ms||!DEMO[s.id]||!s.place||P.cloudOn())return s;const m=s.ms={ev:{},used:{},log:[],old:1},t=now(),put=(id,ty,n,bad,d)=>{const I=C.pool(id).slice(d%5,d%5+n);C.push(m,id,{ts:t-d*DAY,t:ty,...C.tally(I.map((it,i)=>({it,ok:i>=bad,ans:it.opts?it.opts[1]:''})))},'demo'+ty+d);C.useItems(s,I,t-d*DAY)};
  DEMO[s.id].forEach(([id,n])=>put(id,'probe',2,2-n,4));const w=DEMO[s.id].at(-1)[0];C.decide(s,w,'verify',`أخطأ في «${nm(w)}» في السبر، فنتأكد هل هو نمط أم خطأ عابر`,t-4*DAY);
  if(s.id==='s103'){put('inf','lesson',6,1,3);put('inf','final',6,0,2);C.decide(s,'inf','final','أنهى درس «الاستنتاج» في يوم سابق، وحان التقويم النهائي ببنود لم يرها',t-2*DAY)}
  put(w,'verify',3,2,1);const x=C.next(s,t);C.decide(s,x.sk,x.act,x.why,t-DAY);return s}
 const mine=()=>stu(S.uid),dry=()=>S.asT||S.role!=='student';

 /* ---------- جلسة العمل: تُحفظ على الجهاز، فيكمل الطالب من مكانه إذا خرج في اليوم نفسه ---------- */
 let R=null;const KEY=()=>'aqra_ms_'+S.uid;
 const store=()=>{if(dry()||!R)return;try{localStorage.setItem(KEY(),JSON.stringify({...R,A:R.A.map(a=>({...a,it:a.it.id}))}))}catch(e){}};
 const drop=()=>{R=null;try{localStorage.removeItem(KEY())}catch(e){}};
 function resume(){if(R&&R.uid===S.uid)return R;if(dry())return null;try{const x=JSON.parse(localStorage.getItem(KEY())||'null');if(!x||C.day(x.t0)!==C.day(now()))return null;x.A=x.A.map(a=>({...a,it:C.itemOf(a.it)}));if(x.A.some(a=>!a.it)||x.Q.some(q=>q.id&&!C.itemOf(q.id)))return null;return R=x}catch(e){return null}}
 const exOf=x=>x&&x[0]?{q:x[0],a:x[1],r:x[2]}:null;
 function start(n){
  const s=mine();n=n||C.next(s,now());const k=K[n.sk];
  if(n.act==='done'||n.act==='wait')return go('home');
  if(n.act==='sample'||k?.only==='smp')return sampleRun(s,k,n);
  const L=C.session(s,n,now()),Q=[];if(!L.length){toast('لا تتوفر أسئلة مسموعة الآن. تأكد من الإنترنت، ثم حاول مرة أخرى.');return go('home')}
  if(n.act==='lesson'){Q.push({b:'goal'});if(n.alt)Q.push({b:'alt'});k.model.forEach((_,i)=>Q.push({b:'model',m:i}))}
  L.forEach((x,i)=>{if(n.act==='lesson'&&x.b==='a'&&L[i-1]?.b==='g')Q.push({b:'solo'});Q.push({b:x.b,id:x.i.id})});
  R={uid:S.uid,n,t0:now(),i:0,Q,A:[],bad:0,more:0};store();go('ms')}
 const STAGE={goal:'الهدف',alt:'طريقة أخرى',model:'أتعلّم',g:'أتدرّب مع مساعدة',solo:'وحدي',a:'وحدي',n:'في موضع جديد',e:'قبل أن أخرج',c:''},ACT={probe:'أسئلة قصيرة',verify:'نتأكد',lesson:'درس',final:'التقويم الأخير',review:'هل ما زلت تتذكر؟'};
 function vRun(){
  if(!resume())return go('home');const q=R.Q[R.i],k=K[R.n.sk],it=q.id&&C.itemOf(q.id);
  $('#app').innerHTML=`<div class="drun ms"><div class="dtop"><button class="dx" id="quit" aria-label="خروج، ويبقى عملك محفوظًا">✕</button><span class="msbar" role="progressbar" aria-valuemin="0" aria-valuemax="${R.Q.length}" aria-valuenow="${R.i}"><i style="width:${Math.round(100*R.i/R.Q.length)}%"></i></span></div>
   <p class="mst"><b>${ACT[R.n.act]}</b>${STAGE[q.b]?` · ${STAGE[q.b]}`:''}${R.n.act!=='lesson'?` · ${ar(R.i+1)} من ${ar(R.Q.length)}`:''}</p><div id="item"></div></div>`;
  $('#quit').onclick=()=>{P.stopAudio();store();const d=dry();if(d)R=null;go('home')};
  const box=$('#item');
  if(!it)return ({goal,alt,model,solo})[q.b](box,k,q);
  if(!dry()&&!q.seen){q.seen=1;C.useItems(mine(),[it],now());save()}
  item(box,it,q,k)}
 const next=()=>{P.stopAudio();R.i++;if(R.i<R.Q.length){store();render();window.scrollTo(0,0);return}
  if(R.n.act==='lesson'&&!R.exit){R.exit=1;const e=C.exitItem(mine(),R.n.sk,R.A.filter(a=>a.b!=='g'),R.Q.filter(x=>x.id),now());if(e){R.Q.push({b:'e',id:e.id});store();return render()}}
  finish()};
 const nx=(l='التالي')=>`<button class="btn pri" id="next">${l}</button>`,bind=()=>{$('#next').onclick=next};
 const en=t=>S.en&&t?`<p class="en">${esc(t)}</p>`:'';
 function goal(box,k){const x=exOf(R.n.ex);box.innerHTML=`<h1 class="rd msh">${words(k.t)}</h1><div class="msgoal"><p><b>هدفي</b><span class="rd">${words(k.goal)}</span></p><p><b>أنجح حين</b><span class="rd">${words(k.crit)}</span></p></div>${en(k.en)}
   <div class="mswhy"><b>لماذا هذا الدرس؟</b> ${esc(why(R.n))}${x?`<p class="msx"><span>${x.q===x.r?'':`<bdi class="rd">${esc(x.q)}</bdi>`}</span><span>اخترت: <bdi class="rd">${esc(x.a||'لا أعرف')}</bdi></span><span>الصواب: <bdi class="rd">${esc(x.r)}</bdi></span></p>`:''}</div>${nx('أبدأ')}`;bind()}
 const talk=(box,m)=>{box.innerHTML=`<h2 class="rd msh">${words(m.title)}</h2>${m.big?`<div class="msbig rd">${esc(m.big)}</div>`:''}${m.say&&P.hasAudio(m.say)?`<div class="dear"><button class="btn" id="mp">استمع</button></div>`:''}<p class="rd mstx">${/[<]/.test(m.body)?m.body:words(m.body)}</p>${nx()}`;$('#mp')?.addEventListener('click',()=>speak(m.say));bind()};
 function model(box,k,q){talk(box,k.model[q.m])}
 function alt(box,k){talk(box,k.alt)}
 function solo(box){box.innerHTML=`<h2 class="rd msh">${words('الْآنَ وَحْدَكَ')}</h2><p class="rd mstx">${words('أَجِبْ عَنِ الْأَسْئِلَةِ الْآتِيَةِ دُونَ مُسَاعَدَةٍ.')}</p><p>إن احتجت إلى تلميح فاطلبه، لكن السؤال لا يُحسب عندها.</p>${nx('أنا جاهز')}`;bind()}

 /* ---------- بند واحد ---------- */
 const secret=k=>!k.tts; /* في مهارات القراءة لا يُسمع النص قبل أن يحاول الطالب */
 function item(box,it,q,k){
  k=K[it.sk];const guided=q.b==='g',les=R.n.act==='lesson',txt=t=>secret(k)?esc(t):words(t);let val=null,help=0,plays=0,done=false;
  const heard=it.k==='h'||it.k==='t',src=it.clip||it.say,O=it.opts?(q.o=q.o||P.shuffle(it.opts.map((_,i)=>i))):null,parts=it.k==='o'?(q.o=q.o||P.shuffle(it.parts.map((_,i)=>i))):null;let built=[];
  box.innerHTML=`${it.pic?`<div class="mspic" aria-hidden="true">${esc(it.pic)}</div>`:''}<p class="rd dq">${words(it.q)}</p>${en(it.en)}
   ${it.show?`<div class="rd ${it.long||it.show.length>28?'mslong':'msbig'}">${txt(it.show)}</div>`:''}
   ${heard?`<div class="dear"><button class="btn acc" id="mp">استمع</button>${it.clip?'':'<button class="btn" id="mps">ببطء</button>'}<span class="small" id="mpe" role="status"></span></div>`:''}
   ${O?`<div class="opts msopts ${it.opts.some(o=>o.length>22)?'long':''}">${O.map(i=>`<button class="opt" data-i="${i}" aria-pressed="false">${esc(it.opts[i])}</button>`).join('')}</div>`:''}
   ${parts?`<div id="ans" class="tiles" aria-label="الكلمة التي تبنيها"></div><div id="pool" class="tiles"></div>`:''}
   ${it.k==='t'?`<div><input id="mt" type="text" class="rd" dir="rtl" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="اكتب الكلمة هنا">${P.kbHtml()}</div>`:''}
   <div id="hint"></div><div id="fb" role="status"></div>
   <div class="row msact"><button class="btn pri" id="chk" disabled>${guided?'تحقق':'التالي'}</button>${guided||les?'<button class="btn" id="hlp">تلميح</button>':''}<button class="idk" id="idk">لا أعرف</button></div>`;
  const ready=()=>{$('#chk').disabled=val==null||val===''||done};
  $$('.msopts .opt').forEach(b=>b.onclick=()=>{if(done)return;val=+b.dataset.i;$$('.msopts .opt').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-pressed',x===b)});ready()});
  if(parts){const draw=()=>{$('#ans').innerHTML=built.map((i,j)=>`<button class="tile" data-k="${j}">${esc(it.parts[i])}</button>`).join('')||'<span class="mut small">اضغط المقاطع بالترتيب</span>';$('#pool').innerHTML=parts.filter(i=>!built.includes(i)).map(i=>`<button class="tile" data-i="${i}">${esc(it.parts[i])}</button>`).join('');
    $$('#pool .tile').forEach(b=>b.onclick=()=>{if(done)return;built.push(+b.dataset.i);draw()});$$('#ans .tile').forEach(b=>b.onclick=()=>{if(done)return;built.splice(+b.dataset.k,1);draw()});val=built.length===it.parts.length?1:null;ready()};draw()}
  if(it.k==='t'){const t=$('#mt');P.bindKb(t);t.oninput=()=>{val=t.value.trim();ready()};t.onkeydown=e=>{if(e.key==='Enter'&&val&&!done)$('#chk').click()}}
  /* الصوت: إن تعطّل استُبدل البند، ولا يُحسب على الطالب */
  if(heard){let ok=false;const fail=()=>{if(ok||done||!box.isConnected||!$('#mp'))return;swap(it,q)};
   const u=P.srcOf(src);if(!u)return swap(it,q);const a=new Audio();a.preload='auto';const tm=setTimeout(fail,9000);a.oncanplay=a.onloadeddata=()=>{ok=true;clearTimeout(tm)};a.onerror=()=>{clearTimeout(tm);fail()};a.src=u;
   const play=s=>{plays++;speak(src,s)};$('#mp').onclick=()=>play(false);$('#mps')?.addEventListener('click',()=>play(true));if(R.i>0||R.n.act!=='probe')setTimeout(()=>{if(!plays&&$('#mp')&&box.contains($('#mp')))play(false)},350)}
  $('#hlp')?.addEventListener('click',()=>{help=1;$('#hint').innerHTML=`<div class="fb mshint rd">${words(k.hint)}</div>`;$('#hlp').disabled=true});
  const answer=idk=>{if(done)return;done=true;P.stopAudio();let ok=false,ans='',other=0;
   if(idk)ans='لا أعرف';else if(O){ok=val===0;ans=it.opts[val]}else if(parts){ans=built.map(i=>it.parts[i]).join(' + ');ok=built.every((i,j)=>it.parts[i]===it.parts[j])}else{const r=C.typed(it,val);ok=r.ok;other=r.other;ans=val}
   if(!guided){R.A.push({it,b:q.b,ok,ans,help:help||undefined});return next()}
   R.A.push({it,b:'g',ok,ans,help:1});show(ok,ans,other)};
  function show(ok,ans,other){const right=it.k==='o'?it.parts.join(' + '):it.k==='t'?it.say:it.opts[0];
   if(O)$$('.msopts .opt').forEach(b=>{b.disabled=true;if(+b.dataset.i===0)b.classList.add('right');else if(+b.dataset.i===val)b.classList.add('wrong')});if($('#mt'))$('#mt').disabled=true;
   $('.msact').remove();$('#hint').innerHTML='';if(ok)P.celebrate();
   $('#fb').innerHTML=`<div class="fb ${ok?'ok':'bad'}"><b>${ok?'صحيح.':'ليس بعد.'}</b> ${ok&&!other?'':`<span class="rd">الصواب: ${esc(right)}</span>`}${other?' المهارة صحيحة، وانتبه إلى حرف آخر في الكلمة.':''}${it.why?`<p class="rd">${words(it.why)}</p>`:ok?'':`<p class="rd">${words(k.hint)}</p>`}</div>${nx()}`;
   if(!ok){R.bad++;if(R.more<2){const e=C.draw(mine(),it.sk,1,{now:now(),keep:9,skip:R.Q.filter(x=>x.id),only:x=>x.asp===it.asp&&!x.n})[0];if(e){R.more++;R.Q.splice(R.i+1,0,{b:'g',id:e.id})}}if(R.bad===2&&!R.n.alt)R.Q.splice(R.i+1,0,{b:'alt'})}
   else if(!help&&R.A.length===2&&R.A.every(a=>a.b==='g'&&a.ok)&&!R.bad){/* أصاب مرتين دون خطأ: لا نطيل */const j=R.Q.findIndex((x,i)=>i>R.i&&x.b==='g');if(j>0)R.Q.splice(j,1)}
   store();bind()}
  $('#chk').onclick=()=>answer();$('#idk').onclick=()=>answer(true)}
 function swap(it,q){R.tech=(R.tech||0)+1;const e=R.tech<=3&&C.draw(mine(),it.sk,1,{now:now(),fresh:R.n.act==='final',skip:R.Q.filter(x=>x.id),only:x=>x.asp===it.asp})[0];
  toast('تعذّر تشغيل الصوت. لن يُحسب هذا السؤال عليك.');if(e){R.Q[R.i]={b:q.b,id:e.id};store();return render()}
  if(q.b!=='g')R.A.push({it,b:q.b,ok:false,tech:1});next()}

 /* ---------- نهاية الجلسة: الدليل، ثم القرار، ثم ما يقال للطالب ---------- */
 function finish(){
  const s=mine(),n=R.n,t=now(),by={};R.A.filter(a=>a.b!=='g').forEach(a=>(by[a.it.sk]=by[a.it.sk]||[]).push(a));
  if(dry()){R=null;toast('انتهت المعاينة، ولم يُحفظ شيء.');return go('home')}
  const m=C.M(s),was=n.sk&&n.act!=='probe'?C.status(s,n.sk,t).st:'',res={act:n.act,sk:n.sk,probe:[]};
  for(const id in by){const e={ts:t,t:n.act,...C.tally(by[id])},seenB=n.act==='probe'?C.status(s,id,t).st:'';C.push(m,id,e);if(n.act==='probe')res.probe.push([id,C.status(s,id,t).st,seenB]);else{res.e=e;res.j=C.judge(n.act,e)}}
  if(n.pin&&m.pin&&m.pin.sk===n.sk)m.pin=null;
  const x=C.next(s,t);res.next=x;res.st=n.sk&&n.act!=='probe'?C.status(s,n.sk,t).st:'';
  C.decide(s,x.sk||'',x.act,x.why,t);
  P.addLog(s,{kind:'ms',id:'ms:'+n.act+':'+(n.sk||''),title:(TN[n.act]||'')+(n.act==='probe'?'':': '+nm(n.sk)),s:STR[K[n.sk]?.s]||'read',res:n.act==='final'&&res.j?.ok?'mastered':res.j&&res.j.ok===false?'retry':'done',sc:Object.values(by).flat().filter(a=>a.ok&&!a.help).length,mx:Object.values(by).flat().filter(a=>!a.tech).length,mins:Math.max(1,Math.min(40,Math.round((t-R.t0)/6e4)))});
  drop();save();if(res.j?.ok)P.celebrate();S.D.ms=res;go('msdone')}
 const STR={phon:'phon',read:'read',comp:'comp',listen:'listen',dict:'dict',hand:'hand',speak:'speak',write:'write',adv:'adv',vocab:'vocab'};
 function vDone(){const s=mine(),r=S.D?.ms;if(!r)return go('home');const k=K[r.sk],x=C.next(s,now()),c=r.act==='final'&&r.j?.ok?C.cert(s,r.sk,now()):null;let h='',b='';
  if(r.act==='probe'){const bad=r.probe.filter(p=>['doubt','need'].includes(p[1]));h='شكرًا لك';b=bad.length?`نريد أن نتأكد من: ${bad.map(p=>`<b>${esc(plainT(p[0]))}</b>`).join('، ')}. وبقية إجاباتك جيدة.`:'إجاباتك كلها صحيحة. ننتقل إلى أسئلة أخرى.'}
  else if(r.j?.ok===null){h='لم نحكم بعد';b=esc(r.j.why)+'. لا يُحسب هذا عليك.'}
  else if(r.act==='verify'){h=r.j.ok?'تأكدنا: أنت تعرف هذا':'عرفنا ما نتعلمه الآن';b=r.j.ok?'لن نعيد عليك درسًا تعرفه.':`<span class="rd">${words(k.goal)}</span>`}
  else if(r.act==='lesson'){h=r.j.ok?'أحسنت، أجبت وحدك':'نحتاج إلى طريقة أخرى';b=(r.e.s?`أصبت وحدك في ${ar(r.e.s)} من ${ar(r.e.m)}. `:'')+(r.j.ok?'في يوم آخر نسألك أسئلة جديدة، لنتأكد أنك أتقنتها.':'سنشرحها لك بشكل مختلف، وبأمثلة جديدة.')}
  else if(r.act==='final'){h=r.j.ok?'أتقنت هذه المهارة':'اقتربت';b=r.j.ok?`أصبت في ${ar(r.e.s)} من ${ar(r.e.m)}، وكلها أسئلة جديدة، ودون مساعدة.`:(r.e.s?`أصبت في ${ar(r.e.s)} من ${ar(r.e.m)}. `:'')+`نتدرب مرة أخرى، ثم تحاول من جديد.`}
  else{h=r.j.ok?'ما زلت تتذكرها':'نراجعها معًا';b=r.j.ok?'ثبتت هذه المهارة.':'النسيان طبيعي. نعود إليها بشرح مختلف.'}
  const cont=['probe','verify','lesson','sample','final'].includes(x.act)&&!heavy(s);
  $('#app').innerHTML=`<div class="drun ms"><h1 class="dh">${h}</h1><p>${b}</p>${c?certBox(s,k):''}<div class="mswhy"><b>${cont?'خطوتك التالية':'بعد ذلك'}:</b> ${esc(label(x))}. ${esc(why(x))}</div>${cont?`<button class="btn pri dgo" id="mgo">${goT(x)}</button><button class="btn dwide" id="mh">أكمل لاحقًا</button>`:'<button class="btn pri dgo" id="mh">إلى صفحتي</button>'}</div>`;
  $('#mgo')?.addEventListener('click',()=>start());$('#mh').onclick=()=>go('home')}
 const plainT=id=>P.plain(K[id].t);
 const today=s=>Object.values(C.M(s).ev).flat().filter(e=>C.day(e.ts)===C.day(now())&&!['place','teacher'].includes(e.t));
 /* يكفي في اليوم درس أو تقويم مع ما قبله من تحقق. نترك الباقي لاختيار الطالب */
 const heavy=s=>today(s).filter(e=>['lesson','final'].includes(e.t)).length>0;
 const q=n=>n.sk?`«${plainT(n.sk)}»`:'';
 const label=n=>({lesson:'درس '+q(n),verify:'ثلاثة أسئلة للتأكد',final:'تقويم أخير '+q(n),review:'مراجعة '+q(n),sample:'عمل لمعلمك '+q(n),probe:'أسئلة قصيرة',wait:n.sk?plainT(n.sk):'',done:'أنهيت كل ما عندك'})[n.act];
 const goT=n=>({lesson:'ابدأ الدرس',verify:'أجب عن ثلاثة أسئلة',final:'ابدأ التقويم',review:'راجع الآن',sample:'سجّل أو اكتب',probe:'ابدأ الأسئلة'})[n.act]||'ابدأ';
 /* السبب كما يقال للطالب: جملة قصيرة بلا مصطلحات */
 function why(n){if(n.pin)return 'اختاره معلمك لك.';const k=K[n.sk];switch(n.act){
  case 'lesson':return k.only==='smp'?'نريد أن نرى عملك بيدك أو نسمع صوتك.':n.goal?`تحتاج إليه قبل درس «${plainT(n.goal)}».`:n.alt?'أخطأت فيه من قبل، فنشرحه لك بطريقة أخرى.':'أخطأت فيه أكثر من مرة في الأسئلة السابقة.';
  case 'verify':return n.goal?`نتأكد أنك تعرف «${plainT(n.sk)}» قبل الدرس التالي.`:'أخطأت في سؤال، فنتأكد: هل كان سهوًا؟';
  case 'final':return 'أسئلة جديدة تجيب عنها وحدك.';case 'review':return 'تعلمتها قبل أيام، فنتأكد أنك ما زلت تتذكرها.';
  case 'sample':return 'نجحت في الأسئلة، وبقي أن يسمع معلمك قراءتك أو يرى كتابتك.';case 'probe':return 'لنعرف ما تعرفه وما تحتاج إليه.';
  case 'wait':return n.dry?'معلمك يسألك عنها بنفسه.':n.rest?'تدربت عليها كثيرًا اليوم. نعود إليها غدًا.':'التقويم الأخير غدًا.';default:return ''}}

 /* ---------- عينة الأداء: قراءة أو خط أو تحدث أو كتابة ---------- */
 function sampleRun(s,k,n){const m=k.smp,L=C.samplesOf(s,k),i=L.length;let it;
  if(m.k==='write'){const x=m.sets[i%m.sets.length];it={type:'write',q:m.text?x[1]:x[0],text:m.text?x[0]:'',minWords:m.min,starters:m.starters,crit:m.crit.map(c=>c[1]),skill:m.id,task:'ms:'+k.id}}
  else if(m.id==='rd_flu'){const used=L.map(w=>w.text),P0=C.band(s),T=FLU_BANK.map(b=>b.paras.join(' ')).map(t=>[t,t.split(/\s+/).length]).filter(x=>x[1]>=[30,45,70,90][P0]&&x[1]<=[60,90,130,170][P0]&&!used.includes(x[0]));it={type:'voice',q:m.q,text:(T[C.hash(s.id+i).charCodeAt(0)%T.length]||T[0]||[FLU_BANK[0].paras.join(' ')])[0],secs:60,mute:true}}
  else{const x=m.sets[i%m.sets.length];it=m.ask?{type:'voice',q:x[0],secs:45}:{type:m.k,q:m.q,words:x,mute:true,lines:m.id==='hw_line'}}
  Object.assign(it,{skill:m.id,task:'ms:'+k.id,title:k.n,self:false,optional:true});
  const pre=n.act==='lesson'?[{it:{type:'info',title:k.t,body:`${words(k.goal)}`},stage:'goal'},...(n.alt?[k.alt]:k.model).map(x=>({it:{type:'info',title:x.title,big:x.big,say:x.say&&P.hasAudio(x.say)?x.say:'',body:x.body},stage:'t'}))]:[];
  if(!dry()&&n.act==='lesson'){C.push(C.M(s),k.id,{ts:now(),t:'lesson',s:0,m:0});save()}
  P.newRun({kind:'ms',title:P.plain(k.t),step:null,screens:[...pre,{it,stage:'task'}],end:()=>{const r=P.run(),q=mine();if(r?.sent&&!dry()){const x=C.next(q,now());C.decide(q,k.id,'sample',`أرسل عينة في «${k.n}»، وتنتظر حكم المعلم`,now());if(C.M(q).pin?.sk===k.id)C.M(q).pin=null;P.addLog(q,{kind:'ms',id:'ms:sample:'+k.id,title:'عينة: '+k.n,s:STR[k.s],res:'pending',sc:0,mx:0,mins:4});toast('أُرسل عملك إلى معلمك.')}go('home')}})}
 W.onReview(w=>{const s=stu(w.sid),k=MSK.find(x=>x.smp&&x.smp.id===w.skill);if(!s||!k)return;const id='w'+w.id+'_'+(w.rv?.at||''),m=C.M(s);if(m.log.some(l=>l.id===id))return;
  const x=C.next(s,now());m.log.push({id,ts:w.rv?.at||now(),sk:k.id,act:'sample',why:({ok:`اعتمد المعلم عينة «${k.n}»`,back:`أعاد المعلم عينة «${k.n}» للتحسين`,weak:`عينة «${k.n}» لم تكفِ للحكم، فتُعاد دون أن تُحسب خطأ`})[w.st]+(x.sk?`. القرار التالي: ${ACTT[x.act]} «${nm(x.sk)}»`:'')});save()});
 const ACTT={probe:'سبر قصير يبدأ بـ',verify:'تحقق من',lesson:'درس',final:'التقويم النهائي في',review:'مراجعة',sample:'عينة أداء في',wait:'انتظار',done:'لا شيء'};

 /* ---------- صفحة الطالب ---------- */
 function home(s){if(!s.place)return '';demo(s);const r=resume();
  if(r)return `<section class="mscard"><h2>عندك عمل لم يكتمل</h2><p class="rd">${esc(label(r.n))}</p><button class="btn pri dgo" data-ms="resume">أكمل</button></section>`;
  const n=C.next(s,now());if(n.act==='done')return '';const h=heavy(s)||n.act==='wait',C1=W.awards(s.id).filter(a=>a.kind==='cert'&&!(s.cseen||[]).includes(a.id));
  return `${C1.map(a=>`<section class="mscard ok"><h2>نلت شهادة</h2><p>${esc(a.title)}</p><button class="btn pri" data-ms="cert:${esc(a.id)}">افتح شهادتي</button></section>`).join('')}<section class="mscard ${h?'calm':''}"><span class="small">${h?'أنهيت خطوتك اليوم. القادم:':'ابدأ بهذه الخطوة'}</span><h2 class="rd">${esc(label(n))}</h2><p>${esc(why(n))}</p>${n.act==='wait'?'':`<button class="btn ${h?'':'pri dgo'}" data-ms="go">${h?'أريد أن أتابع الآن':goT(n)}</button>`}<button class="btn sm mslink" data-ms="mine">مهاراتي وشهاداتي</button></section>`}
 const left=(s,k)=>C.cert(s,k.id,now()),awardOf=(s,id)=>W.awards(s.id).find(a=>a.kind==='cert'&&a.skill===id);
 function certBox(s,k,big){const c=left(s,k),a=awardOf(s,k.id);if(a)return `<div class="mscert ok"><b>شهادتك جاهزة.</b> <button class="btn pri" data-ms="cert:${esc(a.id)}">افتح الشهادة</button></div>`;
  return `<div class="mscert"><b>${c.ready?'أنجزت كل المطلوب. بقي اعتماد معلمك.':'الطريق إلى الشهادة'}</b><ul>${c.list.map(([ok,t])=>`<li class="${ok?'y':'n'}">${ok?'✓':'○'} ${esc(D(t))}</li>`).join('')}<li class="n">○ اعتماد المعلم للشهادة</li></ul></div>`}
 function vMine(){const s=mine(),T=C.all(s,now()),n=C.next(s,now()),L=MSK.filter(k=>T[k.id].st!=='unk').sort((a,b)=>rank(T[a.id])-rank(T[b.id])),A=W.awards(s.id).filter(a=>a.kind==='cert');
  const cur=L.filter(k=>['need','near','wait'].includes(T[k.id].st)||(['ok','stable'].includes(T[k.id].st)&&!awardOf(s,k.id))),rest=L.filter(k=>!cur.includes(k)),un=MSK.length-L.length;
  $('#app').innerHTML=`<h1 class="dh">مهاراتي وشهاداتي</h1>
   <h2 class="dwk">شهاداتي</h2>${A.length?`<div class="msawards">${A.map(a=>`<button class="btn" data-ms="cert:${esc(a.id)}">${esc(a.title)}<small>${esc(D(fmt(a.at)))}</small></button>`).join('')}</div>`:'<p>لم تنل شهادة بعد. تنالها حين تجيب وحدك عن أسئلة جديدة، ويعتمد معلمك عملك.</p>'}
   ${cur.length?`<h2 class="dwk">أعمل عليها الآن</h2>${cur.slice(0,6).map(k=>`<div class="card msk"><h3 class="rd">${words(k.t)}</h3><p>${SM[T[k.id].st]}</p>${certBox(s,k)}${n.sk===k.id&&!['wait','done'].includes(n.act)?`<button class="btn pri" data-ms="go">${goT(n)}</button>`:''}</div>`).join('')}`:''}
   ${cur.some(k=>k.id===n.sk)||['wait','done'].includes(n.act)?'':`<div class="mswhy"><b>ابدأ من هنا:</b> ${esc(label(n))}. <button class="btn pri" data-ms="go">${goT(n)}</button></div>`}
   ${rest.length?`<h2 class="dwk">بقية المهارات</h2><ul class="mslist">${rest.map(k=>`<li><span class="rd">${esc(P.plain(k.t))}</span><span class="small">${SM[T[k.id].st]}</span></li>`).join('')}</ul>`:''}${un?`<p class="small mut">مهارات لم نسألك عنها بعد: ${ar(un)}. هذا لا يعني أنك ضعيف فيها.</p>`:''}<button class="btn" id="mbk">رجوع</button>`;
  $('#mbk').onclick=()=>go('home');bindAll($('#app'))}
 const rank=o=>['need','near','wait','doubt','ok','stable','seen','unk'].indexOf(o.st);

 /* ---------- الشهادة ---------- */
 const sign=()=>{if(S.guest)return P.db().settings.sign||{};try{return JSON.parse(localStorage.getItem('aqra_sign')||'{}')}catch(e){return {}}};
 function setSign(o){if(S.guest){P.db().settings.sign=o;return}try{localStorage.setItem('aqra_sign',JSON.stringify(o))}catch(e){}}
 async function approve(s,id){const k=K[id],c=C.cert(s,id,now());if(!c.ready)return toast('لم تكتمل الشروط بعد.');if(awardOf(s,id))return;const g=sign(),o=c.o,pt=o.passed||now();
  const a={kind:'cert',skill:id,title:k.cert,crit:P.plain(k.crit),rule:c.list.map(x=>D(x[1])),on:pt,at:now(),by:g.t||'',school:g.s||'',ev:'A-'+C.hash(s.id+id+(o.final?.id||'')+(o.smpOk?.id||'')).toUpperCase(),src:[o.final?.id,o.smpOk?.id].filter(Boolean)};
  C.decide(s,id,'cert',`اعتمد المعلم شهادة «${k.n}»، ورقم دليلها ${a.ev}`,now());const ok=await W.award(s.id,'cert-'+id,a);save();toast(ok===false?'حُفظت الشهادة على جهازك، وتصل إلى الطالب حين يعود الإنترنت.':'اعتمدتَ الشهادة. يراها الطالب في صفحته.');render()}
 function wrap(x,t,w){const L=[];let c='';t.split(/\s+/).forEach(v=>{const y=c?c+' '+v:v;if(x.measureText(y).width>w&&c){L.push(c);c=v}else c=y});if(c)L.push(c);return L}
 async function paint(a,name){const Wd=1240,H=1754,c=document.createElement('canvas');c.width=Wd;c.height=H;const x=c.getContext('2d');
  try{await Promise.race([Promise.all(['700 90px Amiri','400 44px Amiri'].map(f=>document.fonts.load(f,'شهادة إتقان'))),new Promise(r=>setTimeout(r,4000))])}catch(e){}
  const F=(n,w=400)=>`${w} ${n}px Amiri, "Noto Naskh Arabic", "Traditional Arabic", serif`;x.direction='rtl';x.textAlign='center';x.fillStyle='#fffdf7';x.fillRect(0,0,Wd,H);
  x.strokeStyle='#173f8a';x.lineWidth=10;x.strokeRect(50,50,Wd-100,H-100);x.strokeStyle='#c99a1e';x.lineWidth=4;x.strokeRect(74,74,Wd-148,H-148);
  const M=Wd/2;let y=130;const T=(t,n,w,col,gap,mw=Wd-300)=>{x.font=F(n,w);x.fillStyle=col;wrap(x,t,mw).forEach(l=>{y+=n;x.fillText(l,M,y);y+=n*.55});y+=gap};
  if(a.school)T(a.school,46,700,'#173f8a',10);y=Math.max(y,230);T('شهادة إتقان مهارة',92,700,'#173f8a',30);T('تُمنح إلى',44,400,'#444',6);
  x.font=F(84,700);let n=84;while(n>44&&x.measureText(name).width>Wd-260)x.font=F(n-=4,700);T(name,n,700,'#8a2a12',0);x.strokeStyle='#c99a1e';x.lineWidth=3;x.beginPath();x.moveTo(M-300,y+8);x.lineTo(M+300,y+8);x.stroke();y+=50;
  T('تقديرًا لإتقان مهارة',44,400,'#444',4);T(a.title,58,700,'#173f8a',26);T('المعيار الذي تحقق',38,700,'#444',2);(a.rule||[]).forEach(r=>T('• '+r.replace(/\s*\(.*\)$/,''),36,400,'#222',2));
  y=Math.max(y+40,1400);const D=t=>new Date(t).toLocaleDateString('ar-AE-u-nu-arab',{day:'numeric',month:'long',year:'numeric'}),cell=(cx,h,v)=>{x.font=F(34);x.fillStyle='#666';x.fillText(h,cx,y);x.font=F(42,700);x.fillStyle='#222';let q=42;while(q>24&&x.measureText(v).width>480)x.font=F(q-=2,700);x.fillText(v,cx,y+62)};
  cell(Wd-330,'تاريخ الإتقان',D(a.on));cell(330,'اعتمدها المعلم',a.by||'....................');x.font=F(28);x.fillStyle='#666';x.fillText('رقم الدليل: \u2066'+a.ev+'\u2069  ·  '+(P.db().settings.name||'أقرأ وأعبّر'),M,H-118);return c}
 /* ملف PDF من صفحة واحدة فيه صورة الشهادة: الحروف مرسومة، فتظهر متصلة وصحيحة الاتجاه في أي قارئ */
 async function pdf(c){const J=new Uint8Array(await (await new Promise(r=>c.toBlob(r,'image/jpeg',.92))).arrayBuffer()),E=new TextEncoder(),B=[],at=[];let n=0;const put=x=>{const b=typeof x==='string'?E.encode(x):x;B.push(b);n+=b.length},ob=(i,f)=>{at[i]=n;put(i+' 0 obj\n');f();put('\nendobj\n')};
  put('%PDF-1.4\n');put(new Uint8Array([37,226,227,207,211,10]));ob(1,()=>put('<</Type/Catalog/Pages 2 0 R>>'));ob(2,()=>put('<</Type/Pages/Kids[3 0 R]/Count 1>>'));ob(3,()=>put('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>'));
  const s='q 595 0 0 842 0 0 cm /I Do Q';ob(4,()=>put(`<</Length ${s.length}>>\nstream\n${s}\nendstream`));ob(5,()=>{put(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${J.length}>>\nstream\n`);put(J);put('\nendstream')});
  const x=n;put('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(i=>String(at[i]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(B,{type:'application/pdf'})}
 function vCert(){const a=(P.db().awards||{})[S.arg],s=a&&stu(a.sid);if(!a||!s||(S.role!=='teacher'&&s.id!==S.uid))return go(S.role==='teacher'?'teacher':'home');
  if(S.role==='student'&&!S.asT&&!(s.cseen||[]).includes(a.id)){s.cseen=[...(s.cseen||[]),a.id];save()}
  $('#app').innerHTML=`<div class="row noprint" style="justify-content:space-between"><button class="btn" id="cb">رجوع</button><div class="row"><button class="btn pri" id="cpdf" disabled>نزّل الشهادة PDF</button><button class="btn" id="cprt" disabled>اطبع</button></div></div><div class="mspaper" id="cpv"><p class="mut">تُجهَّز الشهادة…</p></div>`;
  $('#cb').onclick=()=>go(S.role==='teacher'?'teacher':S.role==='parent'?'parent':'msme');
  /* الأسماء لا تُرفع إلى الخادم. فإن لم يُكتب الاسم على هذا الجهاز نترك مكانه خاليًا */
  const none=P.cloudOn()&&/^(صديقي|الطالب \S+)$/.test(s.name);if(none&&S.role==='student')P.askName();
  paint(a,none?'....................':s.name).then(c=>{if(!$('#cpv'))return;const i=new Image();i.alt=`شهادة إتقان: ${s.name}، ${a.title}، ${fmt(a.on)}، رقم الدليل ${a.ev}`;i.src=c.toDataURL('image/jpeg',.92);$('#cpv').replaceChildren(i);$('#cpdf').disabled=$('#cprt').disabled=false;
   $('#cpdf').onclick=async()=>{const l=document.createElement('a');l.href=URL.createObjectURL(await pdf(c));l.download=`شهادة-${s.name}-${nm(a.skill)}.pdf`.replace(/[^\u0600-\u06FF\w.-]+/g,'-');document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),6e4)};$('#cprt').onclick=()=>window.print()})}

 /* ---------- المعلم ---------- */
 const qt=t=>/^«[^«]*»$/.test(t)?esc(t):`«${esc(t)}»`; /* الجواب المقتبس من النص له قوساه */
 const line=e=>`${D(fmt(e.ts))}: ${TN[e.t]||e.t}، ${e.t==='teacher'?esc(e.why||''):e.m?`${ar(e.s)} من ${ar(e.m)}`:'اطّلع على الشرح'}${e.help?`، منها ${ar(e.help)} بمساعدة لم تُحسب`:''}${e.tech?`، وتعطّل صوت ${ar(e.tech)}`:''}${e.old?' (سجل قديم بلا تفاصيل)':''}${e.w?.length?`<br><span class="small">أخطاؤه: ${e.w.map(w=>`<bdi>${esc(w[0])}</bdi> اختار ${qt(w[1]||'لا أعرف')} والصواب ${qt(w[2])}`).join('؛ ')}</span>`:''}`;
 function teacher(s){demo(s);if(!s.place&&!s.ms)return '';const T=C.all(s,now()),n=C.next(s,now()),m=C.M(s),k=K[n.sk],by=f=>MSK.filter(x=>f(T[x.id])),names=L=>L.map(x=>esc(x.n)+(L===weak&&['ok','stable'].includes(T[x.id].st)?' (أتقنها بعد ذلك)':'')).join('، ')||'لا شيء';
  const weak=by(o=>['doubt','need','near'].includes(o.was)||['doubt','need'].includes(o.st)),good=by(o=>['seen','ok','stable'].includes(o.st)).filter(x=>!weak.includes(x)),un=by(o=>o.st==='unk');
  const E=Object.entries(m.ev).flatMap(([id,L])=>L.map(e=>({...e,sk:id}))).sort((a,b)=>b.ts-a.ts),sc=E.reduce((a,e)=>e.t==='probe'?[a[0]+e.s,a[1]+e.m]:a,[0,0]),work=E.filter(e=>e.t!=='place').slice(0,4),log=m.log.slice(-4).reverse(),dec=m.log.length>1;
  const near=[...new Set([...by(o=>['ok','stable','wait'].includes(o.st)).map(x=>x.id),n.sk])].filter(id=>K[id]&&!awardOf(s,id)).slice(0,4),A=W.awards(s.id).filter(a=>a.kind==='cert');
  const smp=k?.smp?C.samplesOf(s,k):[];
  return `<div class="card mst6"><h3>من السبر إلى الشهادة</h3><dl>
   <dt>ماذا كشف السبر؟</dt><dd>${sc[1]?`أجاب عن ${ar(sc[0])} من ${ar(sc[1])} في السبر القصير. `:''}${weak.length?`<b>يحتاج إلى عمل:</b> ${names(weak)}. `:'لم يظهر ضعف مؤكد. '}<b>سليم:</b> ${names(good)}.${un.length?` <span class="mut">لم يُقَس بعد: ${ar(un.length)} مهارة، ولا نعدّها ضعفًا.</span>`:''}</dd>
   <dt>لماذا هذه الخطوة؟</dt><dd>${k||n.act==='probe'?`<b>${n.act==='probe'?'سبر قصير':`${ACTT[n.act]} «${esc(k.n)}»`}.</b> `:''}${esc(D(n.why))}.${n.ex?` مثال: اختار ${qt(n.ex[1]||'لا أعرف')} والصواب ${qt(n.ex[2])}.`:''}</dd>
   <dt>ماذا فعل؟</dt><dd>${work.length?`<ul>${work.map(e=>`<li><b>${esc(nm(e.sk))}</b>، ${line(e)}</li>`).join('')}</ul>`:'لم يبدأ خطواته بعد السبر.'}</dd>
   <dt>أين الدليل؟</dt><dd><details><summary>كل الأدلة (${ar(E.length)})</summary><ul>${E.map(e=>`<li><b>${esc(nm(e.sk))}</b>، ${line(e)}</li>`).join('')}</ul></details>${smp.length?`<p class="small">عيناته في هذه المهارة: ${ar(smp.length)}، وتجدها في «أعماله بالترتيب».</p>`:''}</dd>
   <dt>أي قرار تغيّر؟</dt><dd>${log.length?`<ul>${log.map(l=>`<li>${D(fmt(l.ts))}: ${esc(l.why)}.</li>`).join('')}</ul>`:'لم يتغير قرار بعد.'}</dd>
   <dt>الشهادة</dt><dd>${A.map(a=>`<p>✓ نال «${esc(nm(a.skill))}» في ${D(fmt(a.at))}. <button class="btn sm" data-ms="cert:${esc(a.id)}">افتحها</button></p>`).join('')}${near.map(id=>{const c=C.cert(s,id,now());return `<div class="mscert ${c.ready?'ok':''}"><b>${esc(nm(id))}: ${c.ready?'اكتملت الشروط':'لم تُمنح بعد، لأن الناقص هو'}</b><ul>${c.list.filter(x=>c.ready||!x[0]).map(x=>`<li>${x[0]?'✓':'○'} ${esc(D(x[1]))}</li>`).join('')}</ul>${c.ready?`<button class="btn pri" data-ms="ok:${s.id}:${id}">اعتمد الشهادة</button>`:''}</div>`}).join('')||(A.length?'':'لا مهارة قريبة من الشهادة بعد.')}</dd></dl>
   <form data-pin="${s.id}" class="mspin"><b>هل ترى خطوة أنسب؟</b>${m.pin&&K[m.pin.sk]?`<p>اخترتَ له «${esc(nm(m.pin.sk))}»: ${esc(m.pin.why)}. <button type="button" class="btn sm" data-ms="unpin:${s.id}">ألغِ اختياري</button></p>`:''}<div class="row"><select name="sk" aria-label="المهارة">${MSK.map(x=>`<option value="${x.id}" ${x.id===n.sk?'selected':''}>${esc(x.n)}</option>`).join('')}</select><input name="why" type="text" placeholder="السبب" aria-label="سبب اختيارك" required><button class="btn">اجعله درسه التالي</button></div></form>
   <details><summary>حالة كل مهارة (${ar(MSK.length)})</summary><div class="scroll"><table class="stack"><thead><tr><th>المهارة</th><th>الحالة</th><th>كفاية الدليل</th><th>آخر دليل</th></tr></thead><tbody>${MSK.map(x=>{const o=T[x.id];return `<tr><td>${esc(x.n)}</td><td><span class="pill ${ST[o.st][1]}">${ST[o.st][0]}</span>${o.hold?`<br><span class="small">${esc(o.hold)}</span>`:''}</td><td>${['لا دليل','ضعيف','متوسط','كافٍ'][o.suff]}${o.stale?'، وقديم':''}</td><td>${o.last?D(fmt(o.last)):''}</td></tr>`}).join('')}</tbody></table></div></details>
   ${k?`<details><summary>كيف أساعده في هذه المهارة؟</summary><p><b>في الصف:</b> ${esc(k.group)}</p><p><b>في البيت:</b> ${esc(k.home)}</p></details>`:''}</div>`}
 const active=L=>L.filter(s=>s.place||s.ms);
 function need(L){L.forEach(demo);const rd=[],st=[];active(L).forEach(s=>MSK.forEach(k=>{const o=C.status(s,k.id,now());if(['ok','stable'].includes(o.st)&&C.cert(s,k.id,now()).ready&&!awardOf(s,k.id))rd.push([s,k]);if(o.st==='need'&&(o.fails>=2||o.slip))st.push([s,k,o.slip?'تراجع بعد أن أتقن':'تعثّر '+(o.fails===2?'مرتين':ar(o.fails)+' مرات')+' في']);if(o.st==='near'&&k.only!=='smp'&&C.freshCount(s,k.id,now())<C.RULE.minFinal)st.push([s,k,'نفدت أسئلة التقويم الجديدة، فيحتاج إلى أن تسأله بنفسك في'])}));
  return (rd.length?`<section class="card" style="margin-top:14px"><h3>شهادات تنتظر اعتمادك (${ar(rd.length)})</h3>${rd.slice(0,8).map(([s,k])=>`<div class="alert"><b>${esc(s.name)}</b>: ${esc(k.n)} <button class="btn sm pri" data-ms="ok:${s.id}:${k.id}">اعتمد</button> <button class="btn sm" data-open="${s.id}">انظر الدليل</button></div>`).join('')}</section>`:'')+(st.length?`<section class="card" style="margin-top:14px"><h3>تعثر متكرر يحتاج إليك</h3>${st.slice(0,8).map(([s,k,t])=>`<div class="alert"><b>${esc(s.name)}</b>: ${t} «${esc(k.n)}». <button class="btn sm" data-open="${s.id}">افتح</button></div>`).join('')}</section>`:'')}
 function groups(L){L.forEach(demo);const G=C.groups(L,now()).slice(0,4);return G.length?`<section class="card" style="margin-top:14px"><h3>مجموعات لحصة قصيرة</h3>${G.map(g=>`<div class="alert"><b>${esc(g.k.n)}</b>: ${g.who.map(s=>esc(s.name)).join('، ')}<br><span class="small">${esc(g.k.group)}</span></div>`).join('')}</section>`:''}
 const count=s=>{if(!s.place&&!s.ms)return 0;demo(s);const T=C.all(s,now());return MSK.filter(k=>['ok','stable'].includes(T[k.id].st)).length};
 function parent(s){if(!s.place)return '';demo(s);const n=C.next(s,now()),k=K[n.goal]||K[n.sk],A=W.awards(s.id).filter(a=>a.kind==='cert'),T=C.all(s,now()),g=MSK.filter(x=>['ok','stable'].includes(T[x.id].st));
  return `<div class="card" style="margin-top:14px"><h3>المهارة التي يتعلمها الآن</h3>${k?`<p><b>${esc(k.n)}</b></p><p>${esc(P.plain(k.goal))}</p><p><b>خمس دقائق في البيت:</b> ${esc(k.home)}</p>`:'<p>أنهى ما عنده الآن.</p>'}${g.length?`<p><b>أتقن:</b> ${g.map(x=>esc(x.n)).join('، ')}.</p>`:''}${A.map(a=>`<p>نال شهادة «${esc(a.title)}». <button class="btn sm" data-ms="cert:${esc(a.id)}">افتحها</button></p>`).join('')}</div>`}
 /* حقلا الشهادة في إعدادات المعلم: يبقيان على جهازه وعلى شهادات طلابه، ولا يُكتبان في الموقع */
 const settings=()=>{const g=sign();return `<div class="card"><h3>بيانات الشهادة</h3><label for="msT">اسم المعلم كما يظهر على الشهادة</label><input id="msT" type="text" value="${esc(g.t||'')}"><label for="msS">اسم المدرسة</label><input id="msS" type="text" value="${esc(g.s||'')}"><div class="row" style="margin-top:10px"><button class="btn pri" data-ms="sign">احفظ</button></div><p class="small mut">يظهران على الشهادات التي تعتمدها بعد الحفظ.</p></div>`};

 function act(v){const [a,...r]=v.split(':');
  if(a==='go')return start();if(a==='resume')return resume()?go('ms'):go('home');if(a==='mine')return go('msme');
  if(a==='cert'){S.arg=r.join(':');return go('mscert',{arg:S.arg})}
  if(a==='ok')return approve(stu(r[0]),r[1]);if(a==='sign'){setSign({t:$('#msT').value.trim(),s:$('#msS').value.trim()});return toast('حُفظت بيانات الشهادة.')}
  if(a==='unpin'){const s=stu(r[0]);C.M(s).pin=null;C.decide(s,'','unpin','ألغى المعلم اختياره، وعاد القرار إلى المنصة',now());save();return render()}}
 function bindAll(el){el.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>act(b.dataset.ms));el.querySelectorAll('[data-pin]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const s=stu(f.dataset.pin),w=f.why.value.trim();if(!w)return;C.M(s).pin={sk:f.sk.value,why:w,ts:now()};C.decide(s,f.sk.value,'pin',`اختار المعلم «${nm(f.sk.value)}»: ${w}`,now());save();toast('سيبدأ الطالب بهذا الدرس.');render()})}

 /* ---------- سبر البداية: كل إجابة دليل على مهارة ---------- */
 function place(s,A){const t=now(),n={},by={},O=['A','B','C','D','E'];
  A.forEach(a=>{let id='';const i=n[a.stage]=(n[a.stage]??-1)+1,it=a.it||{};if(it.type==='poll')return;if(O.includes(a.stage))id=MS_PLACE[a.stage][i];
   else if(a.stage==='PL')id=it.say?(P.plain(it.say).length<2?'snd':'wrd'):'lis';else if(a.stage==='PD'){const v=it.say||it.a||'',w=P.plain(v);id=/ة$/.test(w)?'dta':/^ال/.test(w)?'dal':/َا|ُو|ِي/.test(v)?'dmd':''}
   if(!id||!K[id])return;(by[id]=by[id]||[]).push({it:{asp:'',k:it.say?'h':'c',say:it.say,show:it.show,q:it.q||'',opts:[it.opts?it.opts[it.a]:it.a||'']},ok:a.ok===true,ans:a.ok==='idk'?'لا أعرف':a.ans})});
  s.ms=s.ms||{ev:{},used:{},log:[]};s.ms.old=1;const m=C.M(s);for(const id in by)C.push(m,id,{ts:t,t:'place',...C.tally(by[id])});const x=C.next(s,t);C.decide(s,x.sk||'',x.act,x.why,t)}

 return {core:C,count,run:P.run,db:P.db,go,home,teacher,need,groups,parent,settings,place,bind:bindAll,start,views:{ms:vRun,msdone:vDone,msme:vMine,mscert:vCert}}}
