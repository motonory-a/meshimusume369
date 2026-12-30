// Run from repository root with Playwright and CHROMIUM. Serve only this checkout.
const {chromium}=require('playwright'), assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const url='https://local.invalid/index.html';
const zones=['Asia/Tokyo','Pacific/Honolulu'];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  for(const [i,timezoneId] of zones.entries()){
   const p=await b.newPage({viewport:{width:i?393:360,height:800},timezoneId,serviceWorkers:'block',hasTouch:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message.slice(0,150)));
   await p.route('**/*',r=>{
    const u=new URL(r.request().url()), f=path.resolve('.'+u.pathname);
    return u.hostname==='local.invalid' && f.startsWith(process.cwd()+'/') && fs.existsSync(f) && fs.statSync(f).isFile()
      ? r.fulfill({path:f}) : r.abort();
   });
   const offset=i?'-10:00':'+09:00',at=s=>new Date(s+offset);
   const before=at('2026-12-31T23:59:50'),after=at('2027-01-01T00:00:01');
   const current=()=>p.evaluate(()=>[
     document.querySelector('.today-label').firstChild.textContent,
     ...[...document.querySelectorAll('.today-pic,.bpick + h2 + .grid a')].map(el=>el.hash)
   ]);
   await p.clock.install({time:before});
   await p.goto(url);
   const old=await current();
   assert.equal(old[0],'12月31日');
   assert.equal(old.length,4);
   await p.evaluate(()=>{
    window.form=document.getElementById('bpick');
    document.querySelector('#q').value='keep';
   });
   await p.selectOption('#bm','6');
   await p.selectOption('#bd','11');
   await p.clock.fastForward(11000);
   const fresh=await current();
   assert.equal(fresh[0],'1月1日');
   assert.deepEqual(fresh.slice(2,3),old.slice(1,2));
   assert.equal(fresh[1],old[3]);
   assert(await p.evaluate(()=>form===document.getElementById('bpick')&&form.querySelector('#bm').value==='6'&&form.querySelector('#bd').value==='11'&&document.querySelector('#q').value==='keep'));
   await p.reload();
   assert.deepEqual(await current(),fresh);
   for(const name of ['visibilitychange','pageshow','focus']){
    const fire=async date=>{
      await p.clock.setSystemTime(date);
      await p.evaluate(n=>(n==='visibilitychange'?document:window).dispatchEvent(new Event(n)),name);
    };
    await fire(before);
    assert.deepEqual(await current(),old);
    await fire(after);
    assert.deepEqual(await current(),fresh);
    assert.deepEqual(await p.evaluate(()=>[document.querySelector('#bm').value,document.querySelector('#bd').value]),['1','1']);
   }
   await p.evaluate(()=>{window.kept=document.querySelector('.today h1');window.dispatchEvent(new Event('focus'));});
   assert(await p.evaluate(()=>kept===document.querySelector('.today h1')));
   await p.locator('a.today-pic').click();
   await p.waitForFunction(()=>location.hash.startsWith('#/girl/')&&!document.querySelector('.today-label'));
   await p.clock.setSystemTime(at('2027-01-04T09:00:00'));
   assert(await p.evaluate(()=>{const before=document.querySelector('h1');window.dispatchEvent(new Event('pageshow'));return before===document.querySelector('h1')&&!document.querySelector('.today-label');}));
   console.log(timezoneId,'PASS midnight, reload, resume, inputs and detail');
   assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
