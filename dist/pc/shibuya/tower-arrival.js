import {key} from './ginza-languages.js?v=70'
const farewell={
 ja:'日本で続きをお楽しみください',
 en:'Enjoy the rest of your journey in Japan.',
 fr:'Profitez de la suite de votre voyage au Japon.',
 zh:'请到日本，继续享受这段旅程。',tw:'歡迎來日本，繼續享受這段旅程。',yue:'歡迎嚟日本，繼續享受呢段旅程。',
 ko:'일본에서 남은 여정을 즐겨 주세요.',th:'ขอให้สนุกกับการเดินทางต่อในญี่ปุ่น',
 ms:'Nikmati sambungan perjalanan anda di Jepun.',id:'Nikmati kelanjutan perjalanan Anda di Jepang.',
 fil:'Ipagpatuloy ang saya ng paglalakbay sa Japan.',vi:'Hãy tận hưởng phần tiếp theo của hành trình tại Nhật Bản.',
 hi:'जापान में आगे के सफ़र का आनंद लें।',es:'Disfruta del resto del viaje en Japón.',
 pt:'Aproveite o restante da viagem no Japão.',ptPT:'Desfrute do resto da viagem no Japão.',
 de:'Genießen Sie die weitere Reise in Japan.',it:'Goditi il resto del viaggio in Giappone.',
 nl:'Geniet van het vervolg van je reis in Japan.',nb:'Nyt resten av reisen i Japan.',
 da:'Nyd resten af rejsen i Japan.',fi:'Nauti matkasi jatkosta Japanissa.',sv:'Njut av resten av resan i Japan.',
 et:'Nautige oma teekonna jätku Jaapanis.',lt:'Mėgaukitės kelionės tęsiniu Japonijoje.',
 ru:'Приятного продолжения путешествия в Японии!',tr:'Yolculuğunuzun devamını Japonya’da keyifle geçirin.',
 hu:'Élvezze az utazás folytatását Japánban!',sk:'Užite si pokračovanie cesty v Japonsku.',
 cs:'Užijte si pokračování cesty v Japonsku.',pl:'Ciesz się dalszą podróżą po Japonii.',
 he:'המשך מסע מהנה ביפן!',ar:'استمتع ببقية رحلتك في اليابان.'
}
import {underTower} from './tower-cover.js?v=190'
import {atTower} from './shiba-steel.js?v=109'
function ease(t){return t<=0?0:t>=1?1:t*t*(3-2*t)}

// Cut from the cab across the road to the plaza. Walk down the clear lane
// between the queue belts, easing into and out of a steady walking pace.
const walkStart=4,arrived=14,hold=4,fade=.8
function walkDistance(t){
 const duration=arrived-walkStart,ramp=.9
 const u=Math.max(0,Math.min(duration,t-walkStart)),v=duration-u
 return (u<ramp?u*u/(2*ramp):v<ramp?duration-ramp-v*v/(2*ramp):u-ramp/2)/(duration-ramp)
}
export function towerShot(c,t,portrait){
 const exit=t<3
 let eye,aim
 if(exit){
   const u=ease((t-.18)/2.3)
   const r=1.61+1.04*u,b=1.24+1.52*u
   eye=[c.x-Math.cos(c.a)*r-Math.sin(c.a)*b,c.y+1.27+.41*u-b*(c.grade||0),c.z-Math.sin(c.a)*r+Math.cos(c.a)*b]
   aim=[c.x-.57*Math.sin(c.a),c.y+1.38,c.z+.57*Math.cos(c.a)]
 }else{
   const walk=walkDistance(t),stride=walk*16*Math.PI
   const weight=ease(walk*12)*ease((1-walk)*12)
   const x=9.35+1.15*walk,z=45.45-10.8*walk
   eye=atTower([x+.024*weight*Math.sin(stride),1.59+.019*weight*Math.sin(2*stride),z])
   // Look up at the illuminated tower, then lower the gaze to the doorway.
   // Interpolate angles so the near entrance and distant tower pan evenly.
   const look=1-ease((t-4.2)/3.6)
   const yaw=Math.atan2(10.5-x,z-30.3)*(1-look)-Math.atan2(x,z)*look
   const pitch=Math.atan2(.66,z-30.3)*(1-look)+.93*look
   aim=atTower([x+10*Math.sin(yaw),1.59+10*Math.tan(pitch),z-10*Math.cos(yaw)])
 }
 const [x,y,z]=eye,[tx,ty,tz]=aim
 return {sight:{key:'parked',span:3,x,y,z,tx,ty,tz,walkFov:portrait?86:69},
   door:exit?1-ease((t-1.15)/1.1):0,sheltered:underTower(x,z),ready:t>=arrived,
   opacity:ease(Math.abs(t-3)/.55)}
}

export function towerArrival({s,render,canvas,pad,button,listen,leave,reduced}){
 const v={...s,car:{...s.car},streetWalk:true,view:0,changeTime:null,ginzaFocus:null,
   traffic:[],orbit:0,pitch:0,zoom:1,reveal:0,brake:true,gas:false}
 const style=button.style.cssText,opacity=canvas.style.opacity
 const lang=key(document.documentElement.lang||'ja-JP')
 const label=button.textContent,parent=button.parentNode,next=button.nextSibling
 const end=document.createElement('div'),message=document.createElement('p')
 end.style.cssText='position:fixed;z-index:19;bottom:calc(min(9vh,72px) + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:max-content;max-width:92vw;box-sizing:border-box;text-align:center;pointer-events:none;display:none'
 message.style.cssText='margin:0 0 14px;padding:12px 16px;border-radius:16px;background:#081422dc;color:#fff2d5;font:600 clamp(16px,4.6vw,22px)/1.55 system-ui;text-wrap:balance;overflow-wrap:anywhere'
 message.dir='auto';message.id='towerFarewell';message.textContent=farewell[lang]||farewell.en
 if(lang==='ja')button.textContent='タイトルへ戻る'
 button.setAttribute('aria-describedby',message.id)
 button.style.cssText+=';position:static;min-height:54px;padding:0 26px;font-size:17px;max-width:90vw'
 parent.append(end);end.append(message,button)
 // Use the ride clock so switching tabs pauses both the walk and the hold.
 // With reduced motion, keep the final view still through the spoken goodbye.
 let t=reduced?arrived:0,closed=false
 const fadeStart=arrived+(reduced?7:hold)
 function tick(dt){
   if(closed)return
   pad.read()
   if(!button.hidden&&(pad.tap(0)||pad.tap(1)))return button.click()
   t+=dt;v.clock+=dt
   if(t>=fadeStart+fade)return button.click()
   const shot=towerShot(v.car,t,innerHeight>innerWidth)
   v.sight=shot.sight;v.car.door=shot.door;v.rain=s.rain
   const visibility=1-ease((t-fadeStart)/fade)
   canvas.style.opacity=String(shot.opacity*visibility)
   end.style.opacity=String(visibility)
   render.render(dt,v)
   listen()
   if(shot.ready&&button.hidden){end.style.display='block';button.hidden=false;button.focus({preventScroll:true})}
 }
 tick.close=()=>{
   if(closed)return
   closed=true
   canvas.style.opacity=opacity;button.hidden=true;button.style.cssText=style
   button.removeAttribute('aria-describedby');button.textContent=label
   parent.insertBefore(button,next?.parentNode===parent?next:null);end.remove();leave()
 }
 return tick
}
