const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {appFile,artifact}=require('./support/paths.cjs');
const {prepareCatalog}=require('./support/stock-catalog.cjs');

const ready=p=>p.waitForFunction(()=>!app.loading&&app.layout?.length&&cleanPreview?.job===app.job,null,{timeout:60000});
const slots=p=>p.evaluate(()=>app.layout.filter(t=>!t.fillOnly).map(({p,x,y,w,h})=>[p.name,x,y,w,h]));
async function markOmitted(p,index=0){
 await p.selectOption('#photoFilter','omitted');
 const photo=p.locator('.photo img').nth(index),name=await photo.getAttribute('alt');
 await photo.click();
 await p.click('#p1Draw');
 await p.click('#wholePhoto');
 await p.click('#doneFocus');
 await ready(p);
 return name;
}
async function download(p,id){
 const [file]=await Promise.all([p.waitForEvent('download',{timeout:60000}),p.click(id)]);
 return file.path();
}
async function snapshot(p,name){
 const jpeg=await p.evaluate(()=>document.querySelector('#canvas').toDataURL('image/jpeg',.94).split(',')[1]);
 await fs.writeFile(artifact(name+'.jpg'),Buffer.from(jpeg,'base64'));
}
async function run(){
 const {files,originals,credits}=await prepareCatalog();
 const browser=await chromium.launch({channel:process.env.MOSAUMIO_BROWSER||'chrome',headless:true});
 const version=require('../package.json').version;
 const report={version,people:credits.filter(e=>e.people).length,sources:['stock/credits.json','stock/pexels-credits.json'],checks:[]};
 async function scenario(name,input,limit,check,{models=false}={}){
  if(process.argv.includes('--portraits')&&name!=='mandatory')return;
  const p=await browser.newPage({viewport:{width:1600,height:1000},acceptDownloads:true});
  const errors=[],result={name,photos:input.length,limit,pass:false},start=Date.now();
  report.checks.push(result);
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  try{
   await p.route(models?'https://api.github.com/**':'https://**/*',r=>r.abort());
   await p.goto(pathToFileURL(appFile).href);
   assert.equal(await p.evaluate(()=>FF_VERSION),version);
   await p.click('#closeReleaseNotes');
   await p.fill('#maxPhotos',String(limit));
   await p.uncheck('#best');
   await p.evaluate(()=>app.seed=21801);
   await p.setInputFiles('#files',input);
   await ready(p);
   assert.equal(await p.evaluate(()=>app.photos.length),input.length);
   const initial=await slots(p);
   assert.equal(new Set(initial.map(t=>t[0])).size,limit);
   await check(p,initial,result);
   await ready(p);
   assert.deepEqual(errors,[]);
   assert.equal(await p.evaluate(()=>cleanPreview.image.protectionReport?.clipped||0),0);
   result.pass=true;
  }catch(e){
   result.error=e.message;console.error(name,e.stack);
   process.exitCode=1;
  }finally{
   if(await p.isVisible('#canvas'))await snapshot(p,'extended-'+version+'-'+name);
   result.ms=Date.now()-start;
   console.log(result.pass?'PASS':'FAIL',name,result.ms+'ms');
   await p.close();
  }
 }
 try{
  if(process.argv.includes('--ai')){
   await scenario('ai',files,50,async (p,initial,result)=>{
    await p.locator('[data-settings-group="analysis"] summary').click();
    await p.click('#loadAI');
    await p.waitForFunction(()=>!app.loading&&!app.aiLoading&&cleanPreview?.job===app.job,null,{timeout:240000});
    const models=await p.evaluate(()=>({people:!!app.aiObject,faces:!!app.aiFace}));
    assert.ok(models.people||models.faces,await p.innerText('#aiStatus'));
    const found=await p.evaluate(()=>Object.fromEntries(app.photos.map(photo=>[photo.name,photo.regionsAuto.map(r=>r.kind)])));
    const people=credits.filter(c=>c.people);
    result.models=models;
    result.missed=people.filter(c=>!found[c.file].some(k=>k==='person'||k==='face')).map(c=>c.file);
    result.detected=people.length-result.missed.length;
    result.othersWithDetections=credits.filter(c=>!c.people&&found[c.file].some(k=>k==='person'||k==='face')).map(c=>c.file);
    result.detections=found;
    console.log('Person or face on',result.detected,'of',people.length,'photos. Other hits:',result.othersWithDetections);
    assert.ok(result.detected>0,'No people or faces found on any annotated photo');
    for(const c of people.filter(c=>c.category==='portrait'))assert.ok(!result.missed.includes(c.file),'Missed portrait '+c.file);
    if(models.people)assert.ok(found['stock-091.jpg'].includes('animal'),'Dogs were not detected');
    if(models.faces){
     await p.click('#selectNone');
     for(const i of [53,54,55])await p.check('.photo input[aria-label$="stock-0'+i+'.jpg"]');
     await p.uncheck('#aiPeople');await p.uncheck('#aiObjects');await p.uncheck('#aiAnimals');
     await ready(p);
     // Replay the saved three-portrait layout. A different automatic
     // arrangement could hide the full-height left portrait regression.
     await p.evaluate(()=>{
      const photo=name=>app.photos.find(p=>p.name===name);
      const w=.5209333333333334,h=.4160868355134985;
      retainArrangement([
       {p:photo('stock-054.jpg'),x:0,y:0,w,h:1},
       {p:photo('stock-053.jpg'),x:w,y:0,w:1-w,h},
       {p:photo('stock-055.jpg'),x:w,y:h,w:1-w,h:1-h}
      ]);
      queuePreview();
     });
     await ready(p);
     const faces=await p.evaluate(()=>cleanPreview.image.protectionReport.regions.filter(r=>r.kind==='face').map(r=>r.photo));
     assert.equal(new Set(faces).size,3);
     assert.equal(await p.evaluate(()=>cleanPreview.image.protectionReport.clipped),0);
     await snapshot(p,'extended-'+version+'-faces');
     const exposed=await p.evaluate(()=>{
      const {width:w,height:h}=cleanPreview.image,s=readSettings();
      const reference=sharedBlendEdge(app.layout,w,h,24);
      return app.layout.map(t=>{
       const b=tileBounds(t,w,h,24,reference,reference),plan=planPlacement(t.p,b,s);
       return {name:t.p.name,gap:Math.max(0,b.x0===0?plan.dx:0,b.y0===0?plan.dy:0,
        b.x1===w?w-b.x-plan.dx-plan.w:0,b.y1===h?h-b.y-plan.dy-plan.h:0)};
      });
     });
     console.log('Face portrait edge gaps',exposed);
     assert.ok(exposed.every(t=>t.gap<.01),'AI portrait has an uncovered outer edge');
     await p.check('#aiPeople');await p.check('#aiObjects');await p.check('#aiAnimals');
     await p.click('#selectAll');await ready(p);
    }
    await p.click('#reviewSubjects');await p.click('#checkEyes');
    await p.waitForFunction(()=>/Augenprüfung abgeschlossen|nicht verfügbar/.test(document.querySelector('#workflowStatus').innerText),null,{timeout:180000});
    result.eyes=await p.innerText('#workflowStatus');
    console.log(result.eyes);
    assert.match(result.eyes,/Augenprüfung abgeschlossen.*Gesichter [1-9]/);
   },{models:true});
   return;
  }
  await scenario('promote',files.slice(0,30),10,async p=>{
   await p.click('#swapPhotos');await ready(p);
   const before=await slots(p),name=await markOmitted(p),after=await slots(p);
   assert.ok(after.some(t=>t[0]===name),'Omitted photo with new P1 must replace a lower priority photo after a swap');
   assert.equal(after.length,10);
   assert.equal(after.filter((t,i)=>t[0]===before[i][0]).length,9);
   assert.deepEqual(after.map(t=>t.slice(1)),before.map(t=>t.slice(1)));
   assert.equal(await p.locator('.photo img').count(),20);
   await p.click('#undoEdit');await ready(p);
   assert.deepEqual(await slots(p),before);
   await p.click('#redoEdit');await ready(p);
   assert.deepEqual(await slots(p),after);
  });
  await scenario('mandatory',files.slice(0,10),2,async p=>{
   await p.click('#swapPhotos');await ready(p);
   const names=[];
   for(let i=0;i<3;i++)names.push(await markOmitted(p,i));
   assert.equal(new Set(names).size,3);
   assert.deepEqual((await slots(p)).map(t=>t[0]).sort(),names.sort(),'Three mandatory photos must override a limit of two');
   const stats=await p.evaluate(()=>{
    const image=cleanPreview.image,{width,height}=image,regions=image.protectionReport.regions;
    const coverage=regions.reduce((sum,r)=>sum+r.w*r.h,0)/(width*height);
    const corners=regions.flatMap(r=>{
     const tile=app.layout.find(t=>t.p.name===r.photo);
     if(!tile||tile.w===1||tile.h===1)return [];
     const gaps=[];
     if(tile.x===0)gaps.push(r.x);
     if(tile.y===0)gaps.push(r.y);
     if(tile.x+tile.w>1-1e-8)gaps.push(width-r.x-r.w);
     if(tile.y+tile.h>1-1e-8)gaps.push(height-r.y-r.h);
     return gaps;
    });
    return {coverage,corners};
   });
   console.log('Protected portraits',JSON.stringify(stats));
   assert.ok(stats.coverage>.69,'Too little real photo area in the three-portrait collage');
   assert.ok(stats.corners.length>=4&&stats.corners.every(gap=>Math.abs(gap)<.01),'Real photo must touch both exposed sides of each corner');
   const ratio=await p.evaluate(()=>fillingRecommendations(app.layout,1280,853,readSettings())?.tips.find(t=>t.changes?.ratio)?.value);
   assert.equal(ratio,'16:9','Offer a better fit for these three complete photos');
   await p.locator('[data-settings-group="size"] summary').click();
   await p.selectOption('#ratio',ratio);await ready(p);
   const coverage=await p.evaluate(()=>{
    const c=cleanPreview.image;
    return c.protectionReport.regions.reduce((a,r)=>a+r.w*r.h,0)/(c.width*c.height);
   });
   assert.ok(coverage>stats.coverage+.04);
   await snapshot(p,'extended-'+version+'-wide');
   await p.selectOption('#ratio','3:2');await ready(p);
  });
  await scenario('separate',files.slice(10,30),20,async p=>{
   await p.click('#separatePhotos');
   for(const i of [7,8,9])await p.locator('#separationPhotos button').nth(i).click();
   await p.click('#applySeparation');
   for(const action of ['#shuffle','#swapPhotos','#shuffle']){
    await ready(p);await p.click(action);await ready(p);
    const group=(await slots(p)).filter(t=>/stock-0(68|69|70)\.jpg$/.test(t[0]));
    assert.equal(group.length,3);
    for(const [,x,y,w,h] of group)for(const [,a,b,c,d] of group){
     if(x===a&&y===b)continue;
     const dx=Math.min(x+w,a+c)-Math.max(x,a),dy=Math.min(y+h,b+d)-Math.max(y,b);
     assert.ok(dx< -1e-6||dy< -1e-6||Math.max(dx,dy)<1e-6,'Separated photos share an edge');
    }
   }
  });
  await scenario('portraits',files.slice(0,10),10,async (p,initial)=>{
   await p.press('#variation','End');await ready(p);
   assert.notDeepEqual((await slots(p)).map(t=>t.slice(1)),initial.map(t=>t.slice(1)));
   const varied=await slots(p);
   await p.press('#blend','Home');await ready(p);
   const hard=await p.evaluate(()=>cleanPreview.image.toDataURL());
   await p.press('#blend','End');await ready(p);
   assert.deepEqual(await slots(p),varied);
   assert.ok(await p.evaluate(h=>cleanPreview.image.toDataURL()!==h,hard),'Blending must change pixels');
  });
  await scenario('export',files,50,async p=>{
   for(const group of ['size','export'])await p.locator('[data-settings-group="'+group+'"] summary').click();
   await p.selectOption('#resolution','1200');
   await p.selectOption('#format','png');
   await p.press('#blend','End');await ready(p);
   const preview=await p.evaluate(()=>cleanPreview.image.toDataURL().split(',')[1]);
   const path=await download(p,'#exportTop'),image=await loadImage(path);
   assert.deepEqual([image.width,image.height],[1200,800]);
   const ctx=createCanvas(1200,800).getContext('2d');
   function pixels(img){
    ctx.clearRect(0,0,1200,800);
    ctx.drawImage(img,0,0);
    return Buffer.from(ctx.getImageData(0,0,1200,800).data);
   }
   const actual=pixels(image),expected=pixels(await loadImage(Buffer.from(preview,'base64')));
   assert.ok(actual.equals(expected),'PNG pixels differ from the clean preview at identical resolution');
  });
  await scenario('project',[...originals,...files],100,async p=>{
   await p.click('#swapPhotos');await ready(p);
   const before=await slots(p);
   await p.click('#zoom');await p.click('#zoomToggle');
   await p.locator('#zoomLevels button').last().click();
   await p.locator('#zoomImg').hover();
   assert.ok(await p.isVisible('#zoomLens'));
   assert.equal(await p.locator('#zoomLevels button').last().getAttribute('aria-pressed'),'true');
   await p.click('#closeZoom');
   const path=await download(p,'#saveProject');
   await p.reload();await p.waitForFunction(()=>!app.photos.length);
   await p.setInputFiles('#project',path);
   await ready(p);
   assert.deepEqual(await slots(p),before);
  });
 }finally{
  await browser.close();
  const json=JSON.stringify(report,null,2)+'\n';
  const file=process.argv.includes('--ai')?'ai-stock-report':process.argv.includes('--portraits')?'portrait-report':'extended-stock-report';
  for(const suffix of ['','-'+version])await fs.writeFile(artifact(file+suffix+'.json'),json);
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
