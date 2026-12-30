import {spans} from './viaduct-data.js';

function station([x,z,w,h,...supports],i) {
  const a=spans[Math.max(0,i-1)],b=spans[Math.min(i+1,spans.length-1)];
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  // transverse offset, offset from deck level, along the expressway
  const at=(d,y,f=0)=>[x+(f*dx-d*dz)/len,h+y,z+(f*dz+d*dx)/len];
  return {x,z,w,h,at,supports};
}

// Use the same sections as the drawn Route 3 deck, including its outer lip.
// Bin the triangles once so a drop only tests the spans in its own 32 m cell.
export const sections=spans.map(station);
const cells=new Map();
const cell=x=>Math.floor(x/32);
const key=(i,j)=>i*4096+j;
function triangle([x,h,z],[bx,bh,bz],[cx,ch,cz]){
 const X=bx-x,Z=bz-z,U=cx-x,V=cz-z,inv=1/(X*V-Z*U);
 const tri={x,z,h,ux:V*inv,uz:-U*inv,vx:-Z*inv,vz:X*inv,dh:bh-h,dk:ch-h};
 for(let i=cell(Math.min(x,bx,cx));i<=cell(Math.max(x,bx,cx));i++){
   for(let j=cell(Math.min(z,bz,cz));j<=cell(Math.max(z,bz,cz));j++){
     const id=key(i,j);
     if(!cells.has(id))cells.set(id,[]);
     cells.get(id).push(tri);
   }
 }
}
for(let i=1;i<sections.length;i++){
 const p=sections[i-1],q=sections[i];
 const a=p.at(-p.w*1.01,0),b=p.at(p.w*1.01,0),c=q.at(q.w*1.01,0),d=q.at(-q.w*1.01,0);
 triangle(a,b,c);triangle(a,c,d);
}
export function nearDeck(x,z){
 const i=cell(x),j=cell(z);
 for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++)if(cells.has(key(u,v)))return true;
 return false;
}
export function underDeck(x,z,y){
 const bin=cells.get(key(cell(x),cell(z)));
 if(!bin)return false;
 for(let i=0;i<bin.length;i++){
   const t=bin[i],dx=x-t.x,dz=z-t.z;
   const u=t.ux*dx+t.uz*dz,v=t.vx*dx+t.vz*dz;
   if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001&&y<t.h+u*t.dh+v*t.dk)return true;
 }
 return false;
}
// Expressway and downtown coordinates belong to separate scenes.
export function sheltered(s){
 if(s.highway)return false;
 const c=s.car||s.man;
 return !!c&&underDeck(c.x,c.z,(c.y??0)+1.2);
}
