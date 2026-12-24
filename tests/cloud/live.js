/* فحص الموقع الحي بلا تغيير أي بيانات: node tests/cloud/live.js
   يفتح الصفحة، ويدخل بحساب التجربة 101 على الجهاز وحده، ثم يتأكد أن المشروع الحقيقي يرفض من ليس له حساب. */
const L = require('../e2e/lib.js');
const S = process.env.LIVE || 'https://hhafndi-crypto.github.io/aqra-platform/';
const P = 'https://firestore.googleapis.com/v1/projects/learn-arabic-68bfe/databases/(default)/documents/';
(async () => {
  const b = await L.launch();
  const open = async (o, q = '') => {
    const c = await b.newContext({ serviceWorkers: 'block', ...o }), p = await c.newPage();
    p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(S + q);
    await p.waitForSelector('#lf');
    return p;
  };
  const A = await open(L.phone);
  L.ok(await A.evaluate(() => !!(window.CLW && window.MS)), 'الموقع الحي يفتح على مقاس هاتف، وفيه العينات ومحرك الإتقان');
  L.ok(await A.evaluate(() => CLOUD.live === false), 'الحسابات مخفية عن الزوار');
  await A.fill('#lcode', '102');
  await A.fill('#lpin', '2222');
  await A.click('#lf button[type=submit]');
  await A.waitForSelector('.mscard');
  L.ok(true, 'الطالب التجريبي 102 يرى خطوته التالية');
  await L.shot(A, 'live-student');
  await A.evaluate(() => CLW.task({ type: 'hw', q: 'اكتب الكلمة.', words: ['بَحْر'], skill: 'hw_ba', task: 'live', crit: [] }));
  L.ok(await A.$('#wsc'), 'شاشة عينة الخط تفتح');

  const T = await open(L.desk);
  await T.click('[data-lt=teacher]');
  await T.fill('#lpin', '1234');
  await T.click('#lf button[type=submit]');
  await T.waitForSelector('.wdash');
  L.ok(true, 'لوحة المعلم التجريبي تفتح');
  await L.shot(T, 'live-teacher', { fullPage: true });

  const C = await open(L.phone, '?cloud=1');
  await C.fill('#lcode', '999999');
  await C.fill('#lpin', '000000');
  await C.click('#lf button[type=submit]');
  await C.waitForFunction(() => /غير صحيحة|لا يوجد اتصال|تعذّر/.test(document.body.innerText), null, { timeout: 25000 });
  const t = await C.evaluate(() => document.body.innerText);
  L.ok(/غير صحيحة/.test(t), 'مع ‎?cloud=1 يصل الموقع إلى المشروع الحقيقي ويرفض رمزًا غير موجود');
  const R = await Promise.all(['work', 'media', 'award', 'students', 'rec', 'users'].map(n => fetch(P + n).then(r => r.status)));
  L.ok(R.every(x => x === 403), 'من ليس له حساب لا يقرأ شيئًا من المشروع الحقيقي: ' + R.join('، '));
  L.ok(![A, T, C].some(p => p.errs.length), 'لا أخطاء برمجية ' + [A, T, C].flatMap(p => p.errs).join(' | '));
  await L.done(b);
})().catch(e => { console.log('فشل ', e.message.slice(0, 400)); process.exit(1); });
