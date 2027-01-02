import * as T from './three.js';
import {ground,isBuilding} from './geo.js';
import {rowAt,pointAt,joinAt,tamagawaEnabled} from './tamagawa-profile.js';
// Separate continuous guardrails modeled as a visually light roadside barrier;
// keep existing handling and collisions unchanged in this isolated comparison.
export function makeTamagawaGuardrail(){
 const g=new T.Group();g.name='玉川通り 地上側道・中央分離帯';if(!tamagawaEnabled)return g;
 const rails=[],posts=[];
 function beam(data,x1,x2,b1,b2,w,h,base){
  const verts=[];
  for(const [x,b] of [[x1,b1],[x2,b2]])for(const t of [-w/2,w/2])for(const dy of [0,h]){
   const [px,pz]=pointAt(x,b+t);verts.push([px,ground(px,pz)+base+dy,pz]);
  }
  const idx=[0,1,3,0,3,2,4,6,7,4,7,5,0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3];
  for(const i of idx)data.push(...verts[i])
 }
 // Distinct rail on either side of the gap. Leave real road junction openings.
 for(let x=-608;x<395;x+=2.8){
   const A=rowAt(x),B=rowAt(x+2.8);
   if(joinAt(x)<.97||joinAt(x+2.8)<.97||A[2]<65||A[5]-A[4]<.85||B[5]-B[4]<.85)continue;
   for(const k of [4,5]){
    const a=A[k]+(k===4?.22:-.22),b=B[k]+(k===4?.22:-.22);
    const [px,pz]=pointAt(x,a);if(isBuilding(px,pz))continue;
    beam(rails,x,x+2.8,a,b,.14,.22,.59);beam(posts,x,x+.13,a,a,.15,.72,0);
   }
 }
 function mesh(pos,color){const gm=new T.BufferGeometry();gm.setAttribute('position',new T.Float32BufferAttribute(pos,3));gm.computeVertexNormals();return new T.Mesh(gm,new T.MeshStandardMaterial({color,metalness:.27,roughness:.77,side:T.DoubleSide}))}
 g.add(mesh(rails,0x929ba2),mesh(posts,0x666f76));return g
}
