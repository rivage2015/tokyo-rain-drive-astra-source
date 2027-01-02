import {language,localeKey,direction,label,translate} from './ui-locale.js?v=resume3';
import {lines} from './koharu-lines.js';
import {driverText} from './tour-driver.js?v=invite82';

// The trip clock governs movement; the Japanese voice clock governs subtitles.
// A paused or resumed clip keeps its position even while the cab is parked.
function elapsed(job){
 return (job.offset||0)+(job.source?Math.max(0,job.source.context.currentTime-job.started):0);
}
export function makeGuide(onCue){
 const get=id=>document.getElementById(id);
 const set=(id,t)=>{const el=get(id);if(t!==el.textContent)el.textContent=t};
 let said='',until=0,captionEnd=0,captionStart=0,playback=null,near=null;
 let arrivalCard,parkedJob,frame,timer;

 function speak(s,line,duration=7,voice=null){
   said=line;captionStart=s.clock;captionEnd=until=s.clock+duration;
   playback=voice;
 }
 function clearCaption(){said='';playback=null;captionEnd=0}
 function caption(s){
   if(!said)return '';
   if(playback){
     if(!playback.finished)return playback.audible?driverText(said,elapsed(playback)):'';
     // Continue silently from the last spoken position. A new clip that
     // never loaded has offset zero and still gets its full reading time.
     const duration=captionEnd-captionStart;
     captionStart=s.clock-Math.min(duration,playback.offset||0);
     playback=null;captionEnd=until=captionStart+duration;
   }
   return s.clock<captionEnd?driverText(said,s.clock-captionStart):'';
 }

 // Audio may be disabled, missing, paused or still decoding. In each case
 // the current guide caption remains a separate reservation until done.
 function busy(s,line=null){
   if(!said||(line!==null&&said!==line))return false;
   if(playback&&!playback.finished)return true;
   caption(s);return s.clock<captionEnd;
 }
 function update(s,step,name,distance,tour,audible=null,guideCue=null,busy=false){
   if(guideCue){
     const cue=guideCue(s.left,s.clock,busy||s.clock<until,s.columnView);
     if(cue)onCue(cue.line,cue.seconds);
   }else if(!busy&&step?.line&&near!==step&&s.clock>=until&&
            (step.requiresColumns?s.columnView==='visible':distance<step.lead)){
     near=step;onCue(step.line);
   }
   const subtitle=caption(s);
   get('rideBrief').lang=language;
   get('cabText').dir=direction;
   set('cabNext',localeKey==='en'&&step?.label?step.label:translate(step?.name||name));
   set('cabDistance',distance<1000?Math.round(distance)+' m':(distance/1000).toFixed(2)+' km');
   set('cabLine',subtitle);
   set('cabTag',label('driver'));
   get('rideBrief').classList.toggle('speaking',!!subtitle);
 }

 // Parking hides the driving HUD. Keep the farewell on the camera view
 // until the last clip finishes, without intercepting any visitor input.
 function endArrival(job){
   if(job!==parkedJob)return;
   parkedJob=null;
   if(frame!=null)cancelAnimationFrame(frame);
   if(timer!=null)clearTimeout(timer);
   frame=timer=null;
   arrivalCard?.remove();arrivalCard=null;
 }
 function showArrival(job){
   endArrival(parkedJob);
   if(get('hud')?.classList.contains('captions-off')||
      get('captionToggle')?.getAttribute('aria-pressed')==='false')return;
   parkedJob=job;
   arrivalCard=document.createElement('div');
   arrivalCard.id='arrivalSubtitle';
   arrivalCard.setAttribute('role','status');
   arrivalCard.lang=language;
   arrivalCard.dir=direction;
   arrivalCard.setAttribute('data-native','');
   arrivalCard.style.cssText='position:absolute;bottom:calc(var(--bt,0px) + 42px);left:50%;transform:translateX(-50%);z-index:14;width:max-content;max-width:min(88%,35em);padding:10px 16px;text-align:center;text-wrap:balance;font-size:clamp(15px,2.1vh,20px);line-height:1.4;background:#081c2df0;color:#fff;border-radius:14px;pointer-events:none';
   get('drive').append(arrivalCard);
   return arrivalCard;
 }
 function arrival(job){
   const card=showArrival(job);
   if(!card)return;
   function advance(){
     if(parkedJob!==job)return;
     const text=driverText(job.line,elapsed(job));
     if(card.textContent!==text)card.textContent=text;
     frame=requestAnimationFrame(advance);
   }
   advance();
 }
 function silentArrival(){
   const token={},card=showArrival(token);
   if(!card)return;
   card.textContent=driverText(lines.bye.line,0)+(localeKey==='ja'?'':' ')+driverText(lines.bye.line,5.65);
   timer=setTimeout(()=>endArrival(token),3000);
 }
 function reset(){
   clearCaption();endArrival(parkedJob);near=null;until=0;
 }
 return {update,speak,busy,clearCaption,arrival,endArrival,silentArrival,reset,pause:reset,
   resume(voice){playback=voice},
   endCaption(s,line){if(line===said){captionEnd=s.clock+.45;playback=null}}
 };
}
