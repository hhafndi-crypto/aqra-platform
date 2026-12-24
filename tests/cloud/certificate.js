/* من الدرس إلى الشهادة على جهازين: طالب على هاتف محاكى، ومعلم على حاسوب.
   الأيام محاكاة بساعة المتصفح، والصوت مصنوع: WAV=ملف node tests/cloud/certificate.js */
const L = require('../e2e/lib.js'), C = require('./setup.js');
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await L.launch(process.env.WAV);
  const { s: [s, s2], t } = await C.class(b, L), sid = s.sid;
  const A = await C.enter(b, L, s, { ...L.phone, permissions: ['microphone'] });
  await L.place(A);
  await C.send(A);

  /* المعلم يختار الدرس */
  const T = await L.page(b, L.desk);
  T.setDefaultTimeout(15000);
  await L.login(T, 'teacher', ...t);
  await T.click(`tr [data-open=${sid}]`);
  await T.selectOption('[data-pin] select', 'mad_r');
  await T.fill('[data-pin] [name=why]', 'اختبار');
  await T.click('[data-pin] button:not([type=button])');
  await C.until(async () => (await C.ms(sid)).pin);
  await A.reload();
  await A.waitForFunction(() => document.querySelector('#cchip')?.dataset.s === 'ok');

  const cert = () => A.evaluate(u => {
    const c = MS.core.cert(MS.db().students.find(x => x.id === u), 'mad_r');
    return [c.ready, c.list.filter(x => !x[0]).map(x => x[1]).join('؛ ')];
  }, sid);
  const next = () => A.evaluate(u => MS.core.next(MS.db().students.find(x => x.id === u)), sid);
  const day = async p => { await p.clock.fastForward(864e5); await L.tick(p, 500); };
  const start = async () => { await A.evaluate(() => MS.start()); await L.tick(A); };

  let n = await next();
  L.ok(n.sk === 'mad_r' && n.act === 'lesson', 'وصل اختيار المعلم إلى الهاتف');
  await start();
  await L.play(A, sid);
  await L.tick(A, 600);
  L.ok(!(await cert())[0], 'بعد الدرس: لا شهادة');

  await day(A);
  n = await next();
  L.ok(n.act === 'final' && n.sk === 'mad_r', `في اليوم التالي: التقويم النهائي (${n.act} ${n.sk})`);
  await start();
  await L.play(A, sid);
  await L.tick(A, 600);
  n = await next();
  L.ok(n.act === 'sample', `ثم عينة صوت (${n.act})`);
  await start();
  await A.click('#wrec');
  for (let i = 0; i < 14; i++) { await L.tick(A, 250); await wait(250); }
  await A.click('#wrec');
  for (let i = 0; i < 40 && await A.$('#send[disabled]'); i++) {
    await L.tick(A, 200);
    await A.evaluate(() => { const a = document.querySelector('#wa'); if (a && a.src) a.play().catch(() => {}); });
    await wait(150);
  }
  await A.click('#send');
  await A.waitForFunction(() => /وصل إلى صندوق المعلم/.test(document.querySelector('#item').textContent));
  L.ok(true, 'وصلت العينة إلى الخادم');
  await A.click('#next');
  await L.tick(A);
  await C.send(A);
  L.ok(/تنتظر المراجعة/.test((await cert())[1]), 'لا شهادة قبل المراجعة: ' + (await cert())[1]);

  /* المعلم يعتمد العينة، ثم الشهادة */
  await day(T);
  await T.reload();
  await T.waitForSelector('.tabs');
  await wait(2500);
  await L.tick(T, 500);
  await T.click('[data-t=review]');
  await T.waitForSelector('#wcur audio');
  for (const x of await T.$$('#wcur [data-j][data-v="1"]')) await x.click();
  for (const x of await T.$$('#wcur [data-c][data-v="2"]')) await x.click();
  await T.click('#wcur [data-end=ok]');
  await L.tick(T, 800);
  await T.click('[data-t=class]');
  await L.tick(T, 500);
  const btn = `[data-ms="ok:${sid}:mad_r"]`;
  await T.waitForSelector(btn);
  L.ok(true, 'الشهادة المستحقة ظهرت للمعلم بعد اعتماد العينة');
  await L.shot(T, 'k1-teacher', { fullPage: true });
  await T.evaluate(q => { const e = document.querySelector(q); e.click(); e.click(); }, btn);
  await L.tick(T, 800);
  const certs = async () => (await C.docs('award')).filter(d => d.name.includes('/' + sid + '_') && d.fields.kind.stringValue === 'cert');
  const aw = await C.until(async () => { const x = await certs(); return x.length && x; });
  L.ok(aw && aw.length === 1, 'شهادة واحدة في الخادم مع ضغط مزدوج');

  /* الطالب يراها مرة واحدة */
  const count = p => p.evaluate(() => Object.values(MS.db().awards || {}).filter(a => a.kind === 'cert').length);
  const see = async () => { await A.reload(); await A.waitForSelector('.mscard.ok'); return [await count(A), (await A.$$('.mscard.ok')).length]; };
  let c = await see();
  L.ok(c[0] === 1 && c[1] === 1, 'رأى الطالب شهادته على الهاتف');
  c = await see();
  L.ok(c[0] === 1 && c[1] === 1, 'وبعد إعادة التحميل: واحدة فقط');
  await L.shot(A, 'k2-phone');
  await A.click('.mscard.ok [data-ms]');
  for (let i = 0; i < 20 && !await A.$('#cpdf:not([disabled])'); i++) { await L.tick(A, 500); await wait(200); }
  L.ok(await A.$('#cpdf:not([disabled])'), 'فتح الشهادة على الهاتف');
  /* الطالب تخطّى كتابة اسمه عند الدخول، والأسماء لا تُرفع */
  const alt = () => A.evaluate(() => document.querySelector('#cpv img')?.alt || '');
  L.ok(await A.$('#dlg[open] #cnmi'), 'لا اسم على هذا الهاتف: تطلب الصفحة كتابته');
  await L.shot(A, 'k3-noname');
  await A.fill('#cnmi', 'ليلى');
  await A.click('#cnm button');
  const named = await C.until(async () => { await L.tick(A, 300); return /ليلى/.test(await alt()); });
  L.ok(named, 'وبعد كتابته يظهر على الشهادة');
  await L.shot(A, 'k3-cert', { fullPage: true });
  await A.reload();
  for (let i = 0; i < 20 && !/ليلى/.test(await alt()); i++) { await L.tick(A, 500); await wait(200); }
  L.ok(/ليلى/.test(await alt()) && !await A.$('#dlg[open]'), 'وبعد إعادة التحميل يبقى، ولا يُطلب ثانية');
  L.ok(!JSON.stringify([await C.doc('students/' + sid), await C.docs('award'), await C.docs('rec')]).includes('ليلى'), 'ولم يصل الاسم إلى الخادم');

  const D = await C.enter(b, L, s, L.desk);
  await wait(2500);
  L.ok(await count(D) === 1, 'والشهادة نفسها على جهاز ثانٍ');
  const X = await C.enter(b, L, s2, L.desk);
  await wait(2000);
  L.ok(await count(X) === 0, 'زميله لا يرى شهادته');

  const m = await C.until(async () => { const x = await C.ms(sid); return x.log.some(l => l.act === 'cert') && x; }) || await C.ms(sid);
  L.ok(m.ev.mad_r.some(e => e.t === 'final') && ['cert', 'pin'].every(a => m.log.some(l => l.act === a)), 'سجل الخادم فيه التقويم واختيار المعلم وقرار الشهادة');
  const E = [A, T, D, X].flatMap(p => p.errs).filter(e => !/RPC_ERROR|unavailable/.test(e));
  L.ok(!E.length, 'لا أخطاء برمجية ' + E.join(' | ').slice(0, 300));
  await L.done(b);
})().catch(e => { console.log('فشل ', e.message.slice(0, 500)); process.exit(1); });
