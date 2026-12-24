/* عينات الخط والصوت: التقاطها، وإرسالها، ووصولها إلى المعلم، ومراجعتها، وعودتها إلى الطالب.
   - بيانات العينة في DB.works، والملف نفسه (صورة أو صوت) في IndexedDB على الجهاز. ومع الحسابات المركزية يُرسل الاثنان معًا إلى work وmedia.
   - لا تعطي المنصة درجة للخط ولا للنطق. الفحص الآلي هنا تقني فقط: صفحة فارغة، صورة مهتزة، تسجيل بلا صوت. والحكم للمعلم.
   - لا نقول «وصل» إلا بعد أن يؤكد الخادم حفظ العينة وملفها. */
function AqraWorks(P){
 const {S,$,$$,esc,words,qLine,sayBtn,plain,now,stu,toast,modal,save,fmtDate}=P,DB=()=>P.db(),CL=()=>P.cloud(),W=()=>DB().works||(DB().works=[]);
 const FULL=864e5,PULL=6e4,LIMIT=650000,subs=[];
 const cloud=()=>!!CL()?.on,canSend=()=>S.role==='student'&&!S.asT&&!P.run()?.preview;
 const newId=sid=>sid+'_'+now().toString(36)+Math.random().toString(36).slice(2,7);

 /* ---------- الملفات على الجهاز ---------- */
 const idb=(mode,f)=>new Promise((ok,no)=>{const r=indexedDB.open('aqra-work',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onerror=()=>no(r.error);
  r.onsuccess=()=>{const d=r.result,t=d.transaction('m',mode),q=f(t.objectStore('m'));t.oncomplete=()=>{d.close();ok(q&&q.result)};t.onabort=t.onerror=()=>{d.close();no(t.error)}}});
 /* نحفظ البايتات لا الكائن Blob، لأن بعض متصفحات الهاتف لا تعيده سليمًا */
 const put=async(k,blob,x)=>{const b=blob?await blob.arrayBuffer():null;return idb('readwrite',s=>s.put({b,m:blob?.type||'',t:now(),...x},k))};
 const get=k=>idb('readonly',s=>s.get(k)).catch(()=>null),del=k=>idb('readwrite',s=>s.delete(k)).catch(()=>{});
 const blobOf=r=>r&&r.b?new Blob([r.b],{type:r.m}):null;
 const urls=new Map();
 async function media(id){
  if(urls.has(id))return urls.get(id);let b=blobOf(await get(id));
  if(!b&&cloud()){const C=CL().work;await C.ready();const d=await C.F.getDoc(C.D('media',id));if(d.exists()){b=new Blob([d.data().b.toUint8Array()],{type:d.data().m});put(id,b).catch(()=>{})}}
  if(!b)return null;const u=URL.createObjectURL(b);urls.set(id,u);return u}
 const draftKey=o=>'d:'+S.uid+':'+(o.from||o.task||'')+':'+plain(o.q||'').slice(0,60);

 /* ---------- مهارات ومعايير ---------- */
 const LV={dots:['العدد والمكان صحيحان','خطأ في موضع واحد','خطأ في أكثر من موضع'],shape:['واضح ومناسب لموضعه','يُعرف، لكن شكله ناقص','لا يُعرف، أو بشكل موضع آخر'],join:['وصل وفصل صحيحان','خطأ واحد','أكثر من خطأ'],
  line:['على السطر','ينزل أو يرتفع أحيانًا','بعيد عن السطر'],space:['متناسبة وواضحة','بعضها متداخل أو متباعد','يصعب تمييز الكلمات'],
  clear:['مسموع وواضح','بعض الكلمات غير واضح','يصعب فهمه'],flow:['متصلة، والوقف في مكانه','متقطعة أحيانًا','كلمة كلمة'],answer:['أجاب عن المطلوب','أجاب عن بعضه','لم يجب'],fus:['بالفصحى','فيها كلمات عامية','بالعامية'],sent:['جمل كاملة ومترابطة','جمل قصيرة أو ناقصة','كلمات متفرقة'],_:['تحقّق','تحقّق بعضه','لم يتحقق']};
 const CRIT={dots:'النقط: عددها ومكانها',shape:'شكل الحرف في موضعه',join:'وصل الحروف وفصلها',line:'الكتابة على السطر',space:'التناسب والمسافات',clear:'وضوح الصوت',flow:'الطلاقة والوقف',answer:'الإجابة عن المطلوب',fus:'الفصحى',sent:'بناء الجمل'};
 const TIP={shape:'انظر إلى شكل الحرف في هذا الموضع، ثم اكتبه مرة أخرى.',join:'صل الحروف التي تتصل، وارفع القلم بعد: ا د ذ ر ز و.',line:'اجعل الكلمات كلها على السطر.',space:'اترك مسافة بين الكلمة والكلمة، ولا تترك مسافة داخل الكلمة.',clear:'اقترب من الميكروفون، وارفع صوتك قليلًا.',flow:'اقرأ الجملة متصلة، وقف عند النقطة.',answer:'أجب عن السؤال نفسه.',fus:'قل الجملة بالفصحى.',sent:'اجعل كلامك في جمل كاملة.'};
 const SKILL={hw_ba:{t:'نقطة الباء',crit:['shape'],w:'النقطة'},hw_join:{t:'وصل الحروف وفصلها',crit:['join','shape']},hw_line:{t:'السطر والمسافات',crit:['line','space']},
  rd_mad:{t:'الحركة القصيرة وحرف المد',crit:[]},rd_word:{t:'قراءة كلمات جديدة',crit:[]},rd_flu:{t:'طلاقة القراءة',crit:['flow']},sp_talk:{t:'التحدث',crit:['answer','fus','sent']}};
 const critOf=w=>{const c=SKILL[w.skill]?.crit||w.crit;return c&&c.length||SKILL[w.skill]?c:w.k==='hw'?['shape','dots','join','line']:['clear','answer']};
 const critName=k=>CRIT[k]||k,levels=k=>LV[k]||LV._;
 const titleOf=w=>w.title||SKILL[w.skill]?.t||(w.k==='hw'?'عينة خط':'تسجيل صوت');
 /* كلمات بديلة فيها الباء في الموضع نفسه: الأول، والوسط، والآخر */
 const BA=[['بَيْت','بَاب','بِنْت','بَدْر','بَحْر','بَرْد','بُسْتَان'],['حَبْل','لَبَن','صَبْر','خُبْز','جَبَل','سَبْت','قَبْل'],['شَرَاب','تُرَاب','حِسَاب','كَلْب','كِتَاب','ذَهَب','حَلِيب']];
 const place=w=>{const p=plain(w);return p.startsWith('ب')?0:p.endsWith('ب')?2:1};
 /* في الخط نعطي كلمات جديدة، حتى لا ينسخ الطالب الكلمة نفسها. low: معيار في الشكل أو الوصل لم يتحقق، فتتبدل الكلمات كلها */
 function nextWords(w,wrong,low){if(low&&w.k==='hw'&&!wrong.length)wrong=w.words||[];if(!wrong.length)return w.words||[];if(w.skill!=='hw_ba'){if(w.k!=='hw')return wrong;
   const m=typeof MSK==='undefined'?null:MSK.find(k=>k.smp?.id===w.skill)?.smp,old=new Set(W().filter(x=>x.sid===w.sid&&x.skill===w.skill).flatMap(x=>x.words||[]).map(plain)),L=(m?.sets||[]).flat().filter(x=>typeof x==='string'&&!old.has(plain(x)));
   return L.length>=wrong.length?L.slice(0,wrong.length):wrong}
  const used=new Set(W().filter(x=>x.sid===w.sid&&x.skill===w.skill).flatMap(x=>x.words||[]).map(plain));
  /* إن نفدت الكلمات الجديدة أعدنا كلمة قديمة، ولا تتكرر كلمة في العينة الواحدة */
  const pick=new Set((w.words||[]).map(plain));
  return wrong.map(x=>{const L=BA[place(x)],y=L.find(z=>!used.has(plain(z))&&!pick.has(plain(z)))||L.find(z=>!pick.has(plain(z)))||x;pick.add(plain(y));return y})}

 /* ---------- الحالات ---------- */
 const ST={local:['محفوظ على هذا الجهاز',''],wait:['بانتظار الاتصال','warn'],sending:['جارٍ الرفع','warn'],fail:['تعذّر الإرسال','bad'],lost:['الملف غير موجود على هذا الجهاز','bad'],sent:['وصل إلى صندوق المعلم','ok'],done:['تمت المراجعة','ok']};
 const state=w=>w.st!=='sent'?'done':w.up||'sent';
 const chipOf=w=>`<span class="pill ${ST[state(w)][1]}" data-wst="${esc(w.id)}">${ST[state(w)][0]}</span>`;
 const RES={ok:'اعتمده معلمك',back:'أعده معلمك مع ملاحظة',weak:'العينة غير واضحة، وليس هذا خطأ منك'};
 let watch=null;
 const paint=w=>{watch?.();$$('[data-wst]').forEach(e=>{if(e.dataset.wst===w.id){e.textContent=ST[state(w)][0];e.className='pill '+ST[state(w)][1]}});$$('[data-wre]').forEach(e=>{if(e.dataset.wre===w.id)e.hidden=!['wait','fail'].includes(state(w))})};
 const fire=w=>subs.forEach(f=>{try{f(w)}catch(e){console.error(e)}});

 /* ---------- الإرسال ---------- */
 const jOf=w=>JSON.stringify({q:w.q,words:w.words||[],text:w.text||'',helped:!!w.helped,crit:w.crit||[],title:w.title||'',info:w.info||{},step:w.step||null,place:w.place||undefined,old:w.old||undefined});
 async function send(o,blob){ /* o: {id,k,task,skill,q,words,text,helped,crit,info,from} */
  if(!canSend()){toast('هذه معاينة، فلا يُرسل شيء.');return null}
  const had=W().find(x=>x.id===o.id);if(had)return had;
  const s=stu(S.uid),R=P.run(),same=W().filter(x=>x.sid===s.id&&x.k===o.k&&(x.task||'')===(o.task||'')&&(x.skill||'')===(o.skill||'')),prev=o.from||same.at(-1)?.id||'';
  await put(o.id,blob); /* إن فشل الحفظ لا نقول للطالب إن عمله حُفظ */
  const w={id:o.id,sid:s.id,cls:s.cls,k:o.k,task:o.task||'',skill:o.skill||'',n:1+(o.from?(W().find(x=>x.id===o.from)?.n||0):same.length),prev,t:now(),q:o.q||'',words:o.words||[],text:o.text||'',helped:!!o.helped,crit:o.crit||[],title:o.title||(R?plain(R.title||''):''),info:o.info||{},step:R?.step?.id||null,place:R?.kind==='place'||undefined,st:'sent',up:cloud()?'wait':'local'};
  W().push(w);s.last=now();save();if(R)R.sent=true;del(draftKey(o));trim();flush();return w}
 /* الجهاز: نبقي ملفات آخر العينات، ولا نحذف ملفًا لم يصل أو لم يُراجع */
 function trim(){const m=W().filter(x=>x.st!=='sent'&&!['wait','fail','sending'].includes(x.up));if(!cloud())m.slice(0,-60).forEach(x=>del(x.id))}
 let busy=null;
 const timeout=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n({code:'unavailable'}),ms))]);
 function flush(){return busy||(busy=flushAll().catch(e=>console.warn('works',e?.code||e)).finally(()=>busy=null))}
 /* الخادم يرفض قراءة عينة لا وجود لها، فالرفض هنا يعني أنها لم تصل */
 const arrived=(C,id)=>timeout(C.F.getDoc(C.D('work',id)),2e4).then(d=>d.exists()).catch(e=>{if(C.offline(e))throw e;return false});
 async function flushAll(){
  if(!cloud()||S.asT)return;const C=CL().work,mine=W().filter(w=>w.up&&w.up!=='sent'&&w.up!=='lost'&&w.sid===C.me().sid),rev=W().filter(w=>w.rup);
  if(!mine.length&&!rev.length)return;const off=()=>navigator.onLine===false;
  for(const w of mine){
   if(off()){if(w.up!=='wait'){w.up='wait';paint(w)}continue}
   const b=blobOf(await get(w.id));if(!b){w.up='lost';paint(w);continue}
   w.up='sending';paint(w);
   try{await C.ready();const F=C.F;let there=false;if(w.tried)there=await arrived(C,w.id);
    if(!there){w.tried=1;const x=F.writeBatch(C.fs());x.set(C.D('work',w.id),{sid:w.sid,cls:w.cls,k:w.k,task:w.task,skill:w.skill,n:w.n,prev:w.prev||'',t:w.t,j:jOf(w),st:'sent',u:F.serverTimestamp()});
     x.set(C.D('media',w.id),{sid:w.sid,cls:w.cls,m:b.type,b:F.Bytes.fromUint8Array(new Uint8Array(await b.arrayBuffer())),u:F.serverTimestamp()});await timeout(x.commit(),6e4)}
    w.up='sent';delete w.err;delete w.tried}
   catch(e){const c=String(e?.code||e);w.up=C.offline(e)?'wait':'fail';w.err=c.slice(0,60);
    /* رفض الخادم قد يعني أن العينة وصلت من قبل، أو أن الطالب نُقل إلى صف آخر */
    if(w.up==='fail'){try{if(await arrived(C,w.id)){w.up='sent';delete w.err}else if(C.me().cls&&C.me().cls!==w.cls){w.cls=C.me().cls;w.up='wait'}}catch(x){}}}
   paint(w)}
  for(const w of rev){if(off())break;try{await C.ready();await timeout(C.F.updateDoc(C.D('work',w.id),{st:w.st,rv:JSON.stringify(w.rv),by:C.me().uid,ru:C.F.serverTimestamp()}),3e4);delete w.rup;delete w.rerr}catch(e){w.rerr=C.offline(e)?'wait':'fail'}}
  C.cache()}

 /* ---------- الجلب ---------- */
 let lastPull=0,pulling=null,note='';
 function take(d){const x=d.data();let j={},rv=null;try{j=JSON.parse(x.j)}catch(e){}try{rv=x.rv?JSON.parse(x.rv):null}catch(e){}
  const w={...j,id:d.id,sid:x.sid,cls:x.cls,k:x.k,task:x.task,skill:x.skill,n:x.n,prev:x.prev,t:x.t,st:x.st,rv,by:x.by,up:'sent'},o=W().find(y=>y.id===w.id);
  if(w.old){const r=DB().reviews.find(r=>r.id===w.old);if(r&&r.status==='pending')r.status='moved'}
  if(!o){W().push(w);if(w.st!=='sent')fire(w);return 1}
  if(o.rup)return 0;const ch=o.st!==w.st||JSON.stringify(o.rv||null)!==JSON.stringify(rv);o.up='sent';if(ch){Object.assign(o,{st:w.st,rv,by:w.by});fire(o)}return ch?1:0}
 function pull(all){return pulling||(pulling=pullAll(all).then(n=>{note='';return n}).catch(e=>{note=CL()?.work.offline(e)?'off':'bad';console.warn('works',e?.code||e);return 0}).finally(()=>pulling=null))}
 async function pullAll(all){
  if(!cloud()||S.asT)return 0;const C=CL().work;await C.ready();const {F}=C,me=C.me(),db=DB(),M=db.worksMeta=db.worksMeta||{},col=n=>F.collection(C.fs(),n),Q=(n,...w)=>F.getDocs(F.query(col(n),...w)),eq=(a,b)=>F.where(a,'==',b);
  const full=all||!M.full||now()-M.full>(me.sid?FULL:7*FULL),t0=now();let docs=[],aw=[];
  if(me.role==='admin'){const since=n=>full?F.getDocs(col(n)):Q(n,F.where('u','>',F.Timestamp.fromMillis(Math.max(0,M.last-6e4))));docs=(await since('work')).docs;aw=(await since('award')).docs}
  else for(const s of me.sid?[eq('sid',me.sid)]:(me.classes||[]).map(c=>eq('cls',c))){docs.push(...(full?await Q('work',s):await Q('work',s,eq('st','sent'))).docs);if(full)aw.push(...(await Q('award',s)).docs)}
  if(DB()!==db)return 0;
  const seen=new Set(docs.map(d=>d.id));let n=0;docs.forEach(d=>n+=take(d));
  if(!full||me.role==='admin'){ /* ما كان ينتظر ولم يعد في القائمة: راجعه المعلم */
   const gone=W().filter(w=>w.st==='sent'&&w.up==='sent'&&!w.rup&&!seen.has(w.id)).slice(0,60);
   if(me.role!=='admin'||now()-(M.chk||0)>3e5){M.chk=now();for(const d of await Promise.all(gone.map(w=>F.getDoc(C.D('work',w.id)))))if(d.exists())n+=take(d)}
   if(n&&me.role!=='admin'&&!full&&me.sid)aw=(await Q('award',eq('sid',me.sid))).docs}
  if(DB()!==db)return 0;
  aw.forEach(d=>{const x=d.data();let j={};try{j=JSON.parse(x.j)}catch(e){}const A=db.awards=db.awards||{};if(!A[d.id]?.up)A[d.id]={...j,id:d.id,sid:x.sid,cls:x.cls,kind:x.kind,key:x.key}});
  if(full)M.full=t0;M.last=t0;lastPull=now();const ids=new Set(db.students.map(s=>s.id));if(!me.sid)db.works=W().filter(w=>ids.has(w.sid));C.cache();return n}

 /* ---------- شهادات المعلم وقراراته ---------- */
 const awards=sid=>Object.values(DB().awards||{}).filter(a=>a.sid===sid);
 async function award(sid,key,o){const s=stu(sid);if(!s||S.role!=='teacher')return false;const id=sid+'_'+String(key).replace(/[^\w-]/g,'');const A=DB().awards=DB().awards||{};
  A[id]={...o,id,sid,cls:s.cls,key:id.slice(sid.length+1),kind:o.kind||'cert',at:o.at||now(),up:cloud()?1:undefined};save();if(S.guest)keepGuest();if(!cloud())return true;return pushAwards()}
 async function pushAwards(){if(!cloud()||S.role!=='teacher')return true;const C=CL().work;let ok=true;for(const a of Object.values(DB().awards||{}).filter(a=>a.up)){const {id,sid,cls,key,kind,up,...j}=a;
   try{await C.ready();await timeout(C.F.setDoc(C.D('award',id),{sid,cls,kind,key,j:JSON.stringify(j),by:C.me().uid,u:C.F.serverTimestamp()}),3e4);delete a.up}catch(e){ok=false;console.warn('award',e?.code||e)}}C.cache();return ok}

 /* ---------- أعمال قديمة بقيت على جهاز الطالب ولم تصل ---------- */
 const toBlob=u=>{const [h,d]=u.split(','),b=atob(d),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:/data:([^;,]+)/.exec(h)?.[1]||''})};
 async function rescue(){
  if(!S.uid||S.role!=='student'||S.asT)return;const L=DB().reviews.filter(r=>r.sid===S.uid&&r.status==='pending'&&['rec','trace'].includes(r.kind)&&r.ans&&r.ans.length);if(!L.length)return;const s=stu(S.uid);
  for(const r of L){const id=s.id+'_old'+String(r.id).replace(/\W/g,'');if(!W().some(w=>w.id===id)){let b;try{b=r.kind==='rec'?toBlob(r.ans):await stack([].concat(r.ans));if(b.size>7e5)b=r.kind==='rec'?await shrink(b):b;await put(id,b)}catch(e){continue}
    W().push({id,sid:s.id,cls:s.cls,k:r.kind==='rec'?'rec':'hw',task:'old',skill:'',n:1,prev:'',t:r.ts,q:plain(r.q||''),words:[],crit:r.crit||[],title:r.title||'',info:{},step:r.step||null,place:r.place,old:r.id,st:'sent',up:cloud()?'wait':'local'})}
   r.status='moved';r.ans=r.kind==='rec'?'':[]}
  save();flush()}

 /* ---------- الصور ---------- */
 const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('image'));i.src=u});
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,w,h);return [c,x]};
 const jpeg=(c,q)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
 async function stack(U){const I=await Promise.all(U.map(loadImg)),w=Math.max(...I.map(i=>i.width)),[c,x]=canvas(w,I.reduce((a,i)=>a+i.height+8,0));let y=0;I.forEach(i=>{x.drawImage(i,0,y);y+=i.height+8});return jpeg(c,.8)}
 /* تصغير الصورة وإعادة ترميزها: يصغر الحجم، ويزول منها موقع التصوير */
 async function photo(img,rot){for(const [m,q] of [[1500,.72],[1300,.6],[1000,.5]]){const k=Math.min(1,m/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k),t=rot%2,[c,x]=canvas(t?h:w,t?w:h);x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/2);x.drawImage(img,-w/2,-h/2,w,h);const b=await jpeg(c,q);if(b.size<4e5||m===1000)return {b,c}}}
 /* وضوح الصورة: قوة الحواف وإضاءة الورقة. الحدود تقدير منا جُرّب على صور مصنوعة، ولذلك ينبّه الفحص ولا يمنع */
 function sharp(c){const k=Math.min(1,640/Math.max(c.width,c.height)),w=Math.round(c.width*k),h=Math.round(c.height*k),[d,x]=canvas(w,h);x.drawImage(c,0,0,w,h);const p=x.getImageData(0,0,w,h).data,g=new Float32Array(w*h);let sum=0;for(let i=0;i<g.length;i++){g[i]=.3*p[i*4]+.59*p[i*4+1]+.11*p[i*4+2];sum+=g[i]}
  const e=[],K=[];let lo=255,hi=0;for(let Y=0;Y+32<=h;Y+=32)for(let X=0;X+32<=w;X+=32){let a=255,b=0;for(let y=Y;y<Y+32;y+=2)for(let q=X;q<X+32;q+=2){const v=g[y*w+q];a=Math.min(a,v);b=Math.max(b,v)}K.push(b-a)}K.sort((a,b)=>b-a);const ink=K[Math.floor(K.length*.02)]||0;for(let y=1;y<h-1;y++)for(let i=y*w+1;i<y*w+w-1;i++){e.push(Math.abs(4*g[i]-g[i-1]-g[i+1]-g[i-w]-g[i+w]));if(i%7===0){lo=Math.min(lo,g[i]);hi=Math.max(hi,g[i])}}
  e.sort((a,b)=>b-a);const top=e[Math.floor(e.length*.004)]||0,mean=sum/g.length;return {top,mean,ink,range:hi-lo,why:mean<70?'dark':ink<34?'empty':top<(hi-lo)*.16?'blur':''}}
 const PHOTO={dark:'الصورة مظلمة. صوّر قرب نافذة أو مصباح.',empty:'لا تظهر كتابة في الصورة. قرّب الهاتف من الورقة.',blur:'الصورة غير واضحة. ثبّت الهاتف، وانتظر لحظة، ثم صوّر.'};

 /* ---------- الصوت ---------- */
 const AC=()=>new (window.AudioContext||window.webkitAudioContext)();
 async function decode(b){const c=AC();try{return await c.decodeAudioData(await b.arrayBuffer())}finally{c.close?.().catch?.(()=>{})}}
 function level(a){const d=a.getChannelData(0),n=Math.max(1,Math.floor(a.sampleRate/20)),L=[];let peak=0;for(let i=0;i+n<=d.length;i+=n){let s=0;for(let j=i;j<i+n;j++){s+=d[j]*d[j];peak=Math.max(peak,Math.abs(d[j]))}L.push(Math.sqrt(s/n))}L.sort((x,y)=>x-y);const at=q=>L[Math.floor(q*(L.length-1))]||0;return {dur:a.duration,peak,lo:at(.1),hi:at(.9)}}
 /* ملف كبير من الهاتف: نحوّله إلى صوت أحادي 8000 هرتز */
 async function shrink(b){const a=await decode(b),r=8000,n=Math.ceil(a.duration*r);if(n*2+44>LIMIT)throw {big:1};const o=new OfflineAudioContext(1,n,r),s=o.createBufferSource();s.buffer=a;s.connect(o.destination);s.start();const d=(await o.startRendering()).getChannelData(0),v=new DataView(new ArrayBuffer(44+n*2)),T=(p,t)=>[...t].forEach((c,i)=>v.setUint8(p+i,c.charCodeAt(0)));
  T(0,'RIFF');v.setUint32(4,36+n*2,true);T(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,r,true);v.setUint32(28,r*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);T(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);return new Blob([v.buffer],{type:'audio/wav'})}
 const micErr=e=>/NotAllowed|Security/.test(e?.name)?'<b>الموقع لا يستطيع استعمال الميكروفون.</b> اضغط رمز القفل بجانب عنوان الموقع، واسمح بالميكروفون، ثم أعد المحاولة.':/NotFound|Overconstrained/.test(e?.name)?'<b>لم نجد ميكروفونًا في هذا الجهاز.</b> استعمل الهاتف، أو أوصل سماعة فيها ميكروفون.':/NotReadable|Abort/.test(e?.name)?'<b>الميكروفون مشغول.</b> أغلق البرامج الأخرى التي تستعمله، ثم أعد المحاولة.':'<b>لم يعمل الميكروفون.</b> جرّب متصفحًا آخر أو هاتفك.';

 /* ---------- الشاشة المشتركة ---------- */
 const head=it=>{const f=it.from&&W().find(w=>w.id===it.from);return `${f?.rv?.note?`<div class="fb wnote"><b>ملاحظة معلمك:</b> <span class="rd">${esc(f.rv.note)}</span></div>`:''}<p class="rd dq">${qLine(it.q)}</p>`};
 const foot=it=>it.optional||it.later?'<button class="btn" id="skip">لاحقًا</button>':'';
 const bindSkip=it=>$('#skip')?.addEventListener('click',()=>{const R=P.run();if(it.later)(R.skipped=R.skipped||{})[it.later]=1;P.advance()});
 const selfBox=it=>it.self===false||!(it.crit||[]).some(c=>!CRIT[c])?'':`<details class="card" style="margin-top:12px"><summary><b>أراجع عملي قبل الإرسال</b></summary>${it.crit.filter(c=>!CRIT[c]).map(c=>`<label style="font-weight:400"><input type="checkbox"> ${esc(c)}</label>`).join('')}</details>`;
 async function finish(box,it,stage,o,blob){const b=$('#send');if(b.disabled)return;b.disabled=true;b.textContent='يُحفظ…';let w;
  try{w=await send(o,blob)}catch(e){console.error(e);b.disabled=false;b.textContent='أرسل إلى المعلم';$('#wmsg').innerHTML='<div class="fb bad"><b>لم يُحفظ عملك.</b> مساحة الجهاز ممتلئة أو التخزين مغلق. لا تغلق الصفحة، وأخبر معلمك.</div>';return}
  if(stage!=null)P.record(stage,null,{type:'poll'},o.k);if(!w)return P.advance();
  box.innerHTML=`<h3>${o.k==='hw'?'عينة خطك':'تسجيلك'}</h3><p>${chipOf(w)}</p><p class="mut" id="wexp"></p><div class="row"><button class="btn" id="wrs" data-wre="${esc(w.id)}" hidden>أعد الإرسال الآن</button></div>${P.nextBtn('التالي')}`;P.bindNext();
  const say=()=>{const e=$('#wexp');if(!e){watch=null;return}const t={local:'عملك على هذا الجهاز وحده. يراه معلمك إذا فتح الموقع من هذا الجهاز.',sending:'لا تغلق الصفحة الآن.',wait:'عملك محفوظ على هذا الجهاز، ويُرسل وحده حين يعود الإنترنت. لا تكتبه مرة أخرى.',fail:'عملك محفوظ على هذا الجهاز. اضغط «أعد الإرسال الآن».',sent:'يستطيع معلمك الآن أن يفتحه. سترى رأيه في صفحة «أعمالي عند المعلم».'}[state(w)]||'';if(e.textContent!==t)e.textContent=t};
  say();paint(w);watch=say;$('#wrs').onclick=()=>flush()}

 /* ---------- كتابة مستقلة: على الشاشة أو صورة من الورق ---------- */
 function hw(box,it,stage){
  const L=it.words&&it.words.length?it.words:it.glyphs||[it.text||''],id=newId(S.uid||'x'),dk=draftKey(it),o={id,k:'hw',task:it.task,skill:it.skill,q:it.q,words:L,helped:false,crit:it.crit,title:it.title,from:it.from};
  let mode='',i=0,ink=L.map(()=>[]),ph=null,rot=0,tries=0;
  const model=w=>`<div class="wmodel rd">${esc(w)}</div>`;
  const start=()=>{box.innerHTML=`${head(it)}${it.glyphs?'<div class="card" id="nkm"></div>':''}<div class="wlist rd">${L.map(w=>`<span>${esc(w)}</span>`).join('')}</div><p>اكتب الكلمات وحدك في مكان فارغ، دون أن تمرّ فوق نموذج.</p><div class="wtwo"><label class="btn pri" for="wph">اكتب على الورق ثم صوّر<input type="file" accept="image/*" capture="environment" id="wph" class="wfile"></label><button class="btn" id="wsc">اكتب على الشاشة</button></div><p class="small mut">الورقة أفضل، لأنها تُظهر خطك الحقيقي. صوّر الكتابة وحدها، بلا اسم ولا وجوه. <label class="wlink" for="wph2">أو اختر صورة محفوظة<input type="file" accept="image/*" id="wph2" class="wfile"></label></p><div id="wmsg"></div><div class="row">${foot(it)}</div>`;
   if(it.glyphs)P.nkModel(it.glyphs[0]);$('#wph').onchange=$('#wph2').onchange=e=>pick(e.target.files[0]);$('#wsc').onclick=()=>{mode='ink';i=0;pad()};bindSkip(it)};
  async function pick(f){if(!f)return;tries++;const u=URL.createObjectURL(f);try{ph=await loadImg(u)}catch(e){$('#wmsg').innerHTML='<div class="fb bad">لم تُفتح الصورة. صوّر مرة أخرى.</div>';return}finally{setTimeout(()=>URL.revokeObjectURL(u),2e4)}rot=0;mode='photo';view()}
  async function view(blob){let r=null,why='';if(!blob){r=await photo(ph,rot);blob=r.b;why=sharp(r.c).why;put(dk,blob,{kind:'photo'}).catch(()=>{})}
   const u=URL.createObjectURL(blob);box.innerHTML=`${head(it)}<h3>هل تظهر كتابتك واضحة؟</h3>${why?`<div class="fb bad"><b>${PHOTO[why]}</b> هذه مشكلة في الصورة، لا في خطك.</div>`:''}<img src="${u}" class="wimg" alt="صورة كتابتك">
    <div class="row"><label class="btn ${why?'pri':''}" for="wph">صوّر مرة أخرى<input type="file" accept="image/*" capture="environment" id="wph" class="wfile"></label>${ph?'<button class="btn" id="wrot">أدر الصورة</button>':''}<button class="btn" id="wbk">رجوع</button></div>${selfBox(it)}<div id="wmsg"></div>
    <div class="row" style="margin-top:12px"><button class="btn ${why?'':'pri'}" id="send" ${why&&tries<2?'disabled':''}>${why?'أرسلها كما هي':'أرسل إلى المعلم'}</button></div>`;
   $('#wph').onchange=e=>pick(e.target.files[0]);$('#wrot')?.addEventListener('click',()=>{rot=(rot+1)%4;view()});$('#wbk').onclick=start;$('#send').onclick=()=>finish(box,it,stage,{...o,info:{src:'photo',tries,tech:why||undefined}},blob)}
  /* لوحة الكتابة: كلمة في كل مرة، فوقها نموذج مطبوع، ومكان الكتابة فارغ */
  function pad(){const H=it.lines?520:360;box.innerHTML=`${head(it)}<p class="pill">الكلمة ${P.ar(i+1)} من ${P.ar(L.length)}</p>${model(L[i])}<canvas id="wcv" class="dcv" width="1000" height="${H}" aria-label="مكان فارغ للكتابة"></canvas><div id="wmsg"></div><div class="row" style="margin-top:10px"><button class="btn" id="wun">تراجع</button><button class="btn" id="wcl">امسح</button><button class="btn pri" id="wnx">${i<L.length-1?'الكلمة التالية':'انظر إلى كتابتك'}</button><button class="btn" id="wbk">رجوع</button></div>`;
   const c=$('#wcv'),x=c.getContext('2d'),B=ink[i];let cur=null;const draw=()=>{inkOn(x,B,0,0,1000,H,it.lines)};draw();
   const pt=e=>{const r=c.getBoundingClientRect();return [Math.round((e.clientX-r.left)*1000/r.width),Math.round((e.clientY-r.top)*H/r.height)]};
   c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);cur=[pt(e)];B.push(cur);draw()};c.onpointermove=e=>{if(!cur)return;const p=pt(e),l=cur.at(-1);if(Math.abs(p[0]-l[0])+Math.abs(p[1]-l[1])<3)return;cur.push(p);draw()};c.onpointerup=c.onpointercancel=()=>{cur=null;keep()};
   $('#wun').onclick=()=>{B.pop();draw();keep()};$('#wcl').onclick=()=>{B.length=0;draw();keep()};$('#wbk').onclick=()=>i?(i--,pad()):start();
   $('#wnx').onclick=()=>{if(!enough(B)){$('#wmsg').innerHTML=`<div class="fb bad">لا تظهر كلمة هنا بعد. اكتب «${esc(L[i])}» في المكان الفارغ.</div>`;return}if(i<L.length-1){i++;pad()}else look()}}
  const keep=()=>{put(dk,null,{kind:'ink',ink,i}).catch(()=>{})};
  async function look(){const b=await compose(L,ink,it.lines);mode='ink';const u=URL.createObjectURL(b);box.innerHTML=`${head(it)}<h3>هذه كتابتك</h3><img src="${u}" class="wimg" alt="كتابتك"><p>قارن كل كلمة بنموذجها. هل تريد أن تعيد كلمة؟</p><div class="row">${L.map((w,k)=>`<button class="btn sm rd" data-re="${k}">${esc(w)}</button>`).join('')}</div>${selfBox(it)}<div id="wmsg"></div><div class="row" style="margin-top:12px"><button class="btn pri" id="send">أرسل إلى المعلم</button></div>`;
   $$('[data-re]').forEach(e=>e.onclick=()=>{i=+e.dataset.re;ink[i]=[];pad()});$('#send').onclick=()=>finish(box,it,stage,{...o,info:{src:'screen'}},b)}
  start();get(dk).then(d=>{if(!d||!box.isConnected||mode||now()-d.t>3*FULL)return;const m=$('#wmsg');if(!m)return;m.innerHTML='<div class="fb"><b>وجدنا عملًا لم ترسله بعد.</b> <button class="btn sm pri" id="wres">أكمله</button></div>';$('#wres').onclick=()=>{if(d.kind==='photo'){mode='photo';tries=2;view(blobOf(d))}else{mode='ink';ink=L.map((_,k)=>d.ink?.[k]||[]);i=Math.min(d.i||0,L.length-1);pad()}}})}
 /* هل في المكان كتابة أصلًا؟ لا نحكم على جودتها */
 function enough(B){let n=0,x0=1e9,x1=0;B.forEach(s=>{for(let i=1;i<s.length;i++)n+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);s.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])})});return n>120&&x1-x0>40}
 function inkOn(x,B,ox,oy,w,h,lines){x.fillStyle='#fff';x.fillRect(ox,oy,w,h);x.strokeStyle='#c9d4ea';x.lineWidth=3;(lines?[.38,.82]:[.68]).forEach(k=>{x.beginPath();x.moveTo(ox+20,oy+h*k);x.lineTo(ox+w-20,oy+h*k);x.stroke()});x.strokeStyle='#173f8a';x.lineWidth=11;x.lineCap=x.lineJoin='round';B.forEach(s=>{x.beginPath();x.moveTo(ox+s[0][0],oy+s[0][1]);if(s.length<2)x.lineTo(ox+s[0][0]+.1,oy+s[0][1]);s.slice(1).forEach(p=>x.lineTo(ox+p[0],oy+p[1]));x.stroke()})}
 async function compose(L,ink,lines){const H=lines?520:360,[c,x]=canvas(1000,L.length*(H+8));L.forEach((w,k)=>inkOn(x,ink[k],0,k*(H+8),1000,H,lines));const k=.75,[d,y]=canvas(750,Math.round(c.height*k));y.drawImage(c,0,0,d.width,d.height);return jpeg(d,.75)}

 /* ---------- تسجيل الصوت ---------- */
 function voice(box,it,stage){
  const secs=it.secs||60,o={id:newId(S.uid||'x'),k:'rec',task:it.task,skill:it.skill,q:it.q,words:it.words||[],text:it.text||'',crit:it.crit,title:it.title,from:it.from},dk=draftKey(it),show=(it.words||[]).length?`<div class="wlist rd" id="wtg">${it.words.map(w=>`<span>${it.mute?esc(w):words(w)}</span>`).join('')}</div>`:it.text?`<div class="rd dtxt" id="wtg">${it.mute?esc(it.text):words(it.text)}</div>`:'';
  let rec=null,tm=0,blob=null,helped=!!it.helped,tries=0,info={};
  box.innerHTML=`${it.pre||''}${head(it)}${show}<div class="dear"><button class="btn acc" id="wrec">سجّل صوتي</button><button class="btn" id="wtry">جرّب الميكروفون أولًا</button><span class="pill" id="wtm" hidden></span></div><div id="wmsg" role="status"></div><div id="wau" hidden><p><b>استمع إلى تسجيلك قبل أن ترسله.</b></p><audio id="wa" controls style="width:100%"></audio></div>${selfBox(it)}
   <div class="row" style="margin-top:12px"><button class="btn pri" id="send" disabled>${it.priv?'التالي':'أرسل إلى المعلم'}</button>${foot(it)}</div><details class="small" style="margin-top:10px"><summary>الميكروفون لا يعمل؟</summary><p>سجّل بتطبيق التسجيل في هاتفك، ثم اختر الملف هنا.</p><input type="file" accept="audio/*" id="wf" aria-label="ملف صوت"></details>`;
  const msg=(h,c='')=>{const m=$('#wmsg');if(m)m.innerHTML=h?`<div class="fb ${c}">${h}</div>`:''};
  $('#wtg')?.addEventListener('click',e=>{if(e.target.closest('.w')&&!it.mute)helped=true});bindSkip(it);
  async function take(b,trial){if(!$('#wa'))return;blob=null;$('#send').disabled=true;let L=null,a;try{a=level(await decode(b));L=a}catch(e){}
   if(!L){msg('<b>لم يُحفظ التسجيل كاملًا.</b> هذه مشكلة في الجهاز. سجّل مرة أخرى.','bad');return}
   if(L.dur<.8){msg('<b>التسجيل قصير جدًا.</b> اضغط «سجّل»، واقرأ، ثم اضغط «أوقف».','bad');return}
   if(L.peak<.02){msg('<b>لا صوت في التسجيل.</b> هذه مشكلة في الميكروفون، لا في قراءتك. تأكد أنه غير مكتوم، ثم جرّب مرة أخرى.','bad');return}
   const noisy=L.lo>.03&&L.hi<L.lo*2.2;info={dur:Math.round(L.dur*10)/10,noisy:noisy||undefined};
   if(b.size>LIMIT){try{b=await shrink(b)}catch(e){msg('<b>التسجيل طويل.</b> سجّل أقل من 40 ثانية.','bad');return}}
   const el=$('#wa');el.src=URL.createObjectURL(b);$('#wau').hidden=false;
   if(trial){msg('<b>الميكروفون يعمل.</b> استمع إلى التجربة. إن كان الصوت واضحًا فاضغط «سجّل صوتي».','ok');$('#wau p').hidden=true;return}
   $('#wau p').hidden=false;blob=b;tries++;put(dk,b,{kind:'rec',info}).catch(()=>{});msg(noisy?'<b>حولك ضجيج.</b> استمع: إن لم يكن صوتك واضحًا فسجّل في مكان أهدأ.':'',noisy?'bad':'');
   const open=()=>{if(blob===b&&$('#send'))$('#send').disabled=false};el.onplay=el.onended=open}
  async function go(trial){if(rec?.state==='recording')return rec.stop();P.stopAudio();const b=trial?$('#wtry'):$('#wrec'),x=trial?$('#wrec'):$('#wtry'),max=trial?4:secs;let st;
   try{if(!navigator.mediaDevices||!window.MediaRecorder)throw {name:'None'};st=await P.openMic()}catch(e){msg(micErr(e)+' <span class="small">هذه مشكلة تقنية، ولا تُحسب عليك.</span>','bad');$('details.small')?.setAttribute('open','');return}
   msg('');$('#wau').hidden=true;$('#send').disabled=true;const mw=P.micWatch(st,b.parentNode),ch=[];rec=new MediaRecorder(st,{audioBitsPerSecond:24000});rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
   rec.onstop=()=>{clearInterval(tm);const silent=mw();st.getTracks().forEach(t=>t.stop());if(!$('#wrec'))return;x.disabled=false;$('#wtm').hidden=true;$('#wrec').textContent=blob||!trial?'سجّل مرة أخرى':'سجّل صوتي';$('#wtry').textContent='جرّب الميكروفون أولًا';const f=new Blob(ch,{type:(rec.mimeType||'audio/webm').split(',')[0]});if(silent){$('#send').disabled=true;return}take(f,trial)};
   rec.start(1000);x.disabled=true;b.textContent=trial?'قل: مرحبًا':'أوقف التسجيل';const t0=now();$('#wtm').hidden=false;const tick=()=>{const e=$('#wtm');if(!e){clearInterval(tm);if(rec.state==='recording')rec.stop();return}const n=Math.floor((now()-t0)/1e3);e.textContent=P.ar(n)+' من '+P.ar(max)+' ثانية';if(n>=max&&rec.state==='recording')rec.stop()};tick();tm=setInterval(tick,250)}
  $('#wrec').onclick=()=>go(false);$('#wtry').onclick=()=>go(true);$('#wf').onchange=e=>{const f=e.target.files[0];if(f)take(f)};
  $('#send').onclick=()=>{if(!blob)return;if(it.priv){P.record(stage,null,{type:'poll'},'audio');del(dk);return P.advance()}finish(box,it,stage,{...o,helped,info:{...info,tries}},blob)};
  get(dk).then(d=>{if(!d||d.kind!=='rec'||blob||rec||!$('#wmsg')||now()-d.t>3*FULL)return;msg('<b>وجدنا تسجيلًا لم ترسله بعد.</b> <button class="btn sm pri" id="wres">افتحه</button>');$('#wres').onclick=()=>take(blobOf(d))})}

 /* ---------- صفحة الطالب: أعمالي عند المعلم ---------- */
 const seenOf=s=>s.wseen||[],fresh=s=>W().filter(w=>w.sid===s.id&&w.st!=='sent'&&!seenOf(s).includes(w.id));
 const last=(sid,w)=>!W().some(x=>x.sid===sid&&x.prev===w.id);
 const open=(id,fit)=>media(id).then(u=>{if(!u)return toast('الملف غير موجود على هذا الجهاز.');modal(`<div class="wzoom"><img src="${u}" alt="العينة بحجم كبير"></div><p class="small mut">اضغط الصورة لتكبيرها.</p>`);$('.wzoom img').onclick=e=>e.target.classList.toggle('big')}).catch(()=>toast('لم تُفتح الصورة. تأكد من الإنترنت.'));
 function fill(root=document){root.querySelectorAll('[data-wm]').forEach(e=>{const id=e.dataset.wm;e.removeAttribute('data-wm');const w=W().find(x=>x.id===id);
   const miss=t=>{e.innerHTML=`<p class="mut small">${t} <button class="btn sm">أعد المحاولة</button></p>`;e.querySelector('button').onclick=()=>{e.dataset.wm=id;fill(root)}};e.innerHTML='<span class="small mut">يُفتح…</span>';
   media(id).then(u=>{if(!u)return miss('الملف غير موجود على هذا الجهاز.');if(w?.k==='rec'){e.innerHTML=`<audio controls preload="metadata" src="${u}"></audio>`;e.firstChild.onerror=()=>miss('هذا المتصفح لا يشغّل هذا الملف.')}else{e.innerHTML=`<img src="${u}" alt="عينة الخط">`;e.firstChild.onclick=()=>open(id)}}).catch(()=>miss('لم يُفتح الملف. تأكد من الإنترنت.'))})}
 const result=w=>!w.rv?'':`<p><b class="wres-${w.st}">${RES[w.st]}</b></p>${(w.rv.words||[]).length?`<p class="rd wmarks">${w.rv.words.map(x=>`<span class="${x.ok===true?'y':x.ok===false?'n':''}">${esc(x.w)} ${x.ok===true?'✓':x.ok===false?'✗':'؟'}</span>`).join('')}</p>`:''}${w.rv.note?`<p><b>ملاحظة:</b> <span class="rd">${esc(w.rv.note)}</span></p>`:''}`;
 const card=(w,s,btn)=>`<article class="card wcard"><div class="row" style="justify-content:space-between"><b>${esc(titleOf(w))}${w.n>1?` · المحاولة ${P.ar(w.n)}`:''}</b>${chipOf(w)}</div><p class="small mut">${fmtDate(w.t)}</p><div class="wmed" data-wm="${esc(w.id)}"></div>${result(w)}${btn}</article>`;
 function vWorks(){const s=stu(S.uid);if(!s)return P.go('login');const L=W().filter(w=>w.sid===s.id).sort((a,b)=>b.t-a.t);
  $('#app').innerHTML=`<h1 class="dh">أعمالي عند المعلم</h1><p class="mut">${cloud()?'هنا كل خط أو تسجيل أرسلته، وأين وصل، وماذا قال معلمك.':'أعمالك محفوظة على هذا الجهاز وحده. يراها معلمك إذا فتح الموقع من هذا الجهاز.'}</p><div class="wgrid">${L.slice(0,40).map(w=>card(w,s,`<div class="row"><button class="btn" data-wre="${esc(w.id)}" ${['wait','fail'].includes(state(w))?'':'hidden'}>أعد الإرسال الآن</button>${['back','weak'].includes(w.st)&&last(s.id,w)||w.up==='lost'?`<button class="btn pri" data-again="${esc(w.id)}">أعد المحاولة</button>`:''}</div>`)).join('')||'<p>لم ترسل عملًا بعد.</p>'}</div><button class="btn" id="wbk">رجوع</button>`;
  fill();$$('[data-wre]').forEach(b=>b.onclick=()=>flush());$$('[data-again]').forEach(b=>b.onclick=()=>again(b.dataset.again));$('#wbk').onclick=()=>P.go('home')
  if(!S.asT){const n=fresh(s).map(w=>w.id);if(n.length){s.wseen=[...seenOf(s),...n].slice(-80);save()}}}
 function again(id){const w=W().find(x=>x.id===id);if(!w)return;const words=w.rv?.next?.length?w.rv.next:w.words,ba=w.skill==='hw_ba',neu=w.k==='hw'&&w.rv?.next?.length&&w.rv.next.some(x=>!(w.words||[]).includes(x)),low=k=>w.rv?.crit?.some(c=>c.k===k&&(c.v===0||c.v===1));
  P.newRun({kind:'work',title:titleOf(w),screens:[{it:{type:w.k==='hw'?'hw':'voice',q:neu?'اكتب هذه الكلمات الجديدة.'+(ba&&w.rv.words?.some(x=>x.ok===false)?' انتبه إلى نقطة الباء.':low('shape')?' انتبه إلى شكل الحرف في موضعه.':low('join')?' انتبه إلى وصل الحروف وفصلها.':''):w.q,words,text:w.text,skill:w.skill,task:w.task,crit:w.crit,title:w.title,from:w.id,mute:w.k==='rec'&&!!w.skill},stage:'task'}],end:()=>P.go('works')})}
 /* عينة واحدة خارج الدرس */
 const task=(it,end)=>P.newRun({kind:'work',title:it.title||'',screens:[{it,stage:'task'}],end:end||(()=>P.go('works'))});
 /* تنبيه في صفحة اليوم */
 function home(s){const F=fresh(s),B=W().filter(w=>w.sid===s.id&&['back','weak'].includes(w.st)&&last(s.id,w)),wait=W().filter(w=>w.sid===s.id&&['wait','fail','lost'].includes(w.up)).length;if(!F.length&&!B.length&&!wait)return '';
  return `<section class="dnote"><h2>أعمالي عند المعلم</h2>${F.filter(w=>w.st==='ok').map(w=>`<p><b>${esc(titleOf(w))}:</b> ${RES.ok}. ${esc(w.rv?.note||'')}</p>`).join('')}${B.map(w=>`<p><b>${esc(titleOf(w))}:</b> ${esc(w.rv?.note||RES[w.st])} <button class="btn sm pri" data-again="${esc(w.id)}">أعد المحاولة</button></p>`).join('')}${wait?`<p>${wait===1?'عندك عمل لم يصل بعد':`عندك ${P.ar(wait)} أعمال لم تصل بعد`}. تُرسل وحدها حين يعود الإنترنت.</p>`:''}<button class="btn sm" data-works>افتح أعمالي</button></section>`}
 document.addEventListener('click',e=>{const a=e.target.closest('[data-again]');if(a&&!a.onclick)return again(a.dataset.again);if(e.target.closest('[data-works]'))P.go('works');const q=e.target.closest('[data-inbox]');if(q){S.q=q.dataset.inbox||null;P.go('teacher',{tab:'review'})}});

 /* ---------- صندوق المعلم ---------- */
 const nkWork=w=>/^nk:/.test(w.task||'');
 const isQ=w=>w.st==='sent'&&w.up!=='lost'&&!nkWork(w)&&!!stu(w.sid);
 function queue(){return [...W().filter(isQ).map(w=>({id:w.id,t:w.t,sid:w.sid,w})),...DB().reviews.filter(r=>r.status==='pending'&&stu(r.sid)).map(r=>({id:r.id,t:r.ts,sid:r.sid,r}))].sort((a,b)=>(!!b.w?.skill-!!a.w?.skill)||a.t-b.t)}
 const count=()=>queue().length;
 const R4=[4,2,1];
 function inbox(root){
  const f=S.wf||'',all=queue(),Q=all.filter(x=>!f||(x.w?x.w.k:x.r.kind==='write'?'write':'old')===f),kinds=[['','الكل'],['hw','الخط'],['rec','الصوت'],['write','الكتابة']];let c=Q.find(x=>x.id===S.q)||Q[0];if(c)S.q=c.id;
  const done=W().filter(w=>w.st!=='sent'&&w.rv&&!nkWork(w)&&stu(w.sid)).sort((a,b)=>(b.rv.at||0)-(a.rv.at||0)).slice(0,6),bad=W().filter(w=>w.rup).length;
  root.innerHTML=`<div class="row" style="justify-content:space-between"><h2>أعمال تنتظر مراجعتك (${P.ar(all.length)})</h2>${cloud()?`<button class="btn sm" id="wref">حدّث الآن</button>`:''}</div>
   ${note?`<p class="notice"><b>لم نستطع جلب أعمال الطلاب الجديدة.</b> ${note==='off'?'لا يوجد اتصال بالإنترنت.':'الخادم رفض الطلب. إن تكرر هذا فأخبر المعلم الرئيسي: قد تكون الصلاحيات الجديدة غير منشورة في Firebase.'}</p>`:''}${bad?`<p class="notice">${P.ar(bad)} من مراجعاتك محفوظة على جهازك، وتصل إلى الطلاب حين يعود الإنترنت.</p>`:''}
   ${!cloud()?'<p class="notice">ترى هنا ما أُرسل من هذا الجهاز فقط، لأن الحسابات المركزية غير مفتوحة.</p>':''}
   <div class="tabs">${kinds.map(([k,n])=>`<button data-wk="${k}" aria-current="${f===k}">${n}</button>`).join('')}</div>
   ${c?`<div class="winbox"><nav class="wq" aria-label="قائمة الأعمال">${Q.slice(0,60).map(x=>`<button data-q="${esc(x.id)}" ${x===c?'aria-current="true"':''}><b>${esc(stu(x.sid).name)}</b><span>${esc(x.w?titleOf(x.w):x.r.title||'كتابة')}</span><small>${fmtDate(x.t)}</small></button>`).join('')}</nav><section class="card" id="wcur"></section></div>`:'<p class="mut">لا أعمال تنتظر المراجعة.</p>'}
   ${done.length?`<h3 style="margin-top:20px">آخر ما راجعته</h3>${done.map(w=>`<p class="small">${esc(stu(w.sid).name)} · ${esc(titleOf(w))} · ${{ok:'اعتمدته',back:'أعدته',weak:'عينة غير كافية'}[w.st]}${w.rup?' · بانتظار الاتصال':''} <button class="btn sm" data-undo="${esc(w.id)}">افتحه مرة أخرى</button></p>`).join('')}`:''}`;
  const again=()=>inbox(root);$$('[data-wk]').forEach(b=>b.onclick=()=>{S.wf=b.dataset.wk;again()});$$('.wq [data-q]').forEach(b=>b.onclick=()=>{S.q=b.dataset.q;again()});
  $$('[data-undo]').forEach(b=>b.onclick=()=>{const w=W().find(x=>x.id===b.dataset.undo);modal('<section id="wcur"></section>');one($('#wcur'),{w,sid:w.sid,t:w.t,id:w.id},()=>{$('#dlgClose').click();again()})});
  $('#wref')?.addEventListener('click',async e=>{e.target.disabled=true;e.target.textContent='يُحدّث…';await pull();again()});
  if(c)one($('#wcur'),c,()=>{const i=Q.indexOf(c);S.q=(Q[i+1]||Q[i-1])?.id||null;P.render()})}
 function one(el,c,next){
  const s=stu(c.sid),w=c.w,r=c.r,write=r&&r.kind==='write',W0=w?.words||[],crit=w?critOf(w)||[]:r.crit||[],prev=w&&w.prev&&W().find(x=>x.id===w.prev),flu=w?.skill==='rd_flu'&&w.text;const T=flu?w.text.split(/\s+/).filter(x=>/[\u0621-\u064A]/.test(x)):[];
  const st={w:W0.map(x=>({w:x,ok:w.rv?.words?.find(y=>y.w===x)?.ok??null})),c:Object.fromEntries((w?.rv?.crit||[]).map(x=>[x.k,x.v])),bad:new Set(),end:T.length-1,endMode:false};
  el.innerHTML=`<div class="row" style="justify-content:space-between"><h3>${esc(s.name)} · ${esc(w?titleOf(w):r.title||'كتابة')}</h3><span class="small mut">${w?`المحاولة ${P.ar(w.n)} · `:''}${fmtDate(c.t)}</span></div><p>${esc(plain(w?w.q:r.q))}</p>
   ${W0.length?`<div class="wlist rd">${W0.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}${w?`<div class="wmed big" data-wm="${esc(w.id)}"></div>`:''}
   ${w?.info?.tech?'<p class="small">فحص الصورة الآلي نبّه إلى أنها قد تكون غير واضحة.</p>':''}${w?.info?.noisy?'<p class="small">فحص الصوت الآلي نبّه إلى ضجيج في التسجيل.</p>':''}${w?.helped?'<p class="small">سمع الطالب بعض الكلمات قبل أن يسجّل.</p>':''}
   ${prev?`<details><summary>قارن بالمحاولة السابقة</summary><div class="wmed" data-wm="${esc(prev.id)}"></div>${prev.rv?.note?`<p class="small">ملاحظتك: ${esc(prev.rv.note)}</p>`:''}</details>`:''}
   ${write?`<div class="rd wtext">${esc(r.ans)}</div><details><summary class="small">ما يقترحه المدقق الآلي</summary><ul>${(x=>[...x.issues,...x.ideas].map(y=>`<li>${esc(y)}</li>`).join('')||'<li>لا اقتراحات.</li>')(P.checkWriting(r.ans,0))}</ul></details>`:''}
   ${r&&!write?`<p class="notice">هذا عمل قديم من نسخة سابقة، ولم يصل ملفه من جهاز الطالب. إذا دخل الطالب من جهازه الأول وصل وحده. وإلا فاطلب منه أن يعيده.</p>`:''}
   ${W0.length&&!(r&&!write)?`<fieldset class="wjudge"><legend><b>${w.skill==='hw_ba'?'هل النقطة واحدة وتحت الباء؟':w.k==='hw'?'هل كتب الكلمة كما يجب؟':'هل قرأ الكلمة صحيحة؟'}</b></legend>${st.w.map((x,i)=>`<div class="wjr"><span class="rd">${esc(x.w)}</span><button data-j="${i}" data-v="1">نعم</button><button data-j="${i}" data-v="0">لا</button><button data-j="${i}" data-v="">${w.k==='hw'?'لا تظهر':'لم أسمعها'}</button></div>`).join('')}</fieldset>`:''}
   ${flu?`<fieldset class="wjudge"><legend><b>اضغط كل كلمة أخطأ فيها</b></legend><p class="rd dtxt">${T.map((x,i)=>`<span class="wf" data-f="${i}" tabindex="0">${esc(x)}</span>`).join(' ')}</p><div class="row"><button class="btn sm" id="wend">حدّد آخر كلمة قرأها</button><b id="wcpm"></b></div></fieldset>`:''}
   ${r&&!write?'':crit.map((k,i)=>`<fieldset class="wjudge"><legend><b>${esc(critName(k))}</b></legend><div class="wlv">${levels(k).map((t,v)=>`<button data-c="${i}" data-v="${2-v}">${esc(t)}</button>`).join('')}<button data-c="${i}" data-v="na">غير منطبق</button></div></fieldset>`).join('')}
   <label for="wnote">ملاحظة للطالب</label><div class="row" id="wtips"></div><textarea id="wnote" data-note rows="2" dir="rtl" placeholder="اختر جملة مما فوق، أو اكتب بنفسك">${esc(w?.rv?.note||'')}</textarea><p id="werr" class="small" role="alert"></p>
   <div class="row" style="margin-top:8px"><button class="btn" data-end="ok">${write||w?.step?'اعتمد العمل':'اعتمد العينة'}</button><button class="btn" data-end="back">أعده مع الملاحظة</button><button class="btn" data-end="weak">العينة غير كافية</button><button class="btn" id="wskip">التالي دون حكم</button></div>`;
  fill(el);const q=x=>el.querySelector(x),qq=x=>[...el.querySelectorAll(x)];
  if(r&&!write)qq('[data-end=ok]').forEach(b=>b.remove());
  const wrong=()=>st.w.filter(x=>x.ok===false).map(x=>x.w),cpm=()=>{const n=st.end+1,b=[...st.bad].filter(i=>i<=st.end).length,d=w.info?.dur||60;return {read:n,wrong:b,dur:d,wcpm:Math.round((n-b)*60/d)}};
  const tips=()=>{const B=wrong(),o=[];if(B.length)o.push(w.skill==='hw_ba'?`ضع نقطة واحدة تحت الباء في: ${B.join('، ')}.`:w.k==='hw'?`انظر إلى خطئك في: ${B.join('، ')}.`:`أعد قراءة: ${B.join('، ')}.`);crit.forEach((k,i)=>{const v=st.c[k];if(v===0||v===1)o.push(TIP[k]||`انتبه إلى: ${critName(k)}.`)});
   if(!B.length&&!crit.some(k=>st.c[k]===0||st.c[k]===1)&&(st.w.length&&st.w.every(x=>x.ok===true)||crit.length&&crit.every(k=>st.c[k]===2||st.c[k]==='na')))o.push(w?.k==='hw'?'أحسنت. كتابتك صحيحة في هذه الكلمات.':w?'أحسنت. قراءتك صحيحة وواضحة.':'أحسنت. كتابتك واضحة.');if(w)o.push(w.k==='hw'?'الصورة غير واضحة. صوّر الورقة من فوق وفي ضوء جيد.':'لم أسمعك جيدًا. سجّل مرة أخرى في مكان هادئ.');return o};
  const sug=()=>wrong().length||crit.some(k=>st.c[k]===0)?'back':st.w.every(x=>x.ok===true)&&crit.every(k=>st.c[k]===2||st.c[k]==='na')&&(st.w.length||crit.length)?'ok':'';
  const draw=()=>{qq('[data-j]').forEach(b=>{const v=st.w[b.dataset.j].ok,x=b.dataset.v;b.setAttribute('aria-pressed',x==='1'?v===true:x==='0'?v===false:v==='?')});qq('[data-c]').forEach(b=>b.setAttribute('aria-pressed',String(st.c[crit[b.dataset.c]])===b.dataset.v));
   qq('.wf').forEach((e,i)=>{e.classList.toggle('n',st.bad.has(i));e.classList.toggle('off',i>st.end)});if(flu){const x=cpm();q('#wcpm').textContent=`${P.ar(x.wcpm)} كلمة صحيحة في الدقيقة، والأخطاء ${P.ar(x.wrong)}`}
   q('#wtips').innerHTML=tips().map(t=>`<button class="btn sm" data-tip>${esc(t)}</button>`).join('');qq('[data-tip]').forEach(b=>b.onclick=()=>{const n=q('#wnote');if(!n.value.includes(b.textContent))n.value=(n.value.trim()+' '+b.textContent).trim()});const g=sug();qq('[data-end]').forEach(b=>b.classList.toggle('pri',b.dataset.end===g))};
  qq('[data-j]').forEach(b=>b.onclick=()=>{st.w[b.dataset.j].ok=b.dataset.v==='1'?true:b.dataset.v==='0'?false:'?';draw()});qq('[data-c]').forEach(b=>b.onclick=()=>{const v=b.dataset.v;st.c[crit[b.dataset.c]]=v==='na'?v:+v;draw()});
  qq('.wf').forEach((e,i)=>e.onclick=()=>{if(st.endMode){st.end=i;st.endMode=false;q('#wend').classList.remove('pri')}else st.bad.has(i)?st.bad.delete(i):st.bad.add(i);draw()});q('#wend')?.addEventListener('click',e=>{st.endMode=!st.endMode;e.target.classList.toggle('pri',st.endMode)});draw();q('#wskip').onclick=next;
  let sure='';qq('[data-end]').forEach(b=>b.onclick=()=>{const e=b.dataset.end,err=t=>{q('#werr').textContent=t},noteV=q('#wnote').value.trim();
   if(e==='ok'){if(st.w.some(x=>x.ok===null||x.ok==='?')||crit.some(k=>st.c[k]===undefined))return err('احكم على كل كلمة وكل معيار قبل الاعتماد.');if(sug()==='back'&&sure!=='ok'){sure='ok';return err('سجّلت خطأ في هذه العينة. إن أردت اعتمادها مع ذلك فاضغط «اعتمد» مرة أخرى.')}}
   if(e==='back'&&!noteV)return err('اكتب للطالب ملاحظة قصيرة، أو اختر واحدة من الجمل الجاهزة.');
   qq('[data-end]').forEach(x=>x.disabled=true);if(w){const B=wrong();review(w,e,{words:st.w.map(x=>({w:x.w,ok:x.ok==='?'?null:x.ok})),crit:crit.filter(k=>st.c[k]!==undefined).map(k=>({k,v:st.c[k]})),note:noteV||(e==='weak'?'لم تتضح العينة. أرسلها مرة أخرى.':''),next:e==='back'?nextWords(w,B,crit.some(k=>st.c[k]===0||st.c[k]===1)):e==='weak'?w.words:[],...(flu?cpm():{})})}
   else old(r,e,crit,st,noteV);toast(e==='ok'?'اعتمدتَ العمل.':'أُعيد العمل إلى الطالب مع ملاحظتك.');next()})}
 function review(w,st,rv){const s=stu(w.sid);w.st=st;w.rv={...rv,at:now(),by:S.guest?'تجربة':''};if(cloud())w.rup=1;
  if(w.step&&P.step(w.step)){if(st==='ok')P.master(s,P.step(w.step));else s.pending=s.pending.filter(x=>x!==w.step)}
  const V=rv.crit.filter(x=>x.v!=='na');if(w.place&&V.length)P.rated({place:true,kind:'rec'},s,Math.round(50*V.reduce((a,x)=>a+x.v,0)/V.length));
  DB().log.push({ts:now(),sid:s.id,kind:'review',id:'w:'+w.id,title:'مراجعة المعلم: '+titleOf(w),s:w.k==='hw'?'hand':w.skill==='sp_talk'||!w.skill?'speak':'read',res:st==='ok'?(w.step?'mastered':'done'):'retry',sc:0,mx:0,tags:{},mins:0});
  save();if(S.guest)keepGuest(w);fire(w);flush()}
 /* الكتابة: تبقى في سجل المراجعات القديم */
 function old(r,e,crit,st,note){const s=stu(r.sid);r.scores=crit.map(k=>st.c[k]==='na'||st.c[k]===undefined?null:R4[2-st.c[k]]).filter(x=>x!=null);r.levels=crit.map(k=>({k,v:st.c[k]}));r.comment=note||(e==='weak'?'أعد إرسال هذا العمل، فلم يصل واضحًا.':'');r.status='done';r.res=e;r.done=now();r.seen=false;
  const pc=r.scores.length?Math.round(100*r.scores.reduce((a,b)=>a+b,0)/(r.scores.length*4)):0;if(r.scores.length)P.rated(r,s,pc);
  if(r.step&&P.step(r.step)){if(e==='ok')P.master(s,P.step(r.step));else s.pending=s.pending.filter(x=>x!==r.step)}
  DB().log.push({ts:now(),sid:s.id,kind:'review',id:r.step||'rev',title:'مراجعة المعلم: '+(r.title||''),s:r.step&&P.step(r.step)?P.step(r.step).s:'write',res:e==='ok'?'mastered':'retry',sc:r.scores.reduce((a,b)=>a+b,0),mx:r.scores.length*4,tags:{},mins:0});
  save();if(S.guest)keepGuest(r);fire(asWork(r))}
 const asWork=r=>({id:r.id,sid:r.sid,k:'write',task:r.task||'',skill:r.skill||'',n:1,t:r.ts,q:r.q,ans:r.ans,words:[],st:r.status==='done'?(r.res||'back'):'sent',rv:r.status==='done'?{crit:r.levels||[],note:r.comment,words:[],at:r.done||r.ts}:null});
 /* حساب التجربة لا يحفظ شيئًا، إلا مراجعة أعمال الطلاب التجريبيين: بها تكتمل التجربة من الطالب إلى المعلم إلى الطالب على جهاز واحد */
 function keepGuest(){try{const d=P.local(),g=DB(),ids=new Set(g.students.map(s=>s.id));d.works=(d.works||[]).map(w=>ids.has(w.sid)&&g.works.find(x=>x.id===w.id)||w);d.reviews=d.reviews.map(r=>ids.has(r.sid)&&g.reviews.find(x=>x.id===r.id)||r);d.awards={...d.awards,...g.awards};
   d.students.forEach(s=>{const x=ids.has(s.id)&&stu(s.id);if(x){s.mastered=x.mastered;s.pending=x.pending;if(x.ms)s.ms=x.ms}});P.store(d)}catch(e){}}

 /* ---------- لوحة المعلم ---------- */
 const WK=7*FULL,dayN=n=>n===1?'يوم':n===2?'يومين':n<11?P.ar(n)+' أيام':P.ar(n)+' يومًا';
 function needs(){const M=new Map(),add=(s,p,t)=>{const x=M.get(s.id)||{s,p:0,t:[]};x.p+=p;if(!x.t.includes(t))x.t.push(t);M.set(s.id,x)};
  DB().students.forEach(s=>{const L=W().filter(w=>w.sid===s.id).sort((a,b)=>a.t-b.t),by={};L.forEach(w=>{const k=w.skill||w.task||w.k;(by[k]=by[k]||[]).push(w)});
   Object.values(by).forEach(a=>{let n=0;a.slice().reverse().every(w=>w.st==='back'?++n:w.st==='sent'||w.st==='weak');if(n>=2)add(s,5,`أعدت له «${titleOf(a.at(-1))}» ${n===2?'مرتين':P.ar(n)+' مرات'}`);const z=a.at(-1);if(z.st==='back'&&n<2&&now()-(z.rv?.at||z.t)>3*FULL)add(s,2,`لم يعد محاولة «${titleOf(z)}» منذ ${dayN(Math.floor((now()-(z.rv?.at||z.t))/FULL))}`)});
   Object.entries(s.fails||{}).forEach(([id,n])=>{if(n>=2)add(s,4,`تعثّر ${n===2?'مرتين':P.ar(n)+' مرات'} في «${plain(P.step(id)?.title||id)}»`)});
   if(!s.place){}else if(!s.last||now()-s.last>WK)add(s,3,s.last?`لم يدخل منذ ${dayN(Math.floor((now()-s.last)/FULL))}`:'لم يدخل بعد')});
  return [...M.values()].sort((a,b)=>b.p-a.p)}
 function groups(){const G={},since=now()-14*FULL,add=(k,id)=>{(G[k]=G[k]||new Set()).add(id)};DB().log.forEach(l=>{if(l.ts>since)Object.entries(l.tags||{}).forEach(([k,n])=>{if(n>0)add(k,l.sid)})});
  W().forEach(w=>{if(w.st!=='back'||now()-(w.rv?.at||0)>14*FULL)return;(w.rv.crit||[]).forEach(c=>{if(c.v===0||c.v===1)add(critName(c.k),w.sid)});if((w.rv.words||[]).some(x=>x.ok===false))add(titleOf(w),w.sid)});
  return Object.entries(G).map(([k,v])=>[k,[...v].map(stu).filter(Boolean)]).filter(x=>x[1].length>1).sort((a,b)=>b[1].length-a[1].length).slice(0,4)}
 function changed(){return DB().students.filter(s=>s.place).map(s=>{const t0=s.place.ts||0,ok=W().filter(w=>w.sid===s.id&&w.st==='ok'&&w.t>t0),up=P.strands.filter(x=>s.start&&s.lv[x.k]>(s.start[x.k]||s.lv[x.k])),done=(s.mastered||[]).length;return {s,ok,up,done,n:ok.length*2+up.length*3+done}})}
 function dash(){const Q=queue(),N=needs(),NP=DB().students.filter(s=>!s.place),G=groups(),C=changed(),old=Q.reduce((a,x)=>Math.min(a,x.t),now()),days=Math.floor((now()-old)/FULL),nk=P.nkPend(),by=k=>Q.filter(x=>(x.w?x.w.k:'write')===k).length,op=s=>`<button class="btn sm" data-open="${s.id}">افتح</button>`;
  return `<div class="wdash"><section class="card"><h3>ما الذي ينتظرني؟</h3>${Q.length||nk?`<p class="wnum">${P.ar(Q.length+nk)}</p><p>${[['hw','خط'],['rec','صوت'],['write','كتابة']].filter(x=>by(x[0])).map(x=>`${x[1]}: ${P.ar(by(x[0]))}`).join(' · ')}${nk?` · أوراق خط النسخ: ${P.ar(nk)}`:''}</p>${Q.length&&days?`<p class="small">أقدمها ينتظر منذ ${dayN(days)}.</p>`:''}<button class="btn pri" ${Q.length?'data-inbox':'data-nk'}>ابدأ المراجعة</button>`:'<p>لا أعمال تنتظر المراجعة الآن.</p>'}</section>
   <section class="card"><h3>من يحتاج تدخلي اليوم؟</h3>${N.slice(0,5).map(x=>`<div class="alert"><b>${esc(x.s.name)}</b>: ${x.t.slice(0,2).map(esc).join('، و')} ${op(x.s)}</div>`).join('')||(NP.length?'':'<p>لا أحد الآن.</p>')}${NP.length?`<details class="alert"><summary>لم يبدؤوا اختبار الفرز بعد (${P.ar(NP.length)})</summary>${NP.map(s=>`<p>${esc(s.name)} ${op(s)}</p>`).join('')}</details>`:''}${N.length>5?`<details><summary>بقية القائمة (${P.ar(N.length-5)})</summary>${N.slice(5).map(x=>`<div class="alert"><b>${esc(x.s.name)}</b>: ${x.t.slice(0,2).map(esc).join('، و')} ${op(x.s)}</div>`).join('')}</details>`:''}</section>
   <section class="card"><h3>ماذا تغيّر منذ السبر؟</h3>${C.length?`${C.filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,5).map(x=>`<p><b>${esc(x.s.name)}</b>: ${[x.up.length?'ارتفع في '+x.up.slice(0,3).map(y=>esc(y.n)).join(' و'):'',x.ok.length?`عينات اعتمدتها: ${P.ar(x.ok.length)}`:'',x.done?`${P.ar(x.done)} خطوات أتقنها`:''].filter(Boolean).join('، ')}</p>`).join('')||''}${(z=>z.length?`<p class="small">لا تغيّر بعد عند: ${z.slice(0,8).map(x=>esc(x.s.name)).join('، ')}${z.length>8?' وغيرهم':''}</p>`:'')(C.filter(x=>!x.n))}`:'<p>لم يُجرِ أحد اختبار الفرز بعد.</p>'}</section>
   <section class="card"><h3>أخطاء مشتركة</h3>${G.map(([k,L])=>`<p><b>${esc(k)}</b><br>مجموعة مقترحة لحصة قصيرة: ${L.slice(0,8).map(s=>esc(s.name)).join('، ')}</p>`).join('')||'<p class="mut">تظهر هنا إذا تكرر خطأ عند طالبين أو أكثر في آخر أسبوعين.</p>'}</section></div>`}
 const evidence=s=>{const L=W().filter(w=>w.sid===s.id&&!nkWork(w)).sort((a,b)=>b.t-a.t);return `<div class="card" style="margin-top:14px"><h3>أعماله بالترتيب</h3>${L.length?`<div class="wgrid">${L.slice(0,8).map(w=>card(w,s,isQ(w)?`<button class="btn sm pri" data-inbox="${esc(w.id)}">راجعه الآن</button>`:'')).join('')}</div>`:'<p class="mut">لم يرسل عينة خط أو صوت بعد.</p>'}</div>`};
 /* ---------- ولي الأمر ---------- */
 function parent(s){const L=W().filter(w=>w.sid===s.id).sort((a,b)=>b.t-a.t),b=L.find(w=>['back','weak'].includes(w.st)&&last(s.id,w)),wait=L.filter(w=>w.st==='sent').length,ok=L.filter(w=>w.st==='ok');
  const step=b?b.k==='hw'?`اطلب من ابنك أن يكتب على ورقة: <b class="rd">${esc((b.rv?.next?.length?b.rv.next:b.words).join('، ')||titleOf(b))}</b>، ثم يصوّرها ويرسلها من صفحته. ${b.skill==='hw_ba'?'انظر معه: هل النقطة واحدة وتحت الباء؟':'لا تكتب له، ولا تمسك يده.'}`:`اطلب من ابنك أن يقرأ لك${b.words?.length?`: <b class="rd">${esc((b.rv?.next?.length?b.rv.next:b.words).join('، '))}</b>`:' النص نفسه'} مرة واحدة، ثم يسجّل من صفحته في غرفة هادئة.`:'';
  return `<div class="card" style="margin-top:14px"><h3>أعماله عند المعلم</h3><p>${ok.length?`اعتمد المعلم ${P.ar(ok.length)} من أعماله.`:'لم يعتمد المعلم عينة بعد.'}${wait?` وينتظر المراجعة: ${P.ar(wait)}.`:''}</p>${step?`<div class="fb"><b>خطوة هذا الأسبوع في البيت:</b> ${step}</div>`:''}${L.length?`<div class="wgrid">${L.slice(0,4).map(w=>card(w,s,'')).join('')}</div>`:''}</div>`}

 /* ---------- أوراق خط النسخ: نرسل صورتها لتظهر عند المعلم ---------- */
 async function sheet(k,it,url){if(!cloud()||!canSend())return;const id=S.uid+'_nk'+String(k).replace(/\W/g,'');if(W().some(w=>w.id===id))return;try{await put(id,toBlob(url))}catch(e){return}const s=stu(S.uid);W().push({id,sid:s.id,cls:s.cls,k:'hw',task:'nk:'+String(it.l).slice(0,20),skill:'',n:1,prev:'',t:it.at,q:'',words:[],crit:[],title:'خط النسخ',info:{},st:'sent',up:'wait'});save();flush()}
 const sheetOf=k=>{const p=k.split('/');return media(p[0]+'_nk'+p.pop().replace(/\W/g,''))};
 function sheetDone(sid,id,ok,n){const w=W().find(x=>x.id===sid+'_nk'+String(id).replace(/\W/g,''));if(!w||S.role!=='teacher')return;w.st=ok?'ok':'back';w.rv={note:n||'',crit:[],words:[],at:now()};if(cloud())w.rup=1;flush()}

 /* ---------- وضع الموقع ---------- */
 const MODE={guest:['تجربة','<b>أنت في حساب تجربة.</b> الطلاب هنا مصنوعون للتجربة. لا يُحفظ ما تغيّره، إلا مراجعتك لأعمالهم على هذا الجهاز.'],demo:['تجربة على هذا الجهاز','<b>هذا حساب طالب للتجربة.</b> كل شيء محفوظ على هذا الجهاز وحده، ولا يصل إلى جهاز آخر.'],local:['على هذا الجهاز وحده','<b>العمل محفوظ على هذا الجهاز وحده.</b> لا يصل إلى جهاز المعلم، ولا يظهر على جهاز آخر.']};
 const modeKey=()=>!S.role||cloud()?'':S.guest?'guest':/^10[1-5]$/.test(stu(S.uid)?.code||'')?'demo':'local';
 const modeChip=()=>{const k=modeKey();return k?`<button class="chipbtn wmode" data-mode="${k}">${MODE[k][0]}</button>`:''};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b)modal('<h3>أين يُحفظ العمل؟</h3><p>'+MODE[b.dataset.mode][1]+'</p>'+(CL()?'<p>إذا دخلت بحساب مركزي ظهرت هنا كلمة «محفوظ»، ووصل العمل إلى كل جهاز تدخل منه.</p>':''))});

 /* ---------- التشغيل ---------- */
 const idle=()=>!$('#dlg')?.open&&!$('#app details[open]:not(.card) form')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')&&!P.run()&&!$$('#wcur [aria-pressed=true]').length&&!$$('[data-note]').some(x=>x.value)&&!$$('audio').some(a=>!a.paused);
 async function sync(all){await rescue();await flush();const n=await pull(all);await pushAwards();if(n&&idle()&&(['home','works','parent'].includes(S.view)||S.view==='teacher'&&['class','review'].includes(S.tab)))P.render();return n}
 setInterval(()=>{if(!cloud()||document.hidden||S.asT)return;flush();if(now()-lastPull>(S.role==='teacher'?PULL:5*PULL))sync()},15e3);
 addEventListener('online',()=>flush());
 /* عند الخروج: ما وصل إلى الخادم يُحذف من الجهاز المشترك، وما لم يصل يبقى حتى يدخل صاحبه */
 async function leave(){const L=W().filter(w=>w.up==='sent'&&!w.rup).map(w=>w.id);urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();for(const id of L)await del(id);lastPull=0;note='';return W().filter(w=>['wait','fail','sending'].includes(w.up)||w.rup).length}
 const pending=()=>W().filter(w=>['wait','fail','sending'].includes(w.up)||w.rup).length;
 const list=(sid,f={})=>[...W().filter(w=>w.sid===sid),...DB().reviews.filter(r=>r.sid===sid&&r.kind==='write').map(asWork)].filter(w=>(!f.skill||w.skill===f.skill)&&(!f.k||w.k===f.k)).sort((a,b)=>a.t-b.t);
 return {hw,voice,send,list,media,onReview:f=>{subs.push(f)},award,awards,queue,count,inbox,dash,evidence,parent,home,fill,view:vWorks,again,task,sync,flush,pull,leave,pending,sheet,sheetOf,sheetDone,modeChip,titleOf,rescue,sharp,photo,loadImg,enough,ink:(x,B,w,h)=>inkOn(x,B,0,0,w,h)}}
