const {join}=require('node:path');
const {fixtureDir}=require('./support/paths.cjs');
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas');
fs.mkdirSync(fixtureDir,{recursive:true});
for(let i=1;i<=8;i++){const w=320+(i%3)*120,h=240+(i%4)*100,c=createCanvas(w,h),x=c.getContext('2d');const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'hsl('+i*43+',65%,65%)');g.addColorStop(1,'hsl('+i*37+',60%,25%)');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#ffddb8';x.beginPath();x.arc(w*.55,h*.29,Math.min(w,h)*.15,0,Math.PI*2);x.fill();x.fillStyle='#24556b';x.fillRect(w*.35,h*.44,w*.4,h*.52);fs.writeFileSync(join(fixtureDir,'Foto_'+i+'.jpg'),c.toBuffer('image/jpeg'));}
