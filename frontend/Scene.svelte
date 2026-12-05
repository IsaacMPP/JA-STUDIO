<script lang="ts">
 import {Monitor, Image, Music2, Film, AlertCircle} from 'lucide-svelte';
 import type {Asset, Scene} from './types';
 export let item:Asset|Scene|null=null;
 export let preview=false;
 export let black=false;
 let mediaError=false;
 $: if(item){mediaError=false;}
 $: pending=item && 'available' in item && item.available===false;
</script>
<div class="canvas">
 {#if black}<div class="empty"><Monitor size={24}/><span>Pantalla negra</span></div>
 {:else if !item}<div class="empty"><Monitor size={25}/><span>{preview?'Selecciona un recurso':'Sin contenido en vivo'}</span></div>
 {:else if mediaError}<div class="empty warning"><AlertCircle size={25}/><span>No se pudo reproducir este archivo</span><small>Comprueba el códec o convierte el video a MP4 H.264/AAC.</small></div>
 {:else if pending}<div class="empty warning"><AlertCircle size={25}/><span>Recurso pendiente</span><small>{item.title}</small></div>
 {:else if item.type==='image' && item.url}<img src={item.url} alt={item.title}/>
 {:else if item.type==='video' && item.url}{#key item.url}<video src={item.url} muted preload="metadata" controls={preview} playsinline on:error={()=>mediaError=true}></video>{/key}
 {:else if item.type==='audio'}<div class="empty"><Music2 size={30}/><span>{item.title}</span><small>Audio independiente</small></div>
 {:else}<div class="slide">{#if item.photo}<img class="portrait" src={item.photo} alt=""/>{/if}{#if item.club}<small>{item.club}</small>{/if}<strong>{item.title}</strong>{#if item.body}<p>{item.body}</p>{/if}</div>{/if}
</div>
<style>
.canvas{width:100%;aspect-ratio:16/9;position:relative;background:#08090c;border:1px solid #272a33;border-radius:7px;overflow:hidden;display:grid;place-items:center;container-type:inline-size}
.canvas>img,.canvas>video{width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
.empty{display:flex;flex-direction:column;align-items:center;gap:8px;color:#757d8e;text-align:center;padding:12px;font-size:12px}.empty small{font-size:10px}.warning{color:#d5a46e}
.slide{width:100%;height:100%;position:absolute;inset:0;background:linear-gradient(145deg,#142133,#34465e);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:6%;gap:4px;overflow:hidden;color:#fff}.slide strong{font-size:5cqw;line-height:1.12;overflow-wrap:anywhere}.slide p{font-size:3.2cqw;white-space:pre-wrap;margin:0}.slide small{color:#e6bd7e;font-size:2.5cqw;letter-spacing:.08em;text-transform:uppercase}.portrait{max-height:48%;max-width:45%;object-fit:contain;border:1px solid #b99d70;border-radius:3px}
</style>