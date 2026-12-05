const fs=require('node:fs').promises;
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {types}=require('./data.cjs');
const supported=new Set(['.mp4','.webm','.mov','.mp3','.wav','.m4a','.ogg','.aac','.png','.jpg','.jpeg','.webp','.gif']);
function hymnNumber(stem){const m=stem.match(/^(?:(?:himno(?:\s+adventista)?|ha|h)\s*[-_.#]?\s*)?0*(\d{1,4})(?=$|[\s._\-–—)])/i);return m?Number(m[1]):null}
function describe(stem,parent){const own=hymnNumber(stem),folder=hymnNumber(parent);const n=own??folder;const title=stem.replace(/_/g,' ').trim();return {title:n!==null&&own===null?String(n).padStart(3,'0')+' · '+title:title,hymnNumber:n}}
async function scanHymnal(root){
 if(!root)return [];
 const base=await fs.realpath(root),items=[];let count=0;
 async function walk(dir,depth){if(depth>15)return;
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
 if(entry.name.startsWith('.')||entry.isSymbolicLink())continue;
 const full=path.join(dir,entry.name);
 if(entry.isDirectory()){await walk(full,depth+1);continue}
 const ext=path.extname(entry.name).toLowerCase();if(!entry.isFile()||!supported.has(ext))continue;
 if(++count>20000)throw Error('El himnario supera el máximo de 20 000 archivos.');
 const relativePath=path.relative(base,full).split(path.sep).join('/');
 const info=describe(path.parse(entry.name).name,path.basename(dir===base?'':dir));
 items.push({id:'hymn.'+Buffer.from(relativePath.normalize('NFC').toLowerCase()).toString('base64url'),category:'Himnario',...info,relativePath,type:types[ext],url:pathToFileURL(full).href,available:true});
 }}
 await walk(base,0);
 return items.sort((a,b)=>(a.hymnNumber??Infinity)-(b.hymnNumber??Infinity)||a.title.localeCompare(b.title,'es',{numeric:true})||a.relativePath.localeCompare(b.relativePath,'es'));
}
module.exports={scanHymnal,hymnNumber,describe};
