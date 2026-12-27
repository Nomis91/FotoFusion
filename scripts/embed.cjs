// Build the self-contained release and verify all upstream bytes before publishing.
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const root=join(__dirname,'..');
const lock=join(__dirname,'assets.json');
const refresh=process.argv.includes('--lock');
const hashes=refresh?{}:JSON.parse(fs.readFileSync(lock,'utf8'));
const cache=process.env.MOSAUMIO_CACHE;
async function get(url){
 const file=cache&&join(cache,createHash('sha256').update(url).digest('hex'));
 let bytes;
 if(file&&fs.existsSync(file))bytes=fs.readFileSync(file);
 else{
  console.log('Loading',url);
  for(let i=0;i<3;i++){
   try{
    const response=await fetch(url,{signal:AbortSignal.timeout(90000)});
    if(!response.ok)throw Error('HTTP '+response.status);
    bytes=Buffer.from(await response.arrayBuffer());
    assert.ok(bytes.length>100&&!/^\s*</.test(bytes.subarray(0,20).toString()),'Invalid resource '+url);
    break;
   }catch(error){if(i===2)throw error}
  }
 }
 const hash=createHash('sha256').update(bytes).digest('hex');
 if(refresh)hashes[url]=hash;
 else assert.equal(hash,hashes[url],'Unexpected asset '+url);
 if(file&&!fs.existsSync(file))fs.writeFileSync(file,bytes);
 return bytes;
}
async function build(html){
 const entries=name=>Object.fromEntries([...html.split('const '+name+'={')[1].split('};')[0].matchAll(/(\w+):'([^']+)'/g)].map(m=>[m[1],m[2]]));
 const scripts=entries('SCRIPT_URLS'),urls=entries('MODEL_URLS');
 const libs={},models={},vision={};
 for(const name of ['tf','cocoSsd','blazeface'])libs[name]=(await get(scripts[name])).toString().replace(/\/\/# sourceMappingURL=.*/g,'');
 for(const key of ['object','face']){
  const source=urls[key],manifest=JSON.parse(await get(source)),shards=[];
  for(const path of manifest.weightsManifest.flatMap(g=>g.paths)){
   const address=new URL(path,source);
   assert.equal(address.origin,new URL(source).origin);
   if(key==='face')address.search=new URL(source).search;
   shards.push((await get(address.href)).toString('base64'));
  }
  assert.ok(shards.length&&manifest.modelTopology);
  models[key]={manifest,shards,source};
 }
 const base=html.match(/^const VISION_BASE='(https:\/\/[^']+)'/m)[1];
 vision.module=(await get(base+'/vision_bundle.mjs')).toString().replace(/\/\/# sourceMappingURL=.*/g,'');
 for(const key of ['vision_wasm_internal','vision_wasm_nosimd_internal']){
  const path=base+'/wasm/'+key;
  const wasm=await get(path+'.wasm');
  assert.ok(WebAssembly.validate(wasm));
  vision[key]={loader:(await get(path+'.js')).toString(),binary:wasm.toString('base64')};
 }
 vision.task=(await get(html.match(/const EYE_TASK='([^']+)'/)[1])).toString('base64');
 assert.equal(Buffer.from(vision.task,'base64').readUInt16LE(2),0x4b50);
 if(refresh)fs.writeFileSync(lock,JSON.stringify(hashes,null,2)+'\n');
 const marker='<script id="ffPackData" type="application/json">{}</script>';
 assert.ok(html.includes(marker));
 const data=JSON.stringify({libs,models,vision,version:require('../package.json').version}).replaceAll('<','\\u003c');
 return html.replace(marker,()=>marker.replace('{}',()=>data));
}
module.exports=build;
if(require.main===module)build(fs.readFileSync(join(root,'Mosaumio.html'),'utf8')).then(html=>{
 fs.writeFileSync(process.argv[2],html);
 console.log('Embedded HTML',Buffer.byteLength(html));
}).catch(e=>{console.error(e);process.exitCode=1});
