const {contextBridge,ipcRenderer}=require('electron');
const call=(name)=>(...a)=>ipcRenderer.invoke(name,...a);
const on=(name)=>(fn)=>{ipcRenderer.on(name,(_e,x)=>fn(x));};
contextBridge.exposeInMainWorld('ja',{
state:call('state'),hymnalFolder:call('hymnal-folder'),hymnalFiles:call('hymnal-files'),hymnalClearFiles:call('hymnal-clear-files'),hymnalRescan:call('hymnal-rescan'),folder:call('folder'),rescan:call('rescan'),save:call('save'),template:call('template'),
displays:call('displays'),openOutput:call('open-output'),closeOutput:call('close-output'),
project:call('project'),black:call('black'),transport:call('transport'),photo:call('photo'),
onLive:on('live'),onTransport:on('transport'),onClosed:on('output-closed'),onDisplays:on('displays-changed')
});
