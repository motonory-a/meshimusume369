// Run from the repository root. Requires Chromium, Playwright and both historical commits.
// No request routing (it disables the HTTP cache). Do not contact analytics or public hosts.
const {chromium}=require('playwright'), http=require('node:http'), fs=require('node:fs');
const assert=require('node:assert/strict'), {execFileSync}=require('node:child_process');
const path=require('node:path');
const deployed=['9bca096','ed75f4c',null], snapshots=new Map();
let phase,home,hits=[];
for(const hash of deployed.slice(0,2)){
  for(const file of ["app.js","index.html","sw.js"]){
    snapshots.set(hash+file,execFileSync('git',['show',hash+':'+file],{maxBuffer:4e6}));
  }
}
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,home);
  const file=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  const abs=path.resolve(file);
  if(!abs.startsWith(process.cwd()+'/') || !fs.existsSync(abs) || !fs.statSync(abs).isFile()){
    res.writeHead(404);res.end();return;
  }
  const type={js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',webp:'image/webp',png:'image/png'}[file.split('.').pop()];
  if(type==='text/javascript') hits.push(req.url);
  res.writeHead(200,{
    'Content-Type':(type||'application/octet-stream')+(type?.startsWith('text/')?'; charset=utf-8':''),
    'Cache-Control':type==='text/javascript'&&file!=='sw.js'?'public,max-age=604800':'no-store',
    'Content-Security-Policy':"default-src 'self' blob: data: 'unsafe-inline'; connect-src 'self'; form-action 'none'"
  });
  res.end(snapshots.get(deployed[phase]+file)??fs.readFileSync(abs));
});
(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 home='http://127.0.0.1:'+server.address().port+'/';
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE 127.0.0.1']});
 try {
  for(const timezoneId of ['Asia/Tokyo','Pacific/Honolulu']){
   for(const sw of [false,true]){
    const cx=await b.newContext({timezoneId,serviceWorkers:sw?'allow':'block',viewport:{width:360,height:800},hasTouch:true});
    cx.setDefaultTimeout(6500);
    const errors=[];
    const open=async()=>{
      const p=await cx.newPage();
      p.on('pageerror',e=>errors.push(e.message));
      return p;
    };
    const anchor=await open(); // Keep the HTTP cache alive between tabs.
    for(phase of [0,1,2,3,4]){
      if(!sw && phase>2) break;
      if(phase>=3) await cx.setOffline(phase===3);
      hits=[];
      await check();
      console.log(timezoneId,sw?'SW':'HTTP',phase,hits.filter(u=>/app\.js|stage(-core)?\.js|ui\.js/.test(u)));
      assert.deepEqual(errors,[]);
    }
    await cx.close();
    async function check(){
      const p=await open();
      const offset=timezoneId==='Asia/Tokyo'?'+09:00':'-10:00';
      await p.clock.install({time:new Date('2026-12-31T23:59:50'+offset)});
      await p.goto(home);
      if(sw) await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
      const day=()=>p.evaluate(()=>document.querySelector('.today-label').firstChild.textContent);
      assert.equal(await day(),'12月31日');
      await p.clock.fastForward(13000);
      await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
      console.log('today',await day());
      if(!sw||phase>=2)assert.equal(await day(),phase<2?'12月31日':'1月1日');
      await p.close();
    }
   }
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
