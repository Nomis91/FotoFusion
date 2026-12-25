const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {join}=require('node:path');
const {createHash}=require('node:crypto');
const {loadImage}=require('@napi-rs/canvas');
const entries=require('../stock-pexels.json');
const {artifact}=require('./paths.cjs');
const {fetchStock,preparePhotos}=require('../stock-scenarios.cjs');
const folder=artifact('stock');

function validateCatalog(){
 assert.equal(entries.length,50);
 assert.equal(new Set(entries.map(e=>e.id)).size,50);
 assert.ok(entries.every(e=>Number.isSafeInteger(e.id)&&e.id>0&&typeof e.people==='boolean'&&e.motif&&e.category));
 assert.ok(entries.filter(e=>e.people).length>=35,'At least 70% of the additional photos must show people');
 assert.ok(new Set(entries.map(e=>e.category)).size>=6,'Keep the mix of subjects');
}
async function prepareCatalog(){
 validateCatalog();
 const originals=await preparePhotos();
 const previous=JSON.parse(await fs.readFile(join(folder,'credits.json'),'utf8'));
 const cache=await fs.readFile(join(folder,'pexels-credits.json'),'utf8').then(JSON.parse,error=>{
  if(error.code==='ENOENT')return [];
  throw error;
 });
 const credits=[];
 for(let offset=0;offset<entries.length;offset+=4){
  credits.push(...await Promise.all(entries.slice(offset,offset+4).map(async (item,index)=>{
   const {id}=item,file='stock-'+String(51+offset+index).padStart(3,'0')+'.jpg';
   const source='https://www.pexels.com/photo/'+id+'/';
   const download='https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?w=800&h=900&fit=max';
   const path=join(folder,file),prior=cache.find(e=>e.file===file&&e.download===download);
   let bytes=prior&&await fs.readFile(path).catch(()=>null);
   const refresh=!bytes||digest(bytes)!==prior.sha256;
   if(refresh){
    const response=await fetchStock(download);
    bytes=Buffer.from(await response.arrayBuffer());
   }
   assert.equal(bytes.readUInt16BE(0),0xffd8,'Expected JPEG for '+id);
   const {width,height}=await loadImage(bytes);
   assert.ok(Math.min(width,height)>200,'Insufficient resolution for '+id);
   const sha256=digest(bytes);
   if(refresh)await fs.writeFile(path,bytes);
   return {...item,file,source,download,license:'https://www.pexels.com/license/',width,height,sha256};
  })));
 }
 const hashes=new Set(credits.map(c=>c.sha256));
 for(const path of originals)hashes.add(digest(await fs.readFile(path)));
 assert.equal(hashes.size,100,'Catalog contains duplicate files');
 assert.equal(new Set([...previous,...credits].map(e=>e.file)).size,100);
 await fs.writeFile(join(folder,'pexels-credits.json'),JSON.stringify(credits,null,2)+'\n');
 const all=[...previous,...credits];
 const cards=all.map(e=>{
  assert.match(e.file,/^stock-\d{3}\.jpg$/);
  const source=new URL(e.source);
  assert.equal(source.protocol,'https:');
  return '<figure><img loading="lazy" src="'+e.file+'" alt="'+escapeHtml(e.motif||e.file)+'"><figcaption><a href="'+escapeHtml(source.href)+'">'+e.file+'</a> · '+escapeHtml(e.motif||e.author)+(e.people?' · Personen':'')+'</figcaption></figure>';
 });
 await fs.writeFile(join(folder,'index.html'),'<!doctype html><meta charset="utf-8"><title>Mosaumio · Testkatalog</title>'+
  '<style>body{background:#12161b;color:white;font:16px system-ui;margin:3vw}section{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}figure{margin:0}img{width:100%;height:180px;object-fit:contain;background:#202733}a{color:#8fdbff}figcaption{font-size:13px}</style>'+
  '<h1>Mosaumio · 100 Testfotos</h1><h2>Neu · Pexels</h2><p>'+credits.filter(e=>e.people).length+' von 50 Fotos zeigen Personen. <a href="pexels-credits.json">Quellen und Metadaten</a></p><section>'+cards.slice(50).join('')+
  '</section><h2>Bestand · Lorem Picsum</h2><section>'+cards.slice(0,50).join('')+'</section>');
 return {originals,credits,files:credits.map(c=>join(folder,c.file))};
}
function escapeHtml(text){return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')}
function digest(bytes){return createHash('sha256').update(bytes).digest('hex')}
module.exports={prepareCatalog,validateCatalog};
if(require.main===module)prepareCatalog().then(({credits})=>console.log('PASS 100 unique files, 50 additions,',credits.filter(c=>c.people).length,'with people')).catch(e=>{console.error(e);process.exitCode=1});
