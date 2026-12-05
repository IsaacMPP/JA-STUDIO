const {test}=require('node:test');const assert=require('node:assert/strict');const {catalog,missing,templates,honors}=require('./data.cjs');
test('inventario: 22 archivos, ids y rutas únicas',()=>{assert.equal(catalog.length,22);assert.equal(new Set(catalog.map(a=>a.id)).size,22);assert.equal(new Set(catalog.map(a=>a.relativePath)).size,22)});
test('honores: orden y contexto',()=>{const a=honors(true,true).map(c=>c.asset);for(const seq of [['mx.juramento','ja.biblia','ja.voto','gm.himno','co.voto','av.voto'],['co.voto','co.ley','co.himno']])for(let i=1;i<seq.length;i++)assert.ok(a.indexOf(seq[i])>a.indexOf(seq[i-1]));assert.ok(a.includes('mx.dios'));assert.ok(honors(false).some(c=>c.asset==='mx.himno'));assert.equal(honors(false,false).filter(c=>c.asset==='ja.legion').length,1);assert.equal(honors(true,true).filter(c=>c.asset==='ja.legion').length,2)});
test('plantillas y referencias',()=>{assert.equal(Object.keys(templates).length,8);const ids=new Set([...catalog,...missing].map(a=>a.id));for(const t of Object.values(templates))for(const c of t.build(true)){assert.ok(c.title);assert.ok(!c.asset||ids.has(c.asset));assert.ok(c.minutes>=0)}});
test('investidura: orden de clubes',()=>{const q=templates.investidura.build(true).map(c=>c.title);const clubs=['Líderes Juveniles','Guías Mayores','Conquistadores','Aventureros','Clases agrupadas'];for(let i=1;i<clubs.length;i++)assert.ok(q.indexOf('Investidura · '+clubs[i])>q.indexOf('Investidura · '+clubs[i-1]));});

test('himnario: números, subcarpetas, formatos y orden',async()=>{
 const {scanHymnal,hymnNumber}=require('./hymnal.cjs');
 const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'ja-hymn-'));
 try{
 await fs.mkdir(path.join(dir,'Himno 010'));
 for(const name of ['001 - Santo.mp4','002 - Amor.wav','Himno 010/pista.mp3','notas.pdf','003 - Imagen.png'])await fs.writeFile(path.join(dir,name),'test');
 const rows=await scanHymnal(dir);
 assert.deepEqual(rows.map(a=>a.hymnNumber),[1,2,3,10]);
 assert.equal(rows[0].type,'video');assert.equal(rows[1].type,'audio');
 assert.ok(rows.every(a=>a.id.startsWith('hymn.')&&a.url.startsWith('file:')));
 assert.equal(hymnNumber('HA 007 - Alegría'),7);
 assert.deepEqual(await scanHymnal(''),[]);
 }finally{await fs.rm(dir,{recursive:true,force:true})}
});

test('himnario: diagnóstico de formatos antiguos, mayúsculas y archivos no admitidos',async()=>{
 const {scanHymnalReport}=require('./hymnal.cjs');
 const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'ja-hymn-report-'));
 try{
 await fs.mkdir(path.join(dir,'Videos'));
 for(const name of ['003 Unidos en espíritu.MP4','004 Alabanzas sin cesar.WMV','Videos/005 A ti glorioso Dios.AVI','006 - Himno.MPG','sin extensión','notas.pdf'])await fs.writeFile(path.join(dir,name),'test');
 const {items,report}=await scanHymnalReport(dir);
 assert.deepEqual(items.map(a=>a.hymnNumber),[3,4,5,6]);
 assert.equal(report.filesSeen,6);assert.equal(report.directories,2);assert.equal(report.indexed,4);
 assert.equal(report.extensions['.wmv'],1);assert.equal(report.unsupported['.pdf'],1);
 assert.equal(report.unsupported['(sin extensión)'],1);
 assert.equal(items[0].compatibilityWarning,false);assert.equal(items[1].compatibilityWarning,true);
 const bad=await scanHymnalReport(path.join(dir,'missing'));assert.equal(bad.report.errorCount,1);
 }finally{await fs.rm(dir,{recursive:true,force:true})}
});

test('himnario: selección directa cuando el escáner devuelve cero',async()=>{
 const {mergeSelected,scanHymnalReport}=require('./hymnal.cjs');
 const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'ja-hymn-direct-'));
 try{
 const root=path.join(dir,'empty');await fs.mkdir(root);
 const full=path.join(dir,'001 Cantad alegres.mp4');await fs.writeFile(full,'test');
 const result=await mergeSelected(root,[full,full],await scanHymnalReport(root));
 assert.equal(result.items.length,1);assert.equal(result.report.manualCount,1);
 assert.equal(result.report.filesSeen,0);assert.equal(result.report.indexed,1);
 assert.equal(result.items[0].hymnNumber,1);
 const other=await mergeSelected(dir,[full],await scanHymnalReport(dir));assert.equal(other.items.length,1);
 }finally{await fs.rm(dir,{recursive:true,force:true})}
});
