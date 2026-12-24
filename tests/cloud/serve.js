const http=require('http'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..');
const cfg=`const CLOUD={live:true,config:{apiKey:'fake',projectId:'demo-aqra',authDomain:'x'},admin:'admin-uid-1',emulator:{auth:'http://127.0.0.1:9099',fs:['127.0.0.1',8080]}};`;
const T={js:'text/javascript',html:'text/html',css:'text/css',mp3:'audio/mpeg',jpg:'image/jpeg',png:'image/png',webmanifest:'application/json'};
http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';if(u==='/cloud-config.js'&&!process.env.OFF){s.writeHead(200,{'content-type':T.js});return s.end(cfg)}
const f=path.join(R,u);if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}).listen(+process.env.PORT||8123);
