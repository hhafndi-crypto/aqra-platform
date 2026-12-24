/* إعداد الحسابات المركزية.
   config: من إعدادات مشروع Firebase (تطبيق الويب). ليس سرًّا؛ الحماية في cloud/firestore.rules.
   admin: رقم مستخدم (UID) المعلم الرئيسي، وهو نفسه المكتوب في القواعد.
   live: false تعني أن الحسابات لا تظهر إلا لمن يفتح الموقع مرة بإضافة ?cloud=1 إلى الرابط (للتجربة). */
const CLOUD={live:false,admin:'2JzGTxgyeTRAiwPKYyE4zLfJuTh2',config:{
 apiKey:'AIzaSyCAQQyTXyMytQy8qOWxu2MgF1VWOPjZpm8',
 authDomain:'learn-arabic-68bfe.firebaseapp.com',
 projectId:'learn-arabic-68bfe',
 storageBucket:'learn-arabic-68bfe.firebasestorage.app',
 messagingSenderId:'525260002738',
 appId:'1:525260002738:web:9b92f3a9885320b40740ab'
}};
