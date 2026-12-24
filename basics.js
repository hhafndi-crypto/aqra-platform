/* كراسة الأساسيات التفاعلية (من إعداد أ. حاتم).
   الوحدة الأولى هنا، والوحدات ٢ إلى ٦ في basics-units.js. لكل وحدة بطاقاتها، ولكل بطاقة شرح قصير (learn) ودالة (items) تبني أسئلتها، فتتغير الأسئلة عند الإعادة.
   index.html يمرر أدوات المنصة في (P) ويستدعي ما يرجع من هنا. */
function AqraBasics(P){
 const {S,$,$$,esc,words,sayBtn,shuffle,plain}=P;
 const ar=n=>Number(n).toLocaleString('ar-EG',{useGrouping:false});
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const ch=(q,opts,a,x)=>Object.assign({type:'choice',q,opts,a},x);
 const tap=(q,parts,a,x)=>Object.assign({type:'btap',q,parts,a},x);
 const build=(parts,tag)=>({type:'order',q:'رَكِّبِ الْكَلِمَةَ: '+parts.join(''),parts,tag});

 /* كلمة مسجّلة لكل حرف. الظاء وحدها في وسط كلمتها */
 const LET={'ا':['أَرْضٌ','🌍'],'ب':['بَيْتٌ','🏠'],'ت':['تَحْتَ','⬇️'],'ث':['ثَلَاثَةٌ','3️⃣'],'ج':['جَلَسَ','🪑'],'ح':['حَقِيبَةٌ','🎒'],'خ':['خَالِدٌ','👦'],
  'د':['دَرَسَ','📖'],'ذ':['ذَهَبَ','🚶'],'ر':['رَسَمَتْ','🎨'],'ز':['زَيْتٌ','🫒'],'س':['سَمَكَةٌ','🐟'],'ش':['شَجَرَةٌ','🌳'],'ص':['صُورَةٌ','🖼️'],
  'ض':['ضَمَّةٌ','ـُ'],'ط':['طَبِيبٌ','🩺'],'ظ':['نَظِيفٌ','✨'],'ع':['عُمَرُ','👦'],'غ':['غُرْفَةٌ','🛏️'],'ف':['فَتَحَ','🚪'],'ق':['قَلَمٌ','✏️'],
  'ك':['كِتَابٌ','📘'],'ل':['لَعِبَ','⚽'],'م':['مِفْتَاحٌ','🔑'],'ن':['نَافِذَةٌ','🪟'],'ه':['هُنَاكَ','👉'],'و':['وَرْدَةٌ','🌹'],'ي':['يَشْرَبُ','🥤']};
 const NO_START=['ا','ظ'];
 const Q_LET='اسْتَمِعْ إِلَى الْكَلِمَةِ. بِأَيِّ حَرْفٍ تَبْدَأُ؟', Q_HEAR='اسْتَمِعْ، ثُمَّ اخْتَرْ مَا سَمِعْتَ.', Q_PIC='اقْرَأِ الْكَلِمَةَ، ثُمَّ اخْتَرْ صُورَتَهَا.';
 const firstLetter=(l,opts)=>ch(Q_LET,opts,opts.indexOf(l),{say:LET[l][0],why:`«${LET[l][0]}» تَبْدَأُ بِحَرْفِ «${l}».`,tag:'صوت الحرف'});

 /* أصوات الحركات المسجّلة: الصوت وحده، أو كلمة تبدأ به */
 const HAR={'ب':{a:['بَ'],u:['بُ'],i:['بِنْتٌ',1]},'ت':{a:['تَ'],u:['تُحِبُّ',1]},'س':{a:['سَ'],i:['سِ']},'م':{a:['مَ'],u:['مُعَلِّمٌ',1],i:['مِفْتَاحٌ',1]},'ل':{a:['لَ'],u:['لُعْبَةً',1],i:['لِمَاذَا',1]}};
 const HK=['a','u','i'],HM={a:'\u064E',u:'\u064F',i:'\u0650'},HN={a:'الْفَتْحَةُ',u:'الضَّمَّةُ',i:'الْكَسْرَةُ'};
 function haraka(l,want){
  const k=HAR[l][want]?want:pick(Object.keys(HAR[l])),[say,word]=HAR[l][k];
  return ch(word?'اسْتَمِعْ. بِأَيِّ صَوْتٍ تَبْدَأُ الْكَلِمَةُ؟':Q_HEAR,HK.map(x=>l+HM[x]),HK.indexOf(k),{say,why:`الصَّوْتُ هُوَ «${l+HM[k]}»، وَحَرَكَتُهُ ${HN[k]}.`,tag:'الحركات القصيرة'});
 }
 function harakat(){const w=shuffle([...HK,pick(HK),pick(HK)]);return shuffle(Object.keys(HAR)).map((l,i)=>haraka(l,w[i]))}
 /* بطاقات الحركات الثلاث: صورة، ثم الحركة، ثم تركيب */
 function harCard(k,ws,parts){
  const tag=plain(HN[k]),pics=ws.map(w=>w[1]);
  return ()=>[...shuffle(ws).slice(0,2).map(w=>ch(Q_PIC,pics,ws.indexOf(w),{show:w[0],pics:true,why:`هَذِهِ كَلِمَةُ «${w[0]}».`,tag:'قراءة الكلمة'})),
   (l=>ch(`أَيْنَ ${HN[k]}؟`,HK.map(x=>l+HM[x]),HK.indexOf(k),{why:`${HN[k]} هُنَا: «${l+HM[k]}».`,tag}))(pick(['ث','ج','ن','ر'])),
   ...parts.map(p=>build(p,'تركيب الكلمة'))];
 }
 /* قصير أم طويل: أزواج مسجّلة */
 const LONG=[['بَ','بَا'],['نَ','نَا'],['مَ','مَا'],['لَ','لَا']];
 const longQ=p=>{const a=pick([0,1]);return ch(Q_HEAR,p,a,{say:p[a],why:a?`الصَّوْتُ طَوِيلٌ: «${p[1]}».`:`الصَّوْتُ قَصِيرٌ: «${p[0]}».`,tag:'المد والحركة القصيرة'})};
 const madd=(q,parts,a,name)=>tap(q,parts,a,{why:`حَرْفُ الْمَدِّ هُوَ ${name}.`,tag:'حرف المد'});
 const Q_MADD='اخْتَرْ حَرْفَ الْمَدِّ.',Q_TAN='اخْتَرِ الْكَلِمَةَ الَّتِي فِيهَا تَنْوِينٌ.';
 const tanw=(s,a,x)=>tap(Q_TAN,s.split(' '),a,Object.assign({why:`التَّنْوِينُ فِي «${s.split(' ')[a]}».`,tag:'التنوين',text:true},x));

 const UNITS=[{id:'1',doc:'basics1',skill:'phon',t:'الْوَحْدَةُ الْأُولَى: الْحُرُوفُ وَالْحَرَكَاتُ',
  /* أول بطاقة تُسند بحسب مستوى «الحروف والأصوات» */
  start:{1:1,2:4,3:9,4:11},
  cards:[
  {t:'أَقْرَأُ الْحُرُوفَ',goal:'أَقْرَأُ حُرُوفَ الْهِجَاءِ بِصَوْتٍ سَلِيمٍ.',
   learn:{letters:true},
   items:()=>{const L=Object.keys(LET).filter(l=>!NO_START.includes(l));return shuffle(L).slice(0,5).map(l=>firstLetter(l,[l,...shuffle(L.filter(x=>x!==l)).slice(0,3)]))}},
  {t:'الْحَرْفُ يُغَيِّرُ شَكْلَهُ',goal:'أَعْرِفُ شَكْلَ الْحَرْفِ فِي الْكَلِمَةِ.',
   learn:{table:[['الْحَرْفُ','أَوَّلَ الْكَلِمَةِ','وَسَطَهَا','آخِرَهَا'],['ب','بـ','ـبـ','ـب'],['ج','جـ','ـجـ','ـج'],['ع','عـ','ـعـ','ـع']]},
   items:()=>{const F={'ب':['بـ','ـبـ','ـب'],'ج':['جـ','ـجـ','ـج'],'ع':['عـ','ـعـ','ـع']},PL=['أَوَّلِ الْكَلِمَةِ','وَسَطِ الْكَلِمَةِ','آخِرِ الْكَلِمَةِ'],tag='شكل الحرف';
    const pos=shuffle([0,1,2]);
    return [...shuffle(Object.keys(F)).map((l,i)=>ch(`أَيْنَ نَكْتُبُ هَذَا الشَّكْلَ؟`,PL.map(x=>'فِي '+x),pos[i],{show:F[l][pos[i]],why:`«${F[l][pos[i]]}» نَكْتُبُهُ فِي ${PL[pos[i]]}.`,tag})),
     ...shuffle(Object.keys(F)).slice(0,2).map((l,i)=>ch(`اخْتَرْ شَكْلَ الْحَرْفِ «${l}» فِي ${PL[pos[i]]}.`,F[l],pos[i],{why:`الشَّكْلُ الصَّحِيحُ «${F[l][pos[i]]}».`,tag}))]}},
  {t:'أَسْمَعُ الْحَرْفَ',goal:'أُمَيِّزُ الْحَرْفَ الَّذِي أَسْمَعُهُ.',
   items:()=>['بتثن','جحخه','دذرز','سشصض','طظعغ'].map(g=>{const o=[...g];return firstLetter(pick(o.filter(l=>!NO_START.includes(l))),o)})},
  {t:'الْفَتْحَةُ',goal:'أَقْرَأُ الْحَرْفَ مَعَ الْفَتْحَةِ.',
   learn:{big:'ــَـ',syl:['بَ','تَ','ثَ','جَ'],ws:[['جَمَل','🐪'],['قَمَر','🌙'],['جَبَل','⛰️']]},
   items:harCard('a',[['جَمَل','🐪'],['قَمَر','🌙'],['جَبَل','⛰️']],[['جَ','مَ','ل'],['قَ','مَ','ر']])},
  {t:'الضَّمَّةُ',goal:'أَقْرَأُ الْحَرْفَ مَعَ الضَّمَّةِ.',
   learn:{big:'ــُـ',syl:['بُ','تُ','ثُ','جُ'],ws:[['كُتُب','📚'],['قُفْل','🔒'],['بُرْج','🗼']]},
   items:harCard('u',[['كُتُب','📚'],['قُفْل','🔒'],['بُرْج','🗼']],[['كُ','تُ','ب'],['قُ','فْ','ل']])},
  {t:'الْكَسْرَةُ',goal:'أَقْرَأُ الْحَرْفَ مَعَ الْكَسْرَةِ.',
   learn:{big:'ــِـ',syl:['بِ','تِ','ثِ','جِ'],ws:[['عِنَب','🍇'],['حِبْر','🖋️'],['فِكْر','💭']]},
   items:harCard('i',[['عِنَب','🍇'],['حِبْر','🖋️'],['فِكْر','💭']],[['عِ','نَ','ب'],['حِ','بْ','ر']])},
  {t:'أَسْمَعُ الْحَرَكَةَ',goal:'أُمَيِّزُ الْحَرَكَةَ الَّتِي أَسْمَعُهَا.',items:harakat},
  {t:'تَقْوِيمٌ: الْحَرَكَاتُ',test:true,goal:'أَعْرِفُ الْفَتْحَةَ وَالضَّمَّةَ وَالْكَسْرَةَ.',
   items:()=>{const W=[['جَمَل','🐪',4],['كُتُب','📚',5],['عِنَب','🍇',6]],w=pick([0,1,2]);
    return [ch(Q_PIC,W.map(x=>x[1]),w,{show:W[w][0],pics:true,tag:'قراءة الكلمة',card:W[w][2]}),
     tap('اخْتَرِ الْكَلِمَةَ الَّتِي فِيهَا ضَمَّةٌ.',W.map(x=>x[0]),1,{tag:'الضمة',card:5,text:true}),
     {type:'bmark',q:'ضَعِ الضَّمَّةَ عَلَى كُلِّ حَرْفٍ.',letters:['ب','ت','ك'],a:'u',tag:'الضمة',card:5},
     Object.assign(haraka('س',pick(['a','i'])),{card:7})]}},
  {t:'حُرُوفُ الْمَدِّ',goal:'أَمُدُّ الصَّوْتَ مَعَ الْأَلِفِ وَالْوَاوِ وَالْيَاءِ.',
   learn:{table:[['بَ + ا','بُ + و','بِ + ي'],['بَا','بُو','بِي']],ws:[['بَاب','🚪'],['نُور','💡'],['فِيل','🐘']]},
   items:()=>{const o=['بَا','بُو','بِي'],p=['بَ + ا','بُ + و','بِ + ي'],W=[['بَاب','🚪'],['نُور','💡'],['فِيل','🐘']];
    return [...shuffle([0,1,2]).slice(0,2).map(i=>ch('مَاذَا نَقْرَأُ؟',o,i,{show:p[i],why:`${p[i]} = ${o[i]}`,tag:'حرف المد'})),
     (i=>ch(Q_PIC,W.map(x=>x[1]),i,{show:W[i][0],pics:true,why:`هَذِهِ كَلِمَةُ «${W[i][0]}».`,tag:'قراءة الكلمة'}))(pick([0,1,2])),
     build(['نُ','و','ر'],'تركيب الكلمة'),build(['فِ','ي','ل'],'تركيب الكلمة')]}},
  {t:'قَصِيرٌ أَمْ طَوِيلٌ؟',goal:'أُمَيِّزُ الصَّوْتَ الْقَصِيرَ مِنَ الصَّوْتِ الطَّوِيلِ.',
   learn:{table:[['قَصِيرٌ','طَوِيلٌ'],['عَلَم','عَالَم'],['سَمَر','سَامِر'],['بَرَد','بَارِد'],['كَتَب','كَاتِب']]},
   items:()=>[...shuffle(LONG).slice(0,3).map(longQ),
    ...shuffle([['عَلَم','عَالَم'],['سَمَر','سَامِر'],['بَرَد','بَارِد'],['كَتَب','كَاتِب']]).slice(0,1).map(p=>ch('أَيُّ كَلِمَةٍ فِيهَا صَوْتٌ طَوِيلٌ؟',p,1,{why:`فِي «${p[1]}» أَلِفُ مَدٍّ.`,tag:'المد والحركة القصيرة'})),
    ...shuffle([[['كِ','تَ','ا','ب'],2,'الْأَلِفُ'],[['سُ','و','ر'],1,'الْوَاوُ'],[['دِ','ي','ك'],1,'الْيَاءُ']]).slice(0,2).map(x=>madd(Q_MADD,...x))]},
  {t:'التَّنْوِينُ',goal:'أَقْرَأُ الْكَلِمَةَ الْمُنَوَّنَةَ.',
   learn:{table:[['تَنْوِينُ الضَّمِّ','تَنْوِينُ الْفَتْحِ','تَنْوِينُ الْكَسْرِ'],['ــٌ','ــً','ــٍ'],['وَلَدٌ','وَلَدًا','وَلَدٍ']],note:'فِي آخِرِ الْكَلِمَةِ أَسْمَعُ صَوْتَ «نْ».'},
   items:()=>{const N=['تَنْوِينُ الضَّمِّ','تَنْوِينُ الْفَتْحِ','تَنْوِينُ الْكَسْرِ'],V=['وَلَدٌ','وَلَدًا','وَلَدٍ'],K=['كِتَابٌ','كِتَابًا','كِتَابٍ'],k=pick([0,1,2]);
    return [...shuffle([0,1,2]).slice(0,2).map(i=>ch('مَا نَوْعُ التَّنْوِينِ؟',N,i,{show:V[i],why:`«${V[i]}»: ${N[i]}.`,tag:'التنوين'})),
     ch(Q_HEAR,K,k,{say:K[k],why:`الْكَلِمَةُ هِيَ «${K[k]}».`,tag:'التنوين'}),
     build(['قَ','لَ','مٌ'],'التنوين'),build(['قَ','لَ','مً','ا'],'التنوين')]}},
  {t:'أَجِدُ التَّنْوِينَ',goal:'أُمَيِّزُ الْكَلِمَةَ الْمُنَوَّنَةَ.',
   items:()=>shuffle([['هَذَا كِتَابٌ',1],['رَأَيْتُ طَائِرًا',1],['جَلَسْتُ تَحْتَ شَجَرَةٍ',2],['فَتَحَ طَالِبٌ الْبَابَ',1],['عِنْدِي قَلَمٌ',1]]).map(x=>tanw(...x))},
  {t:'تَقْوِيمٌ: الْمَدُّ وَالتَّنْوِينُ',test:true,goal:'أَعْرِفُ حُرُوفَ الْمَدِّ وَالتَّنْوِينَ.',
   items:()=>{const W=[['نُور','💡'],['فِيل','🐘'],['بَاب','🚪']],w=pick([0,1,2]);
    return [ch(Q_PIC,W.map(x=>x[1]),w,{show:W[w][0],pics:true,tag:'قراءة الكلمة',card:9}),
     Object.assign(madd(Q_MADD,['كِ','تَ','ا','ب'],2,''),{card:10}),
     Object.assign(longQ(pick(LONG)),{card:10}),
     tanw(...pick([['قَلَمُ قَلَمٌ',1],['قَلَمٌ قَلَمُ',0]]),{card:12})]}}
 ]}];
 const heard=t=>P.hasAudio(t);
 if(typeof AqraBasicsUnits==='function')UNITS.push(...AqraBasicsUnits({ch,tap,build,shuffle,pick,heard,V:t=>heard(t)?t:undefined,Q_HEAR,Q_PIC}));

 /* ---------- النتائج والإسناد ---------- */
 const unit=id=>UNITS.find(u=>u.id==id)||UNITS[0];
 const res=(s,u)=>((s||{}).basics||{})[u.id]||{};
 const first=(s,u)=>u.start[s.lv[u.skill]]||null;
 function next(s,u){const f=first(s,u),r=res(s,u);if(!f)return null;for(let n=f;n<=u.cards.length;n++)if(!(r[n]||{}).ok)return n;return null}
 /* الوحدة الحالية: أول وحدة مسندة فيها بطاقة لم تُتقن */
 const current=s=>UNITS.find(u=>next(s,u));
 const label=(u,n)=>`بطاقة ${ar(n)}: ${plain(u.cards[n-1].t)}`;

 function start(u,n){
  const c=u.cards[n-1],st=c.test?'c':'p';
  P.newRun({kind:'basics',title:c.t,basics:{u,n},screens:[{it:{type:'blearn',c},stage:'t'},...c.items().map(it=>({it:c.test?Object.assign(it,{full:true}):it,stage:st}))],end:()=>finish(u,n,st)});
 }
 function finish(u,n,st){
  const s=P.stu(S.uid),R=P.run(),sc=R.score[st]||{s:0,m:0};
  /* تقويم من ٤ أسئلة: ٣ صحيحة تكفي عند نسبة 80% */
  const ok=sc.s>=Math.round(sc.m*P.db().settings.mastery/100);
  if(s){
   s.basics=s.basics||{};const b=s.basics[u.id]=s.basics[u.id]||{},o=b[n]||{};
   /* تبقى أفضل نتيجة، وكل محاولة محفوظة في السجل */
   const best=o.mx&&o.sc/o.mx>sc.s/sc.m?o:{sc:sc.s,mx:sc.m};
   b[n]={sc:best.sc,mx:best.mx,ok:ok||!!o.ok,tries:(o.tries||0)+1,ts:P.now()};
   P.addLog(s,{kind:'basics',id:'basics'+u.id+'-'+n,title:`كراسة الأساسيات ${ar(u.id)}، ${label(u,n)}`,s:u.skill,res:ok?'mastered':'retry',sc:sc.s,mx:sc.m,tags:R.tags,mins:Math.max(1,Math.round((P.now()-R.t0)/6e4))});
  }
  const back=[...new Set(R.answers.map((a,i)=>a.ok===true?0:R.screens[i+1].it.card).filter(Boolean))];
  R.screens.push({it:{type:'bdone',u,n,sc,ok,back},stage:'done'});R.i=R.screens.length-1;R.end=()=>P.go('basics',{arg:u.id});P.render();
 }

 /* ---------- شاشات البطاقة ---------- */
 const T={
  blearn(box,it){
   const c=it.c,L=c.learn||{};
   const say=t=>P.hasAudio(t)?sayBtn(t,'').replace('<button','<button aria-label="استمع"'):'';
   const cell=x=>plain(x).replace(/ـ/g,'').length>2&&!x.includes('+')?words(x):esc(x); /* الحروف والأشكال وحدها لا تُنطق */
   box.innerHTML=`<p class="rd bx-goal"><b>هَدَفِي:</b> ${words(c.goal)}</p>
   ${L.chars?`<div class="bx-row">${L.chars.split(' ').map(x=>`<div class="bx-t"><span class="rd">${P.hasAudio(x)?words(x):esc(x)}</span></div>`).join('')}</div>`:''}
   ${L.big?`<div class="big">${esc(L.big)}</div>`:''}
   ${L.syl?`<div class="bx-row">${L.syl.map(x=>`<div class="bx-t"><span class="rd">${esc(x)}</span>${say(x)}</div>`).join('')}</div>`:''}
   ${L.table?`<table class="bx-tab">${L.table.map((r,i)=>`<tr>${r.map(x=>i?`<td class="rd">${cell(x)}</td>`:`<th class="rd">${esc(x)}</th>`).join('')}</tr>`).join('')}</table>`:''}
   ${L.ws?`<div class="bx-row">${L.ws.map(([w,p])=>`<div class="bx-t"><i>${p}</i><span class="rd">${words(w)}</span></div>`).join('')}</div>`:''}
   ${L.ex?L.ex.map(x=>`<p class="rd bx-ex">${words(x)} ${say(x)}</p>`).join(''):''}
   ${L.letters?`<p class="rd" style="font-size:20px">الْمَسِ الْحَرْفَ، وَاسْتَمِعْ إِلَى الْحَرْفِ، ثُمَّ إِلَى كَلِمَةٍ فِيهَا هَذَا الْحَرْفُ.</p><div id="bxw" class="rd bx-word" aria-live="polite"></div><div class="bx-let">${Object.keys(LET).map(l=>`<button class="opt rd" data-l="${l}">${l}</button>`).join('')}</div>`:''}
   ${L.note?`<p class="rd" style="font-size:22px">${words(L.note)}</p>`:''}
   ${c.test?`<p class="rd" style="font-size:22px">أَجِبْ عَنِ الْأَسْئِلَةِ. تَرَى نَتِيجَتَكَ فِي النِّهَايَةِ.</p>`:''}`+P.nextBtn('أَبْدَأُ');
   $$('[data-l]').forEach(b=>b.onclick=()=>{const [w,p]=LET[b.dataset.l];$$('[data-l]').forEach(x=>x.classList.toggle('sel',x===b));$('#bxw').textContent=p+' '+w;P.speak(b.dataset.l).then(()=>{if(b.isConnected&&b.classList.contains('sel'))P.speak(w)})});
   P.bindNext();
  },
  /* لمس حرف أو كلمة في مكانها */
  btap(box,it,stage,m){
   box.innerHTML=`<p class="rd" style="font-size:calc(22px * var(--fs))">${P.qLine(it.q)}</p>${it.text?'':`<div class="big">${esc(it.parts.join(''))}</div>`}
   <div class="bx-tap">${it.parts.map((p,i)=>`<button class="opt rd" data-i="${i}">${esc(p)}</button>`).join('')}</div>
   ${m=='check'?'<div class="row" style="margin-top:10px"><button class="idk" id="idk">لا أعرف</button></div>':''}<div id="fb"></div>`;
   let done=false;
   $$('.bx-tap .opt').forEach(b=>b.onclick=()=>{if(done)return;done=true;const i=+b.dataset.i,ok=i===it.a;P.record(stage,ok,it,it.parts[i]);
    if(m=='check'){b.classList.add('sel');setTimeout(P.advance,350);return}
    b.classList.add(ok?'right':'wrong');if(!ok)$(`.bx-tap [data-i="${it.a}"]`).classList.add('right');feedback(ok,it)});
   idk(stage,it,()=>done,()=>done=true);
  },
  /* وضع الحركة على الحروف */
  bmark(box,it,stage,m){
   const put=it.letters.map(()=>null);let cur=null;
   box.innerHTML=`<p class="rd" style="font-size:calc(22px * var(--fs))">${P.qLine(it.q)}</p><p class="small mut">اخْتَرِ الْحَرَكَةَ، ثُمَّ الْمَسِ الْحَرْفَ.</p>
   <div class="bx-tap" id="bxm">${HK.map(k=>`<button class="opt rd" data-m="${k}" aria-pressed="false" aria-label="${plain(HN[k])}">ـ${HM[k]}</button>`).join('')}</div>
   <div class="bx-tap" id="bxl" style="margin-top:14px">${it.letters.map((l,i)=>`<button class="opt rd" data-i="${i}">${l}</button>`).join('')}</div>
   <div class="row" style="margin-top:12px"><button class="btn pri" id="chk" disabled>${m=='check'?'التالي':'تحقق'}</button>${m=='check'?'<button class="idk" id="idk">لا أعرف</button>':''}</div><div id="fb"></div>`;
   let done=false;
   $$('#bxm .opt').forEach(b=>b.onclick=()=>{cur=b.dataset.m;$$('#bxm .opt').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-pressed',x===b)})});
   $$('#bxl .opt').forEach(b=>b.onclick=()=>{if(done)return;if(!cur)return P.toast('اختر الحركة أولًا.');const i=+b.dataset.i;put[i]=cur;b.textContent=it.letters[i]+HM[cur];$('#chk').disabled=put.includes(null)});
   $('#chk').onclick=()=>{if(done)return;done=true;const ok=put.every(k=>k===it.a);P.record(stage,ok,it,put.map((k,i)=>it.letters[i]+HM[k]).join(' '));if(m=='check')return P.advance();$('#chk').disabled=true;feedback(ok,it)};
   idk(stage,it,()=>done,()=>done=true);
  },
  /* جواب مكتوب: يُقبل إذا ظهرت فيه الكلمة المطلوبة */
  btype(box,it,stage,m){
   box.innerHTML=`<div class="rd" style="text-align:center;font-size:calc(26px * var(--fs))">${words(it.show)}</div>${it.say?`<div class="row" style="justify-content:center">${sayBtn(it.say)}</div>`:''}
   <p class="rd" style="font-size:calc(22px * var(--fs))">${P.qLine(it.q)}</p><div><input id="dt" type="text" class="rd" dir="rtl" autocomplete="off" spellcheck="false" aria-label="جوابي" style="font-size:calc(26px * var(--fs))">${P.kbHtml()}</div>
   <div class="row" style="margin-top:10px"><button class="btn pri" id="chk">تحقق</button></div><div id="fb"></div>`;
   const f=$('#dt');P.bindKb(f);
   $('#chk').onclick=()=>{const g=f.value.trim();if(!g)return f.focus();const t=plain(g).replace(/[أإآ]/g,'ا'),ok=it.keys.some(k=>t.includes(k));P.record(stage,ok,it,g);$('#chk').disabled=f.disabled=true;feedback(ok,it)};
  },
  bdone(box,it){
   const {u,n,sc,ok,back}=it,nx=n<u.cards.length?n+1:null;
   box.innerHTML=`<h2 class="rd">${ok?'⭐ أَتْقَنْتُ':'🔁 أُعِيدُ'}</h2><p class="rd" style="font-size:24px">أَصَبْتُ ${ar(sc.s)} مِنْ ${ar(sc.m)}.</p>
   ${back.length?`<p class="rd" style="font-size:21px">أُرَاجِعُ:</p><div class="row">${back.map(k=>`<button class="btn" data-bx="${k}">${esc(label(u,k))}</button>`).join('')}</div>`:''}
   <div class="row" style="margin-top:16px">${ok&&nx?`<button class="btn pri" data-bx="${nx}">الْبِطَاقَةُ التَّالِيَةُ</button>`:''}<button class="btn ${ok?'':'pri'}" data-bx="${n}">أُعِيدُ الْبِطَاقَةَ</button><button class="btn" id="next">كُلُّ الْبِطَاقَاتِ</button></div>`;
   if(ok)P.celebrate();
   $$('[data-bx]').forEach(b=>b.onclick=()=>start(u,+b.dataset.bx));P.bindNext();
  }
 };
 function feedback(ok,it){$('#fb').innerHTML=`<div class="fb ${ok?'ok':'bad'}">${ok?'<b>أَحْسَنْتَ!</b>':`<b>لَيْسَ بَعْدُ.</b> <span class="rd" style="font-size:20px">${esc(it.why||'')}</span>`}</div>`+P.nextBtn();if(ok)P.celebrate();P.bindNext()}
 function idk(stage,it,isDone,set){$('#idk')?.addEventListener('click',()=>{if(isDone())return;set();P.record(stage,'idk',it,'لا أعرف');P.advance()})}

 /* ---------- صفحة الوحدة، وبطاقة صفحة الطالب، وتقرير المعلم ---------- */
 function view(){
  const s=P.stu(S.uid);if(!s)return P.go('login');const u=unit(S.arg),r=res(s,u),nx=next(s,u);
  $('#app').innerHTML=`<div class="row" style="justify-content:space-between"><button class="btn sm" id="back">← رجوع</button><span class="pill">⭐ ${ar(Object.values(r).filter(x=>x.ok).length)} مِنْ ${ar(u.cards.length)}</span></div>
  <h1 class="rd" style="font-size:30px">كُرَّاسَةُ الْأَسَاسِيَّاتِ</h1><div class="bx-units">${UNITS.map(x=>`<button class="btn sm" data-bxu="${x.id}" aria-current="${x===u}">الوحدة ${ar(x.id)}</button>`).join('')}</div><p class="rd" style="font-size:22px">${esc(u.t)}</p>
  <div class="bx-cards">${u.cards.map((c,i)=>{const n=i+1,x=r[n];return `<button class="card bx-c ${n===nx?'on':''}" data-bx="${n}"><span class="bx-n">${x?(x.ok?'⭐':'🔁'):ar(n)}</span><span class="rd">${esc(c.t)}</span>${x?`<span class="small">${ar(x.sc)} مِنْ ${ar(x.mx)}</span>`:n===nx?'<span class="pill">أَبْدَأُ هُنَا</span>':''}</button>`}).join('')}</div>`;
  $('#back').onclick=()=>P.go('home');bind();$$('[data-bx]').forEach(b=>b.onclick=()=>start(u,+b.dataset.bx));
 }
 function home(s){
  const u=current(s),last=UNITS.filter(x=>Object.keys(res(s,x)).length).pop();if(!u&&!last)return '';
  const v=u||last,nx=u&&next(s,u),n=Object.values(res(s,v)).filter(x=>x.ok).length;
  return `<div class="card" style="margin-top:18px"><h2 style="margin-top:0">📒 كُرَّاسَةُ الْأَسَاسِيَّاتِ</h2><p class="rd" style="font-size:22px">${nx?'بِطَاقَتِي الْآنَ: '+esc(v.cards[nx-1].t):'أَنْهَيْتَ بِطَاقَاتِكَ. أَحْسَنْتَ!'}</p><div class="row">${nx?`<button class="btn pri" data-bxs="${v.id}:${nx}">ابدأ</button>`:''}<button class="btn" data-bxu="${v.id}">كل البطاقات</button><span class="pill">الوحدة ${ar(v.id)} · ⭐ ${ar(n)} مِنْ ${ar(v.cards.length)}</span></div></div>`;
 }
 function bind(){
  $$('[data-bxs]').forEach(b=>b.onclick=()=>{const [u,n]=b.dataset.bxs.split(':');start(unit(u),+n)});
  $$('[data-bxu]').forEach(b=>b.onclick=()=>P.go('basics',{arg:b.dataset.bxu}));
 }
 function teacher(s){
  const u=current(s),nx=u&&next(s,u),D=UNITS.filter(x=>Object.keys(res(s,x)).length);
  return `<div class="card" style="margin-top:14px"><h3>كراسة الأساسيات</h3><p class="small">${nx?`البطاقة المسندة إليه الآن (بحسب مستواه في «${esc(P.skill(u.skill))}»): <b>الوحدة ${ar(u.id)}، ${esc(label(u,nx))}</b>`:D.length?'أنهى البطاقات المسندة إليه.':'لا تُسند إليه، فمستوياته أعلى منها.'}</p>
   ${D.map(x=>{const r=res(s,x);return `<h4>${esc(plain(x.t))}</h4><div class="scroll"><table class="stack"><thead><tr><th>البطاقة</th><th>أفضل نتيجة</th><th>المحاولات</th><th>الحالة</th></tr></thead><tbody>${Object.keys(r).map(n=>`<tr><td>${esc(label(x,n))}</td><td>${r[n].sc}/${r[n].mx}</td><td>${r[n].tries}</td><td><span class="pill ${r[n].ok?'ok':'bad'}">${r[n].ok?'أتقن':'يعيد'}</span></td></tr>`).join('')}</tbody></table></div>`}).join('')||'<p class="small mut">لم يبدأ بعد.</p>'}</div>`;
 }
 function print(s){
  return UNITS.filter(u=>Object.keys(res(s,u)).length).map(u=>`<h2>كُرَّاسَةُ الْأَسَاسِيَّاتِ: ${esc(u.t)}</h2><p>${Object.entries(res(s,u)).map(([n,x])=>`${x.ok?'⭐':'🔁'} ${esc(label(u,n))} (${x.sc}/${x.mx})`).join(' · ')}</p>`).join('');
 }
 const docButton=id=>{const u=UNITS.find(x=>x.doc===id);return u&&S.role==='student'?`<button class="btn sm pri" data-bxu="${u.id}">تَدَرَّبْ عَلَى الشَّاشَةِ</button>`:''};

 document.head.insertAdjacentHTML('beforeend',`<style>
 .bx-goal{font-size:calc(21px * var(--fs))}
 .bx-row,.bx-tap{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:12px 0}
 .bx-t{display:grid;justify-items:center;gap:6px;min-width:84px;font-size:calc(34px * var(--fs))}.bx-t i{font-style:normal;font-size:44px}
 .bx-tap .opt{flex:0 1 auto;min-width:76px;font-size:calc(34px * var(--fs));line-height:1.9;text-align:center}
 .bx-tab{width:100%;text-align:center;margin:12px 0}.bx-tab th,.bx-tab td{text-align:center;padding:8px 4px}.bx-tab td{font-size:calc(30px * var(--fs));line-height:1.9}.bx-tab th{font-size:calc(19px * var(--fs))}
 .bx-ex{font-size:calc(28px * var(--fs));margin:.2em 0;text-align:center}
 .bx-units{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.bx-units [aria-current=true]{background:var(--pri);color:#fff}
 .bx-let{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.bx-let .opt{padding:4px 0;font-size:calc(28px * var(--fs));text-align:center;min-width:0}
 .bx-word{min-height:2.2em;text-align:center;font-size:calc(34px * var(--fs))}
 .bx-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-top:14px}
 .bx-c{font:inherit;color:inherit;cursor:pointer;display:grid;justify-items:center;align-content:start;gap:6px;text-align:center;min-height:130px}.bx-c .rd{font-size:20px;line-height:1.7}
 .bx-c.on{border:3px solid var(--pri)}.bx-n{font-size:30px;font-weight:700}
 </style>`);
 return {items:T,view,home,bind,teacher,print,docButton,UNITS,start};
}
