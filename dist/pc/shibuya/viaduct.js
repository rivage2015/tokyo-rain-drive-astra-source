import {designPhase} from './street-design.js';
// 首都高速3号渋谷線. Plan geometry follows the PLATEAU road layer.
// Deck levels, portal spacing, and architectural details are illustrative.
// The surface below the viaduct remains the only driveable level.
import * as T from './three.js';
import {pcPhase} from '../pc-quality.js';
import {ground,isRoad,isBuilding} from './geo.js';
import {sections as points} from './viaduct-cover.js';

export function makeViaduct(scene){
 const groups=[],piers=[];
 routeSigns(scene,points,groups);
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const palette=new Map();
 let pos=[],rgb=[],idx=[];
 function quad(a,b,c,d,col){
   const k=pos.length/3;
   let tone=palette.get(col);
   if(!tone){tone=new T.Color(col);palette.set(col,tone)}
   pos.push(...a,...b,...c,...d);
   for(let i=0;i<4;i++)rgb.push(tone.r,tone.g,tone.b);
   idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 function finish(name){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setIndex(idx);g.computeBoundingSphere();
   const m=new T.Mesh(g,material);m.name=name;scene.add(m);
   pos=[];rgb=[];idx=[];
   return m;
 }
 function box(p,left,right,low,high,front,back,face,side,bottom){
    const a=p.at(left,low,front),b=p.at(right,low,front),c=p.at(right,high,front),d=p.at(left,high,front);
    const e=p.at(left,low,back),f=p.at(right,low,back),g=p.at(right,high,back),h=p.at(left,high,back);
    quad(a,b,c,d,face);quad(e,f,g,h,face);
    quad(a,d,h,e,side);quad(b,c,g,f,side);
    quad(a,b,f,e,bottom);quad(c,d,h,g,face);
 }
 for(let i=0;i<points.length-1;i++){
   const p=points[i],q=points[i+1];
   const refined=designPhase>=1&&p.x>=170&&p.x<=415||designPhase>=4&&p.x>=-600&&p.x<170;
   // Profile through the two stiffened outer box girders and central recess.
   // Dark webs catch cool light from shopfronts, flanges catch sodium light.
   for(const side of [-1,1]){
     const a=(f,y)=>p.at(side*p.w*f,y),b=(f,y)=>q.at(side*q.w*f,y);
     const panel=(x,y,u,v,color)=>quad(a(x,y),b(x,y),b(u,v),a(u,v),color);
     panel(0,-.47,.91,-.47,0x242633);
     panel(.91,-.47,1.01,-.27,0x395252);
     panel(1.01,-.27,1.01,.07,0x708481);
     panel(1,.07,1,1.08,0x626479);
     panel(1,1.08,1,1.19,0x9ca5b6);
     panel(.32,-.47,.32,-1.81,0x192431);
     panel(.32,-1.81,.82,-1.81,refined?0x333a42:0x283b43);
     panel(.82,-1.81,.82,-.47,refined?0x39464b:0x305556);
     panel(.84,-1.81,.84,-1.67,0x6d8483);
     panel(.81,-1.81,.84,-1.81,0x23353c);
     panel(.08,-.47,.08,-1.24,0x20222f);
     panel(.08,-1.24,.14,-1.24,0x48505b);
     // Repeating expansion joints and recessed amber marker on each parapet.
     quad(a(1.004,.07),a(1.004,1.08),p.at(side*p.w*1.004,1.08,.089),p.at(side*p.w*1.004,.07,.089),0x3c485e);
     quad(p.at(side*p.w*1.015,-.19,-.25),p.at(side*p.w*1.015,-.19,.25),
          p.at(side*p.w*1.015,-.06,.25),p.at(side*p.w*1.015,-.06,-.25),0xffb967);
     if(i%2===0||refined){
       const offset=side*(p.w*.67);
       box(p,offset-.26,offset+.26,-1.98,-1.76,refined?1.2:2.8,refined?7.8:5.4,0x535253,0x676267,refined?0xc7d8dd:0xffdb9f);
     }
   }
   quad(p.at(-p.w,0),p.at(p.w,0),q.at(q.w,0),q.at(-q.w,0),0x242936);
   if(!i||i===points.length-2){
     const k=i?q:p;
     quad(k.at(-k.w,-1.8),k.at(k.w,-1.8),k.at(k.w,1.19),k.at(-k.w,1.19),0x53576b);
   }
   if(p.supports.length){
     const L=Math.min(-p.w*.9,...p.supports)-1,R=Math.max(p.w*.9,...p.supports)+1;
     box(p,L,R,-3.19,-1.82,-.78,.78,0x355255,0x5b747a,0x233442);
     box(p,L-.13,R+.13,-3.32,-3.12,-.94,.94,0x75898d,0x52696a,0x39434d);
     for(const s of [-1,1]){
       const d=s*p.w*.58;
       box(p,d-.7,d+.7,-1.84,-1.79,-1,1,0x435255,0x41535a,0x303e42);
     }
   }
   if(i%9===8||i===points.length-2)groups.push(finish('Route 3 / steel viaduct'));
 }
 // Piers are pre-positioned in verge space. Recheck the footprint so a
 // later edit of the street layer cannot introduce obstacles into a lane.
 for(const p of points)for(const d of p.supports){
   const [x,,z]=p.at(d,0);
   let clear=true;
   for(let a=-1;a<=1;a+=.25)for(let f=-1;f<=1;f+=.25){
     const [X,,Z]=p.at(d+a,0,f);
     if(isRoad(X,Z)||isBuilding(X,Z))clear=false;
   }
   if(!clear)continue;
   const base=ground(x,z)-p.h;
   box(p,d-.82,d+.82,base-.55,-3.24,-.78,.78,0x586479,0x434860,0x313e55);
   box(p,d-.98,d+.98,base-.56,base+.65,-.94,.94,pcPhase?0x303845:0x3b434e,pcPhase?0x252b38:0x313745,0x243043);
   box(p,d-.87,d+.87,base+.66,base+.81,-.83,.83,0xffba67,0xf3ae63,0x60503f);
   box(p,d-1,d+1,-3.86,-3.29,-.99,.99,0x405361,0x384b5c,0x30394a);
   piers.push({x,z,m:finish('Route 3 / verge pier')});
 }
 // A pillar between the chase camera and the car would hide the whole car.
 return (camera,car)=>{
   const dx=car?car.x-camera.x:0,dz=car?car.z-camera.z:0,d2=dx*dx+dz*dz;
   for(const {x,z,m} of piers){
     const u=x-camera.x,v=z-camera.z;
     const t=d2?Math.max(0,Math.min(1,(u*dx+v*dz)/d2)):0;
     m.visible=u*u+v*v<220*220&&((u-dx*t)**2+(v-dz*t)**2>(car?2.45**2:12**2));
   }
   for(const m of groups){
     const c=m.geometry.boundingSphere.center;
     m.visible=(c.x-camera.x)**2+(c.z-camera.z)**2<260*260;
   }
 };
}
// Street-name panels act as route cues, not detailed copies of road signs.
function routeSigns(scene,points,groups){
 if(typeof document==='undefined')return;
 const bitmap=document.createElement('canvas');
 bitmap.width=768;bitmap.height=216;
 const g=bitmap.getContext('2d');
 g.fillStyle='#0a214d';g.fillRect(0,0,768,216);
 g.lineWidth=6;g.lineJoin='round';g.strokeStyle='#e6faff';
 g.strokeRect(6,6,756,204);
 g.fillStyle='#0d4293';g.beginPath();
 g.moveTo(38,49);g.lineTo(222,49);g.quadraticCurveTo(222,115,146,174);
 g.quadraticCurveTo(130,183,114,174);g.quadraticCurveTo(38,115,38,49);g.closePath();g.fill();g.stroke();
 g.fillStyle='#ecfcff';g.textAlign='center';
 g.font='bold 68px sans-serif';g.fillText('246',130,125);
 g.font='bold 96px "Hiragino Sans","Noto Sans CJK JP",sans-serif';g.fillText('玉 川 通 り',497,116,454);
 g.font='bold 42px sans-serif';g.fillText('Tamagawa-dori',497,175);
 const tex=new T.CanvasTexture(bitmap);tex.colorSpace=T.SRGBColorSpace;
 const panel=new T.MeshBasicMaterial({map:tex});
 // Labels on the two visible sides of the elevated span, above the crossing.
 for(const [i,d] of [[121,1],[118,-1],[73,-1],[19,-1]]){
   const p=points[i],v=d*(p.w+.39);
   const vertices=[p.at(v,.1,-d*3.94),p.at(v,.1,d*3.94),p.at(v,-2.11,d*3.94),p.at(v,-2.11,-d*3.94)];
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
   geo.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));
   geo.setIndex([0,2,1,0,3,2]);geo.computeBoundingSphere();
   const m=new T.Mesh(geo,panel);m.name='National Route 246 / Tamagawa-dori';
   scene.add(m);groups.push(m);
 }
}
