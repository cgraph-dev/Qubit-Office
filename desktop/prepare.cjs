const fs=require('node:fs');
const {join,basename}=require('node:path');
const root=join(__dirname,'..'), out=join(__dirname,'runtime');
if(require('../package.json').version!==require('./package.json').version) throw Error('Desktop version mismatch');
fs.rmSync(out,{force:true,recursive:true});
fs.mkdirSync(out);
for(const name of ['dist','package.json','package-lock.json','LICENSE'])
  fs.cpSync(join(root,name),join(out,name),{recursive:true});
fs.copyFileSync(process.execPath,join(out,basename(process.execPath)));
const license=[join(process.execPath,'..','..','LICENSE'),join(process.execPath,'..','LICENSE')].find(fs.existsSync);
if(!license) throw Error('Node license missing');
fs.copyFileSync(license,join(out,'NODE-LICENSE.txt'));
