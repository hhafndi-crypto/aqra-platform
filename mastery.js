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
  const add=(i,q,x)=>{const o=[q.opts[q.a],...q.opts.filter((_,j)=>j!==q.a)],b=T[i];out.push(norm(k,{k:'c',asp:k.basp,q:q.q,opts:o,...x},b.think))};
  const para=(i,q)=>T[i].paras[q.p||0];
  if(k.bank==='listen')Object.keys(Q).forEach(i=>(Q[i].listen||[]).forEach(q=>{const c=O.clip(+i,q.p||0);if(c)add(+i,q,{k:'h',clip:c,n:q.p?1:0})}));
  else if(k.bank==='detail')Object.keys(Q).forEach(i=>Q[i].read.forEach(q=>{if(q.k==='detail')add(+i,q,{show:para(i,q),long:1,n:q.p?1:0})}));
  else if(Array.isArray(k.bank))k.bank.forEach(r=>{const [i,j]=r.split('.').map(Number),q=Q[i]?.read[j];if(q)add(i,q,{show:k.whole?T[i].paras.join(' '):para(i,q),long:1,n:1})});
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
  if(k.only!=='smp'){add(!!o.passed&&!o.slip&&o.st!=='doubt',`نجح في تقويم نهائي مستقل: ${RULE.final} بنود جديدة، ${Math.round(passMark()*100)}% على الأقل، بلا مساعدة`);
   if(pool(id).some(i=>i.n)&&!Array.isArray(k.bank))add(!!o.final?.n1?.[0]||(!!o.passed&&!o.final?.n1),'طبّق المهارة في موضع جديد')}
  if(k.smp){const x=o.smp[o.smp.length-1];add(!!o.smpOk&&!o.slip,'عينة أداء اعتمدها المعلم'+(x&&!o.smpOk?x.st==='sent'?' (وصلت وتنتظر المراجعة)':x.st==='weak'?' (العينة السابقة غير كافية)':x.helped?' (سمع الكلمات قبل القراءة، فتُعاد)':' (أُعيدت للتحسين)':''))}
  return {ready:L.every(x=>x[0]),list:L,o}}

 /* ---------- ما يخص الصف ---------- */
 function groups(list,now){return SK.map(k=>({k,who:list.filter(s=>s.place||s.ms).filter(s=>status(s,k.id,now).st==='need')})).filter(g=>g.who.length>1).sort((a,b)=>b.who.length-a.who.length)}
 return {SK,BY,RULE,pool,guidedOf,draw,M,push,decide,useItems,tally,judge,status,all,next,cert,groups,band,playable,day,hash,samplesOf,freshCount,itemOf,session,exitItem,typed}}
if(typeof module!=='undefined')module.exports={MSCore,MS_RULE};
