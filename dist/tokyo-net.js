// Coordinates and topology from OpenStreetMap contributors, ODbL. See tokyo-data.html.
// A shared compact graph drives the local road mesh, minimap, steering and navigation.
import {ground} from './altitude.js';
import {land} from './land.js';
const cell=128, stride=16384;
const key=(a,b)=>a*stride+b;
const bucket=x=>Math.floor(x/cell);
export function network(buffer){
 const [format,count,edges]=new Uint32Array(buffer,0,3);
 if(format!==19)throw Error("地図データを読み込めません");
 const pos=new Int32Array(buffer,12,count*2);
 const e=new Uint32Array(buffer,12+count*8,edges*3);
 // Akihabara kebab alley. Keep the approach single-file and retain the original junctions.
 if(edges>11445&&pos[e[3*11438]*2]===66252&&pos[e[3*11438]*2+1]===-43318){
  for(const n of [12963,11436,11437,11438,11439,11440,11441,11442,11443,11444,11445]){
   const k=3*n+2
   const dm=n>=11438&&n<=11445?80:62
   e[k]=(e[k]&~0xff00)|(dm<<8)
  }
 }
 const names=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,12+count*8+edges*12)));
 const x=i=>pos[2*i]*.1,z=i=>pos[2*i+1]*.1;
 const y0=new Float32Array(count).fill(NaN),raised=new Uint8Array(count);
 // The elevation tiles sample the park above road 1503. Lower just
 // the three road nodes on the cut. Keep the neighbouring surface paths.
 // Estimated deck clearance, pinned to the endpoints of this graph.
 if(edges>1503&&e[4509]===1606&&e[4510]===1607&&pos[3212]===43963&&pos[3213]===3274){
   y0[1608]=6.125;y0[1606]=5.25;y0[1607]=5
 }
 // These nodes are used only by the underground road. Keep both
 // surface forks and every at-grade junction at the surveyed elevation.
 if(edges>4137&&e[3*4137+1]===1069&&e[3*961]===1039&&pos[2138]===57488){
   for(const i of [1069,1070,1071,1072,1073,1039])y0[i]=ground(x(i),z(i))-5.5
 }
 const y=i=>Number.isNaN(y0[i])?(y0[i]=ground(x(i),z(i))+raised[i]*.1):y0[i];
 const head=new Int32Array(count).fill(-1),next=new Int32Array(edges*2);
 const bins=new Map(), flags=new Uint8Array(count);
 for(let n=0;n<edges;n++){
   const i=e[3*n],j=e[3*n+1],f=e[3*n+2];
   const b=f&8?1:2; flags[i]|=b;flags[j]|=b;
   next[n*2]=head[i];head[i]=n*2;
   next[n*2+1]=head[j];head[j]=n*2+1;
   const ax=bucket(x(i)),az=bucket(z(i)),bx=bucket(x(j)),bz=bucket(z(j));
   for(let u=Math.min(ax,bx);u<=Math.max(ax,bx);u++)for(let v=Math.min(az,bz);v<=Math.max(az,bz);v++){
     const k=key(u,v);let t=bins.get(k);if(!t)bins.set(k,t=[]);t.push(n)
   }
 }
 function links(i){
   const a=[];
   for(let l=head[i];l>=0;l=next[l]){
     const id=l>>1;
     a.push({to:e[3*id+1-(l&1)],id});
   }
   return a;
 }
 // Keep actual OSM connections and never join two roads just because
 // their drawn lines cross. Raise decks from ground at their approaches.
 let frontier=[];
 for(let i=0;i<count;i++)if(flags[i]===1){raised[i]=55;frontier.push(i)}
 for(let h=0;h<frontier.length;h++){
   const i=frontier[h];let m=raised[i];
   for(let l=head[i];l>=0;l=next[l]){
     const j=e[3*(l>>1)+1-(l&1)];
     m=Math.min(m,raised[j]+Math.ceil(.65*Math.hypot(x(i)-x(j),z(i)-z(j))));
   }
   if(m<raised[i]){
     raised[i]=m;
     for(let l=head[i];l>=0;l=next[l]){
       const j=e[3*(l>>1)+1-(l&1)];if(raised[j]>m)frontier.push(j);
     }
   }
 }
 frontier=null;
 function edge(id){
   const i=e[3*id],j=e[3*id+1],f=e[3*id+2],street=names[f>>>16];
   // Route 301 near Akabanebashi is locally signed as Atagoshita-dori.
   const name=street==='祝田通り'&&z(i)>0&&x(i)>4200&&x(i)<4500?'愛宕下通り':street;
   return {id,i,j,x:x(i),z:z(i),X:x(j),Z:z(j),y:y(i),Y:y(j),width:((f>>8)&255)*.1,
     rank:f&7,oneway:!!(f&32),bridge:!!(f&8),tunnel:!!(f&16),name}
 }
 const stamps=new Uint32Array(edges);let serial=0;
 function scan(px,pz,r,cb){
   ++serial;
   for(let u=bucket(px-r);u<=bucket(px+r);u++)for(let v=bucket(pz-r);v<=bucket(pz+r);v++){
     const items=bins.get(key(u,v));if(!items)continue;
     for(let n=0;n<items.length;n++){
       const id=items[n];if(stamps[id]===serial)continue;
       stamps[id]=serial;
       const i=e[3*id],j=e[3*id+1],ax=x(i),bx=x(j),az=z(i),bz=z(j);
       if(Math.max(ax,bx)<px-r||Math.min(ax,bx)>px+r||Math.max(az,bz)<pz-r||Math.min(az,bz)>pz+r)continue;
       cb(id,ax,az,bx,bz)
     }
   }
 }
 function near(px,pz,r){
   const items=[];scan(px,pz,r,id=>items.push(edge(id)));return items
 }
 function nearest(px,pz,r=80){
   let score=r*r,best=null;
   scan(px,pz,r,(id,ax,az,bx,bz)=>{
     const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz||1)));
     const X=ax+dx*t,Z=az+dz*t,d=(X-px)**2+(Z-pz)**2;
     if(d<=score){
       const seg=edge(id);score=d;
       best={seg,x:X,z:Z,t,d:Math.sqrt(d),y:seg.y+(seg.Y-seg.y)*t}
     }
   });return best
 }
 return {x,z,y,land,count,edges,near,edge,nearest,links,e,head,next,scan};
}
