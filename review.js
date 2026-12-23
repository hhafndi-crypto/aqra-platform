/* وضع المراجعة للمعلم: يضغط أي كلمة أو صورة أو صوت، ويكتب ملاحظة، ثم ينسخ الملاحظات كلها مرة واحدة ليرسلها إلى Claude.
   لا يراه الطلاب: يعمل للمعلم، أو حين يفتح المعلم صفحة طالب من تبويب «درس اليوم».
   الملاحظات في DB.rv = {on, notes:[{id,ts,where,what,ref,tags,note}], heard:{رقم العينة: 'ok'|'bad'}} */
function AqraReview(P){
 const {S,$,$$,esc,plain,save,toast,copy,sayBtn}=P;
 const ar=n=>Number(n).toLocaleString('ar-EG',{useGrouping:false});
 const box=()=>{const d=P.db();return d.rv||(d.rv={on:false,notes:[],heard:{}})};
 const allowed=()=>S.role==='teacher'||(S.role==='student'&&S.asT),on=()=>allowed()&&box().on;
 const TAGS=['الصوت','الصورة','التشكيل أو الإملاء','المعنى','السؤال أو الجواب','الشكل'];

 function where(){const r=P.run(),h=t=>(t||'').replace(/\s+/g,' ').trim();
  if(S.view==='run'&&r)return [plain(r.title),h($('.dk h2')?.textContent||$('.stage .on')?.textContent),`الشاشة ${ar(r.i+1)}`].filter(Boolean).join(' › ');
  if(S.view==='teacher')return 'صفحة المعلم › '+h($('.tabs [aria-current=true]')?.textContent);
  const t=$('#app h1')||$('#app h2');return h(t?t.textContent:document.title)}
 /* ما الشيء الذي ضُغط؟ */
 function target(e){
  const q=s=>e.target.closest(s);let el;
  if(el=q('.w,.fw,.bw')){const k=el.dataset.w||el.dataset.f||el.textContent;return {el,what:'كلمة «'+el.textContent.trim()+'»',ref:P.clip(P.akey(k))||(/^§/.test(k)?k:'')}}
  if(el=q('[data-say]')){const k=el.dataset.say;return {el,what:'صوت «'+(k[0]==='§'?el.closest('div,p,article')?.querySelector('.dbigw,b')?.textContent.trim()||'مقطع من النص':k)+'»',ref:P.clip(P.akey(k))||k}}
  if(e.target.tagName==='IMG')return {el:e.target,what:'صورة'+(e.target.alt?' «'+e.target.alt+'»':''),ref:e.target.getAttribute('src')};
  if(el=q('canvas,video,audio'))return {el,what:el.tagName==='CANVAS'?'لوحة الكتابة':el.tagName==='VIDEO'?'فيديو':'صوت',ref:el.getAttribute('src')||el.getAttribute('aria-label')||''};
  if(el=q('button,a,p,li,h1,h2,h3,td,small,label')){const t=el.textContent.replace(/\s+/g,' ').trim();if(!t)return null;const im=el.querySelector('img');return {el,what:(el.tagName==='BUTTON'?'زر':'نص')+' «'+t.slice(0,140)+'»',ref:im?im.getAttribute('src'):''}}
  return null}
 let pop=null;const close=()=>{pop&&pop.remove();pop=null;$$('.rvmark').forEach(x=>x.classList.remove('rvmark'))};
 const put=(x,y,w)=>{pop.style.top=(y+scrollY+14)+'px';pop.style.left=Math.max(12,Math.min(innerWidth-w-12,x-w/2))+'px'};
 document.addEventListener('click',e=>{
  if(!on()||e.target.closest('#rvbar,#rvpop,#dlg,#dnav,#tools'))return;const t=target(e);close();if(!t)return;
  const x=e.clientX||innerWidth/2,y=e.clientY||120,info={where:where(),what:t.what,ref:t.ref};
  pop=document.createElement('div');pop.id='rvpop';pop.className='mini';pop.innerHTML='<button class="btn">اكتب ملاحظة</button>';document.body.append(pop);t.el.classList.add('rvmark');put(x,y,130);
  pop.firstChild.onclick=()=>form(info,x,y)},true);
 function form(o,x,y,old){
  close();pop=document.createElement('div');pop.id='rvpop';document.body.append(pop);const tags=new Set(old?old.tags:[]);
  pop.innerHTML=`<p><b>${esc(o.what)}</b></p><p class="small mut">${esc(o.where)}</p><div class="rvchips">${TAGS.map(t=>`<button type="button" aria-pressed="${tags.has(t)}">${t}</button>`).join('')}</div><label for="rvt" class="small">ما الذي تريد تغييره؟</label><textarea id="rvt" rows="3">${esc(old?old.note:'')}</textarea><div class="row" style="margin-top:8px"><button class="btn pri" id="rvs">احفظ</button><button class="btn" id="rvx">إلغاء</button></div>`;
  const r=Math.min(340,innerWidth-24);put(x,y,r);pop.scrollIntoView({block:'nearest'});$('#rvt').focus({preventScroll:true});
  pop.querySelectorAll('.rvchips button').forEach(b=>b.onclick=()=>{const t=b.textContent;tags.has(t)?tags.delete(t):tags.add(t);b.setAttribute('aria-pressed',tags.has(t))});
  $('#rvx').onclick=close;$('#rvs').onclick=()=>{const note=$('#rvt').value.trim();if(!note&&!tags.size)return $('#rvt').focus();
   if(old)Object.assign(old,{note,tags:[...tags]});else box().notes.push({id:'n'+Date.now(),ts:Date.now(),...o,tags:[...tags],note});save();close();bar();toast('حُفظت الملاحظة.');if(S.view==='teacher'&&S.tab==='check')tab()}}
 function text(){const N=box().notes,h=box().heard,bad=sample().filter(w=>h[w.id]==='bad'),ok=sample().filter(w=>h[w.id]==='ok').length;
  return `ملاحظات مراجعة الموقع (${N.length})\n\n`+N.map((n,i)=>`${i+1}. ${n.where}\n   ${n.what}${n.tags.length?'\n   النوع: '+n.tags.join('، '):''}${n.note?'\n   الملاحظة: '+n.note:''}${n.ref?'\n   الملف: '+n.ref:''}`).join('\n\n')+(bad.length||ok?`\n\nتدقيق كلمات الدروس: ${ok} سليمة، ${bad.length} فيها خطأ\n`+bad.map(w=>`- ${w.w} (${w.at}) الصوت: ${w.say}، الصورة: ${w.pic}`).join('\n'):'')}
 function bar(){
  let b=$('#rvbar');if(!on()){b&&b.remove();close();document.body.classList.remove('rvon');return}
  if(!b){b=document.createElement('div');b.id='rvbar';document.body.prepend(b)}document.body.classList.add('rvon');const n=box().notes.length;
  b.innerHTML=`<span><b>وضع المراجعة.</b> اضغط أي كلمة أو صورة أو صوت.</span><button class="btn sm" id="rvc" ${n?'':'disabled'}>انسخ الملاحظات (${ar(n)})</button><button class="btn sm" id="rvo">إنهاء</button>`;
  $('#rvc').onclick=()=>copyAll();$('#rvo').onclick=()=>{box().on=false;save();bar();if(S.view==='teacher'&&S.tab==='check')tab()};document.body.style.setProperty('--rvh',b.offsetHeight+'px')}
 async function copyAll(){const t=text();try{await navigator.clipboard.writeText(t);toast('نُسخت الملاحظات. الصقها في رسالة إلى Claude.')}catch(e){copy(t)}}
 const sample=()=>{const D=P.daily();return D?D.sample().map((w,i)=>Object.assign(w,{id:w.at+'|'+w.w})):[]};
 function tab(){
  const N=box().notes,h=box().heard,W=sample(),lv=S.rvl||0,A=[...new Set(W.map(w=>w.at.split('،')[0]))],L=W.filter(w=>w.at.startsWith(A[lv]));
  $('#tv').innerHTML=`<h2>وضع المراجعة</h2><p>شغّله، ثم تصفّح الموقع. اضغط أي كلمة أو صورة أو صوت، واكتب ملاحظتك. في النهاية انسخ الملاحظات كلها وأرسلها إلى Claude.</p>
   <div class="row"><button class="btn ${box().on?'':'pri'}" id="rvgo">${box().on?'أوقف وضع المراجعة':'شغّل وضع المراجعة'}</button><button class="btn" id="rvca" ${N.length||Object.keys(h).length?'':'disabled'}>انسخ الملاحظات كلها</button></div>
   <p class="small mut">لترى ما يراه الطالب: تبويب «درس اليوم»، ثم «شاهد صفحته» أو «جرّب الدروس بنفسك». الملاحظات محفوظة على هذا الجهاز، ولا يراها الطلاب.</p>
   <h3>ملاحظاتي (${ar(N.length)})</h3>${N.length?`<div class="rvnotes">${N.map(n=>`<div><span><p><b>${esc(n.what)}</b></p><p>${esc([n.tags.join('، '),n.note].filter(Boolean).join(': '))}</p><p class="small mut">${esc(n.where)}</p></span><span class="row"><button class="btn sm" data-ne="${n.id}">عدّل</button><button class="btn sm" data-nd="${n.id}">احذف</button></span></div>`).join('')}</div><button class="btn sm" id="rvclr" style="margin-top:10px">احذف الملاحظات كلها بعد إرسالها</button>`:'<p class="mut">لا ملاحظات بعد.</p>'}
   <h2 style="margin-top:30px">دقّق كلمات الدروس اليومية</h2><p>استمع إلى كل كلمة، وانظر إلى صورتها وتشكيلها ومعناها، ثم احكم.</p><div class="tabs">${A.map((a,i)=>`<button data-rl="${i}" aria-current="${i===lv}">${esc(a)}</button>`).join('')}</div>
   <p class="small mut">دققت ${ar(L.filter(w=>h[w.id]).length)} من ${ar(L.length)}.</p><div class="rvs">${L.map((w,i)=>`<div class="${h[w.id]==='ok'?'good':h[w.id]==='bad'?'badc':''}">${w.pic==='bk'?`<img class="dwp" src="${P.daily().bkImg(w.bk)}" alt="" loading="lazy">`:P.gPic(w.pic,'m',plain(w.w))}<p class="rd" style="font-size:26px"><b>${esc(w.w)}</b></p><p class="rd" style="font-size:18px">${esc(w.mean)}</p><p class="small mut">${esc(w.at.split('،')[1].trim())}</p><div class="row">${sayBtn(w.say)}<button class="btn sm" data-ok="${i}">سليمة</button><button class="btn sm" data-bad="${i}">فيها خطأ</button></div></div>`).join('')}</div>`;
  $('#rvgo').onclick=()=>{box().on=!box().on;save();bar();tab()};$('#rvca').onclick=copyAll;
  $('#rvclr')?.addEventListener('click',()=>{P.modal('<h3>حذف الملاحظات كلها؟</h3><p>انسخها وأرسلها أولًا.</p><button class="btn acc" id="rvy">نعم، احذفها</button>');$('#rvy').onclick=()=>{box().notes=[];save();$('#dlgClose').click();bar();tab()}});
  $$('[data-nd]').forEach(b=>b.onclick=()=>{box().notes=N.filter(n=>n.id!==b.dataset.nd);save();bar();tab()});
  $$('[data-ne]').forEach(b=>b.onclick=e=>{const n=N.find(x=>x.id===b.dataset.ne);form(n,e.clientX,e.clientY,n)});
  $$('[data-rl]').forEach(b=>b.onclick=()=>{S.rvl=+b.dataset.rl;tab()});
  const mark=(i,v)=>{const y=scrollY,w=L[i];h[w.id]=h[w.id]===v?undefined:v;save();tab();scrollTo(0,y)};$$('[data-ok]').forEach(b=>b.onclick=()=>mark(b.dataset.ok,'ok'));$$('[data-bad]').forEach(b=>b.onclick=()=>mark(b.dataset.bad,'bad'));
 }
 return {bar,tab,text};
}
