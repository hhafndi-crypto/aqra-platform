const { chromium } = require('playwright');
const PRJ = 'demo-aqra', AU = 'http://127.0.0.1:9099';
const J = (u, o = {}) => fetch(u, { ...o, headers: { 'content-type': 'application/json', authorization: 'Bearer owner' } }).then(r => r.json());
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  await J(`${AU}/identitytoolkit.googleapis.com/v1/projects/${PRJ}/accounts`, { method: 'POST', body: JSON.stringify({ localId: 'admin-uid-1', email: 'main@school.example', password: 'main-pass-1' }) });
  const b = await chromium.launch();
  const mk = async () => {
    const p = await (await b.newContext({ serviceWorkers: 'block' })).newPage();
    p.setDefaultTimeout(10000);
    p.on('pageerror', e => ok(false, 'page error ' + e.message));
    await p.goto('http://localhost:8123/');
    return p;
  };
  const login = async (p, tab, code, pin) => {
    await p.click(`[data-lt=${tab}]`); await p.fill('#lcode', code); await p.fill('#lpin', pin); await p.click('#lf button[type=submit]');
  };
  const T = await mk();
  const code = (process.env.CUT ? 'c' : 'm') + Date.now() % 1e6;
  // طالب محفوظ على هذا الجهاز وله تقدّم سابق
  await T.evaluate(code => {
    const d = JSON.parse(localStorage.getItem('aqra_v1')), s = JSON.parse(JSON.stringify(d.students.find(x => x.code === '102')));
    const old = s.id; s.id = 's' + code; s.code = code; s.name = 'منقول تجريبي'; s.cls = 'نقل'; s.last = Date.now();
    d.students.push(s);
    d.log.push(...d.log.filter(l => l.sid === old).map(l => ({ ...l, sid: s.id })));
    localStorage.setItem('aqra_v1', JSON.stringify(d));
  }, code);
  await T.reload();
  await login(T, 'teacher', 'main@school.example', 'main-pass-1');
  await T.waitForSelector('#cbf', { state: 'attached' });
  await T.click('summary:has-text("إضافة طلاب")');
  ok(await T.$('#cmv'), 'move button offered');
  let cut = process.env.CUT;
  await T.route(/8080\/.*:commit/, r => cut && /documents\/rec\//.test(r.request().postData() || '') ? r.abort() : r.continue());
  await T.check('#cok'); await T.click('#cmv'); await T.waitForSelector('#bcp');
  const row = await T.$eval('#dlg tbody tr', r => [...r.children].map(c => c.textContent));
  ok(row[0] === 'منقول تجريبي' && row[2] === code, 'account created with same code');
  if (cut) {
    ok(/التقدّم السابق/.test(await T.textContent('#dlg')), 'told that transfer is incomplete');
    cut = ''; await T.click('#dlgClose'); await T.reload(); await T.waitForSelector('#cref'); await T.click('#cref'); await T.waitForTimeout(2500);
  } else await T.click('#dlgClose');
  const S = await mk();
  await login(S, 'student', code, row[3]);
  await S.waitForSelector('#dstart', { state: 'attached' });
  ok(true, 'moved student opens at home with earlier progress on a new device');
  const rec = JSON.stringify(await J(`http://127.0.0.1:8080/v1/projects/${PRJ}/databases/(default)/documents/rec`));
  ok(rec.includes('s' + code + '_'), 'earlier activity on server');
  ok(!rec.includes('منقول'), 'name not on server');
  await b.close();
})().catch(e => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
