/* الشهادة: خمس حالات رفض، ثم حالة تستحقها، ثم ملف PDF.
   الوقت محاكى بالأيام، وصوت الميكروفون مصنوع: WAV=ملف node tests/e2e/certificate.js */
const L = require('./lib.js'), fs = require('fs');
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await L.launch(process.env.WAV), p = await L.page(b, L.desk);
  await p.goto(await L.up());
  /* طالبة اختبار باسم فيه «عبد الرحمن» لنفحص اتصال الحروف واتجاهها */
  await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('aqra_v1')), x = d.students.find(s => s.id === 's104');
    Object.assign(x, { name: 'ليلى عبد الرحمن (اختبار)', place: { ts: Date.now(), profile: 'طالبة اختبار', reason: '', sec: {} } });
    Object.keys(x.lv).forEach(k => x.lv[k] = 4);
    localStorage.setItem('aqra_v1', JSON.stringify(d));
  });
  const cert = id => p.evaluate(id => { const s = MS.db().students.find(x => x.id === 's104'), c = MS.core.cert(s, id); return { ready: c.ready, miss: c.list.filter(x => !x[0]).map(x => x[1]) }; }, id);
  const next = () => p.evaluate(() => MS.core.next(MS.db().students.find(x => x.id === 's104')));
  const pin = sk => p.evaluate(sk => { MS.core.M(MS.db().students.find(x => x.id === 's104')).pin = { sk, why: 'اختبار', ts: Date.now() }; }, sk);
  const start = async () => { await p.evaluate(() => MS.start()); await L.tick(p); };
  const day = async n => { await p.clock.fastForward(n * 864e5); await L.tick(p, 500); };
  const awards = async () => p.evaluate(() => Object.values(MS.db().awards || {}).filter(a => a.sid === 's104'));

  await L.login(p, 'student', '104', '4444');
  await L.tick(p);
  /* 1 */
  await pin('mad_r');
  await start();
  await L.play(p, 's104');
  let c = await cert('mad_r');
  L.ok(!c.ready, 'رفض 1، أنهى أنشطة الدرس كلها دون تقويم مستقل: ' + c.miss.join('؛ '));

  await day(1);
  let n = await next();
  L.ok(n.act === 'final' && n.sk === 'mad_r', 'في يوم آخر يبدأ التقويم النهائي');
  const seen = await p.evaluate(() => Object.keys(MS.db().students.find(x => x.id === 's104').ms.used));
  await start();
  L.ok(!await p.$('#hlp'), 'لا تلميح في التقويم النهائي');
  const F = await L.play(p, 's104');
  L.ok(F.length === 6 && F.every(x => !seen.includes(x.id)), 'ستة بنود لم يرها الطالب من قبل');
  await L.shot(p, 'c1-final');

  /* 2 */
  c = await cert('mad_r');
  n = await next();
  L.ok(!c.ready && n.act === 'sample', 'نجح في التقويم، والناقص: ' + c.miss.join() + '. الخطوة التالية: عينة');
  await start();
  await p.click('#wrec');
  for (let i = 0; i < 16; i++) { await L.tick(p, 250); await wait(250); }
  await p.click('#wrec');
  for (let i = 0; i < 40 && await p.$('#send[disabled]'); i++) {
    await L.tick(p, 200);
    await p.evaluate(() => { const a = document.querySelector('#wa'); if (a && a.src) a.play().catch(() => {}); });
    await wait(150);
  }
  await L.shot(p, 'c2-sample');
  await p.click('#send');
  for (let i = 0; i < 12; i++) { await L.tick(p, 300); await wait(100); }
  if (await p.$('#next')) await p.click('#next');
  await L.tick(p);
  const w = (await L.db(p)).works.filter(x => x.sid === 's104');
  L.ok(w.length === 1 && w[0].skill === 'rd_mad' && !w[0].helped, 'حُفظت العينة، دون سماع قبل القراءة: ' + (w[0] ? w[0].words.join('، ') : ''));
  c = await cert('mad_r');
  L.ok(!c.ready && /تنتظر المراجعة/.test(c.miss.join()), 'رفض 2، عينة تنتظر المراجعة: ' + c.miss.join());

  /* 3 */
  const set = o => p.evaluate(o => { Object.assign(MS.db().works.filter(x => x.sid === 's104').at(-1), o); }, o);
  await set({ st: 'ok', helped: true });
  c = await cert('mad_r');
  L.ok(!c.ready, 'رفض 3، سمع الكلمات قبل القراءة: ' + c.miss.join());
  await set({ st: 'sent', helped: false });

  /* 5 */
  c = await cert('mad_h');
  L.ok(!c.ready, 'رفض 5، النجاح في «قراءة حرف المد» لا يمنح شهادة «تمييز المد سمعًا»: ' + c.miss.join('؛ '));

  /* 4 */
  L.block.add('.mp3');
  await pin('mad_h');
  await start();
  for (let i = 0; i < 20; i++) {
    await L.tick(p, 1000);
    await wait(60);
    if (await p.$('.drun.ms #item #next') && !await p.$('#chk')) await p.click('#next');
  }
  c = await cert('mad_h');
  const e4 = await p.evaluate(() => (MS.db().students.find(x => x.id === 's104').ms.ev.mad_h || []).at(-1));
  const st4 = await p.evaluate(() => MS.core.status(MS.db().students.find(x => x.id === 's104'), 'mad_h').st);
  L.ok(!c.ready && st4 !== 'need', 'رفض 4، صوت معطل: لا شهادة ولا خطأ محسوب. الحالة ' + st4 + '، والدليل ' + JSON.stringify(e4 && { s: e4.s, m: e4.m, tech: e4.tech }));
  await L.shot(p, 'c3-broken');
  L.block.clear();
  await p.evaluate(() => localStorage.setItem('aqra_ms_s104', 'null'));
  if (await p.$('#mh')) await p.click('#mh');

  /* المعلم يراجع ثم يعتمد */
  await L.out(p);
  await L.login(p, 'teacher', null, '1234');
  await L.tick(p);
  await p.click('[data-t=settings]');
  await p.fill('#msT', 'أ. معلم الاختبار');
  await p.fill('#msS', 'مدرسة الاختبار');
  await p.click('[data-ms=sign]');
  await p.click('[data-t=review]');
  await L.tick(p, 600);
  await p.evaluate(() => { const x = [...document.querySelectorAll('.wq [data-q]')].find(b => b.textContent.includes('عبد الرحمن')); if (x) x.click(); });
  await L.tick(p, 500);
  for (const x of await p.$$('#wcur [data-j][data-v="1"]')) await x.click();
  for (const x of await p.$$('#wcur [data-c][data-v="2"]')) await x.click();
  await L.shot(p, 'c4-review');
  await p.click('#wcur [data-end=ok]');
  await L.tick(p, 600);
  await p.click('[data-t=class]');
  await L.tick(p, 400);
  await L.shot(p, 'c5-class', { fullPage: true });
  L.ok(/شهادات تنتظر اعتمادك/.test(await p.innerText('#tv')), 'لوحة المعلم تعرض الشهادات المستحقة');
  await p.click('[data-ms="ok:s104:mad_r"]');
  await L.tick(p, 800);
  const aw = await awards();
  L.ok(aw.length === 1 && aw[0].skill === 'mad_r', 'صدرت شهادة واحدة: ' + (aw[0] ? aw[0].title + '، ورقم دليلها ' + aw[0].ev : ''));
  await p.click('[data-open=s104]');
  await L.tick(p, 500);
  await L.shot(p, 'c6-teacher-student', { fullPage: true });
  console.log((await p.innerText('.mst6 dl')).replace(/\n+/g, '\n   '));
  await L.out(p);

  await L.login(p, 'student', '104', '4444');
  await L.tick(p, 500);
  L.ok(await p.$('.mscard.ok'), 'الطالب يرى أنه نال شهادة');
  await L.shot(p, 'c7-home');
  await p.click('.mscard.ok [data-ms]');
  await L.tick(p, 5000);
  await p.waitForSelector('#cpdf:not([disabled])');
  await L.shot(p, 'c8-cert', { fullPage: true });
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#cpdf')]);
  await d.saveAs('/tmp/cert.pdf');
  L.ok(fs.statSync('/tmp/cert.pdf').size > 2e4, 'نُزّل الملف: ' + d.suggestedFilename() + '، ' + Math.round(fs.statSync('/tmp/cert.pdf').size / 1024) + ' ك.ب');
  await p.reload();
  await L.tick(p, 1500);
  L.ok((await awards()).length === 1, 'بعد إعادة التحميل: شهادة واحدة');
  L.ok(!p.errs.length, 'لا أخطاء برمجية ' + p.errs.join(' | '));
  await L.done(b);
})().catch(e => { console.error(e); process.exit(1); });
