// Lightweight illustrative connectors. Same route axis in both worlds.
import * as T from './three.js';
import {ground} from './geo.js';
import {loopAt,exitAt,SHIBA_END} from './c1-path.js?v=ramp78';
import {paintGate,makeEntrySign} from './c1-signs.js?v=ramp78';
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
// The same cross section supplies the street deck and its sidewalls.
// Start at the existing terrain, then ease to the elevated centreline.
export const entryDeckStart=-4,entryDeckEnd=116,entryWallStart=-28;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function entrySurfaceY(d,x){
 const p=loopAt(d,x,true),floor=ground(p.x,p.z);
 return Math.max(floor+.023,floor+(p.y-floor)*smooth((d+4)/34)+.024);
}
export const entryWallHeight=d=>.79*smooth((d-entryWallStart)/(-entryWallStart));
function entrySurface(group,from,to,lateral,offset,col){
 const v=[],idx=[];
 for(let d=from;;d=Math.min(d+2,to)){
  for(const x of lateral){const p=loopAt(d,x,true);v.push(p.x,entrySurfaceY(d,x)+offset,p.z)}
  if(d===to)break;
 }
 const n=lateral.length;
 for(let i=0;i<v.length/3-n;i+=n)for(let j=0;j<n-1;j++){
  const k=i+j;idx.push(k,k+1,k+n+1,k,k+n+1,k+n)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,mat(col));mesh.name="ランプ連続アスファルト";mesh.userData.rampAsphalt=true;group.add(mesh);
}
function makeEntryParapets(group){
 const pos=[],idx=[],col=[],color=new T.Color();
 const pt=(d,x,h,grounded=false)=>{const p=loopAt(d,x,true);return [p.x,grounded?ground(p.x,p.z)+h:entrySurfaceY(d,x)+h,p.z]};
 function face(a,b,c,d,t){const i=pos.length/3;pos.push(...a,...b,...c,...d);color.setHex(t);for(let j=0;j<4;j++)col.push(color.r,color.g,color.b);idx.push(i,i+1,i+2,i,i+2,i+3)}
 for(const S of [-1,1]){
  const toe=S*4.67,corner=S*4.74,top=S*4.84,outer=S*5.14;
  for(let d=entryWallStart;d<entryDeckEnd;d+=2){
   const e=Math.min(d+2,entryDeckEnd),h=entryWallHeight(d),H=entryWallHeight(e);
   const taper=h/.79,T=H/.79;
   // Angled concrete toe, gently rising solid parapet, beveled cap.
   face(pt(d,toe,0),pt(e,toe,0),pt(e,corner,.21*T),pt(d,corner,.21*taper),0x686b72);
   face(pt(d,corner,.21*taper),pt(e,corner,.21*T),pt(e,top,H),pt(d,top,h),0x74777d);
   face(pt(d,top,h),pt(e,top,H),pt(e,outer,H),pt(d,outer,h),0x9b9da2);
   // The retaining face meets the ground before the ramp rises onto piers.
   // A short taper reduces it to the normal deck thickness at the far end.
   const base=(u)=>{const v=loopAt(u,outer,true),y=entrySurfaceY(u,outer),bed=ground(v.x,v.z);
    const low=Math.min(y-.38,bed-.075);return low+(y-.68-low)*smooth((u-75)/39)};
   const lower=(u)=>{const p=loopAt(u,outer,true);return [p.x,base(u),p.z]};
   face(pt(d,outer,h),pt(e,outer,H),lower(e),lower(d),0x555c68);
   if(d>=0){
    // Narrow steel cap/rail is identical in height to the highway parapet.
    face(pt(d,S*4.815,.935),pt(e,S*4.815,.935),pt(e,S*4.815,1.067),pt(d,S*4.815,1.067),0x63717f);
    face(pt(d,S*4.815,1.067),pt(e,S*4.815,1.067),pt(e,S*4.966,1.067),pt(d,S*4.966,1.067),0x9aa7b0);
    if(d%8===0){
     face(pt(d,S*4.94,.79),pt(d+.12,S*4.94,.79),pt(d+.12,S*4.94,1.067),pt(d,S*4.94,1.067),0x566471);
    }
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));mesh.name='ランプ連続コンクリート側壁';group.add(mesh);
}
export function entryLink(street=false){
 const g=new T.Group();g.name='渋谷入口・連続勾配ランプ';
 if(street){
  makeEntryParapets(g);
  // Asphalt emerges from the same street surface; no abrupt tiled ramp start.
  entrySurface(g,entryDeckStart,entryDeckEnd,[-4.71,-3.63,-1.85,0,1.85,3.63,4.71],0,0x17232f);
  g.add(makeEntrySign());
 }else{
  // The C1 deck/gantry is already streamed in this scene.
  streetBase(g,entry,-80,108,d=>{const p=entry(d);return ground(p.x,p.z)},55);
  for(const mesh of g.children)mesh.userData.rampUnderfill=true;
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
