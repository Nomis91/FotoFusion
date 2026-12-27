const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {artifact}=require('./support/paths.cjs');
(async()=>{
 const browser=await chromium.launch({channel:process.env.MOSAUMIO_BROWSER||'chrome'});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1600,height:1000}});
  const requests=[];
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  page.on('pageerror',e=>console.error(e.message.slice(0,200)));
  await page.goto(pathToFileURL(resolve(process.argv[2])).href);
  await page.click('#closeReleaseNotes');
  await page.setInputFiles('#files',artifact('stock/stock-054.jpg'));
  await page.waitForFunction(()=>app.layout?.length===1);
  await page.locator('[data-settings-group="analysis"] summary').click();
  await page.click('#loadAI');
  await page.waitForFunction(()=>!app.loading&&!app.aiLoading&&cleanPreview?.job===app.job,null,{timeout:90000});
  assert.ok(await page.evaluate(()=>!!app.aiObject&&!!app.aiFace&&app.photos[0].regionsAuto.some(r=>r.kind==='face')),await page.innerText('#aiStatus'));
  console.log('PASS COCO-SSD and BlazeFace');
  await page.click('#reviewSubjects');
  await page.click('#checkEyes');
  await page.waitForFunction(()=>/abgeschlossen|fehlgeschlagen|nicht verfügbar/.test(document.querySelector('#workflowStatus').innerText),null,{timeout:60000});
  assert.match(await page.innerText('#workflowStatus'),/Augenprüfung abgeschlossen.*Gesichter [1-9]/);
  const repacked=await page.evaluate(async()=>{
   const html=htmlWithAssets(await collectAssets(),readSettings());
   const data=JSON.parse(new DOMParser().parseFromString(html,'text/html').getElementById('ffPackData').textContent);
   return !!data.models.object.shards.length&&!!data.models.face.shards.length&&!!data.vision.task&&
    !!data.vision.vision_wasm_internal.binary&&!!data.vision.vision_wasm_nosimd_internal.binary;
  });
  assert.ok(repacked,'Pack & Go lost embedded components');
  await page.context().setOffline(false);
  await page.route('https://**/*',r=>r.abort());
  await page.evaluate(async()=>{
   const detector=await loadEyeDetector();
   detector.close();
  });
  assert.deepEqual(requests,[]);
  console.log('PASS offline MediaPipe, Pack & Go, no HTTP requests');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1});
