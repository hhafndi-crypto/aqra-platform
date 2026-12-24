/* الحسابات المركزية: الدخول من أي جهاز، وحفظ التقدّم في Firebase.
   - يعمل الموقع على نسخة محفوظة في الجهاز، ثم يرسل ما تغيّر فقط. فإذا انقطع الإنترنت بقي العمل محفوظًا حتى يعود.
   - لا يُرسل اسم الطالب ولا كلمة سره: انظر LOCAL.
   - صور الخط والتسجيلات في work وmedia، ويتولاها samples.js.
   - التخزين: students/{sid}.f فيه كل حقل من ملف الطالب نصًّا (JSON)، وrec/{sid_شهر_كاتب} فيه سجل الشهر والأعمال والتصحيحات. */
function AqraCloud(P){
 const C=typeof CLOUD==='undefined'?null:CLOUD;
 try{const q=new URLSearchParams(location.search).get('cloud');if(q==='1')localStorage.setItem('aqra_try','1');if(q==='0')localStorage.removeItem('aqra_try')}catch(e){}
 let tryIt=false;try{tryIt=localStorage.getItem('aqra_try')==='1'}catch(e){}
 if(!C||!C.config||!(C.live||tryIt))return null;
 const {S,$,$$,esc,toast,modal,copy,now}=P,DOM='@aqra.example',LOCAL=['id','code','name','cls','pin','ppin'],DEMO=/^10[1-5]$/;
 const PUSH=9e4,PULL=6e5,STAFF_PUSH=3e3,STAFF_PULL=3e5;
 const js=v=>JSON.stringify(v===undefined?null:v),ym=t=>{const d=new Date(t||0);return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')};
 let F=null,auth=null,auth2=null,fs=null,me=null,B=null,names={},on=false,dirty=false,busy=null,lastPush=0,lastPull=0,state='ok',timer=null,snap=null;
 const DB=()=>P.db(),stu=id=>DB().students.find(s=>s.id===id),staff=()=>me&&(me.role==='admin'||me.role==='teacher'),admin=()=>me?.role==='admin';

 /* ---------- تحميل المكتبة عند الحاجة فقط ---------- */
 let sdkP=null;
 const sdk=()=>sdkP||(sdkP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/firebase-lite.js?v=20261225b';s.onload=ok;s.onerror=()=>{sdkP=null;s.remove();no({code:'unavailable'})};document.head.append(s)}).then(()=>{
  F=FB;const app=F.initializeApp(C.config),opt={persistence:[F.indexedDBLocalPersistence,F.browserLocalPersistence,F.browserSessionPersistence]};
  auth=F.initializeAuth(app,opt);auth2=F.initializeAuth(F.initializeApp(C.config,'mk'),{persistence:F.inMemoryPersistence});fs=F.getFirestore(app);
  if(C.emulator){F.connectAuthEmulator(auth,C.emulator.auth,{disableWarnings:true});F.connectAuthEmulator(auth2,C.emulator.auth,{disableWarnings:true});F.connectFirestoreEmulator(fs,...C.emulator.fs)}
 }));
 const D=(...p)=>F.doc(fs,...p),offline=e=>/unavailable|network|deadline|failed-to-fetch/i.test(String(e?.code||e?.message||e));

 /* ---------- النسخة المحفوظة على الجهاز: للطالب localStorage، وللمعلم IndexedDB لأنها أكبر ---------- */
 const key=()=>'aqra_c_'+me.uid;
 const idb=(mode,f)=>new Promise((ok,no)=>{const r=indexedDB.open('aqra-cloud',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('kv',mode),q=f(t.objectStore('kv'));t.oncomplete=()=>{d.close();ok(q.result)};t.onerror=()=>{d.close();no(t.error)}}});
 async function readCache(){try{const t=staff()?await idb('readonly',s=>s.get(key())):localStorage.getItem(key());return t?JSON.parse(t):null}catch(e){return null}}
 let warned=false;
 function writeCache(){if(!me)return;const db=DB(),put=()=>JSON.stringify({me,db,B,dirty});
  if(staff())return idb('readwrite',s=>s.put(put(),key())).catch(()=>{});
  for(let n=0;n<40;n++){try{localStorage.setItem(key(),put());return}catch(e){if(!P.trimOld())break}}
  if(!warned){warned=true;toast('مساحة هذا الجهاز ممتلئة. أبقِ الصفحة مفتوحة حتى يُحفظ عملك.')}}
 async function dropCache(){try{if(staff())await idb('readwrite',s=>s.delete(key()));else localStorage.removeItem(key())}catch(e){}}

 /* ---------- ملف الطالب: من الموقع إلى الخادم وبالعكس ---------- */
 const ownNk=(k,id)=>k==='work/'+id||k.startsWith('data/users/'+id+'/'),nkId=k=>(/^(work|reviews)\/([^/]+)\/items\//.exec(k)||[]);
 function fieldsOf(s){const o={};Object.keys(s).forEach(k=>{if(!LOCAL.includes(k)&&/^\w+$/.test(k)&&s[k]!==undefined)o[k]=js(s[k])});
  const p=(DB().polls||[]).filter(x=>x.sid===s.id);if(p.length)o._polls=js(p);
  const n=Object.entries(DB().naskh||{}).filter(([k])=>ownNk(k,s.id));if(n.length)o._nk=js(Object.fromEntries(n));return o}
 function setField(s,k,v){
  if(k==='_polls'){DB().polls=(DB().polls||[]).filter(x=>x.sid!==s.id).concat(v||[])}
  else if(k==='_nk')Object.entries(v||{}).forEach(([p,d])=>{if(ownNk(p,s.id))(DB().naskh=DB().naskh||{})[p]=d});
  else if(/^\w+$/.test(k)&&k!=='__proto__'&&!LOCAL.includes(k)){const o=s[k];
   /* نبقي الكائن نفسه، فقد تكون شاشة الدرس تكتب فيه الآن */
   if(obj(o)&&obj(v)){Object.keys(o).forEach(x=>{if(!(x in v))delete o[x]});Object.assign(o,v)}else s[k]=v}}
 /* دمج ثلاثي: ما تغيّر في جهة واحدة يؤخذ منها، وما تغيّر في الجهتين يُجمع، ويغلب الخادم في القيمة المفردة */
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),kOf=x=>String(x?.id??x?.w??x?.ts??js(x));
 function merge3(b,l,r,k){const jb=js(b),jl=js(l),jr=js(r);if(jl===jb||jl===jr)return r;if(jr===jb)return l;
  if(k==='last')return Math.max(l||0,r||0);
  if(Array.isArray(l)&&Array.isArray(r)){const all=l.concat(r);b=Array.isArray(b)?b:[];
   if(all.every(x=>typeof x==='string'))return [...new Set(all)].filter(x=>!b.includes(x)||(l.includes(x)&&r.includes(x)));
   if(!all.every(obj))return r;
   const M=a=>new Map(a.map(x=>[kOf(x),x])),mb=M(b),ml=M(l),mr=M(r);
   const out=[...new Set([...mr.keys(),...ml.keys()])].filter(x=>!mb.has(x)||(ml.has(x)&&mr.has(x))).map(x=>ml.has(x)&&mr.has(x)?merge3(mb.get(x),ml.get(x),mr.get(x)):ml.get(x)||mr.get(x));
   return out.every(x=>typeof x.ts==='number')?out.sort((a,b)=>a.ts-b.ts):out}
  if(obj(l)&&obj(r)){const o={};b=obj(b)?b:{};new Set([...Object.keys(r),...Object.keys(l)]).forEach(x=>{const v=merge3(b[x],l[x],r[x],x);if(v!==undefined)o[x]=v});return o}
  return r}

 /* ---------- سجل الشهر: النشاط والأعمال والتصحيح ---------- */
 const lean=r=>r.kind==='rec'?{...r,ans:'',dev:1}:r.kind==='trace'?{...r,ans:[],dev:1}:r;
 const leanNk=d=>{const {local,ink,img,...x}=d;return local||ink||img?{...x,dev:1}:x};
 const teacherLog=l=>l.kind==='review';
 function partsOf(){ /* كل ما يخص هذا المستخدم أن يكتبه */
  const out={},db=DB(),st=staff(),mine=id=>st?!!stu(id):id===me.sid,tag=st?me.uid:'s';
  const at=(sid,t)=>{const m=ym(t),id=sid+'_'+m+'_'+tag;return out[id]||(out[id]={sid,ym:m,log:[],reviews:[],nk:{}})};
  const free=k=>!st||!B.from[k]||B.from[k]===tag;
  db.log.forEach(l=>{if(mine(l.sid)&&teacherLog(l)===st&&free('l'+l.ts+l.sid+l.id))at(l.sid,l.ts).log.push(l)});
  db.reviews.forEach(r=>{if(!mine(r.sid))return;if(st?(r.status==='done'||r.ai)&&free('r'+r.id):r.kind!=='naskh')at(r.sid,r.ts).reviews.push(lean(r))});
  Object.entries(db.naskh||{}).forEach(([k,d])=>{const m=nkId(k);if(m[2]&&mine(m[2])&&(m[1]==='reviews')===st&&free('n'+k))at(m[2],d.at).nk[k]=leanNk(d)});
  return out}
 /* ترتيب واحد على كل الأجهزة، وإلا ظنّ كل جهاز أن السجل تغيّر وأعاد إرساله */
 const byT=(a,b)=>(a.ts||0)-(b.ts||0)||(String(a.id)<String(b.id)?-1:1);
 const partJs=p=>js({log:p.log.slice().sort(byT),reviews:p.reviews.slice().sort(byT),nk:Object.fromEntries(Object.entries(p.nk).sort((a,b)=>a[0]<b[0]?-1:1))});
 function mergePart(id,sid,j){
  let p;try{p=JSON.parse(j)}catch(e){return}const db=DB(),w=id.split('_').pop(),t=w!=='s';
  const lk=l=>l.ts+'|'+l.sid+'|'+l.id,has=new Set(db.log.filter(l=>l.sid===sid).map(lk));
  (p.log||[]).forEach(l=>{if(l.sid!==sid)return;if(t)B.from['l'+l.ts+l.sid+l.id]=w;if(!has.has(lk(l)))db.log.push(l)});
  (p.reviews||[]).forEach(r=>{if(r.sid!==sid)return;if(t)B.from['r'+r.id]=w;const o=db.reviews.find(x=>x.id===r.id);
   if(!o)db.reviews.push(r);
   else{if(o.status!=='done'&&r.status==='done'){const a=o.ans,s=o.seen;Object.assign(o,r);if(r.dev&&a&&a.length){o.ans=a;delete o.dev}if(s)o.seen=s}
    if(r.ai&&!o.ai){o.ai=r.ai;if(!r.seen)o.seen=false}if(r.seen)o.seen=true}});
  Object.entries(p.nk||{}).forEach(([k,d])=>{const m=nkId(k);if(m[2]!==sid)return;const N=db.naskh=db.naskh||{};if(t)B.from['n'+k]=w;if(!N[k]||(m[1]==='reviews'&&(d.at||0)>(N[k].at||0)))N[k]=d})}
 function takeRec(id,x){if(!stu(x.sid)||B.parts[id]===x.j)return;mergePart(id,x.sid,x.j);B.parts[id]=x.j}
 const sharedOf=()=>{const d=DB();return js({name:d.settings.name,mastery:d.settings.mastery,lterm:d.lterm||{},lessons:d.lessons||[]})};
 function setShared(j){try{const o=JSON.parse(j),d=DB();d.settings.name=o.name||d.settings.name;d.settings.mastery=o.mastery||80;d.lterm=o.lterm||{};d.lessons=o.lessons||[];B.shared=j}catch(e){}}
 const emptyDb=()=>({settings:{name:'أقرأ وأعبّر',mastery:80,tpin:null},students:[],log:[],reviews:[],lessons:[],audio:{},polls:[],naskh:{},_v2:1});
 const emptyB=()=>({f:{},parts:{},from:{},last:0,full:0,shared:''});
 const label=(sid,code)=>names[sid]?.n||(me.role==='student'?names.me||'صديقي':'الطالب '+code);

 /* ---------- جلب الجديد ---------- */
 function takeStudent(id,d){
  let s=stu(id);const fresh=!s;
  if(!s){s=P.mkStudent(d.code,label(id,d.code),d.cls,'',{},{id,ppin:''});DB().students.push(s)}
  s.cls=d.cls;s.code=d.code;s.name=label(id,d.code);const b=B.f[id]||(B.f[id]={});let cur=null;
  Object.entries(d.f||{}).forEach(([k,R])=>{if(R===b[k])return;let r;try{r=JSON.parse(R)}catch(e){return}
   const L=fresh?undefined:(cur=cur||fieldsOf(s))[k];
   setField(s,k,L===undefined||L===b[k]?r:merge3(b[k]===undefined?undefined:JSON.parse(b[k]),JSON.parse(L),r,k));b[k]=R});
  P.fix(s)}
 function dropStudent(id){const d=DB();d.students=d.students.filter(s=>s.id!==id);['log','reviews','polls','works'].forEach(k=>d[k]=(d[k]||[]).filter(x=>x.sid!==id));Object.keys(d.naskh||{}).forEach(k=>{if(k.split('/').includes(id))delete d.naskh[k]});delete B.f[id];Object.keys(B.parts).forEach(k=>{if(k.startsWith(id+'_'))delete B.parts[k]})}
 async function pullNow(all){
  const {query,collection,where,getDocs,getDoc}=F,col=n=>collection(fs,n),months=[ym(now()),ym(now()-35*864e5)];
  let st=[],rc=[],full=all||!B.full||now()-B.full>864e5,whole=false;
  if(admin()){const since=w=>full?w:query(w,where('u','>',F.Timestamp.fromMillis(Math.max(0,B.last-3e4))));
   [st,rc]=(await Promise.all([getDocs(since(col('students'))),getDocs(since(col('rec')))])).map(x=>x.docs);whole=full}
  else if(me.role==='teacher'){
   const u=await getDoc(D('users',me.uid));if(!u.exists())throw {code:'gone'};me.classes=u.data().classes||[];whole=true;
   for(const c of me.classes){const r=query(col('rec'),where('cls','==',c)),[a,b]=await Promise.all([getDocs(query(col('students'),where('cls','==',c))),getDocs(full?r:query(r,where('ym','in',months)))]);st.push(...a.docs);rc.push(...b.docs)}}
  else{const r=query(col('rec'),where('sid','==',me.sid)),[a,b]=await Promise.all([getDoc(D('students',me.sid)),getDocs(full?r:query(r,where('ym','in',months)))]);if(!a.exists())throw {code:'gone'};st=[a];rc=b.docs}
  const sh=await getDoc(D('shared','main'));
  /* من هنا بلا انتظار، فلا يتغير شيء في منتصف الدمج */
  if(!me)return;
  if(sh.exists()&&sh.data().j!==B.shared&&!(admin()&&B.shared&&sharedOf()!==B.shared))setShared(sh.data().j);
  if(whole){const ids=new Set(st.map(d=>d.id));DB().students.filter(s=>!ids.has(s.id)).forEach(s=>dropStudent(s.id))}
  const seen=d=>{const t=d.data().u?.toMillis?.()||0;if(t>B.last)B.last=t};
  st.forEach(d=>{takeStudent(d.id,d.data());seen(d)});
  rc.sort((a,b)=>b.id.endsWith('_s')-a.id.endsWith('_s')).forEach(d=>{takeRec(d.id,d.data());seen(d)});
  DB().log.sort((a,b)=>a.ts-b.ts);DB().students.sort((a,b)=>String(a.code).localeCompare(String(b.code),'en',{numeric:true}));
  if(full)B.full=now();lastPull=now()}

 /* ---------- إرسال ما تغيّر ---------- */
 function changes(extra){
  const ops=[],u=()=>F.serverTimestamp();if(!me||me.role==='parent')return ops;
  DB().students.forEach(s=>{if(!staff()&&s.id!==me.sid||!B.f[s.id])return;const f=fieldsOf(s),b=B.f[s.id],ch={};Object.keys(f).forEach(k=>{if(f[k]!==b[k])ch[k]=f[k]});
   if(Object.keys(ch).length)ops.push({sid:s.id,ref:D('students',s.id),data:{f:ch,u:u()},opt:{merge:true},done:()=>Object.assign(B.f[s.id]||{},ch)})});
  const P1={...partsOf(),...(B.moved?studentParts(B.moved,DB()):{}),...extra};
  Object.entries(P1).forEach(([id,p])=>{const j=partJs(p),s=stu(p.sid);if(B.parts[id]===j||!s)return;ops.push({rec:id,sid:p.sid,ref:D('rec',id),data:{sid:p.sid,cls:s.cls,ym:p.ym,j,u:u()},done:()=>{B.parts[id]=j}})});
  if(admin()){const j=sharedOf();if(j!==B.shared)ops.push({ref:D('shared','main'),data:{j,u:u()},done:()=>{B.shared=j}})}
  return ops}
 /* قد يكون جهاز آخر أو المعلم غيّر الملف نفسه بعد آخر جلب. لذلك نقرأ ما في الخادم، وندمجه مع ما عندنا، ثم نكتب، في خطوة واحدة.
    فإن تغيّر الملف في أثنائها رفض الخادم الكتابة وأعادت المكتبة المحاولة. */
 const again=sid=>changes().filter(o=>o.sid===sid);
 async function mergeOne(o){
  if(o.rec&&!B.parts[o.rec]&&!admin()){ /* لا تسمح القواعد بقراءة ملف غير موجود، فنبحث عنه أولًا */
   const w=[F.where('sid','==',o.sid)];if(staff())w.push(F.where('cls','==',stu(o.sid).cls));
   (await F.getDocs(F.query(F.collection(fs,'rec'),...w))).docs.forEach(d=>takeRec(d.id,d.data()))}
  const known=!o.rec||admin()||B.parts[o.rec];
  const n=await F.runTransaction(fs,async tx=>{
   const d=known?await tx.get(o.ref):null;if(!me)throw {code:'signed-out'};
   if(d?.exists()){if(o.rec)takeRec(o.rec,d.data());else takeStudent(o.sid,d.data())}else if(!o.rec)throw {code:'gone'};
   const x=again(o.sid).find(y=>y.rec===o.rec);if(x)x.opt?tx.set(x.ref,x.data,x.opt):tx.set(x.ref,x.data);return x});
  n?.done()}
 async function pushNow(extra){
  if(B.moved)await pullNow(true); /* نقل لم يكتمل: نجلب ما في الخادم أولًا حتى لا نمحو جديده */
  const bulk=extra||B.moved;let ops=changes(extra);const n=admin()?100:me.role==='teacher'?8:20;dirty=false;
  if(!bulk){const L=ops.filter(o=>o.sid);ops=ops.filter(o=>!o.sid);
   for(let i=0;i<L.length;i+=8){const R=await Promise.allSettled(L.slice(i,i+8).map(mergeOne)),bad=R.find(x=>x.status==='rejected');if(bad){dirty=true;throw bad.reason}}}
  for(let i=0;i<ops.length;i+=n){const part=ops.slice(i,i+n),b=F.writeBatch(fs);part.forEach(o=>o.opt?b.set(o.ref,o.data,o.opt):b.set(o.ref,o.data));
   try{await b.commit()}catch(e){dirty=true;throw e}part.forEach(o=>o.done())}
  delete B.moved;
  lastPush=now()}
 const MSG={ok:'محفوظ',busy:'يُحفظ…',wait:'محفوظ على الجهاز',off:'دون إنترنت',full:'توقف الحفظ المركزي اليوم',bad:'لم يُحفظ في الخادم'};
 function show(v){state=v;const c=$('#cchip');if(c){c.textContent=MSG[v];c.dataset.s=v}}
 const chip=()=>on?`<span id="cchip" class="cchip" data-s="${state}" role="status">${MSG[state]}</span>`:'';
 /* عملية واحدة في كل مرة */
 function run(f){const p=(busy||Promise.resolve()).catch(()=>{}).then(async()=>{if(!me)return false;show('busy');
   try{await sdk();await auth.authStateReady();if(!auth.currentUser||auth.currentUser.uid!==me.uid)throw {code:'signed-out'};await f();await writeCache();show(dirty?'wait':'ok');return true}
   catch(e){await writeCache();const c=String(e?.code||'');
    if(c==='gone'||c==='signed-out'||/token|user-disabled|user-not-found/.test(c)){show('bad');if(!run.told){run.told=true;toast('انتهى الدخول. اخرج ثم ادخل مرة أخرى.')}}
    else if(/resource-exhausted/.test(c))show('full');else if(offline(e))show('off');else{console.error(e);show('bad')}return false}});
  busy=p;return p}
 const push=()=>run(()=>pushNow()),pull=all=>run(async()=>{await pullNow(all);if(changes().length)await pushNow()});
 const idle=()=>!$('#dlg')?.open&&!$('#app details[open]:not(.card) form')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')&&!$$('#app textarea,#app [data-note]').some(x=>x.value);
 async function tick(){
  if(!on||S.asT||document.hidden)return;const st=staff();
  if(dirty&&now()-lastPush>(st?STAFF_PUSH:PUSH)*(state==='ok'||state==='wait'?1:2))await push();
  if(now()-lastPull>(st?STAFF_PULL:PULL)&&!P.run()&&(st?S.view==='teacher'&&S.tab==='class':['home','parent'].includes(S.view))&&idle()){lastPull=now();if(await pull()&&idle()&&!P.run())P.render()}}
 function save(){if(S.asT)return;dirty=true;if(state==='ok')show('wait');writeSoon()}
 let ws=null;function writeSoon(){if(!staff())return writeCache();clearTimeout(ws);ws=setTimeout(writeCache,300);clearTimeout(save.t);save.t=setTimeout(tick,STAFF_PUSH)}
 document.addEventListener('visibilitychange',()=>{if(on&&document.hidden&&dirty&&!S.asT)push()});
 window.addEventListener('online',()=>{if(on&&dirty)push()});

 /* ---------- الدخول والخروج ---------- */
 const mail=(code,v)=>code.toLowerCase()+'.'+v+DOM;
 async function whoAmI(uid){if(uid===C.admin)return {uid,role:'admin'};const d=await F.getDoc(D('users',uid));if(!d.exists())return null;const u=d.data();return {uid,role:u.role,sid:u.sid,cls:u.cls,code:u.code,classes:u.classes}}
 function start(){on=true;run.told=false;S.cloud=me.uid;document.body.classList.add('cloud');clearInterval(timer);timer=setInterval(tick,15e3);setTimeout(()=>{if(on)P.works?.sync()},50)}
 function loadNames(){try{names=JSON.parse(localStorage.getItem('aqra_n_'+me.uid)||'{}')}catch(e){names={}}}
 const saveNames=()=>{try{localStorage.setItem('aqra_n_'+me.uid,JSON.stringify(names))}catch(e){toast('تعذّر حفظ الأسماء على هذا الجهاز.')}};
 async function open(){loadNames();const c=await readCache();B=c?.B||emptyB();P.setDb(c?.db||emptyDb());dirty=!!c?.dirty;return !!c}
 const ERR=e=>offline(e)?'لا يوجد اتصال بالإنترنت. اتصل ثم حاول مرة أخرى.':/too-many/.test(e?.code)?'محاولات كثيرة. انتظر بضع دقائق ثم حاول.':/invalid|wrong|not-found|missing/.test(e?.code||'')?'الرمز أو كلمة السر غير صحيحة.':'تعذّر الدخول. حاول مرة أخرى.';
 /* يعيد نص الخطأ، أو '' عند النجاح */
 async function login(tab,code,pin,stay){
  try{await sdk();let email=code;
   if(!code.includes('@')){if(!/^[a-z0-9-]{1,20}$/i.test(code))return ERR({code:'invalid'});const l=await F.getDoc(D('logins',code.toLowerCase()));if(!l.exists())return ERR({code:'invalid'});email=mail(code,l.data().v)}
   await F.setPersistence(auth,stay?F.indexedDBLocalPersistence:F.browserSessionPersistence);
   const {user}=await F.signInWithEmailAndPassword(auth,email,pin),w=await whoAmI(user.uid);
   if(!w||(tab==='teacher'?!['admin','teacher'].includes(w.role):w.role!==tab)){await F.signOut(auth);return ERR({code:'invalid'})}
   me=w;await open();lastPush=0;
   try{localStorage[stay?'setItem':'removeItem']('aqra_c_on',js(me))}catch(e){}
   if(!await pull(!B.full)&&!DB().students.length&&!staff()){const e=state;me=null;await F.signOut(auth);P.setDb(P.local());return e==='off'?ERR({code:'unavailable'}):ERR({})}
   await adopt();start();
   if(staff()){P.go('teacher',{role:'teacher',tab:'class',sel:null,cls:'',guest:false,asT:false});return ''}
   const s=stu(me.sid);if(tab==='parent')P.go('parent',{role:'parent',uid:s.id});
   else{P.go(s.place?'home':'place',{role:'student',uid:s.id});if(!names.me)askName()}
   return ''}
  catch(e){me=null;console.warn(e?.code||e);return ERR(e)}}
 function askName(){modal('<h3>ما اسمك الأول؟</h3><p>يظهر لك وحدك، ويبقى على هذا الجهاز.</p><form id="cnm"><input id="cnmi" type="text" maxlength="20" autocomplete="off" aria-label="اسمك الأول"><div class="row" style="margin-top:10px"><button class="btn pri">احفظ</button></div></form>');
  $('#cnm').onsubmit=e=>{e.preventDefault();const n=$('#cnmi').value.trim();if(!n)return;names.me=n;saveNames();const s=stu(me.sid);if(s)s.name=n;writeCache();$('#dlgClose').click();if(!P.run())P.render()}}
 /* أول دخول لطالب بدأ على هذا الجهاز: يُنقل تقدّمه إلى حسابه إن كان الحساب جديدًا */
 async function adopt(){if(me.role!=='student')return;const s=stu(me.sid),old=P.local();if(!s||s.last||DEMO.test(s.code))return;const o=old.students.find(x=>x.code===s.code);if(!o||!o.last)return;
  copyIn(o,s,old);dirty=true;await push()}
 function copyIn(o,s,old){const id=s.id,fixId=x=>({...x,sid:id});Object.keys(o).forEach(k=>{if(!LOCAL.includes(k))s[k]=JSON.parse(js(o[k]))});const d=DB();
  d.log.push(...old.log.filter(x=>x.sid===o.id).map(fixId));d.reviews.push(...old.reviews.filter(x=>x.sid===o.id).map(fixId));d.polls=(d.polls||[]).concat((old.polls||[]).filter(x=>x.sid===o.id).map(fixId));
  Object.entries(old.naskh||{}).forEach(([k,v])=>{const a=k.split('/');if(a.includes(o.id))(d.naskh=d.naskh||{})[a.map(x=>x===o.id?id:x).join('/')]=v});P.fix(s)}
 async function leave(){
  if(snap){P.setDb(JSON.parse(snap));snap=null}
  let clean=true;if(dirty||changes0())clean=await Promise.race([push(),new Promise(r=>setTimeout(()=>r(false),7e3))])&&!dirty;
  let left=0;if(P.works){await Promise.race([P.works.flush(),new Promise(r=>setTimeout(r,8e3))]);left=await P.works.leave()}
  if(left)clean=false;
  on=false;clearInterval(timer);clearTimeout(ws);clearTimeout(save.t);
  if(clean){await dropCache();if(!staff())try{localStorage.removeItem('aqra_n_'+me.uid)}catch(e){}}
  else{await writeCache();toast('لا يوجد اتصال. عملك محفوظ على هذا الجهاز، ويُرسل عند دخولك التالي منه.')}
  try{localStorage.removeItem('aqra_c_on');await sdk();await F.signOut(auth)}catch(e){}
  me=null;B=null;names={};delete S.cloud;document.body.classList.remove('cloud');P.setDb(P.local())}
 const changes0=()=>{try{return F&&changes().length>0}catch(e){return false}};
 /* فتح الصفحة من جديد: من نسخة الجهاز أولًا، ثم من الخادم */
 async function resume(){
  let u=null;try{u=JSON.parse(localStorage.getItem('aqra_c_on')||'null')}catch(e){}
  if(!u&&S.cloud){try{await sdk();await auth.authStateReady();u=auth.currentUser&&auth.currentUser.uid===S.cloud?await whoAmI(S.cloud):null}catch(e){}}
  const drop=()=>{me=null;delete S.cloud;S.role=null;S.uid=null;S.asT=false;S.view='login';P.setDb(P.local());P.render()};
  if(!u)return drop();
  me=u;const had=await open();if(!had){B=emptyB();if(!await pull(true))return drop()}
  start();if(!S.role){S.role=staff()?'teacher':me.role;S.uid=staff()?null:me.sid;S.view=staff()?'teacher':me.role==='parent'?'parent':stu(me.sid)?.place?'home':'place';S.tab='class'}
  P.keep();P.render();
  if(had&&await pull()&&!P.run()&&idle())P.render()}
 const pending=()=>{try{return !!(S.cloud||localStorage.getItem('aqra_c_on'))}catch(e){return !!S.cloud}};

 /* «شاهد صفحته»: لا يُحفظ شيء مما يفعله المعلم في صفحة الطالب */
 function before(){if(!on)return;if(S.asT&&!snap)snap=JSON.stringify(DB());else if(!S.asT&&snap){P.setDb(JSON.parse(snap));snap=null}}

 /* ---------- إدارة الحسابات (المعلم الرئيسي) ---------- */
 const rnd=n=>{const a=new Uint32Array(1),lim=Math.floor(2**32/n)*n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n},pw=()=>String(rnd(1e6)).padStart(6,'0');
 const strong=()=>Array.from({length:12},()=>'abcdefghjkmnpqrstuvwxyz23456789'[rnd(31)]).join('');
 async function account(code,data,pass,more){
  const L=D('logins',code.toLowerCase()),old=await F.getDoc(L);let v=(old.exists()?old.data().v:0)+1,uid;
  for(let i=0;;i++,v++){try{uid=(await F.createUserWithEmailAndPassword(auth2,mail(code,v),pass)).user.uid;break}catch(e){if(e.code!=='auth/email-already-in-use'||i>30)throw e}}
  F.signOut(auth2).catch(()=>{});const b=F.writeBatch(fs);
  if(old.exists()&&old.data().uid)b.delete(D('users',old.data().uid));
  b.set(D('users',uid),{...data,code});b.set(L,{v,uid});more?.(b);await b.commit();return pass}
 const stop=e=>/too-many|quota/.test(e?.code||'')?'أوقف Firebase إنشاء الحسابات مؤقتًا، لأن حدّه 100 حساب في الساعة. أكمل الباقي بعد ساعة.':offline(e)?'انقطع الإنترنت. أكمل الباقي حين يعود.':'تعذّر إنشاء بقية الحسابات. حاول مرة أخرى.';
 async function createStudents(list,old){
  const made=[];let err='';if(!await pull(true))return {made,err:'تعذّر الاتصال بالخادم. حاول مرة أخرى.'};
  let n=Math.max(200,...DB().students.map(s=>/^\d+$/.test(s.code)?+s.code:0));
  for(const x of list){let code=x.code;
   try{if(!code)do code=String(++n);while((await F.getDoc(D('logins',code))).exists());
    else if((await F.getDoc(D('logins',code.toLowerCase()))).exists())throw {code:'used'};
    const id='s'+code,pin=pw();
    await account(code,{role:'student',sid:id,cls:x.cls},pin,b=>b.set(D('students',id),{code,cls:x.cls,f:{},u:F.serverTimestamp()}));
    names[id]={n:x.name,p:pin};saveNames();B.f[id]={};const s=P.mkStudent(code,x.name,x.cls,'',{},{id,ppin:''});DB().students.push(s);if(x.old)copyIn(x.old,s,old);made.push({s,pin,old:!!x.old});dirty=true}
   catch(e){if(e?.code==='used')continue;console.warn(e);err=stop(e);break}
   $('#cprog')&&($('#cprog').textContent=`أُنشئ ${made.length} من ${list.length}`)}
  if(made.length){B.moved=made.filter(m=>m.old).map(m=>m.s.id);if(!B.moved.length)delete B.moved;if(!await push()&&!err)err='أُنشئت الحسابات، لكن لم يصل التقدّم السابق كله. اضغط «حدّث الآن» حين يعود الإنترنت.'}return {made,err}}
 async function reset(s){const pin=pw();await account(s.code,{role:'student',sid:s.id,cls:s.cls},pin);names[s.id]={...(names[s.id]||{n:s.name}),p:pin};saveNames();return pin}
 async function parent(s){const pin=pw();await account('P'+s.code,{role:'parent',sid:s.id,cls:s.cls},pin);names[s.id]={...(names[s.id]||{n:s.name}),pp:pin};saveNames();return pin}
 async function del(refs){for(let i=0;i<refs.length;i+=200){const b=F.writeBatch(fs);refs.slice(i,i+200).forEach(r=>b.delete(r));await b.commit()}}
 async function removeStudent(s){
  const by=async n=>(await F.getDocs(F.query(F.collection(fs,n),F.where('sid','==',s.id)))).docs.map(d=>d.ref);
  await del([...await by('users'),...await by('rec'),...await by('work'),...await by('media'),...await by('award'),D('students',s.id),D('logins',s.code.toLowerCase()),D('logins','p'+s.code.toLowerCase())]);
  dropStudent(s.id);delete names[s.id];saveNames();await writeCache()}
 /* جزء الطالب من السجل (نشاطه وأعماله) من نسخة ما: يرسله المعلم الرئيسي عند النقل والاسترجاع فقط */
 function studentParts(ids,f){const extra={};ids.forEach(id=>{const at=t=>{const m=ym(t),k=id+'_'+m+'_s';return extra[k]||(extra[k]={sid:id,ym:m,log:[],reviews:[],nk:{}})};
   f.log.filter(l=>l.sid===id&&!teacherLog(l)).forEach(l=>at(l.ts).log.push(l));f.reviews.filter(r=>r.sid===id&&r.kind!=='naskh').forEach(r=>at(r.ts).reviews.push(lean(r)));
   Object.entries(f.naskh||{}).forEach(([k,d])=>{if(nkId(k)[2]===id&&nkId(k)[1]==='work')at(d.at).nk[k]=leanNk(d)})});return extra}
 /* استرجاع نسخة احتياطية: يعيد التقدم والأعمال للحسابات الموجودة */
 async function restore(f){let n=0;const x=[];if(!await pull(true))return toast('تعذّر الاتصال بالخادم.');
  f.students.forEach(o=>{const s=stu(o.id);if(!s)return;n++;Object.keys(o).forEach(k=>{if(!LOCAL.includes(k))s[k]=o[k]});if(o.name&&!names[o.id]?.n){names[o.id]={...(names[o.id]||{}),n:o.name};s.name=o.name}x.push(o.id)});saveNames();
  const extra=studentParts(x,f);
  /* لا نمحو ما في الخادم: ندمج النسخة معه قبل الإرسال */
  Object.entries(extra).forEach(([k,p])=>{mergePart(k,p.sid,partJs(p));if(B.parts[k]){const o=JSON.parse(B.parts[k]),has=new Set(p.log.map(l=>l.ts+l.id)),r=new Set(p.reviews.map(v=>v.id));p.log.push(...o.log.filter(l=>!has.has(l.ts+l.id)));p.reviews.push(...o.reviews.filter(v=>!r.has(v.id)));p.nk={...p.nk,...o.nk}}});
  const ok=await run(()=>pushNow(extra));toast(ok?`استُرجع تقدّم ${n} طالبًا.`:'تعذّر إرسال النسخة. حاول مرة أخرى.')}

 /* ---------- ما يظهر للمعلم ---------- */
 const table=(H,R)=>`<div class="scroll" style="max-height:45vh;margin-top:10px"><table><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 function report(r,total){const R=r.made.map(({s,pin})=>[s.name,s.cls,s.code,pin]);
  modal(`<h3>أُنشئ ${R.length} من ${total} حسابًا</h3>${r.err?`<p class="notice">${esc(r.err)}</p>`:''}${R.length?`<p>انسخ القائمة الآن. الأسماء وكلمات السر محفوظة على هذا الجهاز وحده.</p><button class="btn pri" id="bcp">انسخ الرموز وكلمات السر</button>${table(['الاسم','الصف','الرمز','كلمة السر'],R)}`:''}`);
  if(R.length)$('#bcp').onclick=()=>copy([['الاسم','الصف','الرمز','كلمة السر'],...R].map(x=>x.join('\t')).join('\n'))}
 function classTab(){ /* بعد رسم تبويب «الصف» */
  $('#af')?.closest('details').remove();const bf=$('#bf')?.closest('details');
  $('#csv').insertAdjacentHTML('beforebegin','<button class="btn sm" id="cref">حدّث الآن</button>');$('#cref').onclick=async e=>{e.target.disabled=true;await pull();if(S.tab==='class')P.render()};
  if(!admin()){bf?.remove();return}
  const loc=P.local(),old=loc.students.filter(s=>!DEMO.test(s.code)&&!DB().students.some(x=>x.code===s.code));
  bf.innerHTML=`<summary>إضافة طلاب</summary><form id="cbf" style="margin-top:8px"><label for="bl">انسخ عمودَي الاسم والصف من Excel والصقهما هنا. كل طالب في سطر.</label><textarea id="bl" rows="6" placeholder="الاسم، الصف"></textarea>
  <label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px"><input type="checkbox" id="cok" required style="width:auto;min-height:0;margin-top:6px"><span>أبلغت أولياء الأمور، وليس في القائمة طالب رفض وليّ أمره.</span></label>
  <div class="row" style="margin-top:8px"><button class="btn pri" type="submit">أنشئ الحسابات</button>${old.length?`<button class="btn" type="button" id="cmv">انقل طلاب هذا الجهاز (${old.length}) مع تقدّمهم</button>`:''}</div></form><p class="small mut">لا يُرفع الاسم إلى الإنترنت. يبقى على هذا الجهاز، ويُحفظ في الخادم رمز الطالب وصفه وتقدّمه.</p>`;
  const go=async list=>{if(!$('#cok').checked)return toast('أكّد أولًا أنك أبلغت أولياء الأمور، وأن القائمة تخلو ممن رفض.');modal('<h3>أنشئ الحسابات</h3><p id="cprog" role="status">أُنشئ 0 من '+list.length+'</p><p>أبقِ هذه الصفحة مفتوحة.</p>');const r=await createStudents(list,loc);if(S.view==='teacher'&&S.tab==='class')P.render();report(r,list.length)};
  $('#cbf').onsubmit=e=>{e.preventDefault();const seen=new Set(),L=[];let no=0;$('#bl').value.split(/\n/).forEach(l=>{const [name,c]=l.split(/[\t,،;]/).map(x=>x.trim());if(!name)return;const cls=c||'',k=name+'|'+cls;if(!cls){no++;return}if(seen.has(k)||DB().students.some(s=>s.name===name&&s.cls===cls))return;seen.add(k);L.push({name,cls})});
   if(no)return toast('اكتب الصف بجانب كل اسم. ينقص '+no+' من الأسطر.');if(!L.length)return toast('الصق الأسماء أولًا، أو هؤلاء الطلاب موجودون.');go(L)};
  $('#cmv')?.addEventListener('click',()=>go(old.map(s=>({name:s.name,cls:s.cls||'بلا صف',code:/^[a-z0-9-]{1,18}$/i.test(s.code)?s.code:null,old:s}))))}
 function studentTab(s){ /* رموز الطالب وكلمات السر في صفحة الطالب */
  const p=$('#npin')?.closest('p');if(!p)return;
  if(!admin()){p.remove();$$('[data-lv]').forEach(x=>x.disabled=true);$('#replace')?.remove();return}
  const n=names[s.id]||{};p.innerHTML=`كلمة سر الطالب: <b>${esc(n.p||'ليست على هذا الجهاز')}</b> <button class="btn sm" id="cnp">كلمة سر جديدة</button> · وليّ الأمر: رمزه <b>P${esc(s.code)}</b>، وكلمة سره <b>${esc(n.pp||'لم تُنشأ هنا')}</b> <button class="btn sm" id="cpp">${n.pp?'كلمة سر جديدة':'أنشئ حساب وليّ الأمر'}</button> <button class="btn sm acc" id="cdel">احذف حساب الطالب</button>`;
  const act=(f,t)=>async e=>{e.target.disabled=true;try{const x=await f(s);modal(`<p>${t} لـ ${esc(s.name)}: <b dir="ltr">${x}</b></p><p class="small">تُلغى الكلمة القديمة فورًا.</p>`)}catch(x){toast(stop(x))}P.render()};
  $('#cnp').onclick=act(reset,'كلمة السر الجديدة');$('#cpp').onclick=act(parent,'كلمة سر وليّ الأمر');
  $('#cdel').onclick=()=>{modal(`<h3>حذف حساب ${esc(s.name)}؟</h3><p>يُحذف تقدّمه وأعماله من الخادم، ولا يمكن استرجاعها إلا من نسخة احتياطية.</p><button class="btn acc" id="cdy">نعم، احذفه</button>`);$('#cdy').onclick=async e=>{e.target.disabled=true;try{await removeStudent(s);$('#dlgClose').click();S.sel=null;S.tab='class';toast('حُذف الحساب.');P.render()}catch(x){e.target.disabled=false;toast('تعذّر الحذف. حاول مرة أخرى.')}}}}
 async function teachers(){const box=$('#cts');if(!box)return;
  try{const L=(await F.getDocs(F.query(F.collection(fs,'users'),F.where('role','==','teacher')))).docs.map(d=>({uid:d.id,...d.data()}));if(!box.isConnected)return;
   box.innerHTML=L.map(t=>`<p><b>${esc(t.code)}</b>: ${esc((t.classes||[]).join('، '))} <button class="btn sm" data-tp="${esc(t.code)}">كلمة سر جديدة</button> <button class="btn sm" data-td="${esc(t.code)}">احذف</button></p>`).join('')||'<p class="mut">لا معلمين آخرين.</p>';
   $$('[data-tp]').forEach(b=>b.onclick=async()=>{b.disabled=true;const t=L.find(x=>x.code===b.dataset.tp);try{const p=await account(t.code,{role:'teacher',classes:t.classes},strong());modal(`<p>كلمة سر المعلم ${esc(t.code)}: <b dir="ltr">${p}</b></p>`)}catch(e){toast(stop(e))}teachers()});
   $$('[data-td]').forEach(b=>b.onclick=async()=>{const t=L.find(x=>x.code===b.dataset.td);if(!b.dataset.y){b.dataset.y=1;b.textContent='تأكيد الحذف';return}try{await del([D('users',t.uid),D('logins',t.code.toLowerCase())]);toast('حُذف حساب المعلم.')}catch(e){toast('تعذّر الحذف.')}teachers()});
   box.next='T'+(Math.max(0,...L.map(t=>+(/\d+/.exec(t.code)||0)))+1)}
  catch(e){box.innerHTML='<p class="mut">تعذّر جلب القائمة.</p>'}}
 function settingsTab(){
  const g=$('#tv .grid'),cls=[...new Set(DB().students.map(s=>s.cls))];[...g.children].slice(1).forEach(x=>x.remove());$('#rs')?.remove();
  const tp=$('#tp');if(tp){tp.previousElementSibling.remove();tp.remove()}if(!admin())g.firstElementChild.remove();
  g.insertAdjacentHTML('beforeend',`<div class="card"><h3>أسماء الطلاب على هذا الجهاز</h3><p>الأسماء لا تُرفع إلى الإنترنت. إذا استعملت جهازًا آخر فالصق القائمة فيه مرة واحدة.</p><label for="cnl">في كل سطر: الرمز، الاسم</label><textarea id="cnl" rows="4"></textarea><div class="row" style="margin-top:8px"><button class="btn sm pri" id="cns">احفظ الأسماء</button><button class="btn sm" id="cnc">انسخ قائمتي</button></div></div>
  ${admin()?`<div class="card"><h3>حسابات المعلمين</h3><p>يرى المعلم صفوفه وحدها، ويصحح أعمال طلابه.</p><div id="cts"><p class="mut">جارٍ الجلب…</p></div><form id="ctf"><fieldset style="border:0;padding:0;margin:0"><legend>صفوف المعلم الجديد</legend>${cls.map(c=>`<label style="display:inline-flex;gap:6px;align-items:center;margin-inline-end:14px"><input type="checkbox" value="${esc(c)}" style="width:auto;min-height:0">${esc(c)}</label>`).join('')||'<p class="mut">أضف الطلاب أولًا.</p>'}</fieldset><button class="btn sm pri" style="margin-top:8px">أضف معلمًا</button></form></div>
  <div class="card"><h3>نسخة احتياطية</h3><p>نزّلها كل أسبوع واحفظها عندك. فيها الأسماء والتقدم والأعمال.</p><div class="row"><button class="btn sm pri" id="cbk">نزّل نسخة كاملة</button>${P.dxPick('dxi','استرجع نسخة')}</div>
  <h3 style="margin-top:18px">نهاية العام</h3><p>احذف كل حسابات الطلاب وبياناتهم من الخادم.</p><button class="btn sm acc" id="cwipe">احذف كل الطلاب</button></div>`:''}`);
  $('#cnc').onclick=()=>copy(DB().students.filter(s=>names[s.id]?.n).map(s=>s.code+'\t'+names[s.id].n).join('\n'));
  $('#cns').onclick=()=>{let n=0;$('#cnl').value.split('\n').forEach(l=>{const [c,...r]=l.split(/[\t,،;]/).map(x=>x.trim()),s=DB().students.find(x=>x.code===c);if(!s||!r[0])return;names[s.id]={...(names[s.id]||{}),n:r[0]};s.name=r[0];n++});if(!n)return toast('لم أجد رمزًا مطابقًا.');saveNames();writeCache();toast('حُفظ '+n+' من الأسماء على هذا الجهاز.');$('#cnl').value=''};
  if(!admin())return;teachers();
  $('#ctf').onsubmit=async e=>{e.preventDefault();const c=$$('#ctf input:checked').map(x=>x.value),code=$('#cts').next;if(!c.length)return toast('اختر صفًّا واحدًا على الأقل.');if(!code)return toast('انتظر حتى تظهر قائمة المعلمين.');e.submitter.disabled=true;try{const p=await account(code,{role:'teacher',classes:c},strong());modal(`<h3>حساب المعلم</h3><p>الرمز: <b>${code}</b><br>كلمة السر: <b dir="ltr">${p}</b><br>الصفوف: ${esc(c.join('، '))}</p><p class="small">انسخها الآن، فلن تظهر مرة أخرى.</p>`)}catch(x){toast(stop(x))}e.submitter.disabled=false;teachers()};
  $('#cbk').onclick=async()=>{if(!await pull(true))return toast('تعذّر جلب آخر البيانات. حاول مرة أخرى.');P.dxSave(`aqra-backup-${P.dxDay()}.json`,{type:'aqra-full',v:1,at:now(),db:DB()})};
  $('#dxi').onchange=e=>P.dxRead(e.target,()=>P.render());
  $('#cwipe').onclick=()=>{const n=DB().students.length;if(!n)return toast('لا طلاب.');modal(`<h3>حذف ${n} طالبًا؟</h3><p>نزّل نسخة احتياطية أولًا. ثم اكتب العدد ${n} للتأكيد.</p><input id="cwn" type="number" aria-label="عدد الطلاب"><button class="btn acc" id="cwy" style="margin-top:10px">احذفهم كلهم</button><p id="cprog" role="status"></p>`);
   $('#cwy').onclick=async e=>{if(+$('#cwn').value!==n)return toast('العدد غير مطابق.');e.target.disabled=true;let i=0;try{for(const s of [...DB().students]){await removeStudent(s);if($('#cprog'))$('#cprog').textContent=`حُذف ${++i} من ${n}`}toast('حُذفت بيانات الطلاب كلها.')}catch(x){toast('توقف الحذف بعد '+i+'. حاول مرة أخرى.')}$('#dlgClose').click();P.render()}}}
 function after(){ /* بعد رسم لوحة المعلم */
  if(!on||S.view!=='teacher')return;
  if(!admin())$$('[data-t="audio"],[data-t="check"],[data-t="notify"]').forEach(b=>b.remove());
  if(S.tab==='class')classTab();else if(S.tab==='student')studentTab(stu(S.sel)||DB().students[0]);else if(S.tab==='settings')settingsTab();
  else if(S.tab==='lessons'&&!admin()){$('#lf2')?.closest('details').remove();$$('[data-ltm],[data-ldel]').forEach(x=>x.disabled=true)}
  else if(S.tab==='daily'&&!admin())$$('[data-dl],[data-dd]').forEach(x=>x.disabled=true);
  else if(S.tab==='map'&&!admin()){$('#mst').disabled=true;$('#msts').remove()}}
 return {askName,get on(){return on},get admin(){return admin()},pending,resume,login,leave,save,chip,before,after,restore,push,pull,
  work:{get F(){return F},fs:()=>fs,D,me:()=>me,offline,cache:()=>writeCache(),ready:async()=>{await sdk();await auth.authStateReady();if(!me||!auth.currentUser||auth.currentUser.uid!==me.uid)throw {code:'signed-out'}}},
  _:{merge3,get me(){return me},get B(){return B},changes:()=>changes(),names:()=>names}};
}
