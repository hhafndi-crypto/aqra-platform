/* الواجهة اليومية للطالب: اليوم، طريقي، دروس المدرسة، الأقسام، تقدّمي، ومعها اختبار البداية الأوسع وتبويب «درس اليوم» للمعلم.
   المحتوى في daily-data.js. index.html يمرر أدوات المنصة في (P) ويستدعي ما يرجع من هنا.
   تقدم الطالب في s.d = {lv:0..2, day:1.., i:خطوة اليوم, done:يوم آخر درس, miss:[{k,day}], hist:{'lv.day':{ts,sk}}, wk:['lv.w']} */
function AqraDaily(P){
 const {S,$,$$,esc,words,sayBtn,shuffle,plain,now,stu,go,addLog,save,toast,akey}=P;
 const ar=n=>Number(n).toLocaleString('ar-EG',{useGrouping:false});
 const cnt=(n,one,two,few,many)=>n===1?one:n===2?two:n>=3&&n<=10?ar(n)+' '+few:ar(n)+' '+many;
 const D=()=>S.D||(S.D={}),DB=()=>P.db(),R=()=>P.run();

 /* ---------- الأيقونات والمهارات ---------- */
 const ICON={words:'M4 5h7v14H4zM13 5h7v14h-7z',listen:'M4 14v-2a8 8 0 0 1 16 0v2M4 14h4v6H4zM16 14h4v6h-4z',read:'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14',dict:'M4 20h16M6 16l1-4L16 3l3 3-9 9z',hand:'M3 17c3-6 6-6 6-2s3 4 5-1 4-5 7-2M4 21h16',write:'M5 3h10l4 4v14H5zM9 11h6M9 15h6',speak:'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',book:'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18h14',home:'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',path:'M6 20c8 0 0-8 6-8s0-8 6-8M6 20h.01M18 4h.01',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',school:'M3 9l9-5 9 5-9 5zM7 11.5V17c3 2 7 2 10 0v-5.5M21 9v6',me:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-5 15-5 16 0',ok:'M5 12l5 5 9-10',play:'M8 5l11 7-11 7z',back:'M9 6l6 6-6 6',star:'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.6 3 1.3-6.2L3 9.5l6.3-.7z'};
 const ic=k=>`<svg class="dic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
 const SK={words:['كلمات اليوم','#8a4bb0',2,'vocab'],listen:['أستمع','#0f7583',2,'listen'],read:['أقرأ','#173f8a',4,'read'],dict:['الإملاء','#b3401f',2,'dict'],hand:['الخط','#7a5a12',1,'hand'],write:['أكتب','#2c7040',2,'write'],speak:['أتحدث','#b02e63',1,'speak']};
 const ORD=Object.keys(SK),MINS=ORD.reduce((n,k)=>n+SK[k][2],0);

 /* ---------- نصوص الطلاقة: كلماتها وصورها وتسجيلها ---------- */
 const HAR=/[\u064B-\u0652\u0670\u0640]/g;
 const bare=w=>String(w).replace(HAR,'').replace(/[^\u0621-\u064A0-9]/g,'');
 const clean=w=>String(w).replace(/[.,،:!؟?«»"؛()]/g,'');
 const cut=t=>String(t).split(/\s+/).filter(Boolean);
 const bkOf=i=>FLU_BANK[i],bkWords=i=>cut(bkOf(i).paras.join(' '));
 const bkImg=i=>(typeof BANK_IMG_SRC!=='undefined'&&BANK_IMG_SRC[i])||`media/bank/bk${i}.jpg`;
 const bkAlt=i=>(typeof BANK_IMG_ALT!=='undefined'&&BANK_IMG_ALT[i])||bkOf(i).title;
 const paraAt=(i,p)=>{let a=0;for(let q=0;q<p;q++)a+=cut(bkOf(i).paras[q]).length;return [a,a+cut(bkOf(i).paras[p]).length-1]};
 const clipOf=(i,p0,p1)=>`§${i}:${paraAt(i,p0)[0]}-${paraAt(i,p1)[1]}`;
 const find=(i,t)=>{const b=bkWords(i).map(bare),q=cut(t).map(bare);for(let j=0;j+q.length<=b.length;j++)if(q.every((x,k)=>b[j+k]===x))return [j,j+q.length-1];return null};
 const glOf=(i,k)=>((typeof GL_BANK!=='undefined'&&GL_BANK[i])||[]).find(g=>g[0]===k);
 const qOf=i=>typeof BANK_Q!=='undefined'&&BANK_Q[i]||null;

 /* كلمات النصوص المسجّلة تصلح صوتًا لأي كلمة مثلها في المنصة، فلا يلزم صوت آلي.
    نقارن بعد توحيد طريقة التشكيل (الفتحة قبل الألف وما أشبهها) */
 const norm=w=>String(w).replace(/[^\u0621-\u0652\u0670]/g,'').replace(/([\u064B-\u0650])\u0651/g,'\u0651$1').replace(/\u064E(?=ا)|\u064F(?=و(?![\u064B-\u0652]))|\u0650(?=ي(?![\u064B-\u0652]))/g,'').replace(/ا[\u064E\u064F\u0650\u0652]/g,'ا').replace(/ل\u0652/g,'ل').replace(/\u064Eى/g,'ى').replace(/ًا/g,'اً');
 let IX=null;
 function index(){if(IX)return IX;IX=new Map();if(typeof BANK_T==='undefined'||typeof FLU_BANK==='undefined')return IX;
  FLU_BANK.forEach((b,i)=>{const T=BANK_T[i];T&&bkWords(i).forEach((w,j)=>{const k=norm(w);if(k&&!IX.has(k)&&T[2*j+1]-T[2*j]>=20)IX.set(k,`§${i}:${j}-${j}`)})});return IX}
 /* المقطع: «§رقم النص:من-إلى» بأرقام الكلمات */
 function slice(t){t=String(t).trim();if(t[0]==='§')return t;return /\s/.test(t)?null:index().get(norm(t))||null}
 /* نص المقطع إذا كان كلمة أو عبارة لا تزيد على max كلمات */
 const refText=(ref,max)=>{const m=/^§(\d+):(\d+)-(\d+)$/.exec(ref);return m&&m[3]-m[2]<max?bkWords(+m[1]).slice(+m[2],+m[3]+1).join(' '):''};
 let tick=0;
 function playSlice(ref,slow,els){
  const m=/^§(\d+):(\d+)-(\d+)$/.exec(ref);if(!m)return Promise.resolve();
  const [i,a,b]=m.slice(1).map(Number),T=BANK_T[i],id=++tick,s=Math.max(0,T[2*a]/100-.05),e=Math.max(T[2*b+1]/100+.07,s+.3);
  return new Promise(res=>{
   const x=new Audio(`media/bank/bk${i}.mp3`);x.preload='auto';x.playbackRate=slow?.6:1;P.setAudio(x);
   const end=()=>{clearInterval(tm);els&&els.forEach(w=>w.classList.remove('on'));res()};let tm=0;
   x.onerror=()=>{end();toast('الصوت غير متاح الآن. تأكد من الإنترنت.')};x.onended=end;
   const run=()=>{if(id!==tick||P.getAudio()!==x)return res();x.currentTime=s;x.play().then(()=>P.sndState('ok')).catch(()=>end());
    let started=false;tm=setInterval(()=>{if(!x.paused)started=true;const t=x.currentTime;
     if(els){let k=-1;for(let j=a;j<=b;j++)if(T[2*j]/100<=t+.03)k=j-a;els.forEach((w,j)=>w.classList.toggle('on',j===k&&!x.paused))}
     if(id!==tick||t>=e){x.pause();end()}else if(started&&x.paused)end()},40)};
   if(x.readyState>=1)run();else x.addEventListener('loadedmetadata',run,{once:true})});
 }

 /* ---------- درس اليوم: من البيانات إلى الشاشات ---------- */
 const lev=s=>DAILY[s.d.lv],dayOf=(lv,n)=>DAILY[lv].days[n-1];
 function init(s){if(!s.d)s.d={lv:null,day:1,i:0,done:null,miss:[],hist:{},wk:[]};if(s.d.lv==null&&s.place)s.d.lv=levelFrom(s);return s.d}
 function levelFrom(s){const r=Math.min(s.lv.read,s.lv.comp);return s.lv.read<=2?0:r<=4?1:2}
 const wordOf=(d,w)=>{const own=w[0][0]==='=',key=own?w[0].slice(1):w[0];
  if(own)return {w:key,say:key,mean:w[1],pic:w[2],bk:d.bk};
  const at=find(d.bk,key),t=at?clean(bkWords(d.bk)[at[0]]):key,g=glOf(d.bk,key);
  return {w:t,say:at?`§${d.bk}:${at[0]}-${at[0]}`:t,mean:w[1],pic:w[2]||(g&&g[3])||'bk',bk:d.bk}};
 const bankImgTag=(i,c='dpicb')=>`<img class="${c}" src="${bkImg(i)}" alt="${esc(bkAlt(i))}">`;
 const wpic=(w,size)=>w.pic==='bk'?bankImgTag(w.bk,'dwp'):P.gPic(w.pic,size||'m',plain(w.w));
 const srcDays=(lv,d)=>d.rev?d.rev.map(i=>DAILY[lv].days[i]):[d];
 const allWords=(lv,d)=>srcDays(lv,d).flatMap(x=>x.w.map(w=>wordOf(x,w)));
 const whyDict=a=>{const p=plain(a).trim();return /ة$/.test(p)?'التَّاءُ الْمَرْبُوطَةُ: نَنْطِقُهَا هَاءً حِينَ نَقِفُ عَلَيْهَا.':/اء$/.test(p)?'الْهَمْزَةُ بَعْدَ الْأَلِفِ فِي آخِرِ الْكَلِمَةِ تُكْتَبُ عَلَى السَّطْرِ.':/وا$/.test(p)?'نَكْتُبُ أَلِفًا بَعْدَ وَاوِ الْجَمَاعَةِ، وَلَا نَنْطِقُهَا.':/ًا$/.test(a)?'تَنْوِينُ الْفَتْحِ يُكْتَبُ عَلَى أَلِفٍ.':/^(هَذَا|هَذِهِ|ذَلِكَ)$/.test(a)?'نَنْطِقُ أَلِفًا بَعْدَ الْحَرْفِ الْأَوَّلِ، وَلَا نَكْتُبُهَا.':/^ال[تثدذرزسشصضطظلن]/.test(p)?'لَامٌ شَمْسِيَّةٌ: نَكْتُبُهَا وَلَا نَنْطِقُهَا.':/^ال/.test(p)?'لَامٌ قَمَرِيَّةٌ: نَكْتُبُهَا وَنَنْطِقُهَا.':''};
 const picQ=(w,pool,heard)=>{const o=[w,...shuffle(pool.filter(x=>x.w!==w.w&&x.pic!==w.pic)).slice(0,2)];return {type:'dpic',word:w,opts:o,heard,tag:heard?'الاستماع':'المفردات'}};
 function dictItem(d,x){if(x[0]!=='~')return {type:'dict',q:'اسْتَمِعْ، ثُمَّ اكْتُبْ مَا سَمِعْتَ.',say:x,a:plain(x),why:whyDict(x)};
  const at=find(d.bk,x.slice(1));return {type:'dict',q:'اسْتَمِعْ، ثُمَّ اكْتُبْ مَا سَمِعْتَ.',say:`§${d.bk}:${at[0]}-${at[1]}`,a:plain(clean(bkWords(d.bk).slice(at[0],at[1]+1).join(' '))),why:whyDict(clean(bkWords(d.bk)[at[1]]))}}
 /* بنود كل خطوة */
 function items(lv,n,k){
  const d=dayOf(lv,n),src=srcDays(lv,d),W=allWords(lv,d),L1=lv===0;
  if(k==='words'){if(d.rev)return shuffle(W).slice(0,4).map(w=>picQ(w,W));return [...W.map(w=>({type:'dword',word:w})),...shuffle(W).slice(0,L1?2:1).map(w=>picQ(w,W))]}
  if(k==='listen'){
   if(L1){const ear=src.flatMap(x=>x.ear);return [...(d.rev?shuffle(ear).slice(0,2):ear).map(earQ),picQ(shuffle(W)[0],W,1)]}
   return (d.rev?shuffle(src).slice(0,2):src).flatMap(x=>{const Q=qOf(x.bk);if(!Q)return [picQ(shuffle(W)[0],W,1)];const c=clipOf(x.bk,Q.clip[0],Q.clip[1]);return (d.rev?Q.listen.slice(0,1):Q.listen).map(q=>({type:'dlisten',clip:c,q:asQ(q,'استماع')}))})}
  if(k==='read'){
   if(L1){const mk=src.flatMap(x=>x.mk).map(([w,p])=>({type:'order',q:'رَتِّبِ الْأَصْوَاتَ لِتَقْرَأَ الْكَلِمَةَ.',parts:p,say:w,why:p.join(' + ')+' = '+w,tag:'دمج الأصوات'}));
    const rd=src.filter(x=>x.rd).map(x=>({type:'choice',show:x.rd[0],q:x.rd[1],opts:x.rd[2],a:0,tag:'فهم الجملة',why:`نَقْرَأُ: «${x.rd[0]}»`}));
    return d.rev?[...shuffle(mk).slice(0,2),...(d.measure?[{type:'dmeasure',list:W.map(w=>w.w)}]:shuffle(rd).slice(0,2))]:[...mk,...rd]}
   if(d.rev){const x=src[src.length-1],Q=qOf(src[0].bk);return [d.measure?{type:'dmeasure',bk:x.bk}:{type:'dread',bk:x.bk,again:1},...(Q?Q.read.slice(0,1).map(q=>ref(asQ(q,'فهم'),src[0].bk)):[])]}
   const Q=qOf(d.bk);return [{type:'dread',bk:d.bk},...(Q?Q.read.slice(0,3).map(q=>ref(asQ(q,'فهم'),d.bk)):[])]}
  if(k==='dict')return d.rev?src.map(x=>dictItem(x,shuffle(x.dict)[0])).slice(0,4):d.dict.map(x=>dictItem(d,x));
  if(k==='hand')return d.rev?[{type:'hw',q:'اكْتُبْ هَذِهِ الْكَلِمَاتِ وَحْدَكَ.',words:src.flatMap(x=>x.hand).filter(x=>plain(x).length>2).slice(0,3),task:`day:${lv}.${n}`,title:'خط الأسبوع',later:'hand',self:false}]:[{type:'dtrace',glyphs:d.hand}];
  const bk=d.rev?null:d.bk;
  if(k==='write')return [{type:'dwrite',bk,q:d.write[0],start:d.write[1],min:[3,6,15][lv]}];
  return [{type:'drec',bk,q:d.speak,secs:[20,40,60][lv],task:`day:${lv}.${n}`,title:'التحدث',priv:!d.rev}];
 }
 const asQ=(q,tag)=>({type:'choice',q:q.q,opts:q.opts,a:q.a,tag:q.tag||tag});
 const ref=(q,bk)=>Object.assign(q,{ref:'bk'+bk});
 const earQ=([s,o])=>({type:'choice',q:plain(s).length>2?'اسْتَمِعْ. أَيُّ كَلِمَةٍ تَسْمَعُ؟':'اسْتَمِعْ. أَيُّ صَوْتٍ تَسْمَعُ؟',say:s,opts:o,a:o.indexOf(s),tag:'أصوات الحروف',why:plain(s).length>2?`سَمِعْنَا: «${s}».`:`هَذَا صَوْتُ «${s}».`});
 function passOf(lv,n){const o={};srcDays(lv,dayOf(lv,n)).forEach(x=>o['bk'+x.bk]={title:bkOf(x.bk).title,body:bkOf(x.bk).paras.join(' ')});return o}
 /* الدرس كله. الخطوة التي تعثر فيها أمس يعود منها بند في أولها */
 function build(s,lv,n,from){
  const miss=s?s.d.miss:[];
  return ORD.slice(from).flatMap(k=>{let I=items(lv,n,k);const m=miss.find(x=>x.k===k&&x.lv===lv&&x.day!==n);
   if(m&&!['write','speak','hand'].includes(k)&&!dayOf(lv,m.day).rev){const back=items(lv,m.day,k).filter(x=>!['dword','dread','dmeasure'].includes(x.type)&&(x.type!=='dpic'||k==='words'||x.heard));if(back.length)I=[...shuffle(back).slice(0,k==='read'?1:2).map(x=>Object.assign(x,{back:1})),...I]}
   return I.map(it=>({it,stage:k}))});
 }
 function start(s,lv,n,preview){
  const from=preview?0:s.d.i||0,pass=passOf(lv,n);(s?s.d.miss:[]).forEach(m=>Object.assign(pass,passOf(m.lv,m.day)));
  P.newRun({kind:'daily',title:titleOf(lv,n),lv,day:n,preview:!!preview,pass,skipped:{},screens:build(preview?null:s,lv,n,from),end:()=>finish()});
 }
 const titleOf=(lv,n)=>{const d=dayOf(lv,n);return d.rev?'مُرَاجَعَةُ الْأُسْبُوعِ '+ar(Math.ceil(n/5)):bkOf(d.bk).title};
 /* إغلاق كل خطوة عند الانتقال إلى التي بعدها، فيكمل الطالب من مكانه إذا خرج */
 function closeStep(k){const r=R();if(!r||r.kind!=='daily'||r.preview)return;const s=stu(S.uid),d=s.d,sc=r.score[k]||{s:0,m:0};
  const bad=r.skipped[k]||(sc.m>0&&sc.s/sc.m<.6);d.miss=d.miss.filter(x=>x.k!==k);if(bad)d.miss.push({k,lv:r.lv,day:r.day});
  const h=d.hist[r.lv+'.'+r.day]=d.hist[r.lv+'.'+r.day]||{ts:now(),sk:{}};h.sk[k]=[sc.s,sc.m];d.i=ORD.indexOf(k)+1;
  /* كلمات اليوم تدخل بطاقات المراجعة */
  if(k==='words'){const x=dayOf(r.lv,r.day);if(!x.rev)x.w.map(w=>wordOf(x,w)).forEach(w=>{if(!s.deck.some(c=>c.w===w.w))s.deck.push({w:w.w,mean:w.mean,ex:'',pic:'📘',gl:w.pic==='bk'?'':w.pic,box:1,due:now()+2*P.DAY})})}
  save()}
 function finish(){
  const r=R();if(r.preview){toast('انتهت المعاينة.');return go('teacher')}
  const s=stu(S.uid),d=s.d;closeStep(ORD[ORD.length-1]);
  const sk=(d.hist[r.lv+'.'+r.day]||{sk:{}}).sk,sum=Object.values(sk).reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0]);
  addLog(s,{kind:'daily',id:'d'+r.lv+'.'+r.day,title:`درس اليوم ${ar(r.day)}: ${plain(titleOf(r.lv,r.day))}`,s:'read',res:'done',sc:sum[0],mx:sum[1],tags:r.tags,mins:Math.max(1,Math.min(60,Math.round((now()-r.t0)/6e4)))});
  const wk=dayOf(r.lv,r.day).rev?r.lv+'.'+Math.ceil(r.day/5):null,fresh=wk&&!d.wk.includes(wk);if(fresh)d.wk.push(wk);
  d.done=P.dkey(now());d.last={lv:r.lv,day:r.day};d.i=0;d.day=r.day+1;save();P.celebrate();S.D.fin={lv:r.lv,day:r.day,wk:fresh?wk:null};go('dfin');
 }
 const doneToday=s=>s.d.done===P.dkey(now()),over=s=>s.d.day>lev(s).days.length;
 const badge=(wk,big)=>{const [l,w]=wk.split('.');return `<span class="dbadge ${big?'big':''}"><i>${ic('star')}</i><b>وسام الأسبوع ${ar(w)}</b><small>${esc(DAILY[l].s)}</small></span>`};

 /* ---------- شاشة الدرس ---------- */
 function vRunDaily(){
  const r=R(),c=r.screens[r.i],k=c.stage,n=ORD.indexOf(k),same=r.screens.filter(x=>x.stage===k),at=r.screens.slice(0,r.i+1).filter(x=>x.stage===k).length;
  if(r.prev&&r.prev!==k)closeStep(r.prev);r.prev=k;
  $('#app').innerHTML=`<div class="drun" style="--c:${SK[k][1]}"><div class="dtop"><button class="dx" id="quit" aria-label="خروج من الدرس">✕</button>
   <span class="dbar" role="img" aria-label="الخطوة ${ar(n+1)} من ${ar(ORD.length)}">${ORD.map((x,i)=>`<i class="${i<n?'on':''}" ${i===n?`style="--p:${100*(at-1)/same.length}%"`:''}></i>`).join('')}</span></div>
   <div class="dk"><span class="dicn">${ic(k)}</span><h2>${SK[k][0]}</h2>${c.it.back?'<span class="pill warn">نعود إليه من الدرس الماضي</span>':''}</div><div id="item"></div></div>`;
  $('#quit').onclick=()=>{P.stopAudio();P.setRun(null);go(S.role==='teacher'?'teacher':'home')};
  P.renderItem(c.it,k);
 }
 const nextB=l=>P.nextBtn(l),next=()=>P.bindNext();
 const ITEMS={
  dword(box,it){const w=it.word;box.innerHTML=`<div class="dword">${wpic(w,'l')}<div class="dbigw">${words(w.w)}</div><p class="rd dmean">${words(w.mean)}</p><div class="row" style="justify-content:center">${sayBtn(w.say,'الكلمة')}${sayBtn(w.mean,'المعنى')}</div></div>`+nextB();next();P.auto(w.say)},
  dpic(box,it,stage){const w=it.word,o=shuffle(it.opts);let done=false;
   box.innerHTML=`<p class="rd dq">${words(it.heard?'اسْتَمِعْ، ثُمَّ اخْتَرِ الصُّورَةَ.':'اقْرَأِ الْكَلِمَةَ، ثُمَّ اخْتَرْ صُورَتَهَا.')}</p>${it.heard?`<div class="row" style="justify-content:center">${sayBtn(w.say)}</div>`:`<div class="dbigw">${esc(w.w)}</div>`}
    <div class="dpics">${o.map((x,i)=>`<button data-o="${i}" aria-label="الصورة ${ar(i+1)}">${wpic(x,'m')}</button>`).join('')}</div><div id="fb"></div>`;if(it.heard)P.auto(w.say);
   $$('[data-o]').forEach(b=>b.onclick=()=>{if(done)return;done=true;const x=o[b.dataset.o],ok=x===w;P.record(stage,ok,it,x.w);b.classList.add(ok?'right':'wrong');$$('[data-o]')[o.indexOf(w)].classList.add('right');if(ok)P.celebrate();
    $('#fb').innerHTML=`<div class="fb ${ok?'ok':'bad'}"><b>${ok?'أَحْسَنْتَ!':'لَيْسَ بَعْدُ.'}</b> <span class="rd" style="font-size:21px">${esc(w.w)}: ${esc(w.mean)}</span> ${sayBtn(w.say)}</div>`+nextB();next()})},
  dlisten(box,it,stage,m){box.innerHTML=`<div class="dear"><button class="btn pri" data-say="${it.clip}">${ic('play')} استمع إلى النص</button><p class="small mut">يمكنك أن تعيد الاستماع قبل أن تجيب.</p></div><div id="din"></div>`;P.renderChoice($('#din'),it.q,stage,m)},
  dread(box,it){const b=bkOf(it.bk);let j=0;
   box.innerHTML=`${bankImgTag(it.bk)}<h3 class="rd dtitle">${esc(b.title)}</h3>${it.again?'<p class="small mut">اقرأ هذا النص مرة أخرى. ستقرؤه أسرع هذه المرة.</p>':''}
    <div class="row"><button class="btn" id="dpl">${ic('play')} استمع إلى النص</button><button class="btn" id="dst">أوقف</button></div>
    <div class="rd dtxt">${b.paras.map(p=>`<p>${cut(p).map(w=>`<span class="w" data-w="§${it.bk}:${j}-${j++}">${esc(w)}</span>`).join(' ')}</p>`).join('')}</div>
    <p class="small mut">اضغط أي كلمة لتسمعها. استمع أولًا، ثم اقرأ النص بصوت مسموع.</p>`+nextB('قرأت النص');next();
   $('#dst').onclick=()=>P.stopAudio();$('#dpl').onclick=()=>playSlice(`§${it.bk}:0-${j-1}`,S.slow,$$('.dtxt .w'))},
  dmeasure(box,it){const W=it.bk!=null?bkWords(it.bk):shuffle([...it.list,...it.list,...it.list]).map(clean);let t=60,tm=0,on=false;
   box.innerHTML=`<p class="rd dq">${words(it.bk!=null?'اقْرَأْ بِصَوْتٍ مَسْمُوعٍ دَقِيقَةً وَاحِدَةً.':'اقْرَأِ الْكَلِمَاتِ دَقِيقَةً وَاحِدَةً.')}</p><div class="row"><button class="btn pri" id="dgo">ابدأ القراءة</button><span class="pill" id="dck">٦٠ ثانية</span></div><div class="rd dtxt" id="dmt" hidden>${W.map((w,i)=>`<span class="dm" data-i="${i}" tabindex="0">${esc(w)}</span>`).join(' ')}</div><div id="fb"></div>`;
   $('#dgo').onclick=()=>{if(on)return;on=true;$('#dgo').disabled=true;$('#dmt').hidden=false;const t0=now();tm=setInterval(()=>{if(!document.getElementById('dck'))return clearInterval(tm);t=Math.max(0,60-Math.floor((now()-t0)/1e3));$('#dck').textContent=ar(t)+' ثانية';if(!t){clearInterval(tm);ask()}},250)};
   const ask=()=>{$('#dck').textContent='انتهى الوقت';$('#fb').innerHTML=`<div class="fb ok"><b>اضغط آخر كلمة قرأتها.</b></div>`;$('#fb').scrollIntoView({block:'nearest'});
    $$('.dm').forEach(e=>e.onclick=()=>{const n=+e.dataset.i+1;$$('.dm').forEach((x,i)=>x.classList.toggle('on',i<n));const s=stu(S.uid),r=R();if(s&&!r.preview){s.measures=s.measures.filter(x=>x.d!==r.lv+'.'+r.day);s.measures.push({ts:now(),v:n,self:1,d:r.lv+'.'+r.day});save()}
     $('#fb').innerHTML=`<div class="fb ok"><b>قرأت في دقيقة: ${cnt(n,'كلمة واحدة','كلمتين','كلمات','كلمة')}.</b> أحسنت!</div>`+nextB();next()})}},
  dtrace(box,it,stage){trace(box,it,stage)},
  dwrite(box,it,stage){
   const s=stu(S.uid),key='aqra_draft_'+(S.uid||'t')+'_d'+R().title;let v='';try{v=localStorage.getItem(key)||''}catch(e){}
   box.innerHTML=`${it.bk!=null?bankImgTag(it.bk):''}<p class="rd dq">${words(it.q)}</p><div class="row"><button class="btn sm rd dstart" id="dsb">${esc(it.start)} …</button>${sayBtn(it.q,'السؤال')}</div>
    <textarea id="wt" class="rd" rows="${it.min>8?6:3}" dir="rtl" spellcheck="false" aria-label="اكتب هنا" placeholder="اكتب هنا"></textarea>${P.kbHtml()}<div id="fb"></div>
    <div class="row" style="margin-top:12px"><button class="btn pri" id="dsend">تحقق</button><button class="btn" id="skip">لاحقًا</button></div>`;
   const ta=$('#wt');ta.value=v;P.bindKb(ta);let checked=false;ta.oninput=()=>{try{localStorage.setItem(key,ta.value)}catch(e){}if(checked){checked=false;$('#dsend').textContent='تحقق';$('#fb').innerHTML=''}};
   $('#dsb').onclick=()=>{if(!ta.value.trim()){ta.value=it.start+' ';ta.oninput()}ta.focus()};
   const send=()=>{const r=R();if(s&&!r.preview)P.sendReview({kind:'write',q:it.q,ans:ta.value.trim(),crit:CW,self:[]});try{localStorage.removeItem(key)}catch(e){}P.record(stage,null,{type:'poll'},ta.value);P.advance()};
   $('#dsend').onclick=()=>{const t=ta.value.trim(),c=P.checkWriting(t,it.min);if(checked)return send();
    if(c.n<it.min){$('#fb').innerHTML=`<div class="fb bad">اكتب أكثر: المطلوب ${cnt(it.min,'كلمة','كلمتان','كلمات','كلمة')} على الأقل.</div>`;return ta.focus()}
    checked=true;const I=c.issues.slice(0,3);$('#fb').innerHTML=I.length?`<div class="fb bad"><b>انظر إلى هذا، ثم صحّح ما تراه:</b><ul>${I.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:`<div class="fb"><b>انتهى الفحص السريع.</b> أرسل كتابتك إلى معلمك ليقرأها ويصححها.</div>`;$('#dsend').textContent=I.length?'أرسلها كما هي':'أرسل إلى المعلم'};
   $('#skip').onclick=()=>{(R().skipped=R().skipped||{})[stage]=1;P.advance()}},
  /* في الأيام العادية تدريب خاص يسمعه الطالب وحده، وفي يوم المراجعة وفي السبر يُرسل إلى المعلم */
  drec(box,it,stage){P.works.voice(box,{...it,later:stage,self:false,crit:['answer','clear'],pre:it.bk!=null?bankImgTag(it.bk):''},stage);
   if(it.priv)$('#send').insertAdjacentHTML('beforebegin','<span class="small mut">تدريب خاص بك، لا يُرسل.</span>')}
 };
 const CW=['الجملة صحيحة ومفهومة','الإملاء سليم'];

 /* الخط: يكتب فوق النموذج، ونقيس كم غطّى منه */
 function trace(box,it,stage){
  let g=0;const G=it.glyphs,W=1000,H=520,BASE=330;
  const draw=()=>{const t=G[g],one=t.length===1&&P.naskhHas(t);
   box.innerHTML=`<p class="rd dq">${words(one?'شَاهِدْ حَرَكَةَ الْقَلَمِ، ثُمَّ اكْتُبْ فَوْقَ الْحَرْفِ.':'اكْتُبْ فَوْقَ الْكَلِمَةِ، وَضَعِ النُّقَطَ فِي الْآخِرِ.')}</p>
    ${one?`<div class="dmodel"><canvas id="dmo" width="960" height="720" role="img" aria-label="حركة القلم في حرف ${t}"></canvas><button class="btn sm" id="dmp">أعد العرض</button></div>`:''}
    <canvas id="dcv" class="dcv" width="${W}" height="${H}" aria-label="مساحة الكتابة فوق ${t}"></canvas><div class="row" style="margin-top:10px"><button class="btn" id="dcl">امسح</button><button class="btn pri" id="dck">تحقق</button></div><div id="fb"></div>`;
   if(one){const c=$('#dmo');P.naskhPlay(c,t);$('#dmp').onclick=()=>P.naskhPlay(c,t)}
   const c=$('#dcv'),x=c.getContext('2d',{willReadFrequently:true}),mask=document.createElement('canvas'),ink=document.createElement('canvas');mask.width=ink.width=W;mask.height=ink.height=H;const mx=mask.getContext('2d',{willReadFrequently:true}),ix=ink.getContext('2d',{willReadFrequently:true});
   const size=t.length>5?230:t.length>3?270:320;let on=false,last=null,drawn=false;
   const glyph=(k,col)=>{k.fillStyle=col;k.font=`400 ${size}px Amiri, "Noto Naskh Arabic", serif`;k.textAlign='center';k.direction='rtl';k.fillText(t,W/2,BASE)};
   const paint=()=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);x.strokeStyle='#c9d4ea';x.lineWidth=3;x.beginPath();x.moveTo(20,BASE);x.lineTo(W-20,BASE);x.stroke();glyph(x,'#d5dbe6');x.drawImage(ink,0,0)};
   const reset=()=>{ix.clearRect(0,0,W,H);mx.clearRect(0,0,W,H);glyph(mx,'#000');drawn=false;$('#fb').innerHTML='';paint()};
   (document.fonts?document.fonts.load(`${size}px Amiri`,t).catch(()=>{}):Promise.resolve()).then(()=>{if(c.isConnected&&!drawn)reset()});reset();
   const pt=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
   const line=(a,b)=>{ix.strokeStyle='#173f8a';ix.lineWidth=26;ix.lineCap=ix.lineJoin='round';ix.beginPath();ix.moveTo(...a);ix.lineTo(b[0]+.1,b[1]);ix.stroke();paint()};
   c.onpointerdown=e=>{on=drawn=true;c.setPointerCapture(e.pointerId);last=pt(e);line(last,last)};c.onpointermove=e=>{if(!on)return;const p=pt(e);line(last,p);last=p};c.onpointerup=c.onpointercancel=()=>on=false;
   $('#dcl').onclick=reset;
   /* تدريب لا درجة فيه: تغطية النموذج لا تدل على جودة الخط */
   $('#dck').onclick=()=>{if(!drawn)return toast('اكتب فوق الكلمة أولًا.');P.record(stage,null,{type:'poll'},t);
    $('#fb').innerHTML=`<div class="fb"><b>${words(one?'اُنْظُرْ: هَلْ يُشْبِهُ حَرْفُكَ النَّمُوذَجَ؟':'اُنْظُرْ: هَلِ النُّقَطُ فِي مَكَانِهَا؟')}</b><p class="small mut">هذا تدريب خاص بك، ولا درجة عليه.</p></div>`+nextB(g<G.length-1?'الكلمة':'اكتب وحدك');$('#dck').disabled=true;
    $('#next').onclick=()=>{if(g<G.length-1){g++;draw()}else alone(t)}}};
  /* بعد التتبع: الكلمة نفسها في مكان فارغ، ثم يقارنها الطالب بالنموذج */
  const alone=t=>{const B=[];let cur=null;box.innerHTML=`<p class="rd dq">${words('الْآنَ اكْتُبْهَا وَحْدَكَ فِي الْمَكَانِ الْفَارِغِ.')}</p><div class="wmodel rd">${esc(t)}</div><canvas id="dcv" class="dcv" width="${W}" height="360" aria-label="مكان فارغ للكتابة"></canvas><div class="row" style="margin-top:10px"><button class="btn" id="dcl">امسح</button><button class="btn pri" id="dck">انتهيت</button></div><div id="fb"></div>`;
   const c=$('#dcv'),x=c.getContext('2d'),paint=()=>P.works.ink(x,B,W,360);paint();const pt=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*360/r.height]};
   c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);cur=[pt(e)];B.push(cur);paint()};c.onpointermove=e=>{if(cur){cur.push(pt(e));paint()}};c.onpointerup=c.onpointercancel=()=>cur=null;$('#dcl').onclick=()=>{B.length=0;paint()};
   $('#dck').onclick=()=>{if(!P.works.enough(B))return toast('اكتب الكلمة أولًا.');$('#dck').disabled=true;$('#fb').innerHTML=`<div class="fb"><b>قارن كلمتك بالنموذج فوقها.</b> إن أردت أن تحسّنها فامسح واكتب مرة أخرى.<p class="small mut">هذا تدريب خاص بك. في يوم المراجعة ترسل خطك إلى معلمك.</p></div>`+nextB();$('#dcl').onclick=()=>alone(t);$('#next').onclick=()=>P.advance()}};
  draw();
 }

 /* ---------- الصفحات الخمس ---------- */
 const NAV=[['home','home','اليوم'],['dpath','path','طريقي'],['dschool','school','دروس المدرسة'],['dsecs','grid','الأقسام'],['dme','me','تقدّمي']],TABV=NAV.map(x=>x[0]);
 const HIDE=['run','place','login','print','dfin','ms','msdone'];
 function nav(){
  let n=$('#dnav');const show=S.role==='student'&&!HIDE.includes(S.view);
  if(!show){if(n)n.remove();document.body.classList.remove('hasnav');return}
  if(!n){n=document.createElement('nav');n.id='dnav';n.setAttribute('aria-label','الصفحات');document.querySelector('header.band').after(n)}
  document.body.classList.add('hasnav');const cur=TABV.includes(S.view)?S.view:S.view==='dsec'?'dsecs':D().from==='dsec'?'dsecs':TABV.includes(D().from)?D().from:'dsecs';
  n.innerHTML=NAV.map(([v,i,t])=>`<button data-v="${v}" ${cur===v?'aria-current="page"':''}>${ic(i)}<span>${t}</span></button>`).join('');
  n.querySelectorAll('button').forEach(b=>b.onclick=()=>{P.stopAudio();D().from=null;go(b.dataset.v)});
 }
 /* «رجوع» في الصفحات الداخلية يعود إلى الصفحة التي جاء منها الطالب */
 function route(from,to){if(S.role!=='student')return to;const d=D();
  if(to==='home'&&d.from&&!TABV.includes(from)&&from!=='dsec'&&from!=='dfin'){const f=d.from;d.from=null;return f}
  if((TABV.includes(from)||from==='dsec')&&!TABV.includes(to)&&to!=='dsec')d.from=from;
  return to}
 /* الدرس من الاثنين إلى الجمعة. السبت والأحد عطلة، وفيهما مراجعة قصيرة لمن أراد */
 const wd=()=>new Date(now()).getDay(),weekend=()=>[0,6].includes(wd()),nextDay=()=>[5,6].includes(wd())?'يوم الاثنين':'غدًا';
 const me=()=>{const s=stu(S.uid);init(s);return s};
 function feedback(s){return P.works.home(s)+feedbackOld(s)}
 function feedbackOld(s){const fb=DB().reviews.filter(r=>r.sid===s.id&&(r.status==='done'||r.ai)&&!r.seen);if(!fb.length)return '';
  return `<section class="dnote"><h2>من معلمك</h2>${fb.map(r=>`<p><b>${esc(r.title||'عملك')}:</b> ${esc(r.comment||'قيّم معلمك عملك.')}</p>${r.ai?`<p class="rd" style="font-size:20px">${esc(r.ai.corrected)}</p>${r.ai.simple?`<p><b>بكلمات أبسط:</b> <span class="rd" style="font-size:20px">${esc(r.ai.simple)}</span></p>`:''}${(r.ai.ideas||[]).length?`<p><b>أفكار تضيفها:</b> ${r.ai.ideas.map(esc).join(' · ')}</p>`:''}`:''}`).join('')}<button class="btn sm" id="seen">فهمت</button></section>`}
 function bindFeedback(s){$('#seen')?.addEventListener('click',()=>{DB().reviews.forEach(r=>{if(r.sid===s.id&&(r.status==='done'||r.ai))r.seen=true});save();P.render()})}
 function week(s,done){const d=s.d,shown=done?d.last.day:d.day,w=Math.ceil(shown/5);
  return `<div class="dweek">${[1,2,3,4,5].map(i=>{const n=(w-1)*5+i,st=n<d.day?'y':n===d.day&&!done?'n':'';return `<span class="${st}">${i===5?'مراجعة':'الدرس '+ar(n)}</span>`}).join('')}</div>`}
 function vToday(){
  const s=me(),d=s.d,done=doneToday(s)&&!!d.last,fin=over(s);
  const lv=done?d.last.lv:d.lv,n=done?d.last.day:Math.min(d.day,DAILY[lv].days.length),x=dayOf(lv,n),pic=x.rev?dayOf(lv,x.rev[0]+1).bk:x.bk,cur=done||fin?ORD.length:d.i;
  const more=!done&&fin&&d.lv<DAILY.length-1,rest=weekend()&&!done&&!fin&&!!d.last&&!d.i;
  $('#app').innerHTML=`<h1 class="dh">أهلًا يا ${esc(s.name)}</h1>${feedback(s)}${P.ms()?.home(s)||''}${P.ms()&&s.place?'<h2 class="dwk">درس اليوم</h2>':''}${week(s,done||fin)}
   <div class="dtoday"><section class="dhero">${bankImgTag(pic,'dhi')}<div><span>${x.rev?'مراجعة الأسبوع':'الدرس '+ar(n)} · نحو ${ar(MINS)} دقيقة</span><h2 class="rd">${esc(titleOf(lv,n))}</h2>
   ${fin&&!done?`<b>أنهيت دروس هذا المستوى كلها. أحسنت!</b>${more?'<button class="btn dgo" id="dup">ابدأ المستوى التالي</button>':'<button class="btn dgo" id="dmore">تدرّب في الأقسام</button>'}`:done?`<b>أنهيت درس اليوم. نراك ${nextDay()}.</b><button class="btn dgo" id="dmore">أريد أن أتدرب أكثر</button>`:rest?`<b>اليوم عطلة. راجع قليلًا إن أحببت.</b><button class="btn dgo" id="drest">مراجعة قصيرة</button><button class="btn dgo dalt" id="dstart">ابدأ هذا الدرس الآن</button>`:`<button class="btn dgo" id="dstart">${d.i?'أكمل درس اليوم':'ابدأ درس اليوم'}</button>`}</div></section>
   <ol class="dsteps">${ORD.map((k,i)=>`<li class="${i<cur?'done':''}" style="--c:${SK[k][1]}"><span class="dicn">${ic(i<cur?'ok':k)}</span><b>${SK[k][0]}</b><small>${ar(SK[k][2])} د</small></li>`).join('')}</ol></div>
   <button class="btn dwide" id="dsch">${ic('school')}<span>دروس المدرسة<small>دروس الصف: قبل الحصة وبعدها</small></span></button>`;
  $('#drest')?.addEventListener('click',()=>restRun(s));$('#dstart')?.addEventListener('click',()=>start(s,d.lv,d.day));$('#dmore')?.addEventListener('click',()=>go('dsecs'));$('#dup')?.addEventListener('click',()=>{d.lv++;d.day=1;d.i=0;d.miss=[];d.done=null;save();go('home')});$('#dsch').onclick=()=>go('dschool');bindFeedback(s);
  P.ms()?.bind($('#app'));P.offline(assets(s));
 }
 function vPath(){
  const s=me(),d=s.d,L=lev(s).days,done=doneToday(s),X=[0,46,64,26,-34];let h=`<h1 class="dh">طريقي</h1><p>درس واحد كل يوم من الاثنين إلى الجمعة. السبت والأحد عطلة.</p>`;
  for(let w=0;w*5<L.length;w++){h+=`<h2 class="dwk">الأسبوع ${ar(w+1)}</h2><div class="dpath">`;
   for(let i=0;i<5&&w*5+i<L.length;i++){const n=w*5+i+1,x=L[n-1],st=n<d.day?'ok':n===d.day?(done?'soon':'now'):'lock',img=x.rev?null:bkImg(x.bk);
    h+=`<button class="dnd ${st}" style="--x:${X[i]*(w%2?-1:1)}px" data-n="${n}" ${st==='lock'||st==='soon'?'disabled':''} aria-label="الدرس ${ar(n)}: ${esc(plain(titleOf(d.lv,n)))}">${st==='now'?'<span class="dtag">اليوم</span>':st==='soon'?`<span class="dtag s">${nextDay()}</span>`:''}<i ${img?`style="background-image:url('${img}')"`:''}>${x.rev?ic('star'):''}</i><span>${x.rev?'مراجعة الأسبوع':esc(plain(titleOf(d.lv,n)))}</span></button>`}
   h+='</div>'}
  $('#app').innerHTML=h;$$('.dnd').forEach(b=>b.onclick=()=>{const n=+b.dataset.n;if(n===d.day)return start(s,d.lv,n);again(s,n)});
  setTimeout(()=>$('.dnd.now,.dnd.soon')?.scrollIntoView({block:'center'}),0);
 }
 /* إعادة درس قديم: تدريب لا يغيّر مكان الطالب في طريقه */
 function again(s,n){P.newRun({kind:'daily',title:titleOf(s.d.lv,n),lv:s.d.lv,day:n,preview:true,pass:passOf(s.d.lv,n),skipped:{},screens:build(null,s.d.lv,n,0),end:()=>go('home')})}

 /* دروس المدرسة: الفصل، ثم الوحدة، ثم الدرس */
 const TERM={1:'الفصل الأول',2:'الفصل الثاني'};
 const termOf=L=>(DB().lterm||{})[L.id]||L.term||1;
 const unitName=u=>plain(u||'').replace(/^(الوحدة|وحدة)\s*[:：]?\s*/,'')||'بلا وحدة';
 function vSchool(){
  const s=me(),all=P.allLessons(),t=D().term||(D().term=Math.max(1,...all.filter(L=>s.lessons[L.id]).map(termOf))),L=all.filter(x=>termOf(x)===t),U=[...new Set(L.map(x=>unitName(x.unit)))];
  $('#app').innerHTML=`<h1 class="dh">دروس المدرسة</h1><p>الدروس التي تتعلمها في الصف.</p><div class="dterms" role="group" aria-label="الفصل">${[1,2].map(i=>`<button data-term="${i}" aria-pressed="${t===i}">${TERM[i]}</button>`).join('')}</div>
   ${U.map(u=>`<h2 class="dwk">وحدة: ${esc(u)}</h2><div class="grid">${L.filter(x=>unitName(x.unit)===u).map(x=>P.lessonCard(s,x)).join('')}</div>`).join('')||`<div class="dempty">${ic('school')}<h2>مكان دروس ${TERM[t]} جاهز</h2><p>تظهر هنا الدروس حين يضيفها معلمك.</p></div>`}`;
  $$('[data-term]').forEach(b=>b.onclick=()=>{D().term=+b.dataset.term;P.keep();vSchool()});P.bindLessons();
 }
 /* الأقسام */
 const SECS={read:['القراءة','read'],listen:['الاستماع','listen'],dict:['الإملاء','dict'],hand:['الخط','hand'],write:['الكتابة','write'],speak:['التحدث','speak'],words:['المعجم والنحو','words'],book:['كتبي وأوراقي','book']};
 const SECC=k=>k==='book'?'#4a5568':SK[k][1];
 function vSecs(){$('#app').innerHTML=`<h1 class="dh">الأقسام</h1><p>تدرّب أكثر على ما تحب.</p><div class="dsecs">${Object.entries(SECS).map(([k,[t]])=>`<button style="--c:${SECC(k)}" data-k="${k}">${ic(k)}<span>${t}</span></button>`).join('')}</div>`;
  $$('.dsecs button').forEach(b=>b.onclick=()=>{D().sec=b.dataset.k;go('dsec')})}
 const STR={read:['phon','read','comp'],dict:['dict'],hand:['hand'],write:['write'],speak:['speak'],words:['vocab','adv'],listen:['listen']};
 function rows(s,k){
  const due=P.dueCards(s).length,mine=DB().reviews.filter(r=>r.sid===s.id&&r.kind==='write').length;
  const base={
   read:[['مكتبة الطلاقة',`${ar(FLU_BANK.length)} نصًا بالصوت والصورة`,()=>go('flu')],['بنك القراءة','النص نفسه بثلاثة مستويات',()=>go('bank')],['كراسة الأساسيات','بطاقات الحروف والحركات والكلمات',()=>go('basics',{arg:'1'})]],
   listen:[['استمع وأجب','نص قصير وسؤالان',()=>earRun(s)],['حوار اليوم','نور وسيف يتحدثان',()=>go('dialog')]],
   dict:[['استمع واكتب','خمس كلمات مسجّلة',()=>dictRun(s)],['ركن المهارات','قواعد وبطاقات وألعاب',()=>go('skills')]],
   hand:[['خط النسخ','فيديو وتدريب لكل حرف',()=>go('naskh')]],
   write:[['أكتب من الصورة','صورة، وتكتب عنها',()=>picRun(s)],['كتاباتي',mine?`كتبت ${ar(mine)}`:'كل ما كتبته وملاحظات معلمك',()=>go('dmine')]],
   speak:[['مختبر النطق','استمع وسجّل وقارن',()=>go('lab')],['بطاقات التحدث','سؤال قصير تجيب عنه بصوتك',()=>P.speakCard()]],
   words:[['بطاقاتي',due?`للمراجعة: ${cnt(due,'كلمة واحدة','كلمتان','كلمات','كلمة')}`:`عندك ${cnt(s.deck.length,'كلمة واحدة','كلمتان','كلمات','كلمة')}`,()=>go('cards')],['معجم الصور','كل كلمة مع صورتها',()=>go('dgloss')],['أسس النحو','وحدات قصيرة',()=>go('gram')]],
   book:[['كتبي وأوراقي','الكراسات والأوراق للطباعة',()=>go('docs')],['مراجعة نهاية الفصل','ملخص وورقة من ١٠',()=>go('term')],['اطبع نتيجتي','ورقة واحدة',()=>P.printView({kind:'result',sid:s.id})]]}[k];
  const st=P.steps.filter(x=>(STR[k]||[]).includes(x.s)&&x.l<=s.lv[x.s]+1);
  return [...base,...st.map(x=>[plain(x.title),s.mastered.includes(x.id)?'أتقنتها. أعدها متى شئت':s.pending.includes(x.id)?'بانتظار المعلم':`خطوة قصيرة · ${cnt(x.mins,'دقيقة','دقيقتان','دقائق','دقيقة')}`,()=>P.startStep(x)])];
 }
 function vSec(){const s=me(),k=SECS[D().sec]?D().sec:'read',L=rows(s,k);
  $('#app').innerHTML=`<button class="btn" id="dbk">الأقسام</button><h1 class="dh dsh" style="--c:${SECC(k)}"><span class="dicn">${ic(k)}</span>${SECS[k][0]}</h1><div class="dlist">${L.map((r,i)=>`<button data-r="${i}"><span><b>${esc(r[0])}</b><small>${esc(r[1])}</small></span>${ic('back')}</button>`).join('')}</div>${k==='book'?P.dxCard():''}`;
  $('#dbk').onclick=()=>go('dsecs');$$('[data-r]').forEach(b=>b.onclick=()=>L[b.dataset.r][2]());if(k==='book')P.dxHome(s)}
 /* تدريبات قصيرة من الأقسام */
 const small=(kind,title,s0,screens)=>P.newRun({kind,title,screens:screens.map(it=>({it,stage:'p'})),end:()=>{const s=stu(S.uid),c=R().score.p||{s:0,m:0};addLog(s,{kind,id:kind,title:plain(title),s:s0,res:'done',sc:c.s,mx:c.m,tags:R().tags,mins:4});go('home')}});
 const ready=()=>Object.keys(typeof BANK_Q==='undefined'?{}:BANK_Q).map(Number).filter(i=>BANK_Q[i].listen&&BANK_Q[i].listen.length);
 /* مراجعة العطلة: مما أنهاه الطالب في آخر أربعة دروس */
 function restRun(s){const lv=s.d.lv,N=Object.keys(s.d.hist).filter(k=>+k.split('.')[0]===lv).map(k=>+k.split('.')[1]).filter(n=>dayOf(lv,n)&&!dayOf(lv,n).rev).sort((a,b)=>b-a).slice(0,4);if(!N.length)return go('dsecs');
  const W=N.flatMap(n=>allWords(lv,dayOf(lv,n)));small('rest','مراجعة قصيرة','vocab',[...shuffle(W).slice(0,4).map(w=>picQ(w,W)),...shuffle(N).slice(0,2).flatMap(n=>shuffle(items(lv,n,'listen')).slice(0,1)),...shuffle(N).slice(0,2).flatMap(n=>shuffle(items(lv,n,'dict')).slice(0,1))])}
 /* أسئلة الفهم بعد نص من مكتبة الطلاقة */
 function bankRun(i){const Q=qOf(i);if(Q)P.newRun({kind:'bankq',title:bkOf(i).title,pass:{['bk'+i]:{title:bkOf(i).title,body:bkOf(i).paras.join(' ')}},screens:Q.read.map(q=>({it:ref(asQ(q,'فهم'),i),stage:'p'})),end:()=>{const s=stu(S.uid),c=R().score.p||{s:0,m:0};addLog(s,{kind:'bankq',id:'bankq'+i,title:'أسئلة: '+plain(bkOf(i).title),s:'comp',res:'done',sc:c.s,mx:c.m,tags:R().tags,mins:4});go('fbank',{arg:i})}})}
 function earRun(s){const lv=s.d.lv,R1=ready().filter(i=>{const l=bkOf(i).lang+(bkOf(i).think-1)*2;return lv===0?bkOf(i).think===1&&bkOf(i).lang<=4:lv===1?bkOf(i).think<=2:l>=3}),pool=R1.length?R1:ready();if(!pool.length)return toast('الأسئلة غير متاحة الآن.');
  const seen=D().ear||(D().ear=[]),i=shuffle(pool.filter(x=>!seen.includes(x)).length?pool.filter(x=>!seen.includes(x)):pool)[0];seen.push(i);const Q=BANK_Q[i],c=clipOf(i,Q.clip[0],Q.clip[1]);small('ear',bkOf(i).title,'listen',Q.listen.map(q=>({type:'dlisten',clip:c,q:asQ(q,'استماع')})))}
 function dictRun(s){const w=[...new Set(DAILY.flatMap((L,i)=>i<=s.d.lv?L.days.flatMap(d=>(d.dict||[]).filter(x=>x[0]!=='~')):[]))];small('dictrun','استمع واكتب','dict',shuffle(w).slice(0,5).map(x=>dictItem({},x)))}
 function picRun(s){const x=shuffle(DAILY[s.d.lv].days.filter(d=>!d.rev))[0];small('picrun','أكتب من الصورة','write',[{type:'dwrite',bk:x.bk,q:s.d.lv?'اكْتُبْ جُمْلَتَيْنِ عَنِ الصُّورَةِ.':'اكْتُبْ جُمْلَةً عَنِ الصُّورَةِ.',start:'في الصورة',min:s.d.lv?6:3}])}
 function vMine(){const s=me(),L=DB().reviews.filter(r=>r.sid===s.id&&r.kind==='write').sort((a,b)=>b.ts-a.ts);
  $('#app').innerHTML=`<button class="btn" id="dbk">رجوع</button><h1 class="dh">كتاباتي</h1>${L.map(r=>`<article class="dmine"><small>${esc(P.fmtDate(r.ts))} · ${r.status==='done'?'قيّمها معلمك':'بانتظار المعلم'}</small><p class="mut">${esc(r.q)}</p><p class="rd" style="font-size:22px">${esc(r.ans)}</p>${r.comment?`<p class="fb ok">${esc(r.comment)}</p>`:''}</article>`).join('')||'<p>لم تكتب شيئًا بعد. تظهر هنا كتاباتك في درس اليوم.</p>'}`;$('#dbk').onclick=()=>go('home')}
 let GW=null;
 function vGloss(){if(!GW){const seen=new Set();GW=[];Object.keys(typeof GL_BANK==='undefined'?{}:GL_BANK).forEach(i=>GL_BANK[i].forEach(g=>{if(g[3]&&g[3][0]!=='!'&&!seen.has(g[0])){seen.add(g[0]);const at=find(+i,g[0]);if(at)GW.push([clean(bkWords(+i)[at[0]]),`§${i}:${at[0]}-${at[0]}`,g[1],g[3]])}}));GW.sort((a,b)=>bare(a[0]).localeCompare(bare(b[0]),'ar'))}
  $('#app').innerHTML=`<button class="btn" id="dbk">رجوع</button><h1 class="dh">معجم الصور</h1><label for="dgs">ابحث عن كلمة</label><input type="text" id="dgs" value="${esc(D().gq||'')}"><div id="dgl"></div>`;$('#dbk').onclick=()=>go('home');let n=24;
  const draw=()=>{const q=bare($('#dgs').value),L=GW.filter(g=>!q||bare(g[0]).includes(q)||bare(g[2]).includes(q));$('#dgl').innerHTML=`<p class="mut">${ar(L.length)} كلمة</p><div class="dgl">${L.slice(0,n).map(g=>`<article>${P.gPic(g[3],'m',plain(g[0]))}<b class="rd">${esc(g[0])}</b><p>${esc(g[2])}</p>${sayBtn(g[1])}</article>`).join('')}</div>${L.length>n?'<button class="btn dwide" id="dgm">المزيد</button>':''}`;$('#dgm')?.addEventListener('click',()=>{n+=24;draw()})};
  $('#dgs').oninput=()=>{D().gq=$('#dgs').value;P.keep();n=24;draw()};draw()}
 /* تقدّمي */
 const NM={words:'المفردات',listen:'الاستماع',read:'القراءة',dict:'الإملاء',hand:'الخط'};
 function pctSkill(s,k){const H=Object.values(s.d.hist).sort((a,b)=>b.ts-a.ts).slice(0,10).map(h=>h.sk[k]).filter(x=>x&&x[1]);const t=H.reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0]);return t[1]?Math.round(100*t[0]/t[1]):null}
 function vMe(){
  const s=me(),d=s.d,n=Object.keys(d.hist).length&&DB().log.filter(l=>l.sid===s.id&&l.kind==='daily').length||0,st=P.streak(s),P1=Object.keys(NM).map(k=>[k,pctSkill(s,k)]),W=DB().reviews.filter(r=>r.sid===s.id&&['write','rec'].includes(r.kind)).length;
  $('#app').innerHTML=`<h1 class="dh">تقدّم ${esc(s.name)}</h1><div class="dstats"><div><b>${ar(n)}</b>دروس أنهيتها</div><div><b>${ar(st)}</b>${st===1?'يوم متتالٍ':'أيام متتالية'}</div><div><b>${ar(W)}</b>كتابات وتسجيلات</div></div>
   ${P.ms()?`<button class="btn dwide" id="dms">${ic('ok')}<span>مهاراتي وشهاداتي<small>ما أتقنته، وما بقي لكل شهادة</small></span></button>`:''}<h2 class="dwk">أوسمتي</h2>${d.wk.length?`<div class="dbadges">${d.wk.map(w=>badge(w)).join('')}</div>`:'<p>تنال وسامًا حين تنهي دروس الأسبوع الخمسة.</p>'}
   <h2 class="dwk">في دروس اليوم</h2>${P1.some(x=>x[1]!=null)?`<div class="dbars">${P1.map(([k,p])=>`<div style="--c:${SK[k][1]}"><span class="dicn">${ic(k)}</span><b>${NM[k]}</b><span class="dmeter"><i style="width:${p||0}%"></i></span><small>${p==null?'لم تبدأ':ar(p)+'٪'}</small></div>`).join('')}</div>`:'<p>تظهر هنا نتائجك بعد أول درس.</p>'}
   ${d.miss.length?`<p class="fb bad" style="margin-top:12px"><b>يعود إليك في الدرس القادم:</b> ${d.miss.map(m=>SK[m.k][0]).join('، ')}</p>`:''}
   ${s.measures.length?`<h2 class="dwk">كلمات أقرؤها في الدقيقة</h2>${P.chart(s.measures)}`:''}
   <h2 class="dwk">مستواي في كل مهارة</h2>${P.strands.map(x=>P.skillRow(s,x)).join('')}<p class="small mut">من ١ إلى ٧. يرتفع حين تتقن خطوة، أو حين يرفعه معلمك.</p>
   <button class="btn dwide" id="dtree">${ic('star')}<span>شجرتي<small>ما أستطيعه وما أتعلمه</small></span></button>`;
  $('#dtree').onclick=()=>go('tree');$('#dms')?.addEventListener('click',()=>go('msme'));
 }
 function vFin(){const s=me(),f=D().fin;if(!f)return go('home');const x=dayOf(f.lv,f.day),pic=x.rev?dayOf(f.lv,x.rev[0]+1).bk:x.bk;
  $('#app').innerHTML=`<div class="drun">${f.wk?badge(f.wk,1):bankImgTag(pic)}<h1 class="dh">أحسنت يا ${esc(s.name)}</h1><p>${f.wk?'أنهيت أسبوعًا كاملًا، وهذا وسامك.':'أنهيت درس اليوم، وتدربت على المهارات كلها.'}</p>${s.d.miss.length?`<p class="fb bad"><b>نعود في الدرس القادم إلى:</b> ${s.d.miss.map(m=>SK[m.k][0]).join('، ')}</p>`:''}<button class="btn pri dgo" id="dh">إلى صفحتي</button><button class="btn dwide" id="dm">أريد أن أتدرب أكثر</button></div>`;
  $('#dh').onclick=()=>go('home');$('#dm').onclick=()=>go('dsecs')}

 /* ---------- اختبار البداية: استماع وإملاء وكتابة وتحدث بعد القراءة ---------- */
 function placeScreens(failK){const easy=['A','B','C'].includes(failK),E=DAILY_PLACE.ear,Dd=DAILY_PLACE.dict[easy?'easy':'text'];
  const ear=easy?E.easy.map(([w,o])=>({type:'choice',q:'اسْتَمِعْ، ثُمَّ اخْتَرْ مَا سَمِعْتَ.',say:w,opts:o,a:o.indexOf(w),tag:'الاستماع'})):E.text.map(x=>({type:'dlisten',clip:clipOf(x.bk,...x.clip),q:{type:'choice',q:x.q,opts:x.opts,a:0,tag:'الاستماع'}}));
  return [{it:{type:'info',title:'بَقِيَ الْقَلِيلُ',body:'الْآنَ أَسْئِلَةُ اسْتِمَاعٍ وَإِمْلَاءٍ.'},stage:'PL'},...ear.map(it=>({it,stage:'PL'})),...Dd.map(x=>({it:dictItem({},x),stage:'PD'})),
   ...(failK==='A'?[]:[{it:{type:'dwrite',q:easy?'اكْتُبْ جُمْلَةً عَنْ نَفْسِكَ.':'اكْتُبْ عَنْ يَوْمِكَ فِي الْمَدْرَسَةِ.',start:easy?'أنا':'في المدرسة',min:easy?2:8},stage:'PW'}]),{it:{type:'drec',q:'عَرِّفْ بِنَفْسِكَ: مَا اسْمُكَ؟ وَمَاذَا تُحِبُّ؟',secs:30},stage:'PS'}]}
 function placeDone(s,sc){const e=sc.PL||{s:0,m:0},d=sc.PD||{s:0,m:0},easy=s.lv.read<=2;const set=(k,v)=>{s.lv[k]=s.start[k]=v;s.est=s.est.filter(x=>x!==k)};
  if(e.m)set('listen',easy?[1,1,2,3][Math.min(3,e.s)]:[2,3,4,5][Math.min(3,e.s)]);if(d.m)set('dict',easy?[1,1,2,2][Math.min(3,d.s)]:[2,3,3,4,5][Math.min(4,d.s)]);
  s.d=null;init(s);save();return ` الاستماع: ${e.s} من ${e.m}. الإملاء: ${d.s} من ${d.m}.`}
 const placeEnd=s=>({type:'info',title:'خُطَّتُكَ جَاهِزَةٌ',body:`سَتَبْدَأُ مِنْ مُسْتَوَى: <b>${lev(s).n}</b>.<br>لَكَ دَرْسٌ وَاحِدٌ كُلَّ يَوْمٍ، وَيَأْخُذُ نَحْوَ ${ar(MINS)} دَقِيقَةً.`});
 /* تقييم المعلم لعيّنة اختبار البداية يحدد مستوى الكتابة أو التحدث */
 function rated(r,s,pc){if(!r.place)return;const k=r.kind==='rec'?'speak':'write';s.lv[k]=pc>=90?5:pc>=70?4:pc>=50?3:pc>=35?2:1;if(s.start)s.start[k]=s.lv[k];s.est=s.est.filter(x=>x!==k)}

 /* ---------- المعلم: تبويب «درس اليوم» ---------- */
 function tDaily(){
  const L=DB().students;
  $('#tv').innerHTML=`<h2>طلابي اليوم</h2><div class="scroll"><table class="stack"><thead><tr><th>الطالب</th><th>المستوى</th><th>الدرس</th><th>اليوم</th><th>يتعثر في</th><th></th></tr></thead><tbody>${L.map(s=>{init(s);const d=s.d,on=s.place&&d.lv!=null;return `<tr><td><b>${esc(s.name)}</b></td><td><select data-dl="${s.id}" aria-label="مستوى ${esc(s.name)}" ${on?'':'disabled'}>${on?'':'<option>قبل اختبار البداية</option>'}${DAILY.map((l,i)=>`<option value="${i}" ${d.lv===i?'selected':''}>${esc(l.s)}</option>`).join('')}</select></td>
    <td>${on?`<select data-dd="${s.id}" aria-label="درس ${esc(s.name)}">${DAILY[d.lv].days.map((x,i)=>`<option value="${i+1}" ${d.day===i+1?'selected':''}>${ar(i+1)}: ${esc(plain(titleOf(d.lv,i+1)))}</option>`).join('')}${over(s)?`<option value="${d.day}" selected>أنهى المستوى</option>`:''}</select>`:''}</td><td>${!on?'':doneToday(s)?'<span class="pill ok">أنهى الدرس</span>':d.i?`<span class="pill warn">وصل إلى ${SK[ORD[d.i]][0]}</span>`:'<span class="mut">لم يبدأ</span>'}</td><td>${d.miss.map(m=>SK[m.k][0]).join('، ')}</td><td><button class="btn sm" data-as="${s.id}">شاهد صفحته</button></td></tr>`}).join('')}</tbody></table></div>
   <p class="small mut">غيّر المستوى أو الدرس، فيتغير درس الطالب على هذا الجهاز مباشرة. واختيارك الدرس يفتحه له اليوم.</p>
   <h2 style="margin-top:28px">جرّب الدروس بنفسك</h2><p>لا يُحفظ شيء من تجربتك.</p>${DAILY.map((l,i)=>`<h3>${esc(l.s)}</h3><div class="dtry">${l.days.map((x,n)=>`<button data-try="${i}.${n+1}">${x.rev?`<i>${ic('star')}</i>`:`<img src="${bkImg(x.bk)}" alt="" loading="lazy">`}<span>${ar(n+1)}. ${esc(plain(x.rev?'مراجعة الأسبوع':titleOf(i,n+1)))}</span></button>`).join('')}</div>`).join('')}`;
  $$('[data-dl]').forEach(x=>x.onchange=()=>{const d=stu(x.dataset.dl).d;d.lv=+x.value;d.day=1;d.i=0;d.miss=[];d.done=null;save();P.render()});
  $$('[data-dd]').forEach(x=>x.onchange=()=>{const d=stu(x.dataset.dd).d;d.day=+x.value;d.i=0;d.done=null;save();P.render()});
  $$('[data-try]').forEach(b=>b.onclick=()=>{const [l,n]=b.dataset.try.split('.').map(Number);start(null,l,n,true)});
  $$('[data-as]').forEach(b=>b.onclick=()=>{S.D={};go(stu(b.dataset.as).place?'home':'place',{role:'student',uid:b.dataset.as,asT:true})});
 }

 const HINTS=['اكْتُبْ فَوْقَ الْكَلِمَةِ، وَضَعِ النُّقَطَ فِي الْآخِرِ.','اسْتَمِعْ، ثُمَّ اكْتُبْ مَا سَمِعْتَ.','رَتِّبِ الْأَصْوَاتَ لِتَقْرَأَ الْكَلِمَةَ.','اسْتَمِعْ. أَيُّ صَوْتٍ تَسْمَعُ؟','اسْتَمِعْ. أَيُّ كَلِمَةٍ تَسْمَعُ؟','اسْتَمِعْ، ثُمَّ اخْتَرِ الصُّورَةَ.','اقْرَأِ الْكَلِمَةَ، ثُمَّ اخْتَرْ صُورَتَهَا.'];
 /* ---------- ما يلزم لدرس اليوم والدرس التالي دون إنترنت ---------- */
 function assets(s){const out=new Set(),d=s.d;for(const n of [doneToday(s)&&d.last?null:d.day,d.day+(doneToday(s)?0:1)]){if(!n||n>lev(s).days.length)continue;const x=dayOf(d.lv,n);
   srcDays(d.lv,x).forEach(y=>{out.add(`media/bank/bk${y.bk}.mp3`);out.add(bkImg(y.bk));y.w.map(w=>wordOf(y,w)).forEach(w=>{if(w.pic!=='bk')w.pic.split(',').forEach(p=>out.add(`media/gloss/${p}.jpg`))});
    [...(y.ear||[]).map(e=>e[0]),...(y.mk||[]).map(e=>e[0]),...y.dict.map(t=>dictItem(y,t).say),...y.w.map(w=>wordOf(y,w).say),...bkWords(y.bk)].forEach(t=>{const c=P.builtin(akey(t));if(c)out.add(c)})});
   [...(x.write||[]),x.speak,...(x.rd||[]).flat(),...srcDays(d.lv,x).flatMap(y=>y.w.map(w=>w[1]))].forEach(t=>{const c=P.builtin(akey(t));if(c)out.add(c)});
   const say=v=>typeof v==='string'?[v]:Array.isArray(v)?v.flatMap(say):v&&typeof v==='object'?say([v.q,v.opts,v.show,v.why]):[];
   const T=[...(x.write||[]),x.speak,...(x.rd||[]).flat(),...srcDays(d.lv,x).flatMap(y=>[...y.w.map(w=>w[1]),...say(Object.values(qOf(y.bk)||{}))]),...HINTS].join(' ');cut(T).forEach(w=>{const c=P.builtin(akey(w));if(c)out.add(c)})}
  HINTS.forEach(t=>{const c=P.builtin(akey(t));if(c)out.add(c)});return [...out]}

 return {items:ITEMS,bankRun,nav,route,norm,refText,slice,playSlice,rated,placeScreens,placeDone,placeEnd,tDaily,termOf,TERM,run:vRunDaily,init,clipOf,bkImg,qOf,
  views:{home:vToday,dpath:vPath,dschool:vSchool,dsecs:vSecs,dsec:vSec,dme:vMe,dfin:vFin,dmine:vMine,dgloss:vGloss},
  words3:()=>DAILY.map((L,l)=>[l+1,L.days.flatMap(d=>d.rev?[]:d.w.map(w=>{const x=wordOf(d,w);return {w:x.w,mean:x.mean}}))]),
  sample:()=>DAILY.flatMap((L,l)=>L.days.flatMap((d,n)=>d.rev?[]:d.w.map(w=>Object.assign({at:`${L.s}، الدرس ${ar(n+1)}`},wordOf(d,w)))))};
}
