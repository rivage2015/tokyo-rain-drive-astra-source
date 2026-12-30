// Track the lower edge of the parked vehicle in CSS pixels. Projection uses
// the active renderer's camera, so this never changes the driving camera.
import {Vector3} from './three.js';

const point=new Vector3();
export function carBounds(s,renderer,w,h){
 const {cam,walkSurface}=renderer,c=s.car;
 if(!cam||s.view>=2)return null;
 const land=walkSurface?.ground,C=Math.cos(c.a),S=Math.sin(c.a);
 const long=s.taxi||c.kind!==4,half=long ? .98 : .91,length=long?2.4:1.92;
 let left=w,right=0,bottom=0,top=h;
 // Wheels touch the road a little inboard of the bumper.
 for(const side of [-half,half])for(const end of [-1,1]){
   for(const [d,rise] of [[length,long ? .13 : .09],[length*.71,0],[length*.53,long?1.65:1.18]]){
     const back=d*end,x=c.x+C*side-S*back,z=c.z+S*side+C*back;
     const y=land?land(x,z):c.y-(c.grade||0)*back;
     point.set(x,y+rise,z).project(cam);
     if(point.z>1||point.z<0)continue;
     const u=w*(1+point.x)/2,v=h*(1-point.y)/2;
     left=Math.min(left,u);right=Math.max(right,u);
     top=Math.min(top,v);bottom=Math.max(bottom,v);
   }
 }
 return left<right?{left,right,top,bottom}:null;
}

// Prefer the strip directly under the bumper. In short landscape windows
// the instruments can occupy that strip. Choose the nearest free gap.
export function dockPosition(width,height,bw,bh,car,controls,inset){
 const gap=2,mid=(width-bw)/2,low=height-bh-inset;
 const target=car?car.bottom+7:low-bh-32;
 const blocks=car?[car,...controls]:controls;
 const xs=[mid,8,width-bw-8],ys=[Math.min(target,low),low];
 for(const r of blocks){
   xs.push(r.left-bw-gap,r.right+gap);
   ys.push(r.top-bh-gap,r.bottom+gap);
 }
 let best=Infinity,pos;
 for(const y of ys){
   if(y<height*.42||y>low)continue;
   for(const x of xs){
     if(x<6||x+bw>width-6)continue;
     if(blocks.some(r=>x<r.right+gap&&x+bw>r.left-gap&&y<r.bottom+gap&&y+bh>r.top-gap))continue;
     const above=car?Math.max(0,Math.min(car.bottom,low+bh/2)-y-bh/2):0;
     const cost=Math.abs(x-mid)+1.6*Math.abs(y-target)+3*above;
     if(cost<best){best=cost;pos={x,y}}
   }
 }
 return pos;
}

export function makeExitDock(button){
 const hud=button.parentElement;
 const ids='meter speed wheel pedal steer pedals aux rescue'.split(' ');
 const controls=ids.map(id=>document.getElementById(id)).filter(Boolean);
 controls.push(...hud.querySelectorAll('.drift,.credit'));
 let previous='';
 return function position(s,renderer){
   if(button.hidden||!s.car||!renderer||hud.classList.contains('quiet')){previous='';return}
   const w=innerWidth,h=innerHeight,car=carBounds(s,renderer,w,h);
   const key=[w,h,s.view,s.taxi,s.manual,s.atEdge,button.textContent,...(car?Object.values(car).map(Math.round):[])].join('/');
   if(key===previous)return;
   const rects=controls.map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
   button.classList.remove('compact');
   let bounds=button.getBoundingClientRect();
   if(!bounds.height)return;
   previous=key;
   const meter=rects[0],inset=meter?Math.max(6,h-meter.bottom-8):8;
   const choose=items=>dockPosition(w,h,bounds.width,bounds.height,car,items,inset);
   let pos=choose(rects);
   if(car&&(!pos||pos.y+bounds.height<=car.top)){
     // On very narrow phones keep the localized word and drop the hint
     // before considering a spot above the car or behind other controls.
     button.classList.add('compact');
     bounds=button.getBoundingClientRect();
     pos=choose(rects);
   }
   pos??=choose(rects.slice(0,3))||choose([]);
   if(pos){
     button.style.left=pos.x+'px';
     button.style.top=pos.y+'px';
   }
 }
}
