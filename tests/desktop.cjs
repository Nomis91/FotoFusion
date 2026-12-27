// Launch the real Windows application with a disposable WebView2 profile.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const fs=require('node:fs/promises');
const {join,resolve}=require('node:path');
const assert=require('node:assert/strict');
const {artifact}=require('./support/paths.cjs');
const version=require('../package.json').version;
assert.equal(require('node:path').basename(process.argv[2]),'Mosaumio-'+version+'.exe');
(async()=>{
 const profile=await fs.mkdtemp(artifact('desktop-'));
 const child=spawn(resolve(process.argv[2]),[],{windowsHide:true,env:{...process.env,
  WEBVIEW2_USER_DATA_FOLDER:profile,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-port=0 --disable-background-networking'}});
 let browser;
 try{
  let port;
  for(let n=0;n<200&&!port&&child.exitCode===null;n++){
   await new Promise(r=>setTimeout(r,150));
   port=await fs.readFile(join(profile,'EBWebView','DevToolsActivePort'),'utf8').then(s=>Number(s.split('\n')[0]),()=>null);
  }
  assert.ok(port,'WebView2 failed to start');
  browser=await chromium.connectOverCDP('http://127.0.0.1:'+port);
  const ctx=browser.contexts()[0];
  const p=ctx.pages()[0]||await ctx.waitForEvent('page');
  await ctx.setOffline(true);
  await p.waitForFunction(()=>typeof FF_VERSION==='string');
  assert.equal(await p.evaluate(()=>FF_VERSION),version);
  await p.click('#closeReleaseNotes');
  await p.setInputFiles('#files',artifact('stock/stock-054.jpg'));
  const ready=()=>p.waitForFunction(()=>app.layout?.length===1&&!app.loading&&cleanPreview?.job===app.job,null,{timeout:90000});
  await ready();
  await p.locator('[data-settings-group="analysis"] summary').click();
  await p.click('#loadAI');
  await ready();
  assert.ok(await p.evaluate(()=>!!app.aiObject&&!!app.aiFace&&app.photos[0].regionsAuto.some(r=>r.kind==='face')),await p.innerText('#aiStatus'));
  await p.click('#reviewSubjects');
  await p.click('#checkEyes');
  await p.waitForFunction(()=>/abgeschlossen|fehlgeschlagen/.test(document.querySelector('#workflowStatus').innerText),null,{timeout:60000});
  assert.match(await p.innerText('#workflowStatus'),/Gesichter [1-9]/);
  await p.keyboard.press('Escape');
  const session=await ctx.newCDPSession(p);
  await session.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:profile});
  for(const [button,ext] of [['#exportTop','.jpg'],['#saveProject','.mosaumio']]){
   await p.click(button);
   let path;
   for(let i=0;i<150&&!path;i++){
    await p.waitForTimeout(200);
    path=(await fs.readdir(profile)).find(f=>f.endsWith(ext));
   }
   assert.ok(path,'Missing '+ext+' download');
   const bytes=await fs.readFile(join(profile,path));
   if(ext==='.jpg')assert.equal(bytes.readUInt16BE(),0xffd8);
   else assert.equal(JSON.parse(bytes).photos.length,1);
   console.log('PASS',ext,bytes.length);
  }
  console.log('PASS Windows desktop, offline AI and eyes');
 }finally{
  if(browser)await browser.close();
  if(child.exitCode===null)child.kill();
 }
})().catch(err=>{console.error(err.message.slice(0,400));process.exitCode=1});
