const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {loadImage}=require('@napi-rs/canvas');
const {appFile,artifact}=require('./support/paths.cjs');

const sizes=[10,20,30,50];
const variants=[
 ['favorite','Favorit und zehnmal mischen'],
 ['protection','Motive markieren, Pfeiltasten und Kontrastanalyse'],
 ['transitions','Übergänge, Zuschnitt und Format ändern'],
 ['panels','Suche, Fotoleiste, Sprache und Raster'],
 ['export','Export und Projekt erneut öffnen']
];
const inputDir=artifact('stock');

async function fetchStock(url){
 for(let attempt=0;attempt<3;attempt++){
  try{
   const response=await fetch(url,{signal:AbortSignal.timeout(20000)});
   if(!response.ok)throw Error('HTTP '+response.status);
   return response;
  }catch(error){
   if(attempt===2)throw new Error('Stockfoto-Quelle nicht erreichbar: '+url,{cause:error});
   await new Promise(resolve=>setTimeout(resolve,700*(attempt+1)));
  }
 }
}

async function preparePhotos(){
 const creditsFile=join(inputDir,'credits.json');
 const previous=await fs.readFile(creditsFile,'utf8').then(JSON.parse,error=>{
  if(error.code==='ENOENT')return null;
  throw error;
 });
 if(previous?.length===50){
  const files=previous.map(item=>join(inputDir,item.file));
  if((await Promise.all(files.map(file=>fs.stat(file).catch(()=>null)))).every(item=>item?.size>0))return files;
 }
 const list=await (await fetchStock('https://picsum.photos/v2/list?page=1&limit=50')).json();
 assert.equal(list.length,50,'Expected 50 distinct stock photos');
 assert.equal(new Set(list.map(item=>item.id)).size,50);
 await fs.mkdir(inputDir,{recursive:true});
 const credits=[];
 for(let i=0;i<list.length;i+=6){
  credits.push(...await Promise.all(list.slice(i,i+6).map(async (item,offset)=>{
   assert.match(item.id,/^\d+$/);
   const scale=640/Math.max(item.width,item.height);
   const url='https://picsum.photos/id/'+item.id+'/'+Math.round(item.width*scale)+'/'+Math.round(item.height*scale);
   const file='stock-'+String(i+offset+1).padStart(3,'0')+'.jpg';
   const response=await fetchStock(url);
   const bytes=Buffer.from(await response.arrayBuffer());
   assert.equal(bytes.readUInt16BE(0),0xffd8,'Expected a JPEG from Lorem Picsum');
   await fs.writeFile(join(inputDir,file),bytes);
   return {file,author:item.author,source:item.url,download:url};
  })));
 }
 await fs.writeFile(creditsFile,JSON.stringify(credits,null,2)+'\n');
 return credits.map(item=>join(inputDir,item.file));
}

