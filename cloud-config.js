/* إعداد الحسابات المركزية.
   config: من إعدادات مشروع Firebase (تطبيق الويب). ليس سرًّا؛ الحماية في cloud/firestore.rules.
   admin: رقم مستخدم (UID) المعلم الرئيسي، وهو نفسه المكتوب في القواعد.
   live: false تعني أن الحسابات لا تظهر إلا لمن يفتح الموقع مرة بإضافة ?cloud=1 إلى الرابط (للتجربة). */
const CLOUD={live:false,config:null,admin:''};
