const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {appFile}=require('./support/paths.cjs');
const {prepareCatalog}=require('./support/stock-catalog.cjs');
const {loadImage}=require('@napi-rs/canvas');

(async()=>{
 const {files,originals}=await prepareCatalog();
 const browser=await chromium.launch({channel:process.env.MOSAUMIO_BROWSER||'chrome'});
 try{
  for(const count of [100,200]){
   const page=await browser.newPage({offline:true});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(pathToFileURL(appFile).href);
   await page.click('#closeReleaseNotes');
   await page.fill('#maxPhotos',String(count));
   await page.uncheck('#skipDuplicates');
   await page.click('[data-settings-group="size"] summary');
   await page.selectOption('#resolution','1200');
   const catalog=files.concat(originals);
   await page.setInputFiles('#files',catalog.concat(catalog).slice(0,count));
   await page.waitForFunction(n=>app.layout?.length===n&&cleanPreview?.job===app.job,count,{timeout:90000});
   await page.check('#quickShuffle');
   const visibility=hidden=>page.evaluate(hidden=>{
    if(hidden)Object.defineProperty(document,'hidden',{value:true,configurable:true});
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    if(hidden&&(quickShuffle.images.size||quickShuffle.ready||quickShuffle.pending||quickShuffle.pixels))
     throw Error('Speculative state survived hiding');
   },hidden);
   for(let i=0;i<2;i++){
    await page.waitForFunction(()=>quickShuffle.pending);
    await visibility(true);await visibility(false);
   }
   await page.waitForFunction(()=>quickShuffle.ready);
   await page.evaluate(()=>{
    const file=app.photos[0].file;
    document.querySelector('.photo .remove').click();
    if(quickShuffle.images.has(file)||quickShuffle.ready)throw Error('Stale file');
   });
   await page.waitForFunction(()=>quickShuffle.ready);
   assert.equal(await page.evaluate(()=>quickShuffle.ready.tiles.length),count-1);
   const download=page.waitForEvent('download',{timeout:60000});
   await page.click('#exportTop');
   await visibility(true);
   const image=await loadImage(await (await download).path());
   assert.deepEqual([image.width,image.height],[1200,800]);
   await visibility(false);
   await page.waitForFunction(()=>quickShuffle.ready);
   page.once('dialog',d=>d.accept());
   await page.click('#clear');
   assert.equal(await page.evaluate(()=>app.photos.length+quickShuffle.images.size+quickShuffle.pixels),0);
   assert.deepEqual(errors,[]);await page.close();
   console.log('PASS',count,'photos, hide/resume, removal, export and clear');
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