async function ready(page,n){
 await page.waitForFunction(count=>{
  const used=document.getElementById('usedCount').textContent;
  return app.photos.length===count&&used.startsWith(count+' ')&&
   /^(Collage bereit|Collage ready)/.test(document.getElementById('status').textContent)
   &&app.layout?.length===count&&app.layout!==window.previousLayout;
 },n,{timeout:60000});
}
async function rememberLayout(page){await page.evaluate(()=>{window.previousLayout=app.layout})}
async function openGroup(page,name){
 const item=page.locator('[data-settings-group="'+name+'"]');
 if(await item.getAttribute('open')===null)await item.locator('summary').click();
}
async function range(page,id,key){
 const control=page.locator('#'+id);
 await control.focus();
 await control.press(key);
}
async function checkFavorite(page){
 assert.equal(await page.evaluate(()=>{
  const main=app.layout.find(tile=>tile.p.id===app.main);
  return !!main&&app.layout.every(tile=>tile===main||tile.w*tile.h<main.w*main.h);
 }),true,'The starred photo must remain visibly larger');
}
async function clickPreviewTile(page,tile){
 const box=await page.locator('#canvas').boundingBox();
 await page.mouse.click(box.x+(tile.x+tile.w/2)*box.width,box.y+(tile.y+tile.h/2)*box.height);
}
async function previewTiles(page){
 return page.evaluate(()=>app.layout.map(({p,x,y,w,h,fillOnly})=>({id:p.id,x,y,w,h,fillOnly:!!fillOnly})));
}
async function favorite(page,n){
 await rememberLayout(page);
 await page.locator('.photo').nth(Math.floor(n/3)).getByRole('button',{name:/^Hauptmotiv:/}).click();
 await ready(page,n);
 if(n===10){
  for(const [keys,expected] of [[['Home','ArrowRight','ArrowRight','ArrowRight','ArrowRight'],.20],[['End'],.80]]){
   await rememberLayout(page);
   for(const key of keys)await range(page,'mainSize',key);
   await ready(page,n);
   const area=await page.evaluate(()=>{const t=app.layout.find(t=>t.p.id===app.main);return t.w*t.h});
   assert.ok(Math.abs(area-expected)<1e-8,'Main photo size did not match the selected area');
  }
  await rememberLayout(page);
  await range(page,'mainSize','Home');
  await ready(page,n);
 }
 const layout=await previewTiles(page),main=await page.evaluate(()=>app.main);
 const fixed=[layout.find(tile=>tile.id===main),layout.find(tile=>tile.id!==main)];
 await page.locator('#pinPreview').click();
 for(const tile of fixed)await clickPreviewTile(page,tile);
 assert.equal(await page.locator('.preview-pin').count(),2);
 let changed=false;
 for(let i=0;i<10;i++){
  await rememberLayout(page);
  await page.evaluate(()=>{
   document.addEventListener('click',()=>{
    const track=document.getElementById('progress');
    window.shuffleIndicator=track.classList.contains('show')&&track.classList.contains('indeterminate');
   },{once:true});
  });
  await page.locator('#shuffle').click();
  assert.equal(await page.evaluate(()=>window.shuffleIndicator),true,'Shuffle did not show loading feedback immediately');
  await ready(page,n);
  assert.equal(await page.locator('#progress').isHidden(),true,'Progress bar remained visible after rendering');
  await checkFavorite(page);
  const updated=await previewTiles(page);
  for(const tile of fixed)assert.deepEqual(updated.find(p=>p.id===tile.id),tile);
  changed ||= updated.some(tile=>{
   const before=layout.find(p=>p.id===tile.id);
   return !fixed.some(p=>p.id===tile.id)&&(tile.x!==before.x||tile.y!==before.y);
  });
 }
 assert.equal(changed,true,'No free photos moved');
 await clickPreviewTile(page,fixed[0]);
 assert.equal(await page.locator('.preview-pin').count(),1);
 await rememberLayout(page);
 await page.locator('#clearPins').click();
 assert.equal(await page.locator('.preview-pin').count(),0);
 if(n===10){
  await ready(page,n);
  const candidates=(await previewTiles(page)).filter(tile=>tile.w>.13&&tile.h>.13);
  assert.ok(candidates.length>=2);
  const movable=await page.evaluate(candidates=>{
   const options=[[.035,0],[-.035,0],[0,.035],[0,-.035]];
   for(const tile of candidates)for(const [x,y] of options){
    const r=proposedPin(tile,x,y,'move');
    if(r.x===tile.x&&r.y===tile.y)continue;
    const other=candidates.find(t=>t.id!==tile.id&&(
     r.x+r.w<=t.x||t.x+t.w<=r.x||r.y+r.h<=t.y||t.y+t.h<=r.y
    ));
    if(other)return {tile,other,delta:[x,y]};
   }
  },candidates);
  assert.ok(movable,'No test movement available');
  const {tile,other,delta}=movable;
  await clickPreviewTile(page,tile);await clickPreviewTile(page,other);
  const box=await page.locator('#canvas').boundingBox();
  const x=box.x+(tile.x+tile.w/2)*box.width,y=box.y+(tile.y+tile.h/2)*box.height;
  await rememberLayout(page);
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+delta[0]*box.width,y+delta[1]*box.height,{steps:7});await page.mouse.up();
  await ready(page,n);
  const moved=(await previewTiles(page)).find(item=>item.id===tile.id);
  assert.notDeepEqual([moved.x,moved.y],[tile.x,tile.y]);
  assert.deepEqual([moved.w,moved.h],[tile.w,tile.h]);
  const name=await page.evaluate(id=>app.photos.find(p=>p.id===id).name,tile.id);
  const handle=page.getByRole('button',{name:'Fotogröße ändern: '+name});
  const grip=await handle.boundingBox();
  await rememberLayout(page);
  await page.mouse.move(grip.x+grip.width/2,grip.y+grip.height/2);
  await page.mouse.down();await page.mouse.move(grip.x+grip.width/2-20,grip.y+grip.height/2-20,{steps:6});await page.mouse.up();
  await ready(page,n);
  const end=await previewTiles(page),resized=end.find(item=>item.id===tile.id);
  assert.ok(resized.w<moved.w&&resized.h<moved.h);
  assert.deepEqual([resized.x,resized.y],[moved.x,moved.y]);
  assert.deepEqual(end.find(item=>item.id===other.id),other);
  await rememberLayout(page);await page.locator('#shuffle').click();await ready(page,n);
  const again=await previewTiles(page);
  assert.deepEqual(again.find(item=>item.id===tile.id),resized);
  assert.deepEqual(again.find(item=>item.id===other.id),other);
 }

}
async function protection(page,n){
 await openGroup(page,'analysis');
 await page.locator('#analysisMode').selectOption('contrast');
 await page.locator('#autoFocus').click();
 await ready(page,n);
 await page.locator('.photo img').first().click();
 await page.locator('#p1Draw').click();
 const image=page.locator('#focusImg');
 await image.evaluate(img=>img.decode());
 const box=await image.boundingBox();
 assert.ok(box?.width>50&&box.height>50);
 const shape=['rect','circle','oval','freehand'][sizes.indexOf(n)];
 await page.locator('#drawShape').selectOption(shape);
 await page.mouse.move(box.x+box.width*.08,box.y+box.height*.12);
 await page.mouse.down();
 if(shape==='freehand')await page.mouse.move(box.x+box.width*.75,box.y+box.height*.2,{steps:10});
 await page.mouse.move(box.x+box.width*.9,box.y+box.height*.88,{steps:8});
 await page.mouse.up();
 await page.keyboard.press('ArrowRight');
 await page.waitForFunction(()=>document.getElementById('focusTitle').textContent.startsWith('2 / '));
 await page.keyboard.press('ArrowLeft');
 await page.waitForFunction(()=>document.getElementById('focusTitle').textContent.startsWith('1 / '));
 const marked=await page.evaluate(()=>app.photos[0].regionsManual[0]);
 assert.equal(marked.priority,1);
 assert.equal(marked.shape||'rect',shape);
 if(shape==='circle')assert.ok(Math.abs(marked.w*box.width-marked.h*box.height)<1);
 if(shape==='freehand')assert.ok(marked.points.length>4);
 await image.evaluate(img=>img.decode());
 const outline=page.locator(shape==='rect'?'.region-box.manual':'.region-box.shaped canvas');
 await outline.waitFor({state:'visible'});
 assert.equal(await outline.count(),1);
 if(n===30){
  await page.locator('#drawPriority').selectOption('9');
  await page.locator('#wholePhoto').click();
  const priority=page.locator('.area-priority').last();
  assert.equal(await priority.inputValue(),'9');
  await priority.selectOption('7');
 }
 await page.locator('#doneFocus').click();
 await openGroup(page,'protection');
 await page.locator('#showRegions').check();
 await ready(page,n);
 if(n===30){
  assert.equal(await page.evaluate(()=>app.photos[0].regionsManual.at(-1).priority),7);
  await page.waitForFunction(()=>cleanPreview?.job===app.job);
  const firstPhoto=page.locator('.photo').first();
  await firstPhoto.hover();
  await page.locator('.photo-locator').waitFor({state:'visible'});
  await page.mouse.move(0,0);
  await page.locator('.photo-locator').waitFor({state:'detached'});
  await page.evaluate(()=>{window.overlayLayout=app.layout});
  await page.locator('#showRegions').uncheck();
  await page.locator('#showRegions').check();
  assert.equal(await page.evaluate(()=>app.layout===window.overlayLayout&&cleanPreview.job===app.job),true);
  const pair=await page.evaluate(()=>{
   const first=app.layout[0],other=app.layout.find(t=>t!==first&&sharedEdge(first,t));
   return [first.p.id,other.p.id];
  });
  await page.locator('#separatePhotos').click();
  for(const id of pair)await page.locator('#separationPhotos [data-photo-id="'+id+'"]').click();
  for(const action of ['applySeparation','shuffle']){
   await rememberLayout(page);
   await page.locator('#'+action).click();
   await ready(page,n);
   assert.equal(await page.evaluate(()=>app.separations.length===1&&!violatesSeparation(app.layout)),true);
  }
  await page.locator('#photoFilter').selectOption('separated');
  assert.equal(await page.locator('.photo').count(),2);
  await page.locator('#resetPhotoFilter').click();
  assert.equal(await page.locator('.photo').count(),n);
  await page.locator('#zoom').click();
  await page.locator('#zoomImg').evaluate(img=>img.decode());
  await page.locator('#zoomToggle').click();
  await page.locator('#zoomLevels button').last().click();
  await page.waitForFunction(()=>loupe?.detail?.width>1280&&loupe.factor===8,null,{timeout:60000});
  await page.locator('#zoomImg').click();
  assert.equal(await page.evaluate(()=>loupe.pinned),true);
  await page.keyboard.press('Escape');
  await page.locator('#zoomDialog').waitFor({state:'hidden'});
 }
}
async function transitions(page,n){
 if(n===20){
  await rememberLayout(page);
  await page.locator('#maxPhotos').fill('12');
  await page.waitForFunction(()=>app.layout?.length===12);
  await page.locator('#photoFilter').selectOption('used');
  assert.equal(await page.locator('.photo').count(),12);
  await page.locator('#photoFilter').selectOption('omitted');
  assert.equal(await page.locator('.photo').count(),8);
  await rememberLayout(page);
  await page.locator('#maxPhotos').fill(String(n));
  await ready(page,n);
  assert.equal(await page.locator('.photo').count(),0);
  await page.locator('#resetPhotoFilter').click();
 }
 const initialTiles=await previewTiles(page);
 await rememberLayout(page);
 await openGroup(page,'layout');
 await range(page,'blend','End');
 await page.locator('#blendShape').selectOption('straight');
 await ready(page,n);
 assert.deepEqual(await previewTiles(page),initialTiles,'Transition settings changed the arrangement');
 const spread=async()=>{
  const areas=(await previewTiles(page)).map(t=>t.w*t.h);
  return Math.max(...areas)/Math.min(...areas);
 };
 await rememberLayout(page);
 await range(page,'variation','Home');
 await ready(page,n);
 assert.ok(await spread()<1.001,'Zero variation should give equal area in Automatic');
 assert.equal(await page.locator('#variationValue').innerText(),'0 %');
 await rememberLayout(page);
 await page.locator('#blendShape').selectOption('organic');
 await range(page,'variation','End');
 await ready(page,n);
 assert.ok(await spread()>6,'Full variation did not produce both small and large photos');
 assert.equal(await page.locator('#variationValue').innerText(),'100 %');
 await rememberLayout(page);
 await page.locator('#colorMatch').check();
 await openGroup(page,'protection');
 await page.locator('#protection').selectOption(n>=30?'prefer':'strict');
 await range(page,'protectMargin','Home');
 await openGroup(page,'size');
 await page.locator('#ratio').selectOption(n===10?'2:3':n===20?'1:1':n===30?'16:9':'3:4');
 await ready(page,n);
 const result=await page.evaluate(()=>({s:readSettings(),w:$('canvas').width,h:$('canvas').height}));
 assert.equal(result.s.blendShape,'organic');assert.equal(result.s.blend,55);assert.equal(result.s.protectMargin,0);
 assert.equal(result.s.colorMatch,true);
 const preview=await page.locator('#canvas').boundingBox();
 const stage=await page.locator('.stage').boundingBox();
 const expectedWidth=Math.min(stage.width,stage.height*result.w/result.h);
 assert.ok(Math.abs(preview.width-expectedWidth)<3,'Preview did not fill the available space');
 if(n===10||n===50)assert.ok(result.h>result.w);
 else if(n===20)assert.equal(result.w,result.h);
 else assert.ok(result.w>result.h);
}
async function dragPanel(page,gripId,panelId,axis,delta){
 const grip=page.locator('#'+gripId),panel=page.locator('#'+panelId);
 await grip.scrollIntoViewIfNeeded();
 const before=(await panel.boundingBox())[axis],box=await grip.boundingBox();
 const x=box.x+box.width/2,y=box.y+box.height/2;
 await page.mouse.move(x,y);
 await page.mouse.down();
 await page.mouse.move(x+(axis==='width'?delta:0),y+(axis==='height'?delta:0),{steps:6});
 await page.mouse.up();
 const after=(await panel.boundingBox())[axis];
 assert.ok(after>before+20,panelId+' did not grow: '+before+' to '+after);
 return after;
}
async function panels(page,n){
 const search=page.locator('#photoSearch');
 await search.fill('stock-001');
 assert.equal(await page.locator('.photo').count(),1);
 await page.locator('#selectNone').click();
 assert.equal(await page.locator('.photo').first().locator('input[type=checkbox]').isChecked(),false);
 await page.locator('#selectAll').click();
 await search.fill('');
 assert.equal(await page.locator('.photo').count(),n);
 const dock=['top','right','bottom','left'][sizes.indexOf(n)];
 await page.locator('#photoDock').selectOption(dock);
 assert.equal(await page.locator('#workspace').getAttribute('data-photos'),dock);
 const axis=dock==='top'||dock==='bottom'?'height':'width';
 await dragPanel(page,'photosResizer','photoSidebar',axis,dock==='left'||dock==='top'?44:-44);
 const settingsWidth=await dragPanel(page,'settingsResizer','settingsSidebar','width',dock==='right'?44:-44);
 await page.locator('#settingsResizer').press(dock==='right'?'ArrowRight':'ArrowLeft');
 assert.ok((await page.locator('#settingsSidebar').boundingBox()).width>settingsWidth);

 for(const [button,panel] of [['togglePhotos','photoSidebar'],['toggleSettings','settingsSidebar']]){
  await page.locator('#'+button).click();
  assert.equal(await page.locator('#'+panel).isHidden(),true);
  await page.locator('#'+button).click();
  assert.equal(await page.locator('#'+panel).isVisible(),true);
 }
 const blend=page.locator('#blend'),bubble=page.locator('#settingHelpBubble');
 await blend.scrollIntoViewIfNeeded();
 await blend.hover();
 await bubble.waitFor({state:'visible',timeout:5000});
 assert.match(await bubble.innerText(),/klare Kanten/);
 const covered=await page.locator('#settingsSidebar').evaluate(sidebar=>
  Array.from(sidebar.querySelectorAll('input,select,button:not(.setting-help-toggle),summary')).every(el=>
   !!document.getElementById(el.getAttribute('aria-describedby'))));
 assert.equal(covered,true,'An option or group is missing its help');
 await page.locator('#language').selectOption('en');
 assert.equal(await page.locator('html').getAttribute('lang'),'en');
 assert.equal(await page.locator('#togglePhotos').innerText(),'Photo panel');
 const help=page.locator('.setting-help-row').filter({has:page.locator('label[for="blend"]')}).locator('button');
 await help.scrollIntoViewIfNeeded();
 await help.focus();
 await bubble.waitFor({state:'visible',timeout:5000});
 assert.match(await bubble.innerText(),/edges are sharp/);
 await page.keyboard.press('Escape');
 await bubble.waitFor({state:'hidden'});
 await help.click();
 await bubble.waitFor({state:'visible',timeout:5000});
 await page.keyboard.press('Escape');
 await page.locator('#helpBtn').click();
 await page.locator('.issue-debug summary').click();
 await page.locator('#createIssueDebug').click();
 const debug=page.locator('#issueDebugText');
 const report=await debug.inputValue();
 assert.match(report,/Steps to reproduce/);
 assert.doesNotMatch(report,/stock-001|data:image/);
 const payload=JSON.parse(report.split(String.fromCharCode(96).repeat(3)+'json')[1].split(String.fromCharCode(96).repeat(3))[0]);
 assert.equal(payload.photos.total,n);
 assert.equal(payload.render.export.width,1200);
 assert.equal(payload.settings.language,'en');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText(text){window.testCopiedDebug=text;return Promise.resolve()}}}));
 await page.locator('#copyIssueDebug').click();
 await page.waitForFunction(()=>window.testCopiedDebug===document.getElementById('issueDebugText').value);
 await page.locator('#helpClose').click();

 await page.locator('[data-mode="equal"]').click();
 assert.ok(await page.locator('#variation').isDisabled());
 await rememberLayout(page);
 await page.locator('[data-mode="rows"]').click();
 await ready(page,n);
 assert.ok(await page.locator('#variation').isEnabled());
 const grid=await previewTiles(page);
 await rememberLayout(page);
 await range(page,'variation','Home');
 await ready(page,n);
 assert.notDeepEqual(await previewTiles(page),grid,'Photo grid ignored size variation');
 // Open every section, then verify scrolling stays inside the panels.
 await page.locator('#settingsSidebar summary').evaluateAll(summaries=>summaries.forEach(s=>{s.parentElement.open=true}));
 await page.setViewportSize(n===20||n===30?{width:390,height:740}:{width:1250,height:650});
 await page.waitForFunction(()=>document.querySelector('#workspace').getBoundingClientRect().bottom<=window.innerHeight+1);
 const result=await page.evaluate(()=>{
  const settings=document.querySelector('#settingsSidebar .resizable-panel-body');
  settings.scrollTop=100;
  const settingsScrolled=settings.scrollTop>0;
  settings.scrollTop=0;
  const photos=document.querySelector('#photoSidebar .resizable-panel-body');
  photos.scrollTop=100;
  window.scrollTo(0,100);
  const root=document.scrollingElement;
  return {settingsScrolled,photosScrolled:photos.scrollTop>0,top:window.scrollY,contentHeight:root.scrollHeight,viewport:root.clientHeight};
 });
 assert.equal(result.settingsScrolled,true,'Settings should scroll inside the panel');
 assert.equal(result.photosScrolled,true,'Photos should scroll inside their panel');
 assert.equal(result.top,0,'The page scrolled');
 assert.ok(result.contentHeight<=result.viewport+1,'The page exceeds the viewport');
 await page.locator('#helpBtn').click();
 const dialog=await page.locator('#helpDialog .dialog').boundingBox();
 assert.ok(dialog.y>=0&&dialog.y+dialog.height<=(n===20||n===30?740:650)+1,'Help dialog exceeds the viewport');
 await page.locator('#helpClose').click();
 if(n===50){
  const before=await page.locator('#photoSidebar').boundingBox();
  await page.reload();
  const after=await page.locator('#photoSidebar').boundingBox();
  assert.ok(Math.abs(after.width-before.width)<2,'Photo panel width was not restored after reload');
 }


}
async function exportProject(page,n){
 await openGroup(page,'export');
 const type=['jpeg','png','webp','jpeg'][sizes.indexOf(n)];
 await page.locator('#format').selectOption(type);
 await page.locator('.photo').nth(1).getByRole('button',{name:/^Hauptmotiv:/}).click();
 await ready(page,n);
 if(n===10){
  await openGroup(page,'size');
  await rememberLayout(page);
  await page.locator('#resolution').selectOption('8000');
  await ready(page,n);
 }
 const pin=(await previewTiles(page))[0];
 await page.locator('#pinPreview').click();
 await clickPreviewTile(page,pin);
 assert.equal(await page.locator('.preview-pin').count(),1);
 const imageEvent=page.waitForEvent('download',{timeout:120000});
 await page.locator('#exportTop').click();
 const image=await imageEvent,ext=type==='jpeg'?'jpg':type;
 assert.ok(image.suggestedFilename().endsWith('.'+ext));
 const imageFile=artifact('stock-'+n+'.'+ext);
 await image.saveAs(imageFile);
 const decoded=await loadImage(imageFile);
 assert.equal(decoded.width,n===10?8000:1200);
 assert.equal(decoded.height,n===10?5333:800);
 const projectEvent=page.waitForEvent('download',{timeout:90000});
 await page.locator('#saveProject').click();
 const project=await projectEvent,projectFile=artifact('stock-'+n+'.mosaumio');
 await project.saveAs(projectFile);
 const saved=JSON.parse(await fs.readFile(projectFile,'utf8'));
 assert.equal(saved.photos.length,n);assert.equal(saved.mainIndex,1);
 assert.equal(saved.pinSlots.filter(slot=>slot.index>=0).length,1);
 await rememberLayout(page);
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('#project').setInputFiles(projectFile);
 await ready(page,n);
 assert.equal(await page.evaluate(()=>app.photos.find(p=>p.id===app.main).name),'stock-002.jpg');
 assert.equal(await page.locator('.preview-pin').count(),1);
 const result=await page.evaluate(()=>{const slot=app.pinSlots.find(s=>s.id!=null);return {x:slot.x,y:slot.y,w:slot.w,h:slot.h};});
 assert.deepEqual(result,{x:pin.x,y:pin.y,w:pin.w,h:pin.h});
}
async function updateHandoff(page,n){
 const context=page.context(),sha='a'.repeat(40),tag='commit-'+sha;
 const download='https://github.com/Nomis91/FotoFusion/releases/download/'+tag+'/Mosaumio.html';
 const installed=(await fs.readFile(appFile,'utf8')).replace(/FF_VERSION='[^']+'/,"FF_VERSION='999.0.0'");
 await context.route('https://api.github.com/repos/Nomis91/FotoFusion/releases/latest',route=>route.fulfill({json:{
  name:'Mosaumio 999.0.0',tag_name:tag,assets:[{name:'Mosaumio.html',state:'uploaded',browser_download_url:download}]
 }}));
 await context.route('https://api.github.com/repos/Nomis91/FotoFusion/contents/Mosaumio.html?ref='+sha,route=>route.fulfill({json:{
  path:'Mosaumio.html',encoding:'base64',content:Buffer.from(installed).toString('base64')
 }}));
 await page.locator('#updatesBtn').click();
 await page.locator('#downloadUpdate').click();
 await page.locator('#updateProjectChoice').waitFor({state:'visible'});
 assert.match(await page.locator('#updateProjectChoice').innerText(),/aktuelles Projekt|aktuelle Projekt/);
 const popupPromise=page.waitForEvent('popup');
 const downloadPromise=page.waitForEvent('download',{timeout:45000});
 await page.locator('#updateWithProject').click();
 const popup=await popupPromise;
 const updateFile=await downloadPromise;
 const file=artifact('update-handoff.html');
 await updateFile.saveAs(file);
 const html=await fs.readFile(file,'utf8');
 assert.ok(html.includes('mosaumio-project-handoff'));
 assert.doesNotMatch(html,/stock-002\.jpg/);
 await popup.waitForURL(/^blob:/);
 await popup.locator('#releaseNotesDialog').waitFor({state:'visible'});
 assert.match(await popup.locator('#releaseNotesTitle').innerText(),/999\.0\.0/);
 await popup.locator('#closeReleaseNotes').click();
 await ready(popup,n);
 await popup.waitForFunction(()=>updateState.state==='current');
 assert.equal(await popup.locator('#updateNotice').isVisible(),false,'The installed release should produce no update notice');
 const restored=await popup.evaluate(()=>({
  version:FF_VERSION,favorite:app.photos.find(p=>p.id===app.main)?.name,format:readSettings().format
 }));
 assert.deepEqual(restored,{version:'999.0.0',favorite:'stock-002.jpg',format:await page.locator('#format').inputValue()});
 await page.waitForFunction(()=>document.getElementById('updateProjectStatus').textContent.includes('im neuen Tab geöffnet'));
 assert.equal(await page.evaluate(()=>app.photos.length),n,'The original tab lost its project');
 await popup.close();
}
const cases={favorite,protection,transitions,panels,export:exportProject};

