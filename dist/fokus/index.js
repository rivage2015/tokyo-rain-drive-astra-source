// Loaded only on an explicit selection. Contest design lock v2 body; existing engine and cockpit preserved.
import {makeElise} from './liora-original.js?v=63b'
import {makeCockpit} from './cockpit.js'
import {EliseVoice,eliseTelemetry} from './elise-sound.js'
export function createFokus(){
 const telemetry=eliseTelemetry()
 return {model:makeElise(), makeCockpit, reset(){telemetry({driving:false})}, drive(args,tunnel,transmission=null){
   args.kind=4
   args.taxi=false
   args.transmission=transmission
   const power=telemetry(args)
   if(power){
     power.sport=true
     power.tunnel=!!tunnel
     args.transmission=power
     args.fokusPower=power
     args.connectFokus=connectFokus
   }
 }}
}
const modules=new WeakMap()
function connectFokus(ctx,out){
 let node=null, power=null, closed=false
 // Only the sports engine is boosted; the existing master soft limiter remains.
 const amp=ctx.createGain();amp.gain.value=2.4;amp.connect(out)
 function fallback(){
   if(closed||!ctx.createScriptProcessor)return
   const voice=new EliseVoice(ctx.sampleRate)
   node=ctx.createScriptProcessor(2048,0,2)
   node.onaudioprocess=({outputBuffer:b})=>{
     voice.power=power
     voice.render(b.getChannelData(0),b.getChannelData(1))
   }
   node.connect(amp)
 }
 if(ctx.audioWorklet&&globalThis.AudioWorkletNode){
   if(!modules.has(ctx))modules.set(ctx,ctx.audioWorklet.addModule(new URL('./elise-sound.js',import.meta.url).href))
   modules.get(ctx).then(()=>{
     if(closed)return
     node=new AudioWorkletNode(ctx,'elise-1zr',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]})
     node.onprocessorerror=()=>{node.disconnect();fallback()}
     node.port.postMessage(power)
     node.connect(amp)
   }).catch(fallback)
 }else fallback()
 return {
   update(p){power=p;node?.port?.postMessage(p)},
   close(){
     closed=true
     amp.disconnect();power=null
     if(node){node.port?.postMessage(null);node.disconnect();node.onaudioprocess=null;node.onprocessorerror=null}
   }
 }
}
