# اختبارات الحسابات المركزية

تعمل على خادم Firebase محلي بحسابات مصنوعة. كلمات السر فيها للخادم المحلي وحده، ولا تصل إلى المشروع الحقيقي.

```
cd tests/cloud
npm i --no-save firebase firebase-tools
sed "s/ADMIN_UID'/admin-uid-1'/" ../../cloud/firestore.rules > firestore.rules
npx firebase emulators:start --project demo-aqra     # نافذة أولى
node serve.js                                         # نافذة ثانية: الموقع مع الخادم المحلي، 8123
OFF=1 PORT=8124 node serve.js                         # نافذة ثالثة: الموقع دون حسابات
python3 sounds.py && node mkimg.js                    # أصوات وصور مصنوعة
export BASE=http://localhost:8123/ WAV=/tmp/voice.wav
```

| الملف | ما يختبره |
|---|---|
| `sync.js` | طالب على جهازين أحدهما بلا اتصال، ومعلم يغيّر الدرس في اللحظة نفسها: لا يضيع شيء |
| `certificate.js` | من الدرس إلى الشهادة: هاتف الطالب، ثم حاسوب المعلم، ثم الهاتف |
| `samples.js` | عينة الخط والصوت ذهابًا وإيابًا، والعزل بين الحسابات. يكتب `acc.json` |
| `shapes.js` | خربشة، وحرف بشكل موضع آخر: حكم المعلم، ثم كلمات جديدة، ثم المحاولة الثانية |
| `live.js` | الموقع الحي، دون تغيير أي بيانات |
| `real.js` | المشروع الحقيقي بحسابات تجربة. كلمات السر في البيئة وحدها، ولا تُكتب في المستودع |
| `failures.js` ثم `daily.js` | يستعملان `acc.json`: صور رديئة، ورفض الخادم، وضياع الرد، والدرس اليومي |
| `microphone.js` | صمت، وضجيج، وقصر، ومنع |
| `rules.mjs` | صلاحيات Firestore |
| `accounts.js`، `accounts2.mjs`، `move-students.js` | إنشاء الحسابات والدخول والنقل والنسخة الاحتياطية |
| `one-device.js` | دون حسابات: `BASE=http://localhost:8124/ node one-device.js` |

شغّل الاختبارات التي تنشئ حسابات واحدًا بعد آخر: لو أنشأ اختباران طلابًا في اللحظة نفسها أخذا الرموز نفسها.
