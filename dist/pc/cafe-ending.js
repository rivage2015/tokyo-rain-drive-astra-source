import {coda} from './cafe-coda.js?v=tail11'
// Music owns the natural ending. When sound is unavailable use an unscaled
// monotonic clock. Menus and hidden tabs stop both clocks, even on slow GPUs.
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t))
export function listeningRoom({root,signal,needle,cue,finish,rainReady=()=>true,reduce}){
 let finished=false,blackAt=null,holdRain=null,start=null,last,elapsed=0,time=0,wasPaused=false,curtain=null
 let settled=false,served=false,showUntil=0,hasSound=false,silent=false,manual=false
 const wake=()=>{
  if(!start||time>=coda.fade)return
  showUntil=elapsed+3.8
  root.classList.remove('listeningQuiet')
 }
 for(const e of ['pointerdown','keydown','focusin','touchstart'])root.addEventListener(e,wake,{capture:true,signal,passive:true})
 window.addEventListener('keydown',wake,{capture:true,signal})
 function enter(x,z,yaw,pitch,h){
  last=performance.now()
  start={x,z,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),pitch,h}
  root.classList.add('listening','listeningQuiet')
  root.querySelector('button:focus')?.blur()
 }
 function reset(){
  finished=false;blackAt=holdRain=start=null;silent=manual=wasPaused=settled=served=hasSound=false
  showUntil=elapsed=time=0
  root.classList.remove('listening','listeningQuiet','ending','dark')
  curtain?.remove();curtain=null
 }
 signal.addEventListener('abort',reset,{once:true})
 function pause(value){
  if(!start||value===wasPaused)return
  last=performance.now();wasPaused=value
 }
 document.addEventListener('visibilitychange',()=>pause(document.hidden),{signal})
 function play(visit){
  if(finished)return true
  const now=performance.now(),delta=wasPaused?0:Math.max(0,now-last)/1000
  elapsed+=delta;last=now
  const audio=silent?null:needle?.()
  // Give a failed decode a bounded retry window, then keep room ambience.
  // A reconnect must never restart the band under the closing picture.
  if(!hasSound&&!audio&&elapsed>=12)silent=true
  // First decode can finish a few frames after entry. Keep the camera
  // moving throughout. Never rewind the seat animation or the blackout.
  if(audio&&time<coda.seconds){
   time=hasSound?Math.max(time,audio.time):audio.time
   hasSound=true
  }else time+=delta
  visit.show={time,elapsed,duration:coda.seconds,meter:audio?.meter}
  if(elapsed>=coda.seat&&!settled){settled=true;cue?.('sit')}
  if(elapsed>=coda.saucer&&!served){served=true;cue?.('coffee')}
  if(elapsed>showUntil&&!root.matches(':focus-within')&&!root.querySelector(':active'))
   root.classList.add('listeningQuiet')
  if(time>=coda.fade){
   if(!curtain){
    root.classList.add('ending','listeningQuiet')
    curtain=document.createElement('div')
    curtain.id='lastChord'
    curtain.setAttribute('aria-hidden','true')
    root.parentNode.append(curtain)
   }
   if(time>=coda.black){
    root.classList.add('dark')
    // The phone may have dropped the last few frames. Measure the hold
    // from actual blackout, excluding suspended time, never from song time.
    blackAt??=elapsed
    // Resuming a backgrounded AudioContext may take an additional frame.
    // Do not let a transient suspended state skip an existing rain hold.
    holdRain??=rainReady()
   }
   curtain.style.opacity=String(((holdRain??rainReady())?1:.88)*smooth((time-coda.fade)/(coda.black-coda.fade)))
  }
  if(blackAt!=null&&(!holdRain||elapsed-blackAt>=coda.rainRise+coda.rainHold)){
   const veil=curtain
   curtain=null
   finished=true
   finish(veil)
   return true
  }
  return false
 }
 function glance(portrait){
  if(!portrait||reduce||manual)return 0
  // Let the master leave, then linger on the right speaker for the reprise.
  return .391*(smooth((time-17)/6)-smooth((time-28)/7))
 }
 function camera(portrait){
  if(elapsed>=4.55||reduce)return null
  const u=elapsed
  // Walk to the left of the stool, turn in and sit down on the last beat.
  const approach=1-Math.pow(1-Math.min(1,u/3.84),1.37)
  const bend=smooth((u-1.22)/1.86)-smooth((u-3.15)/1.32)
  const rest=smooth((u-3.43)/1.06)
  const move=smooth(u/1.46)
  const table=(smooth(u/.98)-smooth((u-1.16)/1.54))*
    (1-smooth((Math.abs(start.yaw)-.33)/.70))
  const bob=.014*Math.sin(approach*24)*Math.sin(approach*Math.PI)
  const h=start.h+(1.635-start.h)*move-.14*rest+bob
  return {
   x:start.x*(1-move)-.495*bend,z:start.z+(-4.59-start.z)*approach,
   yaw:start.yaw*(1-move)*(1-table)+.172*bend-(portrait?.89:.43)*table,
   pitch:start.pitch*(1-move)-.042*move-.128*bend-.069*rest-.125*table,
   h,zoom:smooth((u-.21)/3.9),extra:portrait?11*(smooth(u/.42)-smooth((u-1.5)/1.82)):0
  }
 }
 return {enter,reset,play,camera,pause,wake,glance,look(){manual=true},get silent(){return silent},
  get phase(){
   if(time>=coda.black)return 'after'
   if(time>=coda.showers)return silent?'quiet':'overlap'
   return silent?'quiet':'cafe'
  },
  get dark(){return time>=coda.black},
  get time(){return time}}
}
