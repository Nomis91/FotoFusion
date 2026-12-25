const {join}=require('node:path');
const {appFile,artifact,fixtureDir}=require('./support/paths.cjs');
const fs=require('fs'),vm=require('vm'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const source=fs.readFileSync(appFile,'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const elements=new Map();const document={getElementById(id){if(!elements.has(id))elements.set(id,{classList:{toggle(){},add(){},remove(){}},style:{},focus(){},replaceChildren(){},addEventListener(){},setAttribute(){},value:'',checked:false});return elements.get(id)},createElement(tag){if(tag==='canvas')return createCanvas(1,1);return {append(){}}},querySelectorAll(){return []},addEventListener(){}};
const context=vm.createContext({document,window:{addEventListener(){}},console,setTimeout,clearTimeout,localStorage:{getItem(){return null},setItem(){}},createImageBitmap:async file=>{const im=await loadImage(file);im.close=()=>{};return im},Image:class {},URL,Float32Array,Uint8Array,Math,Promise,requestAnimationFrame:cb=>cb()});
vm.runInContext(source+'\n;globalThis.test={app,statsFrom,selectPhotos,makeLayout,compose,targetSize,cropFor,tileBounds,weight1,gridLayout,planPlacement,normalizeRegion,activeRegions,detectRegions,annotateRegions};',context);
const {app,statsFrom,makeLayout,compose,planPlacement,tileBounds,normalizeRegion,activeRegions,detectRegions,selectPhotos}=context.test;
(async()=>{
const {targetSize}=context.test;
for(const id of ['aiPeople','aiFaces','aiAnimals','aiObjects'])document.getElementById(id).checked=true;
const large=targetSize({ratio:'custom',customW:8000,customH:3000});
if(large.w!==8000||large.h!==3000)throw Error('Large export dimensions changed');
const xxl=targetSize({ratio:'3:2',resolution:8000});
if(xxl.w!==8000||xxl.h!==5333)throw Error('8000 px preset was reduced');
const {guessRegion}=vm.runInContext('({guessRegion})',context);
const manual={x:.2,y:.2,w:.2,h:.2,kind:'manual',priority:1};
const contrast=guessRegion({x:.7,y:.7});
const modePhoto={regionsAuto:[{...manual,kind:'face'}],regionsContrast:[contrast],regionsManual:[]};
if(activeRegions(modePhoto,{analysisMode:'contrast'})[0]?.kind!=='guess'||activeRegions(modePhoto,{analysisMode:'ai'})[0]?.kind!=='face')throw Error('Analysis modes mixed automatic results');
if(activeRegions({...modePhoto,regionsManual:[manual]},{analysisMode:'contrast'})[0]?.kind!=='manual')throw Error('Contrast mode lost manual protection');

function solidPhoto(color){
 const c=createCanvas(8,8),ctx=c.getContext('2d');
 ctx.fillStyle=color;ctx.fillRect(0,0,8,8);
 return {file:c.toBuffer('image/png'),name:color,w:8,h:8,focus:{x:.5,y:.5},mean:[0,0,0]};
}
const {estimateFill,fillingRecommendations,showFillingRecommendations,applyLanguage}=vm.runInContext(
 '({estimateFill,fillingRecommendations,showFillingRecommendations,applyLanguage})',context
);
// Guess-only repositioning must never uncover a formerly covered tile.
const guessPhoto={...solidPhoto('#777'),w:100,h:100,regionsAuto:[{x:.35,y:.22,w:.3,h:.25,kind:'guess',priority:5}]};
const guessBounds={x:0,y:0,r:200,b:100,x0:0,y0:20,x1:200,y1:100,l:0,rr:0,tt:40,bb:0};
const guessSettings={protection:'strict',protectMargin:0,headFallback:true};
const guessPlan=planPlacement(guessPhoto,guessBounds,guessSettings);
const guessOriginal=planPlacement(guessPhoto,guessBounds,{...guessSettings,headFallback:false});
if(!guessOriginal.fallback&&guessPlan.dy>0)throw Error('Guess repositioning uncovered a previously covered tile');
if(guessPlan.dy<=guessOriginal.dy+1||guessPlan.clipped)throw Error('Guess repositioning did not improve the protected placement');
// A square source in a nearly square expanded tile can fit the core and
// move a guessed head clear of the upper overlap without uncovering the core.
const coreGuess={...guessPhoto,w:500,h:500,regionsAuto:[{x:.35,y:.318,w:.3,h:.382,kind:'guess',priority:5}]};
const coreBounds={x:0,y:0,r:144,b:149,x0:0,y0:25,x1:119,y1:124,l:0,rr:0,tt:25,bb:0};
const fittedGuess=planPlacement(coreGuess,coreBounds,guessSettings);
const oldGuess=planPlacement(coreGuess,coreBounds,{...guessSettings,headFallback:false});
if(!(fittedGuess.scale<oldGuess.scale&&fittedGuess.dy>oldGuess.dy&&fittedGuess.fallback))throw Error('Guess head did not move clear of the upper overlap');
if(fittedGuess.dx>0||fittedGuess.dy>25||fittedGuess.dx+fittedGuess.w<119-.01||fittedGuess.dy+fittedGuess.h<124-.01||fittedGuess.clipped)throw Error('Guess fit uncovered the core or clipped its region');
const croppedGuess=planPlacement({...coreGuess,crop:{x:.1,y:0,zoom:1}},coreBounds,guessSettings);
const croppedBase=planPlacement({...coreGuess,crop:{x:.1,y:0,zoom:1}},coreBounds,{...guessSettings,headFallback:false});
if(croppedGuess.scale!==croppedBase.scale||croppedGuess.dx!==croppedBase.dx||croppedGuess.dy!==croppedBase.dy)throw Error('Guess fit changed a manual crop');
const smallMargin={blend:0,protection:'strict',protectMargin:20,subjectPad:0,mode:'mix'};
const fullTile={p:{...solidPhoto('#f00'),id:57},x:0,y:0,w:1,h:1};
const guardedTile={...fullTile,p:{...fullTile.p,regionsManual:[{x:0,y:0,w:1,h:1,kind:'manual',priority:1}]}};
if(estimateFill([fullTile],240,120,smallMargin)!==0||fillingRecommendations([fullTile],240,120,smallMargin)!==null){
 throw Error('A fully covered preview should have no filling recommendations');
}
app.pinSlots=[{id:57,x:0,y:0,w:1,h:1}];
const fillingAdvice=fillingRecommendations([guardedTile],240,120,smallMargin);
if(fillingAdvice.fill<.5||!fillingAdvice.tips.some(t=>t.value===10&&t.message.startsWith('Sicherheitsrand'))||
 !fillingAdvice.tips.some(t=>t.message.includes('fixiertes Foto'))){
 throw Error('A pinned photo with substantial fill did not get relevant recommendations');
}
const list=document.getElementById('fillAdviceList');
list.replaceChildren=(...items)=>{list.items=items};
showFillingRecommendations(fillingAdvice);
const panel=document.getElementById('fillAdvice');
if(panel.hidden||!list.items.some(t=>t.textContent.includes('Sicherheitsrand auf 10 %'))){
 throw Error('German filling recommendations were not displayed');
}
applyLanguage('en');
if(!list.items.some(t=>t.textContent.includes('Reduce Safety margin to 10%'))){
 throw Error('Filling recommendations did not update on language switch');
}
showFillingRecommendations(null);
applyLanguage('de');
if(!panel.hidden||list.items.length)throw Error('Old filling advice was not cleared');
app.pinSlots=null;

const cropBounds=tileBounds(fullTile,240,120,0);
const customCrop={x:.2,y:-.2,zoom:2};
const unprotected=planPlacement({...fullTile.p,crop:customCrop},cropBounds,{protection:'off'});
const automaticCrop=planPlacement(fullTile.p,cropBounds,{protection:'off'});
if(unprotected.scale!==2*automaticCrop.scale||unprotected.dx===automaticCrop.dx||unprotected.dy===automaticCrop.dy){
 throw Error('Manual crop failed to change both zoom and position');
}
const protectedCrop=planPlacement({...guardedTile.p,crop:customCrop},cropBounds,{...smallMargin,protection:'off'});
if(!protectedCrop.fallback||protectedCrop.clipped)throw Error('Manual zoom cropped a Priority 1 region');
if(!fillingAdvice.tips.some(t=>t.changes?.protectMargin===10))throw Error('Filling recommendation lost applicable settings');

const checkFavoriteLayout=vm.runInContext('({layoutWithMain,rng})',context);
for(const mode of ['mix','hero']){
 const favorite={...solidPhoto('#f00'),w:180,h:100,id:58};
 const others=Array.from({length:9},(_,i)=>({...solidPhoto('#00f'),w:i%2?100:180,h:i%2?160:100,id:59+i}));
 for(let seed=1;seed<=10;seed++){
  const tiles=checkFavoriteLayout.layoutWithMain(favorite,others,{mode,variation:60,blend:24,protection:'off'},1200,800,checkFavoriteLayout.rng(seed));
  if(tiles[0].p!==favorite||tiles.slice(1).some(t=>t.w*t.h>=tiles[0].w*tiles[0].h))throw Error('Favorite is not the largest photo');
  if(Math.abs(tiles.reduce((sum,t)=>sum+t.w*t.h,0)-1)>1e-8)throw Error('Favorite layout left uncovered space');
  if(tiles.slice(1).filter(t=>t.w*1200/(t.h*800)>3.5||t.h*800/(t.w*1200)>3.5).length>2)throw Error('Favorite layout has too many narrow strips');
 }
}
for(const [position,ax,ay] of [['top-left',0,0],['right',1,.5],['center',.5,.5],['bottom',.5,1]]){
 for(let seed=1;seed<=3;seed++){
  const favorite={...solidPhoto('#f00'),w:180,h:100,id:58};
  const others=Array.from({length:9},(_,i)=>({...solidPhoto('#00f'),id:59+i}));
  const tiles=checkFavoriteLayout.layoutWithMain(favorite,others,{mode:'hero',variation:60,blend:24,protection:'off',mainPosition:position},1200,800,checkFavoriteLayout.rng(seed),.4);
  const [tile]=tiles;
  if(Math.abs(tile.x-(1-tile.w)*ax)>1e-8||Math.abs(tile.y-(1-tile.h)*ay)>1e-8||Math.abs(tile.w*tile.h-.4)>1e-8){
   throw Error('Explicit favorite placement or size changed: '+position);
  }
  if(tiles.length!==10||Math.abs(tiles.reduce((sum,t)=>sum+t.w*t.h,0)-1)>1e-8)throw Error('Explicit favorite layout lost coverage');
 }
}
const boundsA=tileBounds({x:0,y:0,w:0.8333333333333333,h:1},105,100,0);
const boundsB=tileBounds({x:5/6,y:0,w:1/6,h:1},105,100,0);
if(boundsA.x1!==boundsB.x0)throw Error('Shared tile boundary left a pixel gap');
const {restoreArrangement}=vm.runInContext('({restoreArrangement})',context);
const restoreFile={};
app.photos=[{...solidPhoto('#fff'),id:99,file:restoreFile,enabled:true}];
if(restoreArrangement([{x:0,y:0,w:.75,h:.75,index:0}],[restoreFile])!==null)throw Error('Incomplete arrangement was accepted');
if(!restoreArrangement([{x:0,y:0,w:1,h:1,index:0}],[restoreFile]))throw Error('Complete arrangement was rejected');
app.photos=[];
const png=createCanvas(112,122),pngctx=png.getContext('2d');
pngctx.fillStyle='#eee';pngctx.fillRect(8,8,96,106);
const transparentPhoto={file:png.toBuffer('image/png'),name:'transparent',w:112,h:122,focus:{x:.5,y:.5},
 mean:statsFrom(png).mean,regionsManual:[{x:0,y:0,w:1,h:1,kind:'manual',priority:1}],crop:{x:.5,y:.5,zoom:2}};
const transparent=await compose([{p:transparentPhoto,x:0,y:0,w:1,h:1}],216,128,{protection:'off',protectMargin:15,blend:0},()=>{},()=>true);
const corner=transparent.getContext('2d').getImageData(0,0,1,1).data;
if(corner[0]<180||corner[1]<180||corner[2]<180)throw Error('Transparent photo created a dark corner: '+corner);
const tilesForBlend=[
 {p:solidPhoto('#f00'),x:0,y:0,w:.25,h:1},
 {p:solidPhoto('#00f'),x:.25,y:0,w:.75,h:1}
];
const blended=await compose(tilesForBlend,240,100,{blend:40,protection:'off'},()=>{},()=>true);
const seam=blended.getContext('2d').getImageData(59,50,2,1).data;
if(Math.abs(seam[0]-seam[4])>12||Math.abs(seam[0]-seam[6])>2)throw Error('Unequal tiles produced an asymmetric seam');
const rampTiles=[
 {p:solidPhoto('#000'),x:0,y:0,w:.5,h:1},
 {p:solidPhoto('#fff'),x:.5,y:0,w:.5,h:1}
];
const ramp=await compose(rampTiles,240,100,{blend:40,protection:'off'},()=>{},()=>true);
const rampPixels=ramp.getContext('2d').getImageData(75,50,90,1).data;
if(rampPixels[0]>5||rampPixels.at(-4)<250)throw Error('Ramp does not span both photos');
for(let i=4;i<rampPixels.length;i+=4){
 if(rampPixels[i]+1<rampPixels[i-4])throw Error('Neighboring photo weights reversed across the seam at '+(75+i/4));
}
const fallbackSource=createCanvas(80,80),fallbackCtx=fallbackSource.getContext('2d');
fallbackCtx.fillStyle='#183c8a';fallbackCtx.fillRect(0,0,80,80);
fallbackCtx.fillStyle='#ef3020';fallbackCtx.fillRect(24,16,32,48);
const fallbackPhoto={...solidPhoto('#183c8a'),file:fallbackSource.toBuffer('image/png'),w:80,h:80,
 regionsManual:[{x:.1,y:.1,w:.8,h:.8,kind:'manual',priority:1}]};
const fallbackNeighbor=await compose([
 {p:fallbackPhoto,x:0,y:0,w:.6,h:1},
 {p:solidPhoto('#00ff00'),x:.6,y:0,w:.4,h:1}
],240,100,{blend:40,protection:'strict',protectMargin:0},()=>{},()=>true);
if(!fallbackNeighbor.protectionReport.fallback)throw Error('Large protected tile did not exercise the photographic fallback');
const fallbackRamp=fallbackNeighbor.getContext('2d').getImageData(99,5,90,1).data;
if(fallbackRamp[1]>100||fallbackRamp.at(-3)<250)throw Error('Missing neighbor transition');
for(let i=4;i<fallbackRamp.length;i+=4){
 if(fallbackRamp[i+1]+1<fallbackRamp[i-3])throw Error('Neighbor/fallback green mix reversed at '+(99+i/4));
}
const hard=await compose(tilesForBlend,240,100,{blend:0,protection:'off'},()=>{},()=>true);
const edge=hard.getContext('2d').getImageData(59,50,2,1).data;
if(edge[0]!==255||edge[6]!==255)throw Error('Zero blend did not preserve a hard edge');
const curve=await compose(tilesForBlend,240,100,{blend:40,blendShape:'organic',protection:'off'},()=>{},()=>true);
const reds=curve.getContext('2d').getImageData(60,0,1,100).data.filter((_,i)=>i%4===0);
if(Math.max(...reds)-Math.min(...reds)<70)throw Error('The curved seam stayed straight');
// Track the centre and width of a long shared seam across six columns.
// The fractional row height deliberately rounds differently at export size.
async function sampleSeam(seed,scale=1,blend=24){
 const W=600*scale,H=200*scale,split=.473;
 const grid=Array.from({length:12},(_,i)=>({
  p:solidPhoto(i<6?'#f00':'#00f'),x:(i%6)/6,y:i<6?0:split,w:1/6,h:i<6?split:1-split
 }));
 const image=await compose(grid,W,H,{seed,blend,blendShape:'organic',protection:'off'},()=>{},()=>true);
 const pixels=image.getContext('2d').getImageData(0,0,W,H).data;
 const heights=[],widths=[];
 for(let x=5*scale;x<W;x+=10*scale){
  let mid=0,width=0;
  for(let y=0;y<H;y++){
   const offset=4*(y*W+x),red=pixels[offset];
   if(red+pixels[offset+2]<253)throw Error('Gap at a curved grid junction');
   if(red>=128)mid++;
   if(red>25&&red<230)width++;
  }
  heights.push(mid/scale);widths.push(width/scale);
 }
 return {heights,width:widths.sort((a,b)=>a-b)[Math.floor(widths.length/2)]};
}
const previewSeam=await sampleSeam(37),exportSeam=await sampleSeam(37,2),remixSeam=await sampleSeam(93);
const trace=previewSeam.heights;
if(previewSeam.width<20||Math.max(...trace)-Math.min(...trace)<12)throw Error('Long seam is too narrow or too straight');
if(trace.some((y,i)=>Math.abs(y-exportSeam.heights[i])>2))throw Error('Preview and export curves disagree');
if(trace.every((y,i)=>Math.abs(y-remixSeam.heights[i])<4))throw Error('Remixing did not vary the curves');
const zeroSeam=await sampleSeam(37,1,0);
if(zeroSeam.width||zeroSeam.heights.some(y=>y!==95))throw Error('Zero blend must disable curves');
const junction=[
 {p:solidPhoto('#f99'),x:0,y:0,w:.5,h:1},
 {p:solidPhoto('#9f9'),x:.5,y:0,w:.5,h:.45},
 {p:solidPhoto('#99f'),x:.5,y:.45,w:.5,h:.55}
];
const joined=await compose(junction,240,160,{blend:55,blendShape:'organic',protection:'off'},()=>{},()=>true);
const joint=joined.getContext('2d').getImageData(0,0,240,160).data;
if(joint.some((pixel,i)=>i%4!==3&&pixel<150))throw Error('A curved T-junction exposed the background');
console.log('Large export, analysis modes and transition symmetry pass');

function maxChannelStep(data){
 let largest=0;
 for(let i=4;i<data.length;i+=4)for(let k=0;k<3;k++){
  largest=Math.max(largest,Math.abs(data[i+k]-data[i+k-4]));
 }
 return largest;
}
const largeMark={x:0,y:0,w:1,h:1,kind:'manual',priority:1};
const guardedTiles=[{...solidPhoto('#f00'),regionsManual:[largeMark]},{...solidPhoto('#00f'),regionsManual:[largeMark]}]
 .map((p,i)=>({p,x:i*.5,y:0,w:.5,h:1}));
const maxBlend={blend:55,blendShape:'organic',protection:'strict',protectMargin:0};
// A protected outside tile should touch the paper, not float on a blurred
// strip. Internal seams must retain a real transition and room for P1.
for(const shape of ['organic','straight']){
 for(const blend of [0,24,55]){
  const options={...maxBlend,blend,blendShape:shape,protectMargin:12};
  const tiles=['#ff0000','#00ff00','#0000ff','#ffff00'].map((color,i)=>({
   p:{...solidPhoto(color),regionsManual:[largeMark]},x:i%2/2,y:Math.floor(i/2)/2,w:.5,h:.5
  }));
  const result=await compose(tiles,400,300,options,()=>{},()=>true);
  const regions=result.protectionReport.regions;
  for(const [i,r] of regions.entries()){
   const x=i%2?r.x+r.w-400:r.x,y=i>1?r.y+r.h-300:r.y;
   if(Math.abs(x)>.01||Math.abs(y)>.01)throw Error('Outer corner inset '+[i,x,y,blend,shape]);
   if(Math.abs(r.w-r.h)>.01||result.protectionReport.clipped)throw Error('Outer alignment changed the source aspect or cut P1');
  }
  if(regions[0].x+regions[0].w>=200||regions[0].y+regions[0].h>=150)throw Error('Lost internal guard');
  const row=result.getContext('2d').getImageData(0,0,400,1).data;
  if(row[0]!==255||row[1]!==0||row.at(-3)!==255)throw Error('Outer corners faded');
  if(blend&&!row.some((v,i)=>i%4===0&&v>10&&v<245))throw Error('Internal seam ended abruptly at the canvas');
 }
}
// Real source detail has to survive at the very last pixel, including a
// narrow edge the organic transition would round off on an interior tile.
const rim=createCanvas(120,120),rc=rim.getContext('2d');
rc.fillStyle='#ff0000';rc.fillRect(0,0,120,120);
rc.fillStyle='#00ff00';rc.fillRect(0,0,5,120);rc.fillRect(0,0,120,5);
const cornerSource={...solidPhoto('#f00'),w:120,h:120,file:rim.toBuffer('image/png'),
 regionsAuto:[{x:0,y:0,w:1,h:1,kind:'person',priority:2}]};
const framed=await compose([cornerSource,solidPhoto('#00f'),solidPhoto('#00f'),solidPhoto('#00f')].map((p,i)=>({
 p,x:i%2/2,y:Math.floor(i/2)/2,w:.5,h:.5
})),240,240,{...maxBlend,protectMargin:8},()=>{},()=>true);
for(const [x,y] of [[0,0],[0,40],[40,0],[10,10]]){
 const pixel=framed.getContext('2d').getImageData(x,y,1,1).data;
 if(pixel[x&&y?0:1]<248)throw Error('Original border detail lost at '+[x,y]+': '+pixel);
}
console.log('PASS hard outer edges, soft internal seams and protected corners');
// An optional detector halo must not leave the top and bottom of a
// full-height portrait covered in synthesized hair and clothing.
for(const vertical of [true,false]){
 const tile=vertical?{x:0,y:0,w:.52,h:1}:{x:0,y:0,w:1,h:.52};
 const bounds=tileBounds(tile,vertical?1200:800,vertical?800:1200,24);
 const face={x:.25,y:.25,w:.5,h:.5,kind:'face',priority:1};
 const photo={...solidPhoto('#fff'),w:vertical?800:683,h:vertical?683:800,regionsAuto:[face]};
 const plan=planPlacement(photo,bounds,{...maxBlend,analysisMode:'ai',subjectPad:15,protectMargin:8});
 if(plan.dx>.01||plan.dy>.01||plan.dx+plan.w<tile.w*bounds.frameW-.01||plan.dy+plan.h<tile.h*bounds.frameH-.01)
  throw Error('Detector padding exposed an outer border');
 const r=plan.projected[0];
 if(plan.clipped||r.w<plan.w*face.w-.01||r.h<plan.h*face.h-.01)throw Error('Face lost to edge fitting');
}
const triangle=[{x:0,y:0},{x:1,y:.5},{x:0,y:1}];
for(const shape of ['circle','oval','freehand']){
 const raw={...largeMark,shape,...(shape==='freehand'?{points:triangle}:{}),h:shape==='oval'?.62:1};
 const area=normalizeRegion(JSON.parse(JSON.stringify(raw)),'manual');
 if(area.shape!==shape||area.priority!==1||JSON.stringify(area.points)!==JSON.stringify(raw.points))throw Error('Shape lost on load: '+shape);
 const img=await compose([
  {p:{...solidPhoto('#f00'),regionsManual:[area]},x:0,y:0,w:.5,h:1},
  {p:solidPhoto('#00f'),x:.5,y:0,w:.5,h:1}
 ],240,120,{...maxBlend,protection:'off'},()=>{},()=>true);
 const region=img.protectionReport.regions[0],ctx=img.getContext('2d');
 const blueAt=(x,y)=>ctx.getImageData(Math.floor(region.x+x*region.w),Math.floor(region.y+y*region.h),1,1).data[2];
 if(blueAt(.91,.5)>1)throw Error('Neighbor entered P1 '+shape);
 if(Math.max(blueAt(.985,.015),blueAt(.985,.985))<10)throw Error('The bounding box was protected instead of the '+shape);
}
if(normalizeRegion({...largeMark,shape:'freehand',points:[{},null,{}]}))throw Error('Invalid freehand path was accepted');
if(normalizeRegion(largeMark).shape)throw Error('Legacy rectangular area changed shape');
console.log('PASS round, oval and freehand protection, including manual P1 in free crop');
const guarded=await compose(guardedTiles,240,120,maxBlend,()=>{},()=>true);
const gc=guarded.getContext('2d');
const cut=maxChannelStep(gc.getImageData(85,60,70,1).data);
if(cut>35)throw Error('Large enabled protection caused a hard seam: '+cut);
const guardedRegions=guarded.protectionReport.regions;
for(const [i,r] of guardedRegions.entries()){
 const pixel=gc.getImageData(Math.floor(r.x+r.w/2),Math.floor(r.y+r.h/2),1,1).data;
 if(pixel[i*2]!==255||pixel[2-i*2]!==0)throw Error('The protected subject was blended');
 const interior=gc.getImageData(Math.ceil(r.x),Math.ceil(r.y),Math.floor(r.w)-1,Math.floor(r.h)-1).data;
 for(let offset=0;offset<interior.length;offset+=4){
  if(interior[offset+i*2]!==255||interior[offset+2-i*2]!==0)throw Error('A seam entered a fully protected P1 photo');
 }
}
const filled=await compose([{p:guardedTiles[0].p,x:0,y:0,w:1,h:1}],220,120,maxBlend,()=>{},()=>true);
const fillStep=maxChannelStep(filled.getContext('2d').getImageData(25,60,60,1).data);
if(fillStep>35)throw Error('The foreground ended in a hard edge against the fill: '+fillStep);
const edgeSource=createCanvas(20,40),edgeCtx=edgeSource.getContext('2d');
edgeCtx.fillStyle='#111';edgeCtx.fillRect(0,0,20,40);
edgeCtx.fillStyle='#f00';edgeCtx.fillRect(8,15,4,10);
const edgeFill=createCanvas(100,40),edgeOut=edgeFill.getContext('2d');
vm.runInContext('paintPhotoBackdrop',context)(edgeOut,edgeSource,100,40,{dx:40,dy:0,w:20,h:40});
for(const x of [5,20,35,65,80,95]){
 const pixel=edgeOut.getImageData(x,20,1,1).data;
 if(pixel[0]>40)throw Error('Edge fill duplicated an interior subject at '+x);
}
if(edgeOut.getImageData(50,20,1,1).data[0]<200)throw Error('Edge fill lost the original subject');
// A sloping silhouette must continue through the spare space without
// becoming a long vertical extrusion or an increasingly blurry column.
const paintBackdrop=vm.runInContext('paintPhotoBackdrop',context);
for(const side of ['top','bottom','left','right']){
 const source=createCanvas(160,160),sc=source.getContext('2d');
 const rotated=side==='left'||side==='right',near=side==='top'||side==='left';
 sc.fillStyle='#eee';sc.fillRect(0,0,160,160);sc.fillStyle='#222';
 for(let d=0;d<160;d++){
  const i=near?d:159-d,cut=80+Math.floor(d/2);
  if(rotated)sc.fillRect(i,0,1,cut);else sc.fillRect(0,i,cut,1);
 }
 const w=rotated?220:160,h=rotated?160:220;
 const output=createCanvas(w,h).getContext('2d');
 paintBackdrop(output,source,w,h,{dx:rotated?30:0,dy:rotated?0:30,w:160,h:160});
 const sample=(u,d)=>{const i=near?29-d:160+30+d;return output.getImageData(rotated?i:u,rotated?u:i,1,1).data[0]};
 if(sample(62,23)>70||sample(74,23)<190)throw Error('Lost directional edge at '+side+' '+[62,68,72,74,78,82].map(u=>sample(u,23)));
 if(Math.abs(sample(70,-1)-sample(70,0))>12)throw Error('Visible join at '+side);
}
console.log('PASS directional continuation on all four canvas edges');
// Very deep gaps must not extrude a dark lock of hair into a tall column.
const hair=createCanvas(200,150),hc=hair.getContext('2d');
hc.fillStyle='#bbb';hc.fillRect(0,0,200,150);hc.fillStyle='#222';
hc.beginPath();hc.ellipse(100,50,53,56,0,0,Math.PI*2);hc.fill();
const wall=createCanvas(200,220).getContext('2d');
paintBackdrop(wall,hair,200,220,{dx:0,dy:70,w:200,h:150});
const lightAt=y=>wall.getImageData(100,y,1,1).data[0];
if(lightAt(70)>40||lightAt(65)>75||lightAt(10)<125)throw Error('A hair streak extends into the distant background');
const texture=cvTexture();
function cvTexture(){
 const canvas=createCanvas(60,108),ctx=canvas.getContext('2d');
 for(let y=0;y<108;y+=4){
  ctx.fillStyle=y%8?'#fff':'#000';
  ctx.fillRect(0,y,60,4);
 }
 return {...guardedTiles[0].p,w:60,h:108,file:canvas.toBuffer('image/png')};
}
const textured=await compose([{p:texture,x:0,y:0,w:1,h:1}],220,120,maxBlend,()=>{},()=>true);
const band=textured.getContext('2d').getImageData(12,10,1,100).data.filter((_,i)=>i%4===0);
if(Math.max(...band)-Math.min(...band)<200)throw Error('The backdrop lost high-contrast photo detail');
function portraitPhoto(n){
 const c=createCanvas(60,108),ctx=c.getContext('2d');
 for(let y=0;y<108;y++){
  const value=155+Math.round(y*.8);
  ctx.fillStyle=n===0?'rgb('+value+',25,35)':'rgb(25,'+value+',35)';
  ctx.fillRect(0,y,60,1);
 }
 return {file:c.toBuffer('image/png'),name:'portrait-'+n,w:60,h:108,focus:{x:.5,y:.5},mean:[128,128,128],
  regionsAuto:[{x:0,y:0,w:1,h:1,kind:'person',priority:2}]};
}
const {photoFeather}=vm.runInContext('({photoFeather})',context);
const inset=photoFeather({dx:30,dy:6,w:60,h:108,projected:[{x:33,y:10,w:38,h:80}]},120,120,55);
if(inset.left!==3||inset.top!==4||inset.right>19||inset.bottom>18)throw Error('Edge fade entered the protected subject');
const fullyProtected=photoFeather({dx:30,dy:6,w:60,h:108,projected:[{x:30,y:6,w:60,h:108}]},120,120,55);
if(Object.values(fullyProtected).some(Boolean))throw Error('Whole-photo protection allowed interior feathering');
const aiTiles=[0,1].map(n=>({p:portraitPhoto(n),x:n*.5,y:0,w:.5,h:1}));
const firstPlan=planPlacement(aiTiles[0].p,tileBounds(aiTiles[0],320,120,55),maxBlend);
if(Math.abs(firstPlan.w/firstPlan.h-60/108)>1e-10)throw Error('Photo proportions changed');
const aiBlend=await compose(aiTiles,320,120,{...maxBlend,analysisMode:'ai',avoidGhosts:true},()=>{},()=>true);
const tc=aiBlend.getContext('2d'),aiPixels=tc.getImageData(0,0,320,120).data;
if(aiBlend.protectionReport.fallback!==2)throw Error('No AI fallback was exercised');
if(aiPixels.some((value,idx)=>idx%4===2&&Math.abs(value-35)>3))throw Error('A gray fill replaced photographic content');
const mix=tc.getImageData(160,60,1,1).data;
if(mix[0]<65||mix[1]<65)throw Error('Photos did not blend into each other near the seam');
const color=tc.getImageData(10,30,1,1).data,other=tc.getImageData(10,90,1,1).data;
if(other[0]-color[0]<8)throw Error('The continuation lost the original photo texture');
const neighbor={...solidPhoto('#19f523'),name:'photo-neighbor'};
const direct=await compose([
 {p:portraitPhoto(0),x:0,y:0,w:.5,h:1},
 {p:neighbor,x:.5,y:0,w:.5,h:1}
],320,120,{...maxBlend,analysisMode:'ai',avoidGhosts:true},()=>{},()=>true);
const seamWithNeighbor=direct.getContext('2d').getImageData(165,60,1,1).data;
if(seamWithNeighbor[1]<225||seamWithNeighbor[0]>45)throw Error('Background fill diluted the real neighboring photo: '+seamWithNeighbor);
console.log('PASS AI fallback retains photographic edges and blends without gray fill');


vm.runInContext(`
(()=>{
 const previousOpen=openFocus,previousCommit=commitFocus;
 const dialog=$('focusDialog'),oldHidden=dialog.hidden,committed=[];
 app.photos=[{id:1},{id:2},{id:3}];
 app.focusNav=[1,3];
 app.focusPhoto=app.photos[0];
 openFocus=(photo,nav)=>{app.focusPhoto=photo;if(nav.join(',')!=='1,3')throw Error('Filtered order changed')};
 commitFocus=()=>committed.push(app.focusPhoto.id);
 const press=(key,tagName='DIV')=>{
  let prevented=false;
  handleFocusNavigation({key,target:{tagName},preventDefault(){prevented=true}});
  return prevented;
 };
 try{
  dialog.hidden=false;
  if(!press('ArrowRight')||app.focusPhoto.id!==3)throw Error('Right arrow did not navigate');
  press('ArrowRight');
  if(dialog.hidden||committed.length!==1)throw Error('Keyboard navigation exceeded the list');
  if(press('ArrowLeft','INPUT')||app.focusPhoto.id!==3)throw Error('An input lost its arrow keys');
  if(!press('ArrowLeft')||app.focusPhoto.id!==1||committed.join(',')!=='1,3')throw Error('Left arrow did not save and navigate');
  dialog.hidden=true;
  if(press('ArrowRight'))throw Error('Arrow keys affected a closed editor');
 }finally{
  openFocus=previousOpen;commitFocus=previousCommit;dialog.hidden=oldHidden;
  app.photos=[];app.focusNav=null;app.focusPhoto=null;
 }
})()
`,context);
console.log('PASS large protected transitions, background fills, and keyboard navigation');


const files=fs.readdirSync(fixtureDir).map(file=>join(fixtureDir,file)).sort(),photos=[];
for(const f of files){const im=await loadImage(f),stats=statsFrom(im);photos.push({id:photos.length+1,name:f,file:f,w:im.width,h:im.height,thumb:'',enabled:true,manual:false,focus:stats.focus,auto:stats.focus,mean:stats.mean,quality:stats.quality,regionsAuto:[],regionsManual:[]})}
const settings={seed:123,mode:'mix',variation:60,blend:40,best:true,maxPhotos:100,protection:'strict',protectMargin:8,useAutoRegions:true,colorMatch:false};
{
 const {estimateGroup}=vm.runInContext('({estimateGroup})',context);
 for(let n=2;n<=200;n++)for(const ratio of [-6,-2.5,-.4,0,.7,1.3,5.25]){
  const avg=.37;
  let exact=Infinity;
  for(let cols=1;cols<=n;cols++)exact=Math.min(exact,Math.abs(ratio+Math.log(Math.ceil(n/cols)/cols)-avg));
  if(estimateGroup(n,ratio,avg)!==exact*.72)throw Error('Optimized split score differs from exhaustive search');
 }
 const originalDecode=vm.runInContext('decode',context);
 let opened=0,closed=0;
 context.testDecode=async(file)=>{
  const image=await originalDecode(file);opened++;
  return {im:image.im,release(){closed++;image.release()}};
 };
 vm.runInContext('decode=testDecode',context);
 try{
  const pair=photos.slice(0,2).map((p,i)=>({p,x:i/2,y:0,w:.5,h:1}));
  await require('node:assert/strict').rejects(compose(pair,180,120,settings,()=>{},()=>opened<2),/CANCEL/);
  if(opened!==2||closed!==2)throw Error('Cancelled render held a decoded photo');
 }finally{context.originalDecode=originalDecode;vm.runInContext('decode=originalDecode',context)}
 console.log('PASS grid search 2–200 and cancellation during prefetch');
}
{
 const {sharedEdge,violatesSeparation,savedGroups,restoreGroups,priorityWeight}=vm.runInContext(
  '({sharedEdge,violatesSeparation,savedGroups,restoreGroups,priorityWeight})',context);
 app.main=null;app.arrangement=null;app.pinSlots=null;
 const tile={x:0,y:0,w:.5,h:.5};
 if(sharedEdge(tile,{...tile,x:.5,y:.5})||!sharedEdge(tile,{...tile,y:.5,x:.25}))throw Error('Incorrect diagonal or partial edge');
 app.photos=Array.from({length:9},(_,i)=>{
  const priority=9-i,area=normalizeRegion({...manual,priority});
  if(area.priority!==priority||priorityWeight(priority)<=priorityWeight(priority+1))throw Error('Missing priority '+priority);
  return {...photos[0],id:priority,regionsManual:[area]};
 });
 if(normalizeRegion({...manual,priority:undefined}).priority!==2)throw Error('Legacy mark lost its normal priority');
 for(let limit=1;limit<9;limit++){
  const chosen=selectPhotos({...settings,maxPhotos:limit});
  if(chosen.length!==limit||chosen.some((p,i)=>p.id!==i+1))throw Error('Manual priority order ignored');
 }
 app.photos=Array.from({length:201},(_,i)=>({...photos[i%photos.length],id:i+1,file:'test-'+i}));
 const many=makeLayout({...settings,maxPhotos:200},1200,800);
 if(many.length!==200||new Set(many.map(t=>t.p.id)).size!==200)throw Error('200-photo layout lost photos');
 app.photos=app.photos.slice(0,20);
 app.separations=[[1,2,3,4],[4,5,6]];
 const files=app.photos.map(p=>p.file),groups=savedGroups();
 if(JSON.stringify(restoreGroups(groups,files))!==JSON.stringify(app.separations))throw Error('Separation group round trip failed');
 app.main=1;
 for(const mode of ['mix','hero','rows','equal'])for(let seed=1;seed<=10;seed++){
  const s={...settings,mode,seed},layout=makeLayout(s,1200,800);
  checkPartition(layout,20);
  if(violatesSeparation(layout))throw Error('Group neighbors in '+mode);
  if(layout.map(t=>t.p.id).join()!==makeLayout(s,1200,800).map(t=>t.p.id).join())throw Error('Unstable separation');
 }
 app.main=null;app.separations=[[1,2]];
 app.pinSlots=[{id:1,x:0,y:0,w:.5,h:.5},{id:2,x:.5,y:0,w:.5,h:.5},{id:null,x:0,y:.5,w:1,h:.5}];
 if(!makeLayout(settings,1200,800).separationFailed)throw Error('Conflicting pins were moved or ignored');
 app.pinSlots=null;app.photos=app.photos.slice(0,3);
 const three=makeLayout(settings,1200,800);
 if(three.length!==3||violatesSeparation(three))throw Error('Could not separate two of three photos');
 app.photos.pop();
 const blocked=makeLayout(settings,1200,800);
 if(!blocked.separationFailed||blocked.length)throw Error('Impossible pair silently displayed');
 await require('node:assert/strict').rejects(compose(blocked,240,160,settings,()=>{},()=>true),/Anordnung|arrangement/);
 app.separations=[];
 console.log('PASS 200 photos, P1–P9, overlapping groups, blocked pins and export protection');
}
function checkPartition(tiles,n){
 if(tiles.length!==n||new Set(tiles.map(t=>t.p.id)).size!==n)throw Error('Incorrect photo count');
 if(Math.abs(tiles.reduce((v,t)=>v+t.w*t.h,0)-1)>1e-8)throw Error('Layout left a gap');
 for(const [i,t] of tiles.entries()){
  if(!(t.w>0&&t.h>0&&t.x>=-1e-8&&t.y>=-1e-8&&t.x+t.w<=1+1e-8&&t.y+t.h<=1+1e-8))throw Error('Invalid tile');
  for(const u of tiles.slice(0,i)){
   if(Math.min(t.x+t.w,u.x+u.w)-Math.max(t.x,u.x)>1e-8&&Math.min(t.y+t.h,u.y+u.h)-Math.max(t.y,u.y)>1e-8)throw Error('Overlapping tiles');
  }
 }
}
const areaRatio=tiles=>{
 const areas=tiles.map(t=>t.w*t.h);
 return Math.max(...areas)/Math.min(...areas);
};
app.photos=Array.from({length:20},(_,i)=>({...photos[i%photos.length],id:i+1,
 regionsAuto:i%3===0?[{...manual,kind:'face'}]:[],regionsManual:i===2?[manual]:[]}));
app.main=null;app.arrangement=null;app.pinSlots=null;
for(const mode of ['mix','rows','equal']){
 const layouts=[0,50,100].map(variation=>makeLayout({...settings,mode,variation},1200,800));
 for(const tiles of layouts)checkPartition(tiles,20);
 const [low,mid,high]=layouts.map(areaRatio);
 if(mode==='mix'&&(low>1.00001||mid<2||mid>3||high<6))throw Error('Wrong area range: '+[low,mid,high]);
 if(mode==='rows'&&!(low<mid&&mid<high))throw Error('Grid did not respond to size variation');
 if(mode==='equal'&&JSON.stringify(layouts[0])!==JSON.stringify(layouts[2]))throw Error('Equal mode changed with slider');
}
const {staggeredLayout,weightedPhotos,rng:layoutRng}=vm.runInContext('({staggeredLayout,weightedPhotos,rng})',context);
for(const n of [5,10,16,20]){
 const random=layoutRng(n),items=weightedPhotos(app.photos.slice(0,n),settings,random);
 const layout=staggeredLayout(items,1200,800,settings,random);
 checkPartition(layout,n);
 for(const [axis,span] of [['x','h'],['y','w']])for(const t of layout){
  if(t[axis]<1e-8)continue;
  const length=layout.filter(u=>Math.abs(u[axis]-t[axis])<1e-8).reduce((v,u)=>v+u[span],0);
  if(length>.999999)throw Error('Staggered layout contains a full-length seam');
 }
}
app.photos=app.photos.slice(0,3);
app.pinSlots=[{id:1,x:0,y:0,w:.4,h:1},{id:null,x:.4,y:0,w:.6,h:.5},{id:null,x:.4,y:.5,w:.6,h:.5}];
for(const variation of [0,100]){
 const layout=makeLayout({...settings,variation},1200,800);
 checkPartition(layout,3);
 const pin=layout.find(t=>t.p.id===1);
 if(pin.x!==0||pin.y!==0||pin.w!==.4||pin.h!==1)throw Error('Size variation moved a pin');
 const ratio=areaRatio(layout.filter(t=>t!==pin));
 if(variation===0?ratio>1.0001:ratio<1.4)throw Error('Free cells did not resize alongside a pin');
}
app.pinSlots=null;
console.log('PASS size variation, staggered edges, full coverage and fixed photo geometry');
// Seam width must not alter automatic layout or photo coordinates, including
// a manual crop and a protected subject. Rendered seams still become soft.
app.photos=Array.from({length:8},(_,i)=>({...photos[i%photos.length],id:i+1,
 crop:i===0?{x:.08,y:-.04,zoom:1.15}:null,
 regionsManual:i===1?[{x:.35,y:.3,w:.2,h:.2,kind:'manual',priority:1}]:[]}));
app.main=null;app.arrangement=null;
for(const mode of ['mix','hero','equal','rows']){
 const layouts=[0,24,55].map(blend=>makeLayout({...settings,mode,blend},1200,800,{fresh:true}));
 const signature=tiles=>JSON.stringify(tiles.map(t=>[t.p.id,t.x,t.y,t.w,t.h]));
 if(layouts.some(t=>signature(t)!==signature(layouts[0])))throw Error('Blend changed '+mode+' layout');
 const tiles=layouts[0],reference=Math.round(Math.min(...tiles.map(t=>Math.min(t.w*1200,t.h*800)))*.24);
 for(const tile of tiles){
  const plans=[0,24,55].map(blend=>{
   const edge=Math.round(Math.min(...tiles.map(t=>Math.min(t.w*1200,t.h*800)))*blend/100);
   const b=tileBounds(tile,1200,800,blend,edge,reference),p=planPlacement(tile.p,b,{...settings,mode,blend});
   return [p.scale,p.dx+b.x,p.dy+b.y,...p.projected.flatMap(r=>[r.x+b.x,r.y+b.y,r.w,r.h])];
  });
  if(plans.some(p=>p.length!==plans[0].length||p.some((v,i)=>Math.abs(v-plans[0][i])>1e-6)))throw Error('Blend changed photo framing or protection');
 }
}
const softPixel=blended.getContext('2d').getImageData(59,50,1,1).data;
if(softPixel[0]<50||softPixel[2]<50)throw Error('Soft transition did not mix the neighboring photos');
console.log('PASS blend preserves layout, crop and protection while softening seams');
let tested=0,fallback=0;
for(let n of [1,2,8,25,100]){app.photos=Array.from({length:n},(_,i)=>({...photos[i%photos.length],id:i+1,regionsManual:[{x:0,y:.02,w:.18,h:.4,kind:'manual',label:'Linkes Motiv'},{x:.85,y:.65,w:.15,h:.35,kind:'manual',label:'Rechtes Motiv'}]}));app.main=1;for(const mode of ['mix','hero','equal','rows']){const s={...settings,mode};const tiles=makeLayout(s,2400,1600);if(tiles.length!==n)throw Error('wrong tile count');const sum=tiles.reduce((v,t)=>v+t.w*t.h,0);if(Math.abs(sum-1)>1e-8)throw Error('bad area: '+sum);
 for(const t of tiles){const b=tileBounds(t,2400,1600,s.blend),plan=planPlacement(t.p,b,s);tested++;fallback+=plan.fallback?1:0;if(plan.clipped)throw Error('Strict clipped '+JSON.stringify(plan));for(const r of plan.projected){const c=plan.core;if(r.x<c.x-1e-4||r.y<c.y-1e-4||r.x+r.w>c.x+c.w+1e-4||r.y+r.h>c.y+c.h+1e-4)throw Error('region out of core')}}
 console.log('Geometry',n,mode,'pass')
}}
console.log('strict plans',tested,'fallback:',fallback);
const variations=Array.from({length:11},(_,i)=>({...photos[i%photos.length],id:i+1}));
app.photos=variations;app.main=11;
for(const mode of ['mix','hero','equal','rows'])for(const [w,h] of [[1200,800],[800,1200]])for(let seed=1;seed<=10;seed++){
 const tiles=makeLayout({...settings,mode,seed,variation:100},w,h);
 const main=tiles.find(t=>t.p.id===11),area=main.w*main.h;
 const largestOther=Math.max(...tiles.filter(t=>t!==main).map(t=>t.w*t.h));
 if(mode==='rows'||mode==='equal'){
  app.main=null;
  const unstarred=makeLayout({...settings,mode,seed,variation:100},w,h);
  app.main=11;
  if(tiles.some((t,i)=>t.w!==unstarred[i].w||t.h!==unstarred[i].h))throw Error('Favorite changed the grid geometry');
 }
 if((mode==='mix'||mode==='hero')&&area<=largestOther)throw Error('Starred photo not prominent: '+[mode,seed,area,largestOther]);
}
variations[0].regionsManual=[{x:.2,y:.2,w:.3,h:.3,kind:'manual',priority:1}];
if(!selectPhotos({...settings,maxPhotos:1}).some(p=>p.id===11))throw Error('Image limit excluded the starred photo');
console.log('PASS featured photo across 80 shuffles and a competing priority 1 photo');
const {layoutPinnedPhotos}=vm.runInContext('({layoutPinnedPhotos})',context);
const anchor={id:1001,w:100,h:100},landscape={id:1002,w:180,h:70},portrait={id:1003,w:70,h:180};
app.pinSlots=[{id:anchor.id,x:0,y:0,w:.6,h:.65},{id:null,x:.6,y:0,w:.4,h:1},{id:null,x:0,y:.65,w:.6,h:.35}];
for(const photo of [anchor,landscape,portrait])photo.focus={x:.5,y:.5};
const fit=layoutPinnedPhotos([anchor,landscape,portrait],{...settings,mode:'mix'},1000,1000,()=>.4);
if(fit.find(t=>t.p===portrait).x!==.6||fit.find(t=>t.p===landscape).y!==.65)throw Error('Pinned layout ignored the free cells’ aspect ratios');
app.pinSlots=null;

for(const mode of ['mix','hero'])for(const mainSize of [20,80]){
 const result=makeLayout({...settings,mode,mainSize},1200,800);
 const main=result.find(tile=>tile.p.id===app.main);
 if(Math.abs(main.w*main.h-mainSize/100)>1e-8)throw Error('Main photo ignored the chosen size');
 if(Math.abs(result.reduce((area,t)=>area+t.w*t.h,0)-1)>1e-8)throw Error('Main size left a gap in the collage');
}


let q=photos[0];q.regionsManual=[{x:0,y:0,w:1,h:1,kind:'manual',label:'full'}];q.regionsAuto=[{x:.3,y:.3,w:.2,h:.2,kind:'guess',label:'guess'}];
if(activeRegions(q,settings).length!==1)throw Error('automatic guess did not yield to manual');
const tile={p:q,x:0,y:0,w:.2,h:1},b=tileBounds(tile,1200,800,55),strict=planPlacement(q,b,settings),prefer=planPlacement(q,b,{...settings,protection:'prefer'});
if(strict.clipped!==0||!strict.fallback||prefer.clipped!==0||!prefer.fallback)throw Error('different protection modes not respected');
app.photos=photos;photos[7].regionsManual=[{x:.2,y:.2,w:.3,h:.3,kind:'manual',priority:1,label:'test'}];app.main=1;
if(!selectPhotos({...settings,maxPhotos:2}).some(p=>p.id===photos[7].id))throw Error('manual marked photo excluded when limit allows it');
const im=await loadImage(files[0]);app.aiObject={detect:async(c)=>[{bbox:[c.width*.05,c.height*.1,c.width*.3,c.height*.6],class:'dog',score:.94},{bbox:[c.width*.52,c.height*.05,c.width*.3,c.height*.9],class:'person',score:.87}]};app.aiFace={estimateFaces:async(c)=>[{topLeft:[c.width*.6,c.height*.08],bottomRight:[c.width*.7,c.height*.23],probability:[.90]}]};const detected=await detectRegions(im,{x:.5,y:.5});if(!detected.some(r=>r.kind==='animal'&&r.label==='Hund')||!detected.some(r=>r.kind==='face')||!detected.some(r=>r.kind==='person'))throw Error('AI mapping failed');console.log('Simulated AI detection mapping:',detected.map(r=>r.kind+':'+r.label));
const noCategories={aiPeople:false,aiAnimals:false,aiFaces:false,aiObjects:false};
const originalDetector=app.aiObject.detect;
app.aiObject.detect=async c=>[...await originalDetector(c),{class:'car',score:.94,bbox:[0,0,c.width*.4,c.height*.4]}];
for(const [key,kind] of Object.entries({aiPeople:'person',aiAnimals:'animal',aiFaces:'face',aiObjects:'object'})){
 const one={...noCategories,[key]:true,analysisMode:'ai',headFallback:false};
 const found=await detectRegions(im,{x:.5,y:.5},one);
 if(!found.length||found.some(r=>r.kind!==kind))throw Error('Unexpected detection for '+key);
 const filtered=activeRegions({regionsAuto:[...detected,...found],regionsManual:[manual]},one);
 if(!filtered.some(r=>r.kind==='manual')||!filtered.some(r=>r.kind===kind)||filtered.some(r=>!['manual',kind].includes(r.kind)))throw Error('Cached category filtering failed for '+key);
}
app.aiObject.detect=originalDetector;
console.log('PASS individual AI categories, cached regions and manual protection');
const faceModel=app.aiFace,objectModel=app.aiObject;
app.aiObject=null;
for(const [confidence,expected] of [[.81,false],[.999,true]]){
 app.aiFace={estimateFaces:async c=>[{topLeft:[c.width*.25,c.height*.15],bottomRight:[c.width*.55,c.height*.45],probability:[confidence]}]};
 const standalone=await detectRegions(im,{x:.5,y:.5},{...noCategories,aiFaces:true,faceScan:'fast'});
 if(standalone.some(r=>r.kind==='face')!==expected)throw Error('Standalone face confidence filter failed');
}
app.aiFace=faceModel;app.aiObject=objectModel;
// A face only recognized on the extra person crop, not in the entire photo.
let calls=0;app.aiFace={estimateFaces:async c=>++calls===1?[]:[{topLeft:[c.width*.4,c.height*.2],bottomRight:[c.width*.6,c.height*.4],probability:[.9]}]};
const extra=await detectRegions(im,{x:.5,y:.5},{faceScan:'person',headFallback:true});if(calls<2||!extra.some(r=>r.kind==='face'&&r.label.includes('Personenausschnitt')))throw Error('extra face pass failed');
app.aiFace={estimateFaces:async()=>[]};const heads=await detectRegions(im,{x:.5,y:.5},{faceScan:'intensive',headFallback:true});if(!heads.some(r=>r.kind==='head'))throw Error('head fallback failed');
const p1=photos[7],only=activeRegions({...p1,regionsAuto:extra},{...settings,protection:'off'});if(only.length!==1||only[0].priority!==1)throw Error('manual P1 off mode failed');
if(selectPhotos({...settings,maxPhotos:1})[0].id!==p1.id)throw Error('P1 not first');
const chosen=activeRegions({...p1,regionsAuto:extra},{...settings,prioPerson:0,prioAnimal:1,prioFace:3});if(chosen.some(r=>r.kind==='person')||!chosen.some(r=>r.kind==='animal'&&r.priority===1)||!chosen.some(r=>r.kind==='face'&&r.priority===3))throw Error('priority settings failed');
console.log('PASS extra face passes, head estimate, configurable priorities, manual P1');
app.aiObject=null;app.aiFace=null;const guessed=await detectRegions(im,{x:.5,y:.5});if(guessed[0]?.kind!=='guess')throw Error('fallback missing');
// Encode solid test photos then confirm protected pixel actually remains its photo's color even at 55% blend.
for(const [name,col] of [['red','#f00000'],['blue','#0000f0']]){const c=createCanvas(400,400);const x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,400,400);fs.writeFileSync(artifact('test_'+name+'.png'),c.toBuffer('image/png'))}
const red={...photos[0],file:artifact('test_red.png'),w:400,h:400,regionsAuto:[],regionsManual:[],regionsAuto:[{x:.82,y:.25,w:.18,h:.5,kind:'person',label:'Person'},{x:.85,y:.25,w:.1,h:.1,kind:'face',label:'Gesicht'}],focus:{x:.5,y:.5},mean:[240,0,0]};
const blue={...photos[1],file:artifact('test_blue.png'),w:400,h:400,regionsAuto:[],regionsManual:[],focus:{x:.5,y:.5},mean:[0,0,240]};
let tiles=[{p:red,x:0,y:0,w:.5,h:1},{p:blue,x:.5,y:0,w:.5,h:1}];
const out=await compose(tiles,600,400,{...settings,blend:55},()=>{},()=>true),report=out.protectionReport,r=report.regions[0],pixel=out.getContext('2d').getImageData(Math.floor(r.x+r.w*.5),Math.floor(r.y+r.h*.5),1,1).data;
console.log('Protected pixel',Array.from(pixel),report);if(pixel[0]<230||pixel[2]>10)throw Error('protected pixel contaminated by neighbor');
for(const a of report.regions)for(let y=Math.ceil(a.y);y<Math.floor(a.y+a.h);y++)for(let x=Math.ceil(a.x);x<Math.floor(a.x+a.w);x++){const px=out.getContext('2d').getImageData(x,y,1,1).data;if(px[0]<230||px[2]>10)throw Error('protected region contamination at '+x+','+y);}
console.log('PASS entire protected person and face rectangles at 55% blend');
fs.writeFileSync(artifact('test_v2_protection.png'),out.toBuffer('image/png'));
// Representative render with multiple manual boxes, inspect geometric fallback with real images.
app.photos=photos.slice(0,8).map((p,i)=>({...p,regionsAuto:[...p.regionsAuto||[]],regionsManual:i%2===0?[{x:.04,y:.05,w:.18,h:.35,kind:'manual',label:'Left'},{x:.72,y:.15,w:.24,h:.4,kind:'manual',label:'Right'}]:[]}));app.main=1;
tiles=makeLayout({...settings,maxPhotos:8},1200,800);const c=await compose(tiles,1200,800,{...settings,blend:24},()=>{},()=>true);if(c.protectionReport.clipped)throw Error('render clipped');fs.writeFileSync(artifact('test_v2_collage.png'),c.toBuffer('image/png'));console.log('Render',c.width,c.height,'protected',c.protectionReport.regions.length,'fallback',c.protectionReport.fallback);console.log('PASS');
})().catch(e=>{console.error(e);process.exit(1)});
