import {towerAudio} from './tower-narration.js';
import {shibuyaAudio} from './shibuya-audio.js?v=invite82';
import {nightAudio} from './koharu-night.js';

// Only Koharu's Japanese track ships in the contest edition. Changing the
// UI or subtitle language must never change the clip index or request a pack.
const bundles=new Map();
const nightVersions=['six-d92c0688','shops-88cc9ab5',370,363,364,364,'shops-43bfca36','yotsui-b0f086d9','cafe-1','cafe-1',360];
function cached(cache,id,limit,read){
 let pending=cache.get(id);
 if(pending)cache.delete(id);
 else pending=(async()=>{
  for(let attempt=0;;attempt++){
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),4200);
   try{
    const response=await fetch(new URL('./akari/'+id,import.meta.url),{signal:abort.signal});
    if(!response.ok)throw Error('Voice pack '+response.status);
    return await read(response)
   }catch(err){if(attempt)throw err}
   finally{clearTimeout(timer)}
  }
 })().catch(err=>{if(cache.get(id)===pending)cache.delete(id);throw err});
 cache.set(id,pending);
 if(cache.size>limit)cache.delete(cache.keys().next().value);
 return pending
}
async function compressed(line){
 const tower=towerAudio.get(line);if(tower){const [id,start,end]=tower.clip;return (await cached(bundles,'tower-'+id+'.bin?v=port1',nightVersions.length,async r=>{const b=await r.arrayBuffer();if(b.byteLength<end)throw Error('Incomplete tower voice pack');return b})).slice(start,end)}
 const western=shibuyaAudio.get(line);
 if(western){const [id,start,end]=western.clip;return (await cached(bundles,'shibuya-'+id+'.bin?v='+(id==='modern-0'?'shutoko81-modern':'takebashi-20270102'),nightVersions.length,async r=>{const b=await r.arrayBuffer();if(b.byteLength<end)throw Error('Incomplete Shibuya voice pack');return b})).slice(start,end)}
 const take=nightAudio.get(line);
 if(!take)throw Error('Unknown night tour cue');
 const [id,start,end]=take.clip;
 const file='night-koharu-'+id+'.bin?v='+nightVersions[id];
 const data=await cached(bundles,file,nightVersions.length,async response=>{
   const bytes=await response.arrayBuffer();
   if(bytes.byteLength<end)throw Error('Incomplete voice pack');
   return bytes
 });
 if(data.byteLength<end){bundles.delete(file);throw Error('Incomplete voice pack')}
 return data.slice(start,end)
}
export function prepareGuide(line){compressed(line).catch(()=>{})}
export async function decodeClip(line,ctx){
 return ctx.decodeAudioData(await compressed(line))
}
