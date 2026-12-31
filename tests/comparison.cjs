const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {createCanvas}=require('@napi-rs/canvas');
const {appFile}=require('./support/paths.cjs');

const photos=Array.from({length:6},(_,i)=>{
 const canvas=createCanvas(300,200),ctx=canvas.getContext('2d');
 ctx.fillStyle=['red','green','blue','orange','purple','cyan'][i];
 ctx.fillRect(0,0,300,200);
 return {name:'photo-'+i+'.png',mimeType:'image/png',buffer:canvas.toBuffer('image/png')};
});

(async()=>{
 const browser=await chromium.launch({channel:process.env.MOSAUMIO_BROWSER||'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:950}});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(15000);
  await p.route('https://**',route=>route.abort());
  await p.goto(pathToFileURL(appFile).href);
  await p.click('#closeReleaseNotes');
  await p.selectOption('#language','en');
  await p.setInputFiles('#files',photos);
  await p.waitForFunction(()=>app.layout?.length===6&&cleanPreview?.job===app.job);
  await p.click('#compareRemixes');
  await p.waitForSelector('.remix-open:enabled');
  assert.equal(await p.locator('.remix-open').count(),5);
  assert.match(await p.locator('.remix-metrics').first().innerText(),/Crop.*%.*px/s);
  await p.locator('.remix-open').first().click();
  await p.waitForSelector('#remixViewer canvas');
  await p.selectOption('#remixA','2');
  await p.selectOption('#remixB','4');
  await p.click('#remixPair');
  const second=p.locator('.remix-frame:last-child canvas:first-child');
  await second.click();
  assert.equal(await p.locator('.remix-mark').count(),2);
  assert.match(await p.innerText('#remixInfo'),/photo-\d.png/);
  await p.click('#remixLoupe');
  assert.equal(await p.locator('.remix-lens:visible').count(),2);
  await p.click('#remixPair');
  await p.locator('#remixMix').press('End');
  assert.equal(await second.evaluate(c=>c.style.opacity),'1');
  await p.locator('#remixMix').press('Home');
  assert.equal(await second.evaluate(c=>c.style.opacity),'0');
  await p.selectOption('#remixA','4');
  await p.waitForSelector('.remix-frame');
  assert.equal(await p.locator('.remix-frame').first().locator('canvas').first().evaluate(c=>getComputedStyle(c).opacity),'1');
  await p.keyboard.press('Escape');
  await p.setViewportSize({width:390,height:844});
  await p.locator('.remix-open').last().click();
  await p.waitForSelector('.remix-frame');
  assert.equal(await p.inputValue('#remixA'),'4');
  assert.ok(await p.locator('#remixViewer').evaluate(d=>d.scrollWidth<=d.clientWidth));
  await p.selectOption('#remixB','3');
  await p.click('#remixClose');
  await p.waitForSelector('#remixViewer',{state:'detached'});
  const expected=await p.locator('.remix-metrics').nth(1).innerText();
  await p.locator('.remix-item .workflow-card').nth(1).click();
  await p.waitForFunction(()=>cleanPreview?.job===app.job);
  await p.click('#compareRemixes');
  await p.waitForSelector('.remix-open:enabled');
  assert.equal(await p.locator('.remix-metrics').first().innerText(),expected);
  await p.evaluate(()=>{
   const cards=app.photos.slice(0,2).map((photo,i)=>({
    settings:readSettings(),tiles:[{p:photo,x:0,y:0,w:1,h:1}],
    title:photo.name,card:document.querySelectorAll('.remix-item .workflow-card')[i],metrics:''
   }));
   openRemixViewer(workflowJob,cards,0);
  });
  await p.locator('.remix-frame').first().click();
  assert.match(await p.innerText('#remixInfo'),/Photo missing/);
  await p.click('#remixClose');
  await p.click('#closeWorkflow');
  assert.deepEqual(errors,[]);
  console.log('PASS remix comparison');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