async function run(){
 const photos=await preparePhotos();
 const browser=await chromium.launch({channel:process.env.MOSAUMIO_BROWSER||'chrome',headless:true});
 const report=[];
 try{
  for(const n of sizes)for(const [id,title] of variants){
   const context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1000}});
   const errors=[],start=Date.now();
   const page=await context.newPage();
   page.on('pageerror',error=>errors.push(error.message));
   try{
    await context.route('https://api.github.com/**',route=>route.fulfill({status:404}));
    await page.goto(pathToFileURL(appFile).href);
    await page.locator('#releaseNotesDialog').waitFor({state:'visible'});
    assert.ok(await page.locator('#releaseNotesList li').count());
    await page.locator('#closeReleaseNotes').click();
    await openGroup(page,'size');
    await page.locator('#resolution').selectOption('1200');
    await page.locator('#maxPhotos').fill(String(n));
    await page.locator('#files').setInputFiles(photos.slice(0,n));
    await ready(page,n);
    await cases[id](page,n);
    if(id==='export'&&n===10)await updateHandoff(page,n);
    assert.deepEqual(errors,[]);
    report.push({n,id,title,status:'pass',seconds:(Date.now()-start)/1000});
    console.log('PASS '+n+' '+title);
   }catch(error){
    report.push({n,id,title,status:'fail',error:error.message,seconds:(Date.now()-start)/1000});
    console.error('FAIL '+n+' '+title+' '+error.message);
   }finally{await context.close()}
  }
 }finally{
  await browser.close();
  await fs.writeFile(artifact('stock-scenarios-report.json'),JSON.stringify(report,null,2)+'\n');
 }
 assert.ok(report.every(s=>s.status==='pass'),report.filter(s=>s.status==='fail').length+' of 20 scenarios failed');
}

module.exports={preparePhotos,fetchStock};
if(require.main===module)run().catch(error=>{console.error(error);process.exitCode=1});
