const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
const {appFile,artifact}=require('./support/paths.cjs');
const {prepareCatalog}=require('./support/stock-catalog.cjs');

const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
const ready=p=>p.waitForFunction(()=>cleanPreview?.job===app.job&&app.layout?.length);
const prepared=p=>p.waitForFunction(()=>!!quickShuffle.ready,null,{timeout:30000});
async function run(){
 const {files,originals}=await prepareCatalog();
 const ai=process.argv.includes('--ai');
 const large=process.argv.includes('--large');
 const name=ai?'shuffle-ai':large?'shuffle-large':'shuffle';
 const browser=await chromium.launch({channel:process.env.MOSAUMIO_BROWSER||'chrome'});
 const report={sources:['stock/pexels-credits.json','stock/credits.json'],ai,runs:[]};
 try{
  for(const count of ai?[20]:large?[100]:[10,20,30,50]){
   const page=await browser.newPage({viewport:{width:1440,height:900}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://**/*',r=>r.abort());
   await page.goto(pathToFileURL(ai?resolve('Mosaumio-offline.html'):appFile).href);
   await page.click('#closeReleaseNotes');
   assert.equal(await page.locator('#quickShuffle').count(),1,'Missing prototype switch');
   assert.equal(await page.isChecked('#quickShuffle'),false);
   await page.fill('#maxPhotos',String(count));
   await page.click('[data-settings-group="size"] summary');
   await page.selectOption('#resolution','1200');
   await page.setInputFiles('#files',files.concat(originals).slice(0,count));
   await ready(page);
   if(ai){
    await page.click('[data-settings-group="analysis"] summary');
    await page.click('#loadAI');
    await page.waitForFunction(()=>!app.loading&&!app.aiLoading&&cleanPreview?.job===app.job,null,{timeout:240000});
    assert.ok(await page.evaluate(()=>app.aiObject&&app.aiFace&&app.photos.some(p=>p.regionsAuto.some(r=>r.kind==='face'))));
   }
   // Use identical starting seeds and random offsets. No polling interval
   // or Playwright locator overhead enters the click-to-canvas measurement.
   await page.evaluate(()=>{
    window.measureClick=()=>new Promise(resolve=>{
     const observer=new MutationObserver(()=>{
      if(cleanPreview?.job!==app.job)return;
      observer.disconnect();
      const elapsed=performance.now()-start;
      requestAnimationFrame(()=>resolve({elapsed,frame:performance.now()-start}));
     });
     observer.observe($('status'),{childList:true,subtree:true,characterData:true});
     const start=performance.now();
     $('shuffle').click();
    });
    window.metrics=()=>{
     const s=readSettings(),{w,h}=targetSize(s);
     const ref=sharedBlendEdge(app.layout,w,h,24);
     let crop=0,uncovered=0;
     for(const tile of app.layout){
      const b=tileBounds(tile,w,h,24,ref,ref);
      const {dx,dy,w:pw,h:ph,core:c}=planPlacement(tile.p,b,s);
      const area=Math.max(0,Math.min(dx+pw,c.x+c.w)-Math.max(dx,c.x))*Math.max(0,Math.min(dy+ph,c.y+c.h)-Math.max(dy,c.y));
      crop+=(1-area/(pw*ph))/app.layout.length;
      uncovered+=(c.w*c.h-area)/(w*h);
     }
     return {crop,uncovered,clipped:cleanPreview.image.protectionReport.clipped,
      ids:app.layout.map(t=>t.p.id).sort(),seed:s.seed};
    };
   });
   const samples=[];
   for(let i=0;i<5;i++){
    await page.evaluate(i=>{
     Math.random=()=>.013579+i*.091;
     app.seed=81000+i;
     app.arrangement=null;
     if($('quickShuffle').checked)$('quickShuffle').click();
     queuePreview(0);
    },i);
    await ready(page);
    const normal=await page.evaluate(()=>measureClick());
    const before=await page.evaluate(()=>metrics());
    if(i===0)await save(page,name,count,'normal');
    await page.evaluate(i=>{app.seed=81000+i;queuePreview(0)},i);
    await ready(page);
    await page.check('#quickShuffle');
    await prepared(page);
    const preparation=await page.evaluate(()=>quickShuffle.ready.ms);
    const fast=await page.evaluate(()=>measureClick());
    const after=await page.evaluate(()=>metrics());
    assert.equal(after.seed,before.seed);
    assert.deepEqual(after.ids,before.ids);
    assert.ok(after.clipped<=before.clipped);
    assert.ok(after.uncovered<=before.uncovered+1e-6);
    assert.ok(after.crop<=before.crop+1e-6);
    assert.equal(await page.evaluate(()=>{
     const s=readSettings(),d=targetSize(s);
     const slots=ts=>ts.map(t=>[t.p.id,t.x,t.y,t.w,t.h]);
     return JSON.stringify(slots(makeLayout(s,d.w,d.h)))===JSON.stringify(slots(app.layout));
    }),true,'Preview/export arrangement mismatch');
    if(i===0){
     await save(page,name,count,'quick');
     const identical=await page.evaluate(async()=>{
      const s=readSettings(),d=targetSize(s);
      const fresh=await compose(makeLayout(s,d.w,d.h),d.w,d.h,s,()=>{},()=>true);
      return fresh.toDataURL()===cleanPreview.image.toDataURL();
     });
     assert.ok(identical,'Prepared pixels differ from an uncached render');
    }
    samples.push({normal,fast,preparation,before,after});
   }
   assert.ok(samples.some(s=>s.after.crop<s.before.crop-.001),'No crop improvement');
   if(ai)assert.ok(median(samples.map(s=>s.after.uncovered))<=.10,'AI filler exceeds 10%');
   const med=fn=>median(samples.map(fn));
   const summary={count,normal:med(s=>s.normal.elapsed),fast:med(s=>s.fast.elapsed),
    frameBefore:med(s=>s.normal.frame),frameAfter:med(s=>s.fast.frame),prepare:med(s=>s.preparation),
    cropBefore:med(s=>s.before.crop),cropAfter:med(s=>s.after.crop)};
   report.runs.push({summary,samples});console.log(JSON.stringify(summary));
   await prepared(page);
   await page.evaluate(()=>{
    $('blend').value=8;$('blend').dispatchEvent(new Event('input'));
    if(quickShuffle.ready)throw Error('Stale preview after settings change');
    $('shuffle').click();$('shuffle').click();
   });
   await ready(page);
   await prepared(page);
   await page.uncheck('#quickShuffle');
   assert.equal(await page.evaluate(()=>!!quickShuffle.ready||quickShuffle.images.size>0),false);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{
  await fs.writeFile(artifact('quick-'+name+'.json'),JSON.stringify(report,null,2));
  await browser.close();
 }
}
async function save(page,name,n,label){
 const jpg=await page.evaluate(()=>$('canvas').toDataURL('image/jpeg',.95).split(',')[1]);
 await fs.writeFile(artifact(name+'-'+n+'-'+label+'.jpg'),Buffer.from(jpg,'base64'));
}
run().catch(e=>{console.error(e);process.exitCode=1});
