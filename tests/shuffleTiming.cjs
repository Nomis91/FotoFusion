const {chromium}=require('playwright');
const {appFile,artifact}=require('./support/paths.cjs');
const {prepareCatalog}=require('./support/stock-catalog.cjs');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');

(async()=>{
 const {files,originals}=await prepareCatalog();
 const browser=await chromium.launch({channel:process.env.MOSAUMIO_BROWSER||'chrome'});
 const results=[];
 try{
  for(const n of [10,50,100]){
   const page=await browser.newPage({offline:true});
   await page.goto(pathToFileURL(process.argv[2]?resolve(process.argv[2]):appFile).href);
   await page.click('#closeReleaseNotes');
   await page.fill('#maxPhotos',String(n));
   await page.click('[data-settings-group="size"] summary');
   await page.selectOption('#resolution','1200');
   await page.evaluate(()=>{app.seed=316;Math.random=rng(14)});
   await page.setInputFiles('#files',files.concat(originals).slice(0,n));
   await page.waitForFunction(()=>cleanPreview?.job===app.job&&app.layout?.length);
   const times=await page.evaluate(async()=>{
    const times=[];
    for(let i=0;i<11;i++){
     const start=performance.now();
     await new Promise(resolve=>{
      const observer=new MutationObserver(()=>{
       if(cleanPreview?.job===app.job){
        observer.disconnect();resolve();
       }
      });
      observer.observe($('status'),{childList:true});
      $('shuffle').click();
     });
     times.push(Math.round(performance.now()-start));
    }
    return times;
   });
   const result={n,first:times[0],median:times.slice(1).sort((a,b)=>a-b).slice(4,6).reduce((a,b)=>a+b)/2,times};
   results.push(result);console.log(result);
   const matches=await page.evaluate(async()=>{
    const s=readSettings(),d=targetSize(s);
    const fresh=await compose(makeLayout(s,d.w,d.h),d.w,d.h,s,()=>{},()=>true);
    return fresh.toDataURL()===cleanPreview.image.toDataURL();
   });
   if(!process.argv[2])assert.ok(matches,'Final export differs from preview');
   else console.log('Baseline pixel match',matches);
   await page.close();
  }
  await fs.writeFile(artifact('timing-'+(process.argv[2]?'baseline':'current')+'.json'),JSON.stringify(results));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
