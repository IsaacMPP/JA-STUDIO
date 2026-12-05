const fs=require('node:fs').promises;
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {types}=require('./data.cjs');
const nativeTypes={...types,'.m4v':'video','.mkv':'video','.ogv':'video','.opus':'audio','.flac':'audio','.bmp':'image','.avif':'image'};
const additionalTypes={'.avi':'video','.wmv':'video','.mpg':'video','.mpeg':'video','.asf':'video','.3gp':'video','.ts':'video','.mts':'video','.m2ts':'video','.vob':'video','.flv':'video','.f4v':'video','.divx':'video','.m2v':'video','.wma':'audio','.aiff':'audio','.aif':'audio','.mka':'audio','.mp2':'audio'};
const formats={...nativeTypes,...additionalTypes};
function hymnNumber(stem){const m=stem.match(/^(?:(?:himno(?:\s+adventista)?|ha|h)\s*[-_.#]?\s*)?0*(\d{1,4})(?=$|[\s._\-–—)])/i);return m?Number(m[1]):null}
function describe(stem,parent){const own=hymnNumber(stem),folder=hymnNumber(parent);const n=own??folder;const title=stem.replace(/_/g,' ').trim();return {title:n!==null&&own===null?String(n).padStart(3,'0')+' · '+title:title,hymnNumber:n}}
const emptyReport=()=>({filesSeen:0,directories:0,indexed:0,extensions:{},unsupported:{},errors:[],errorCount:0,limited:false});
async function scanHymnalReport(root){
 const report=emptyReport(),items=[],visited=new Set();if(!root)return {items,report};
 const base=path.resolve(root);const increment=(map,key)=>{map[key]=(map[key]||0)+1};
 const problem=(relative,e)=>{report.errorCount++;if(report.errors.length<10)report.errors.push({relativePath:relative||'.',code:e?.code||'READ_ERROR'});};
 async function walk(dir,depth){
 if(depth>25){report.limited=true;return}
 let key;try{key=await fs.realpath(dir)}catch(e){problem(path.relative(base,dir),e);return}
 if(process.platform==='win32')key=key.toLowerCase();
 if(visited.has(key))return;visited.add(key);report.directories++;
 let names;try{names=await fs.readdir(dir)}catch(e){problem(path.relative(base,dir),e);return}
 names.sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
 for(const name of names){
 if(name==='.DS_Store'||name.toLowerCase()==='thumbs.db'||name.toLowerCase()==='desktop.ini')continue;
 const full=path.join(dir,name),relativePath=path.relative(base,full).split(path.sep).join('/');
 let stat;try{stat=await fs.stat(full)}catch(e){problem(relativePath,e);continue}
 if(stat.isDirectory()){await walk(full,depth+1);if(report.limited&&report.filesSeen>=20000)return;continue}
 if(!stat.isFile())continue;
 if(report.filesSeen>=20000){report.limited=true;return}
 report.filesSeen++;
 const ext=path.extname(name).toLowerCase(),extKey=ext||'(sin extensión)';increment(report.extensions,extKey);
 if(!Object.hasOwn(formats,ext)){increment(report.unsupported,extKey);continue}
 const info=describe(path.parse(name).name,path.basename(dir===base?'':dir));
 items.push({id:'hymn.'+Buffer.from(relativePath.normalize('NFC').toLowerCase()).toString('base64url'),category:'Himnario',...info,relativePath,type:formats[ext],url:pathToFileURL(full).href,available:true,extension:ext,compatibilityWarning:Object.hasOwn(additionalTypes,ext)});
 }}
 await walk(base,0);
 items.sort((a,b)=>(a.hymnNumber??Infinity)-(b.hymnNumber??Infinity)||a.title.localeCompare(b.title,'es',{numeric:true})||a.relativePath.localeCompare(b.relativePath,'es'));
 report.indexed=items.length;return {items,report};
}
async function scanHymnal(root){return (await scanHymnalReport(root)).items}
module.exports={scanHymnal,scanHymnalReport,hymnNumber,describe,emptyReport};
