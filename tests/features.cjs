const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {createCanvas}=require('@napi-rs/canvas');
const {chromium}=require('playwright');
const {appFile}=require('./support/paths.cjs');

// Two burst frames with a small exposure/position change, three unrelated
// subjects and one low-detail frame. No private files or network required.
function fixture(i){
 const c=createCanvas(400,300),ctx=c.getContext('2d');
 ctx.fillStyle=['#283a55','#2b3d58','#a24628','#6fa133','#793a93','#aaa'][i];
 ctx.fillRect(0,0,400,300);
 if(i!==5){
  ctx.fillStyle='#feeaaf';
  for(let k=0;k<8;k++)ctx.fillRect((k*47+(i<2?i*3:i*54))%390,20+(k*(i<2?27:i*13))%220,25,60);
 }
 return {name:'frame-'+i+'.png',mimeType:'image/png',buffer:c.toBuffer('image/png')};
}
const files=Array.from({length:6},(_,i)=>fixture(i));
const ready=p=>p.waitForFunction(()=>app.layout?.length===6&&cleanPreview?.job===app.job);
const layout=p=>p.evaluate(()=>app.layout.map(t=>[t.p.id,t.x,t.y,t.w,t.h]));
const cases={
 async reviewZoom(p){
  await p.evaluate(()=>{for(const photo of app.photos)photo.sharpness=1;queuePreview(0)});
  await ready(p);
  assert.equal(await p.innerText('#problemCount'),'6');
  await p.click('#reviewSubjects');
  await p.locator('.review-card').first().click();
  await p.waitForSelector('#zoomLens');
  const first=await p.evaluate(()=>currentListPhoto.id);
  await p.keyboard.press('ArrowRight');
  assert.notEqual(await p.evaluate(()=>currentListPhoto.id),first);
  await p.keyboard.press('ArrowLeft');
  assert.equal(await p.evaluate(()=>currentListPhoto.id),first);
  await p.click('#reviewEdit');
  await p.click('#wholePhoto');
  await p.click('#doneFocus');
  await ready(p);await p.waitForSelector('#zoomLens');
  assert.notEqual(await p.evaluate(()=>currentListPhoto.id),first);
  await p.keyboard.press('Escape');
 },
 async pauseShuffle(p){
  await p.check('#quickShuffle');
  await p.waitForFunction(()=>quickShuffle.ready);
  await p.evaluate(()=>{
   Object.defineProperty(document,'hidden',{value:true,configurable:true});
   document.dispatchEvent(new Event('visibilitychange'));
   if(quickShuffle.ready||quickShuffle.pending||quickShuffle.pixels)throw Error('Hidden cache retained');
   delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
  });
  await p.waitForFunction(()=>quickShuffle.ready);
  assert.ok(await p.evaluate(()=>quickShuffle.pixels>0));
 },
 async quickShuffle(p){
  await p.selectOption('#language','en');
  await p.getByRole('checkbox',{name:'Quick shuffle (prototype)'}).check();
  await p.waitForFunction(()=>quickShuffle.ready);
  assert.equal(await p.innerText('#quickState'),'Next layout ready');
  const before=await layout(p);
  await p.click('#shuffle');await ready(p);
  const after=await layout(p);
  await p.click('#undoEdit');await ready(p);assert.deepEqual(await layout(p),before);
  await p.click('#redoEdit');await ready(p);assert.deepEqual(await layout(p),after);
  // Hold a speculative draw in flight and promote it on click.
  await p.evaluate(()=>{
   const original=compose;
   window.draws=0;
   compose=async(...args)=>{
    window.draws++;
    await new Promise(resolve=>window.resumeDraw=resolve);
    compose=original;
    return original(...args);
   };
   scheduleQuickShuffle();
  });
  await p.waitForFunction(()=>window.resumeDraw);
  await p.click('#shuffle');
  assert.equal(await p.evaluate(()=>quickShuffle.pending?.foreground),true);
  await p.evaluate(()=>window.resumeDraw());await ready(p);
  assert.equal(await p.evaluate(()=>window.draws),1);
  await p.click('#pinPreview');
  const tile=(await layout(p))[0],box=await p.locator('#canvas').boundingBox();
  await p.mouse.click(box.x+(tile[1]+tile[3]/2)*box.width,box.y+(tile[2]+tile[4]/2)*box.height);
  await p.waitForFunction(()=>quickShuffle.ready);
  await p.click('#shuffle');await ready(p);
  assert.deepEqual((await layout(p)).find(t=>t[0]===tile[0]),tile);
  await p.uncheck('#quickShuffle');
  assert.equal(await p.evaluate(()=>quickShuffle.pixels),0);
 },
 async workspace(p){
  for(const [width,height] of [[1280,720],[375,812],[812,375],[1024,768],[1440,900]]){
   await p.setViewportSize({width,height});
   for(const language of ['de','en']){
    await p.selectOption('#language',language);
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const sizes=await p.evaluate(()=>{
     const box=s=>document.querySelector(s).getBoundingClientRect();
     const clipped=['.top','.preview-controls','.toolbar','.workflow-toolbar'].filter(s=>{
      const el=document.querySelector(s);
      return el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1;
     });
     return {clipped,width:box('#canvas').width,height:box('#canvas').height,header:box('.top').height};
    });
    assert.deepEqual(sizes.clipped,[],width+' '+language+' toolbar overflow '+JSON.stringify(sizes));
    assert.ok(sizes.header<=112&&sizes.width>=Math.min(300,width*.76),JSON.stringify(sizes));
    await p.getByRole('button',{name:language==='de'?'Rückgängig':'Undo',exact:true}).first().waitFor();
    const full=p.locator('#zoom');
    await full.focus();
    await p.keyboard.press('Shift+Tab');
    await p.keyboard.press('Tab');
    await p.locator('#actionHint').waitFor();
    assert.equal(await p.innerText('#actionHint'),(await full.innerText()).trim());
    await p.keyboard.press('Escape');
    await p.locator('#actionHint').waitFor({state:'hidden'});
    assert.ok(await p.locator('#stopScan').isHidden());
    assert.ok(await p.locator('#clearPins').isHidden());
   }
  }
 },
 async selection(p){
  const before=await layout(p);
  // Shuffling changes tile order. Target the actual last list entry.
  const id=await p.evaluate(()=>app.photos.at(-1).id);
  const lastTile=before.find(t=>t[0]===id);
  const name=await p.evaluate(id=>app.photos.find(p=>p.id===id).name,id);
  const clickTile=async(selector,tile)=>{
   const box=await p.locator(selector).boundingBox(),[,x,y,w,h]=tile;
   await p.mouse.click(box.x+(x+w/2)*box.width,box.y+(y+h/2)*box.height);
  };
  await p.fill('#photoSearch','frame-');
  const sidebar=p.locator('#photoSidebar');
  await sidebar.evaluate(panel=>{
   const list=document.getElementById('photoList');
   list.style.maxHeight='150px';
   list.style.overflow='auto';
   list.style.flexShrink='0';
   panel.scrollTop=0;
   list.scrollTop=0;
  });
  const inView=id=>{
   const row=document.querySelector('#photoList [data-photo-id="'+id+'"]');
   const box=row.getBoundingClientRect();
   return [row.parentElement,document.getElementById('photoSidebar')].every(el=>{
    const r=el.getBoundingClientRect();
    return box.bottom>r.top&&box.top<r.bottom;
   });
  };
  assert.equal(await p.evaluate(inView,id),false);
  await clickTile('#canvas',lastTile);
  const selected=p.locator('#photoList .photo[aria-current="true"]');
  assert.equal(await selected.locator('img').getAttribute('alt'),name);
  await p.waitForFunction(inView,id);
  assert.equal(await p.inputValue('#photoSearch'),'frame-');
  await p.waitForTimeout(500);
  assert.ok(await p.isHidden('#zoomDialog'));
  await p.fill('#photoSearch',name);
  await p.selectOption('#photoFilter','omitted');
  await p.click('#togglePhotos');
  await p.click('#zoom');
  await p.locator('#zoomImg').evaluate(img=>img.decode());
  // Target a different photo so the current search really excludes it.
  const other=before.find(t=>t[0]!==id);
  await clickTile('#zoomImg',other);
  await p.locator('#photoSidebar').waitFor();
  await selected.waitFor();
  assert.equal(await p.inputValue('#photoSearch'),'');
  assert.equal(await p.inputValue('#photoFilter'),'all');
  assert.ok(await p.isHidden('#zoomDialog'));
  const expected=await p.evaluate(id=>app.photos.find(p=>p.id===id).name,other[0]);
  assert.equal(await selected.locator('img').getAttribute('alt'),expected);
  await p.fill('#photoSearch','frame');
  assert.equal(await selected.locator('img').getAttribute('alt'),expected);
  await p.selectOption('#photoFilter','used');
  await clickTile('#canvas',before[3]);
  assert.equal(await p.inputValue('#photoFilter'),'used');
  assert.equal(await p.inputValue('#photoSearch'),'frame');
  await clickTile('#canvas',other);
  await p.click('#zoom');await p.click('#zoomToggle');
  await clickTile('#zoomImg',before[5]);
  assert.ok(await p.evaluate(()=>loupe.pinned));
  await p.keyboard.press('Escape');
  assert.equal(await selected.locator('img').getAttribute('alt'),expected);
  assert.equal(await p.locator('#photoList input:checked').count(),6);
  assert.deepEqual(await layout(p),before);
  assert.equal(await p.evaluate(()=>app.main),null);
 },
 async similarity(p){
  await p.click('#separatePhotos');
  await p.click('#suggestGroups');
  assert.deepEqual(await p.evaluate(()=>groupDraft.map(g=>[...g].map(id=>app.photos.find(x=>x.id===id).name).sort())),[['frame-0.png','frame-1.png']]);
  await p.click('#suggestGroups');
  assert.equal(await p.locator('#separationGroups button').count(),1);
  await p.click('#applySeparation');await ready(p);
  for(let i=0;i<3;i++){
   await p.click('#shuffle');await ready(p);
   assert.equal(await p.evaluate(()=>app.separations.length===1&&!violatesSeparation(app.layout)),true);
  }
  assert.equal(await p.evaluate(()=>{
   const first=app.layout.find(t=>t.p===app.photos[0]),second=app.layout.find(t=>t.p===app.photos[1]);
   const adjacent=app.layout.find(t=>t!==first&&sharedEdge(first,t));
   return !!swapCandidate(second,adjacent).error;
  }),true);
 },
 async swap(p){
  const before=await layout(p),b=await p.locator('#canvas').boundingBox();
  const point=([,x,y,w,h])=>[b.x+(x+w/2)*b.width,b.y+(y+h/2)*b.height];
  await p.mouse.move(...point(before[0]));await p.mouse.down();
  await p.mouse.move(...point(before[1]),{steps:8});await p.mouse.up();await ready(p);
  const expected=before.map(t=>t.slice());
  [expected[0][0],expected[1][0]]=[expected[1][0],expected[0][0]];
  assert.deepEqual(await layout(p),expected);
  await p.click('#undoEdit');await ready(p);assert.deepEqual(await layout(p),before);
  await p.click('#redoEdit');await ready(p);assert.deepEqual(await layout(p),expected);
  await p.click('#pinPreview');await p.mouse.click(...point(before[0]));
  await p.click('#pinPreview');
  await p.mouse.move(...point(before[0]));await p.mouse.down();await p.mouse.move(...point(before[2]),{steps:6});await p.mouse.up();
  assert.deepEqual(await layout(p),expected);
  assert.ok(await p.locator('#zoomDialog').isHidden());
 },
 async quality(p){
  await p.click('#reviewSubjects');
  assert.match(await p.locator('#workflowGrid').innerText(),/frame-5\.png[^\n]*(unscharf|Schärfe|weich)/i);
  const results=await p.evaluate(()=>{
   const blink=(a,b)=>[{categoryName:'eyeBlinkLeft',score:a},{categoryName:'eyeBlinkRight',score:b}];
   return [hasClosedEyes(blink(.94,.88)),hasClosedEyes(blink(.02,.91)),hasClosedEyes([]),
    photoWarnings(app.photos[0],{clipped:1}).includes('crop'),photoWarnings(app.photos[0],{clipped:0}).includes('blur')];
  });
  assert.deepEqual(results,[true,false,false,true,false]);
  await p.context().setOffline(true);
  await p.waitForFunction(()=>!navigator.onLine);
  await p.click('#checkEyes');
  await p.locator('#workflowStatus').filter({hasText:/fehlgeschlagen/i}).waitFor();
  assert.ok(await p.isEnabled('#checkEyes'));
  await p.context().setOffline(false);
  await p.evaluate(()=>{window.mockCalls=0;loadEyeDetector=async()=>({detect:()=>({faceBlendshapes:[{categories:['eyeBlinkLeft','eyeBlinkRight'].map(categoryName=>({categoryName,score:++window.mockCalls<=2?.95:.01}))}]})})});
  await p.click('#checkEyes');
  await p.waitForFunction(()=>window.mockCalls>=12);
  await p.locator('#workflowGrid').getByText(/Augen.*geschlossen|geschlossene Augen/i).first().waitFor();
  assert.equal(await p.locator('#workflowGrid').getByText(/Augen.*geschlossen|geschlossene Augen/i).count(),1);
  assert.match(await p.locator('#workflowStatus').innerText(),/Gesichter.*6.*Auffällige Fotos.*1/);
 },
 async recovery(p){
  assert.equal(await p.isChecked('#autoSave'),false);
  await p.check('#autoSave');
  await p.locator('.photo').nth(1).locator('button[aria-label^="Hauptmotiv"]').click();
  await p.evaluate(()=>{app.separations=[[app.photos[0].id,app.photos[2].id]];queuePreview()});
  await ready(p);await p.waitForFunction(()=>document.getElementById('backupStatus').dataset.state==='saved');
  await p.evaluate(()=>{app.photos[0].regionsManual=[{kind:'manual',x:.3,y:.1,w:.1,h:.2,priority:7}];queuePreview()});
  await p.waitForFunction(()=>document.getElementById('backupStatus').dataset.state==='saved');
  await p.reload();
  await p.locator('#restoreBackup').click();
  await ready(p);
  assert.deepEqual(await p.evaluate(()=>[app.photos.find(p=>p.id===app.main)?.name,app.separations.length,app.photos.every(p=>p.file.size>0)]),['frame-1.png',1,true]);
  assert.equal(await p.evaluate(()=>app.photos[0].regionsManual[0]?.priority),7);
  const second=await p.context().newPage();
  await second.goto(pathToFileURL(appFile).href);
  await second.click('#restoreBackup');await ready(second);
  await p.click('#shuffle');await ready(p);
  await p.waitForFunction(()=>document.getElementById('backupStatus').dataset.state==='saved');
  await second.click('#shuffle');
  await second.waitForFunction(()=>document.getElementById('backupStatus').dataset.state==='error');
  await second.close();
  p.once('dialog',d=>d.accept());await p.uncheck('#autoSave');
  await p.waitForFunction(()=>document.getElementById('backupStatus').dataset.state==='off');
  await p.reload();await p.waitForFunction(()=>document.getElementById('backupStatus').dataset.state==='off');
  assert.ok(await p.locator('#restoreBackup').isHidden());
 },
 async print(p){
  await p.locator('[data-settings-group="size"]').evaluate(el=>el.open=true);
  await p.click('#printAssistant');
  await p.selectOption('#paper','A4');await p.selectOption('#printOrientation','portrait');
  await p.fill('#printDpi','300');await p.fill('#bleed','3');
  await p.click('#applyPrint');await ready(p);
  assert.deepEqual(await p.evaluate(()=>targetSize(readSettings())),{w:2551,h:3579});
  await p.selectOption('#language','en');
  await p.click('#printAssistant');
  assert.equal(await p.locator('#printTitle').innerText(),'Print assistant');
  assert.match(await p.locator('#printResult').innerText(),/Outer dimensions/);
  await p.click('#closePrint');
  await p.click('#printAssistant');await p.selectOption('#paper','A2');
  await p.selectOption('#printOrientation','landscape');await p.fill('#printDpi','600');
  assert.match(await p.locator('#printResult').innerText(),/8000/);
  await p.fill('#bleed','-1');assert.ok(await p.isDisabled('#applyPrint'));
  await p.fill('#bleed','0');await p.click('#applyPrint');await ready(p);
  assert.deepEqual(await p.evaluate(()=>targetSize(readSettings())),{w:8000,h:5657});
  await p.click('#undoEdit');await ready(p);
  assert.deepEqual(await p.evaluate(()=>targetSize(readSettings())),{w:2551,h:3579});
 }
};
(async()=>{
 const browser=await chromium.launch({channel:process.env.MOSAUMIO_BROWSER||'chrome',headless:true});
 try{
  for(const [name,test] of Object.entries(cases)){
   const context=await browser.newContext({viewport:{width:1440,height:950}});
   const p=await context.newPage();
   const errors=[];p.on('pageerror',err=>errors.push(err.message));
   p.setDefaultTimeout(15000);
   try{
    await context.route('https://**',route=>route.abort());
    await p.goto(pathToFileURL(appFile).href);
    await p.locator('#closeReleaseNotes').click();
    await p.locator('#files').setInputFiles(files);await ready(p);
    await test(p);assert.deepEqual(errors,[]);console.log('PASS',name);
   }catch(e){console.error('FAIL',name,e.message.slice(0,350),errors);process.exitCode=1}
   finally{await p.context().close()}
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
