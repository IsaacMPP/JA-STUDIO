const catalog = [
['av.voto','Aventureros','Voto de Aventureros','AVENTUREROS/voto aventureros.png'],
['av.ley','Aventureros','Ley de Aventureros','AVENTUREROS/ley de aventureros.png'],
['av.himno','Aventureros','Himno de Aventureros','AVENTUREROS/Aventureros.mp4'],
['mx.juramento','México','Juramento a la bandera','BANDERA MEXICANA/juramento.png'],
['mx.dios','México','Dios guarde a México','BANDERA MEXICANA/Dios guarde a Mexico.mp4'],
['mx.himno','México','Himno Nacional Mexicano','BANDERA MEXICANA/Himno Nacional Mexicano.mp4'],
['co.voto','Conquistadores','Voto del Conquistador','CONQUISTADORES/Voto del conquistador_1.png'],
['co.ley','Conquistadores','Ley del Conquistador','CONQUISTADORES/Ley del Conquistador.png'],
['co.himno','Conquistadores','Himno de Conquistadores','CONQUISTADORES/Conquistadores.mp4'],
['gm.voto','Guías Mayores','Voto de Guías Mayores','GUIAS MAYORES/voto guias.png'],
['gm.blanco','Guías Mayores','Blanco de Guías Mayores','GUIAS MAYORES/blanco guias.png'],
['gm.lema','Guías Mayores','Lema de Guías Mayores','GUIAS MAYORES/lema GUias.png'],
['gm.himno','Guías Mayores','Himno de Guías Mayores','GUIAS MAYORES/Guias Mayores.mp4'],
['ja.voto','JA y Líderes Juveniles','Voto JA','JA/Voto JA.jpg'],
['ja.blanco','JA y Líderes Juveniles','Blanco JA','JA/Blanco.jpg'],
['ja.lema','JA y Líderes Juveniles','Lema JA','JA/Lema.jpg'],
['ja.mision','JA y Líderes Juveniles','Misión JA','JA/Mision.jpg'],
['ja.biblia','JA y Líderes Juveniles','Voto a la Biblia','JA/Voto a la Biblia.jpg'],
['ja.himno','JA y Líderes Juveniles','Quiero ser un JA fiel','JA/Quiero ser un JA fiel.mp4'],
['audio.banderas','Audio ceremonial','Entrada de banderas del MJ','Entrada de banderas del MJ (para ceremonias).mp3'],
['audio.oficiales','Audio ceremonial','Entrada de oficiales y aspirantes','Entrada oficiales y aspirantes.m4a'],
['audio.previa','Audio ceremonial','Música previa','Musica previa.wav']
].map(([id,category,title,relativePath])=>({id,category,title,relativePath}));
const missing=[
['mx.marcha','México','Marcha de entrada de México'],
['mx.toque','México','Toque de Bandera'],
['biblia.marcha','Audio ceremonial','Instrumental de entrada de la Biblia'],
['ja.legion','JA y Líderes Juveniles','Legión de Honor'],
['ja.cada','JA y Líderes Juveniles','En cada Iglesia un Club']
].map(([id,category,title])=>({id,category,title}));
const cue=(title,minutes=0,asset='',note='')=>({title,minutes,asset,note});
function honors(inside=true,invest=false){return [
cue('Entrada de la bandera de México',0,inside?'mx.marcha':'mx.toque','P. 34: dentro, Dios guarde a México instrumental; fuera, Toque de Bandera. P. 27 señala Toque de Bandera para investidura: confirmar variante.'),
cue('Juramento a la bandera',0,'mx.juramento','Firmes; saludo conforme al manual.'),
cue(inside?'Dios guarde a México':'Himno Nacional Mexicano',0,inside?'mx.dios':'mx.himno'),
cue('Entrada de la Biblia',0,'biblia.marcha','Saludo con mano empuñada sobre el corazón.'),
cue('Voto a la Biblia',0,'ja.biblia'),
cue('Entrada de banderas del Ministerio Juvenil',0,'audio.banderas','Entran juntas: JA, Guías Mayores, Conquistadores, Aventureros.'),
cue('Voto JA',0,'ja.voto'),cue('Blanco JA',0,'ja.blanco'),cue('Lema JA',0,'ja.lema'),
cue('Legión de Honor · Líderes Juveniles',0,'ja.legion','Incluir en actividades de Líderes Juveniles; confirmar momento.'),
...(invest?[cue('Legión de Honor · Guías Mayores',0,'ja.legion','Solo en investiduras, p. 36.')]:[]),
cue('Himno de Guías Mayores',0,'gm.himno'),
cue('Voto del Conquistador',0,'co.voto'),cue('Ley del Conquistador',0,'co.ley'),cue('Himno de Conquistadores',0,'co.himno'),
cue('Voto de Aventureros',0,'av.voto'),cue('Ley de Aventureros',0,'av.ley'),cue('Himno de Aventureros',0,'av.himno'),
cue('Oración',0,'','Dirige un Conquistador; todos se sientan.')]}
const intro=(inside,invest=false)=>[cue('Oración y ejercicio de canto',10),cue('Entrada de oficiales',2,'audio.oficiales'),cue('Entrada de clubes',8,'audio.oficiales'),cue('Honores',20,'','Los siguientes pasos forman parte de este bloque de 20 minutos.'),...honors(inside,invest),cue('Bienvenida y oración',2)];
const end=(a,b)=>[cue('Salida de banderas',a,'','México primero; luego banderas JA a Aventureros. Confirmar marcha.'),cue('Salida de oficiales y clubes',b,'audio.oficiales')];
const titles=s=>s.split('|').map(x=>cue(x));
const templates={
'honores':{title:'Honores a banderas',pages:'34–37',build:(i,v)=>honors(i,v)},
'apertura':{title:'Apertura de clubes',pages:'6–10',build:i=>[...intro(i),cue('Video',3),cue('Canto especial · Guía Mayor',5),cue('Lectura bíblica',1),cue('Mensaje y llamado',25),cue('Imposición de cordón de mando',5,'ja.voto'),cue('Declaratoria de apertura',2),cue('Ceremonia de velas',20,'','Espíritu Santo, LJ, GM, Conquistadores y Aventureros. Se entrega pin de iniciación o bordado JA, no pañoleta.'),cue('Canto especial · Aventurero',5),cue('Oración de consagración',5),cue('Presentación de directivas',8,'','LJ a Aventureros.'),cue('Canto congregacional',4,'ja.cada'),cue('Oración final',1),...end(3,2)]},
'panoletas':{title:'Imposición de pañoletas',pages:'11–15',build:i=>[...intro(i).map(x=>x.title==='Bienvenida y oración'?{...x,minutes:3}:x),cue('Explicación de la ceremonia',3),cue('Imposición de pañoletas',15,'','LJ → GM → Conquistadores → Aventureros. Repetir voto antes de colocar pañoleta; no pin de iniciación.'),cue('Canto especial',5),cue('Lectura bíblica',1),cue('Mensaje',25),cue('Llamado y compromiso',7,'','Velas y oración.'),cue('Canto congregacional',5,'ja.cada'),cue('Oración de consagración',2),...end(3,2)]},
'investidura':{title:'Investidura de clubes JA',pages:'27–30',build:i=>[...intro(i,true),cue('Video Club de Aventureros',3),cue('Canto especial · Aventureros',5),cue('Video Club de Conquistadores',1,'','Manual: tiempo en tabla 1 min, máximo 3 min en texto.'),cue('Canto especial · Conquistadores',5),cue('Canto congregacional',5,'ja.cada'),cue('Lectura bíblica',2),cue('Mensaje y llamado',25),cue('Certificación de investidura',5,'','Autorización de Asociación/Misión; certifican directores de LJ a Aventureros.'),cue('Investidura',25,'','Insertar aspirantes en sus bloques. Solo botones de clase y barras de avanzado, no pañoletas.'),...['Líderes Juveniles','Guías Mayores','Conquistadores','Aventureros','Clases agrupadas'].map(x=>cue('Investidura · '+x,0,'',x==='Clases agrupadas'?'P. 29: después de Aventureros; p. 24: reconocimientos. Reubicar según indicación autorizada.':'Proyectar nombres y fotos en orden de clase.')),cue('Encomienda y desafío',5),cue('Barra de buena conducta',5,'','Solo Conquistadores.'),cue('Estrellas de servicio y reconocimientos',5,'','Conquistadores antes de Aventureros.'),cue('Oración final',2),...end(5,3)]},
'av_es':{title:'Día Mundial del Aventurero · Escuela Sabática',pages:'16–19',build:()=>titles('Introducción y diálogo|Lectura bíblica · Juan 14:2|Canto tema|Parte especial|Representación · Preparándonos para la eternidad|Llamado y oración|Lección de Escuela Sabática|Presentación de Aventureros|Llamado final|Oración final')},
'av_cd':{title:'Día Mundial del Aventurero · Culto Divino',pages:'19',build:()=>titles('Canto de apertura|Entrada de oficiantes|Honores|Doxología|Oración|Participación musical|Lectura bíblica|Diezmos y ofrendas|Participación especial|Sermón|Canto final|Oración final|Almuerzo')},
'co_1':{title:'Día Mundial del Conquistador · Opción 1',pages:'20',build:()=>titles('Entrada de oficiantes|Oración en silencio|Doxología|Invocación|Presentación de colores|Entrada de Conquistadores|Honores a banderas|Congregación y Conquistadores se sientan|Lectura bíblica|Himno|Oración congregacional|Diezmos y ofrendas|Música especial|Reporte de Conquistadores|Sermón|Himno|Oración final|Salida de oficiantes')},
'co_2':{title:'Día Mundial del Conquistador · Opción 2',pages:'21',build:()=>[...titles('Entrada de ministros y oficiantes|Doxología e invocación|Entrada del club'),cue('Himno de Conquistadores',0,'co.himno'),cue('Voto',0,'co.voto'),cue('Ley',0,'co.ley'),...titles('Colocación de banderas|Lectura bíblica|Oración|Bienvenida y reporte|Música especial|¿Por qué soy un Conquistador?|Historia del club|Diezmos y ofrendas|Música especial|Sermón|Himno|Bendición|Salida de oficiales|Salida de banderas|Salida de miembros')]}
};
const types={'.png':'image','.jpg':'image','.jpeg':'image','.webp':'image','.gif':'image','.mp4':'video','.webm':'video','.mov':'video','.mp3':'audio','.wav':'audio','.m4a':'audio','.ogg':'audio','.aac':'audio'};
module.exports={catalog,missing,templates,honors,types};
