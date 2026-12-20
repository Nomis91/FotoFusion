const {mkdirSync}=require('node:fs');
const {join}=require('node:path');

const artifacts=join(__dirname,'..','.artifacts');
const fixtureDir=join(artifacts,'photos');

function artifact(name){
 mkdirSync(artifacts,{recursive:true});
 return join(artifacts,name);
}

module.exports={
 appFile:join(__dirname,'..','..','Mosaumio.html'),
 artifact,
 fixtureDir
};
