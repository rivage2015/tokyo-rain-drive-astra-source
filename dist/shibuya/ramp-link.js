// Lightweight illustrative connectors. Same route axis in both worlds.
import * as T from './three.js';
import {ground} from './geo.js';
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
 const sideLevel=(p,x)=>street?Math.max(p.y,ground(p.x+Math.cos(p.a)*x,p.z+Math.sin(p.a)*x)):p.y;
 function wall(side,from,to,height){
  const pos=[],idx=[],col=[],color=new T.Color();
  const pt=(d,x,h)=>{const p=entry(d);return [p.x+Math.cos(p.a)*x,sideLevel(p,x)+h,p.z+Math.sin(p.a)*x]};
  function face(a,b,c,d,t){const i=pos.length/3;pos.push(...a,...b,...c,...d);color.setHex(t);for(let j=0;j<4;j++)col.push(color.r,color.g,color.b);idx.push(i,i+1,i+2,i,i+2,i+3)}
  const inner=side*4.7,outer=side*4.96;
  for(let d=from;d<to;d+=2){const e=Math.min(d+2,to),h=height(d),H=height(e);
   face(pt(d,inner,0),pt(e,inner,0),pt(e,inner,H),pt(d,inner,h),0x626f7c);
   face(pt(d,outer,0),pt(e,outer,0),pt(e,outer,H),pt(d,outer,h),0x586572);
   face(pt(d,inner,h),pt(e,inner,H),pt(e,outer,H),pt(d,outer,h),0x8795a1);
  }
  const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(pos,3));m.setAttribute('color',new T.Float32BufferAttribute(col,3));m.setIndex(idx);m.computeBoundingSphere();g.add(new T.Mesh(m,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
 }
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
 // In the city scene the parapet starts at pavement level, then rises
 // continuously; the highway scene has its own matching deck parapet.
 if(street){for(const side of [-1,1])wall(side,-16,116,d=>Math.min(1.05,Math.max(0,(d+16)/18)*1.05))}
 if(!street)streetBase(g,entry,-80,108,d=>33.2+Math.min(d,32)*.044,55);
 // Only the surface scene needs the future viaduct; in the motorway
 // scene the original deck renderer already builds this exact strip.
 if(street){
   ribbon(g,entry,64,116,-4.71,4.71,.024,0x202b39);
   for(const x of [-3.63,3.63])ribbon(g,entry,64,116,x-.07,x+.07,.045,0xb3bcc2);
   for(let d=70;d<114;d+=16)ribbon(g,entry,d,d+6,-.075,.075,.046,0xb3bcc2);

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
