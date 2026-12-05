const {app,BrowserWindow,ipcMain,dialog,screen,Menu}=require('electron');
const fs=require('node:fs'), fsp=fs.promises, path=require('node:path'), {pathToFileURL}=require('node:url'), {randomUUID}=require('node:crypto');
const {catalog,missing,templates,types}=require('./data.cjs');
const {scanHymnalReport,emptyReport,mergeSelected}=require('./hymnal.cjs');
let hymns=[],hymnalReport=emptyReport();
async function refreshHymnal(root){const result=await mergeSelected(root,state.hymnalFiles||[],await scanHymnalReport(root));hymns=result.items;hymnalReport=result.report;return {hymns,hymnalReport}}
let control,output,state,library=[],live=null,displayId=null, black=false;
const norm=s=>s.normalize('NFC').replace(/\\/g,'/').toLowerCase();
const file=()=>path.join(app.getPath('userData'),'studio.json');
function persist(){const p=file();fs.writeFileSync(p+'.tmp',JSON.stringify(state,null,2));fs.renameSync(p+'.tmp',p);}
function defaults(){return {folder:'',hymnalFolder:'',hymnalFiles:[],program:[],name:'Mi programa',inside:true,custom:[],candidates:[]}}
function read(){try{return {...defaults(),...JSON.parse(fs.readFileSync(file(),'utf8'))}}catch{return defaults()}}
async function scan(root){
 const found=new Map(),known=new Map(catalog.map(x=>[norm(x.relativePath),x]));let count=0;
 if(root){const base=await fsp.realpath(root);
 async function walk(dir,depth){if(depth>15)return;for(const e of await fsp.readdir(dir,{withFileTypes:true})){if(e.name.startsWith('.')||e.isSymbolicLink())continue;const full=path.join(dir,e.name);if(e.isDirectory())await walk(full,depth+1);else if(e.isFile()&&types[path.extname(e.name).toLowerCase()]){if(++count>20000)throw Error('Máximo 20 000 archivos.');const relativePath=path.relative(base,full).split(path.sep).join('/'),a=known.get(norm(relativePath));const id=a?.id||'local.'+Buffer.from(relativePath).toString('base64url');found.set(id,{id,title:a?.title||path.parse(e.name).name,category:a?.category||'Multimedia',relativePath,type:types[path.extname(e.name).toLowerCase()],url:pathToFileURL(full).href,available:true});}}}
 await walk(base,0);}
 return [...catalog.map(a=>found.get(a.id)||{...a,available:false,type:types[path.extname(a.relativePath).toLowerCase()]}),...missing.map(a=>({...a,available:false})),...[...found.values()].filter(a=>!catalog.some(c=>c.id===a.id))];
}
const prefs={preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,autoplayPolicy:'no-user-gesture-required'};
function secure(w){w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());}
function displays(){return screen.getAllDisplays().map(d=>({id:d.id,label:d.label||'Pantalla '+d.id,width:d.size.width,height:d.size.height,primary:d.id===screen.getPrimaryDisplay().id}))}
function sendLive(){if(output&&!output.isDestroyed())output.webContents.send('live',{scene:live,black});}
function showOutput(id){const all=screen.getAllDisplays();const d=all.find(d=>d.id===Number(id))||all.find(d=>d.id!==screen.getPrimaryDisplay().id)||screen.getPrimaryDisplay();displayId=d.id;
 if(output&&!output.isDestroyed()){output.setFullScreen(false);output.setBounds(d.bounds);output.setFullScreen(true);if(d.id===screen.getPrimaryDisplay().id)output.show();else output.showInactive();sendLive();return;}
 output=new BrowserWindow({...d.bounds,frame:false,fullscreen:true,backgroundColor:'#000000',webPreferences:prefs,show:false});secure(output);output.loadFile('ui/output.html');output.webContents.on('did-finish-load',sendLive);output.once('ready-to-show',()=>{if(d.id===screen.getPrimaryDisplay().id)output?.show();else output?.showInactive()});output.webContents.on('before-input-event',(e,input)=>{if(input.key==='Escape'&&input.type==='keyDown'){e.preventDefault();output?.close()}});output.on('closed',()=>{output=null;control?.webContents.send('output-closed');});
}
function guard(e){if(e.sender!==control?.webContents)throw Error('Operación no autorizada')}
const handle=(name,fn)=>ipcMain.handle(name,async(e,...args)=>{guard(e);return fn(...args)});
app.whenReady().then(async()=>{
 Menu.setApplicationMenu(null);state=read();try{library=await scan(state.folder)}catch{library=await scan('')}
 await refreshHymnal(state.hymnalFolder)
 handle('state',()=>({state,library,hymns,hymnalReport,displays:displays(),templates:Object.entries(templates).map(([id,t])=>({id,title:t.title,pages:t.pages}))}));
 handle('folder',async()=>{const r=await dialog.showOpenDialog(control,{properties:['openDirectory'],title:'Selecciona la biblioteca oficial JA'});if(r.canceled)return null;const next=await scan(r.filePaths[0]);state.folder=r.filePaths[0];library=next;persist();return {folder:state.folder,library};});
 handle('rescan',async()=>{library=await scan(state.folder);return library;});
 handle('hymnal-folder',async()=>{const r=await dialog.showOpenDialog(control,{properties:['openDirectory'],title:'Selecciona la carpeta de tu himnario adventista'});if(r.canceled)return null;await refreshHymnal(r.filePaths[0]);state.hymnalFolder=r.filePaths[0];persist();return {folder:state.hymnalFolder,hymns,hymnalReport};});
 handle('hymnal-rescan',()=>refreshHymnal(state.hymnalFolder));
 handle('hymnal-files',async()=>{const r=await dialog.showOpenDialog(control,{properties:['openFile','multiSelections'],title:'Selecciona los himnos directamente (Ctrl+A para todos)',defaultPath:state.hymnalFolder||app.getPath('documents'),filters:[{name:'Todos los archivos',extensions:['*']}]});if(r.canceled)return null;state.hymnalFiles=[...new Set([...(state.hymnalFiles||[]),...r.filePaths])].slice(0,20000);if(!state.hymnalFolder&&r.filePaths.length)state.hymnalFolder=path.dirname(r.filePaths[0]);await refreshHymnal(state.hymnalFolder);persist();return {folder:state.hymnalFolder,hymns,hymnalReport};});
 handle('hymnal-clear-files',async()=>{state.hymnalFiles=[];await refreshHymnal(state.hymnalFolder);persist();return {hymns,hymnalReport};});
 handle('save',patch=>{for(const k of ['program','name','inside','custom','candidates'])if(Object.hasOwn(patch,k))state[k]=patch[k];persist();return true});
 handle('template',(id,inside,invest)=>{if(!templates[id])throw Error('Plantilla desconocida');return templates[id].build(inside,invest)});
 handle('displays',displays);handle('open-output',id=>{showOutput(id);return true});handle('close-output',()=>{output?.close();return true});
 handle('project',scene=>{if(!scene||!['image','video','text'].includes(scene.type))throw Error('Escena no válida');live=scene;black=false;sendLive();return true});
 handle('black',v=>{black=!!v;sendLive();return black});
 handle('transport',cmd=>{if(output&&!output.isDestroyed())output.webContents.send('transport',cmd);return true});
 handle('photo',async()=>{const r=await dialog.showOpenDialog(control,{properties:['openFile'],filters:[{name:'Fotos',extensions:['jpg','jpeg','png','webp']}]});if(r.canceled)return null;const src=r.filePaths[0];const dir=path.join(app.getPath('userData'),'fotos');await fsp.mkdir(dir,{recursive:true});const dest=path.join(dir,randomUUID()+path.extname(src).toLowerCase());await fsp.copyFile(src,dest);return pathToFileURL(dest).href;});
 control=new BrowserWindow({width:1480,height:960,minWidth:1080,minHeight:700,backgroundColor:'#111827',webPreferences:prefs,title:'JA Studio'});secure(control);control.loadFile('ui/control/index.html');
 control.on('closed',()=>{control=null;output?.close();app.quit()});screen.on('display-removed',(_e,d)=>{if(d.id===displayId)output?.close();control?.webContents.send('displays-changed')});screen.on('display-added',()=>control?.webContents.send('displays-changed'));
});
app.on('window-all-closed',()=>app.quit());
