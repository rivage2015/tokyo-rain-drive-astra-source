import {lines} from './koharu-lines.js';
import {translate,localeKey} from './ui-locale.js?v=resume3';
import {columnsInView} from './mitsui-view.js';
import {kirinView,towerView,cafeView} from './nihon-glance.js'
// All distances use the same unshifted centreline as the map and trip
// milestones. No timers that can drift if the ride is paused or accelerated.
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
export function nightRide(trip,car,startId){
 const [clock,six,back,forum,station,bridge,store,bank,tower,terrace,cafe]=trip.steps.map(p=>p.at);
 // Destination labels and shot timing use the road graph. The driver has
 // a separate distance schedule, including multiple lines at a single stop.
 const scenes=[];
 function cue(at,name,label,lead,clip){
   scenes.push({at,name,get label(){return localeKey==='en'&&label?label:translate(name)},lead,line:clip.line})
 }
 // Share commercial names with the map and the departure list.
 function landmark(at,lead,clip){
   const {name}=trip.steps.find(step=>step.at===at);
   cue(at,name,null,lead,clip)
 }
 cue(clock,'銀座四丁目','Ginza Crossing',50,lines.open);
 landmark(six,53,lines.six);
 cue(back,'銀座四丁目','Ginza Crossing',84,lines.back);
 cue(forum-463,'有楽町の高架','Yurakucho Viaduct',98,lines.train);
 cue(forum,'東京国際フォーラム','Tokyo International Forum',142,lines.hall);
 cue(station,'東京駅・丸の内','Tokyo Station',66,lines.station);
 cue(station+174,'丸の内・駅北側','Marunouchi North',105,lines.north);
 cue(bridge-560,'永代通り','Eitai-dori',129,lines.avenue);
 cue(bridge-233,'永代通りの提灯','Eitai Lanterns',217,lines.lantern);
 cue(bridge,'日本橋','Nihonbashi Bridge',76,lines.kirin);
 landmark(store,89,lines.store);
 landmark(bank,72,lines.bank);
 scenes.at(-1).requiresColumns=true;
 landmark(tower,56,lines.tower);
 landmark(terrace,75,lines.coredo);
 cue(cafe,'雨の夜のカフェ','Rainy Night Café',94,lines.cafe);
 // Some starts need a run-up past a neighbouring sight. Trim only the
 // earlier labels and voice cues for this ride, never its camera or route.
 const firstCue={nihonbashi:bridge,mitsui:bank,tower,coredo:terrace,cafe}[startId]
 if(firstCue)scenes.splice(0,scenes.findIndex(p=>p.at===firstCue))
 // Begin, hold, and return smoothly to the forward view. Skip a glance
 // after manual input, so a swipe never fights the passenger.
 const shots=[];
 function pan(mark,begin,hold,release,end,yaw,pitch,zoom=0,bearing=null){
   const shot={begin:mark+begin,hold:mark+hold,release:mark+release,end:mark+end,yaw,pitch,zoom,bearing};
   shots.push(shot);return shot
 }
 const first=pan(0,-2,-1,13,30,0,0);
 const entrance=pan(six,-103,-54,4,44,0,0);
 // The normal chase camera swings into a tree on the outside of
 // the tight turn. Rise over the lane before the first steering input.
 const turn=pan(six,44,62,83,105,0,0);
 const crossing=pan(back,-116,-75,0,34,0,0);
 pan(forum,-580,-516,-460,-422,0,-.081);
 const hall=pan(forum,-186,-130,2,64,0,0);
 const redBrick=pan(station,-92,-43,33,94,0,0);
 pan(bridge,-764,-685,-230,-156,0,-.114);
 const bronze=pan(bridge,-65,-27,-12,16,0,0);
 const avenue=pan(store,-105,-49,tower-store-3,tower-store+36,0,0);
 const plaza=pan(terrace,-69,-29,6,43,0,0);
 const cafeShot=pan(cafe,-45,-17,1,2,0,0);
 const slows=[[0,24,4.2],[six-74,six+18,6.2],[back-106,back+18,5.6],[forum-140,forum+12,7.25],[station-96,station+54,6.5],
  [store-66,terrace+8,7.35],[cafe-52,cafe,4.4]];
 return {
   bankAt:bank,
   columnView(at,cam,blocked){
     if(at>=bank)return 'passed';
     if(at<=store||at<bank-72)return 'waiting';
     return columnsInView(cam,blocked)?'visible':'waiting';
   },
   next(at){return scenes.find(p=>p.at>at)||scenes.at(-1)},
   speed(left){
     const d=trip.distance-left;
     for(const [a,b,pace] of slows)if(d>=a&&d<=b)return pace;
     return Infinity
   },
   frame(at,manual=false,heading=0){
     const p=shots.find(p=>p.begin<=at&&p.end>at);
     if(!p)return null;
     if(manual)p.cancelled=true;
     if(p.cancelled)return null;
     const strength=smooth((at-p.begin)/(p.hold-p.begin))*smooth((p.end-at)/(p.end-p.release));
     if(p===cafeShot)return cafeView(car,at-cafe,heading,strength);
     if(p===bronze)return kirinView(at-bridge,strength);
     if(p===turn&&car){
       const dx=Math.sin(heading),dz=-Math.cos(heading);
       const eye=[car.x-4.5*dx,car.y+7,car.z-4.5*dz];
       const target=[car.x+.65*dx,car.y+.9,car.z+.65*dz];
       const shot={from:eye,to:eye,target,landscapeFov:62,portraitFov:68};
       return {yaw:0,pitch:0,zoom:0,focus:{shot,weight:strength,u:0}}
     }
     if(p===crossing){
       // Hold YOSTUKOSHI across the junction, then follow the clock
       // tower into the left turn. Release to Harumi-dori on the exit.
       const t=smooth((at-back+119)/55),u=(at-p.begin)/(p.end-p.begin);
       const target=[6051-28.5*t,15+14*t,-1299-25.56*t];
       const shot={target,landscapeFov:34+24*t,portraitFov:50+24*t};
       return {yaw:(-.29-.07*t)*strength,pitch:0,zoom:0,focus:{shot,weight:strength,u}}
     }
     if(p===first||p===avenue||p===plaza||p===redBrick){
       const u=(at-p.begin)/(p.end-p.begin)
       const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
       let target,yaw,fov=57
       if(p===first){
        target=[6022.5,25-6*smooth(u),-1323]
        yaw=.48;fov=38+18*smooth(u)
       }else if(p===avenue){
        const b=smooth((at-store+5)/47),t=smooth((at-bank+7)/38),top=towerView(at-tower)
        target=mix(mix([6832,12,-2906],[6805,15,-2981],b),top.target,t)
        yaw=-.93;fov=68+10*top.lift
       }else if(p===plaza){
        target=[6732.5,14,-3162];yaw=-.79;fov=59
       }else{
        // Tilt up across the dome, then settle on the brickwork.
        const lift=smooth((u-.12)/.22)*(1-smooth((u-.54)/.31))
        target=[6109,19+11*lift,-2415];yaw=1.24;fov=56+4*lift
       }
       const shot={station:p===redBrick,target,landscapeFov:fov,portraitFov:fov+15}
       return {yaw:yaw*strength,pitch:0,zoom:0,focus:{shot,weight:strength,u}}
     }
     if(p===entrance||p===hall){
       // Keep the car moving. Track the entrance first, then pan along
       // the display cases instead of staring backwards after passing it.
       const u=(at-p.begin)/(p.end-p.begin),v=smooth((u-.27)/.63)
       const shop=p===entrance
       const along=shop?0:-32+94*v
       const slide=25*smooth((at-six+3)/47)
       const target=shop?[5907-.65*slide,17.2-10*smooth((at-six+44)/44),-1135+.76*slide]:
          [5837.5+.259*along+.966*39,25+6*Math.sin(Math.PI*u),-1899-.966*along+.259*39]
       const shot={target,landscapeFov:shop?54+20*v:54,portraitFov:shop?70+10*v:70}
       if(!shop&&car){
        // The ordinary orbit moved the eye eight metres left, putting the
        // lens inside two office blocks opposite the glass hall. Keep this
        // moving scenic eye in the road corridor rather than removing
        // the buildings' roofs (which would not fix the wall occlusion).
        const dx=Math.sin(heading),dz=-Math.cos(heading);
        const back=5.7,left=1.05;
        const eye=[car.x-dx*back+dz*left,car.y+3.9,car.z-dz*back-dx*left];
        shot.from=shot.to=eye;
       }
       const yaw=(shop?-1.09:.76)*strength
       return {yaw,pitch:0,zoom:0,focus:{shot,weight:strength,u}}
     }
     const yaw=p.bearing===null?p.yaw:Math.atan2(Math.sin(p.bearing-heading),Math.cos(p.bearing-heading));
     return {yaw:yaw*strength,pitch:p.pitch*strength,zoom:p.zoom*strength}
   }
 }
}
