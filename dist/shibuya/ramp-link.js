// Lightweight illustrative connectors. Same route axis in both worlds.
import * as T from './three.js';
import {loopAt,exitAt,SHIBA_END} from './c1-path.js?v=ramp78';
import {paintGate} from './c1-signs.js?v=ramp78';
const material=new Map();
const mat=col=>{if(!material.has(col))material.set(col,new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));return material.get(col)};
function box(group,p,x,y,z,w,h,l,col){
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,l),mat(col));
 mesh.position.set(p.x+Math.cos(p.a)*x+Math.sin(p.a)*z,p.y+y,p.z+Math.sin(p.a)*x-Math.cos(p.a)*z);
 mesh.rotation.y=-p.a;group.add(mesh);return mesh
}
function ribbon(group,point,from,to,low,high,y,col){
 const v=[],idx=[];
 for(let d=from;d<=to;d+=2){const p=point(d);for(const x of [low,high])v.push(p.x+Math.cos(p.a)*x,p.y+y,p.z+Math.sin(p.a)*x)}
 for(let i=0;i<v.length/3-2;i+=2)idx.push(i,i+1,i+3,i,i+3,i+2);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeBoundingSphere();
 const mesh=new T.Mesh(g,mat(col));group.add(mesh)
}
const entry=d=>loopAt(d,0,true),exit=d=>exitAt(SHIBA_END+d,0,true);
// Ground in the narrow transition windows is represented locally,
// preventing the deck from appearing to float above an empty sky.
// The highway itself retains its existing detailed surface shader.
function streetBase(group,point,from,to,level,span=36){
 const bed=d=>{const p=point(d);return {...p,y:Math.min(p.y-.16,level(d))}};
 ribbon(group,bed,from,to,-span,-4.65,-.4,0x29303d);
 ribbon(group,bed,from,to,4.65,span,-.4,0x29303d);
 for(const side of [-1,1]){
   const [lo,hi]=side<0?[-10.6,-7.1]:[7.1,10.6];
   ribbon(group,bed,from,to,lo,hi,.06,0x454a52)
 }
}

function sign(group,p,type,w=7.5){
 // The existing game sign layout is reused, not a photo of the facility.
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=224;
 paintGate(canvas.getContext('2d'),type);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const panel=new T.Mesh(new T.PlaneGeometry(w,w*224/1024),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
 panel.position.set(p.x,p.y+5.9,p.z);panel.rotation.y=-p.a;group.add(panel)
}
// The entry canopy is present before and after the scene change.
export function entryLink(street=false){
 const g=new T.Group();g.name='渋谷入口・簡易ETCランプ';
 const p=entry(5);
 // Two short connected canopy bays conceal the world seam naturally.
 for(const d of [-7,7,21]){
   const q=entry(d);box(g,q,0,5.72,0,10.7,.38,14.5,0x344659);
   box(g,q,0,5.45,0,10.4,.10,14.5,0x60717f);
 }
 for(const d of [-14,0,14,28]){
  const q=entry(d);
  for(const side of [-1,1])box(g,q,side*5.05,2.72,0,.38,5.44,.48,0x657684);
  for(const x of [-2.4,2.4])box(g,q,x,5.33,0,2.0,.08,.25,0xffe9c0);
 }
 sign(g,entry(-16.5),'shibuya',7.8);
 // Low acoustic screens between the columns, open above the driver.
 for(let d=-10;d<25;d+=5)for(const side of [-1,1]){
   const q=entry(d),h=1.25+1.35*Math.max(0,1-Math.abs(d-6)/22);
   box(g,q,side*4.64,h*.5,0,.22,h,4.98,0x586572);
   box(g,q,side*4.64,h,0,.27,.10,5,0x8795a1)
 }
 if(!street)streetBase(g,entry,-80,108,d=>33.2+Math.min(d,32)*.044,55);
 // Only the surface scene needs the future viaduct; in the motorway
 // scene the original deck renderer already builds this exact strip.
 if(street){
   ribbon(g,entry,0,116,-4.25,4.25,.024,0x262e3a);
   for(const x of [-3.63,3.63])ribbon(g,entry,0,116,x-.07,x+.07,.045,0xb3bcc2);
   for(let d=6;d<114;d+=16)ribbon(g,entry,d,d+6,-.075,.075,.046,0xb3bcc2);
   for(let d=20;d<116;d+=8)for(const side of [-1,1]){
     const q=entry(d);box(g,q,side*4.42,.55,0,.24,1.1,7.95,0x626f7c);
     box(g,q,side*4.42,1.12,0,.28,.11,7.95,0xaab0b5)
   }
 }
 return g
}
// Exit is a road merge, not another toll booth. Keep the low walls
// and blue directional gantry visible in the two adjacent scenes.
export function exitLink(street=false){
 const g=new T.Group();g.name='芝公園出口・桜田通り接続';
 if(!street)streetBase(g,exit,-80,128,()=>4.55,68);
 // The surface renderer already has the surveyed street pavement and
 // crosswalks. Do not paint a second road over them.
 const p=exit(-6);
 for(const side of [-1,1])box(g,p,side*4.86,3.01,0,.32,6.02,.35,0x657581);
 box(g,p,0,6.7,0,9.95,.19,.24,0x657581);sign(g,p,'shiba-street',7.4);
 return g
}
