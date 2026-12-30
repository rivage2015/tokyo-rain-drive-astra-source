// Shared indexed body panels for the Elise and the touring taxi.
import * as T from '../three.js';
const {cos,sin,PI,max,min,abs}=Math,TAU=2*PI;
const cols=new Map();
export class Skin {
 constructor(surface){this.v=[];this.f=[];this.c=[];this.type=surface}
 sheet(n,m,point,col){
  const base=this.v.length/3;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/m,p=point(u,v);
    this.v.push(...p);
    const c=typeof col==='function'?col(u,v):col;
    if(!cols.has(c))cols.set(c,new T.Color(c));
    const tone=cols.get(c);this.c.push(tone.r,tone.g,tone.b);
    if(i&&j){const k=base+i+j*(n+1);this.f.push(k-n-2,k-n-1,k,k,k-1,k-n-2)}
  }
 }
 strip(f,g,n,c){this.sheet(n,1,(t,r)=>r?g(t):f(t),c)}
 tube(line,r,c,n=12,m=6){
  const pts=Array.from({length:n+1},(_,i)=>new T.Vector3(...line(i/n)));
  let normal;
  const verts=pts.map((p,i)=>{
   const tangent=pts[min(i+1,n)].clone().sub(pts[max(0,i-1)]).normalize();
   if(!normal)normal=abs(tangent.y)<.95?new T.Vector3(0,1,0):new T.Vector3(1,0,0);
   const right=new T.Vector3().crossVectors(tangent,normal).normalize();
   normal=new T.Vector3().crossVectors(right,tangent).normalize();
   const up=normal;
   return a=>p.clone().addScaledVector(up,r*cos(TAU*a)).addScaledVector(right,r*sin(TAU*a)).toArray();
  });
  this.sheet(n,m,(u,v)=>verts[Math.round(u*n)](v),c);
 }
 ell(x,y,z,a,b,d,c,n=14,m=8){
   this.sheet(n,m,(u,v)=>[x+a*cos(TAU*u)*sin(PI*v),y-b*cos(PI*v),z+d*sin(TAU*u)*sin(PI*v)],c)
 }
 mesh(parent){
  if(!this.f.length)return;
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(this.v,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
  geom.setIndex(this.f);geom.computeVertexNormals();
  const norm=geom.attributes.normal;
  // A fan or ellipsoid pole has a final coincident vertex without
  // triangle area. Borrow its adjacent normal before interpolation.
  for(let j=0;j<norm.array.length;j+=3){
    const n=norm.array;
    if(n[j]||n[j+1]||n[j+2])continue;
    const i=j/3;
    const adjacent=i>0&&this.v[j]===this.v[j-3]&&this.v[j+1]===this.v[j-2]?i-1:i+1;
    if(adjacent<norm.count)norm.copyAt(i,norm,adjacent);
  }
  if(this.type==='paint'){
    // Weld lighting, not topology. Opposite parameter directions are
    // normal on a two-sided loft; keep sharp panel lips and door gaps.
    const same=new Map(),a=new T.Vector3(),b=new T.Vector3();
    for(let i=0;i<norm.count;i++){
      const key=Math.round(this.v[i*3]*1e5)+','+Math.round(this.v[i*3+1]*1e5)+','+Math.round(this.v[i*3+2]*1e5);
      const j=same.get(key);
      if(j===undefined){same.set(key,i);continue}
      a.fromBufferAttribute(norm,i);b.fromBufferAttribute(norm,j);
      const dot=a.dot(b);
      if(abs(dot)<.68)continue;
      const sign=dot<0?-1:1;
      a.addScaledVector(b,sign).normalize();
      norm.setXYZ(i,a.x,a.y,a.z);
      norm.setXYZ(j,a.x*sign,a.y*sign,a.z*sign);
    }
  }
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  mat.userData.surface=this.type;mat.userData.elise=true;
  const obj=new T.Mesh(geom,mat);parent.add(obj);return obj;
 }
}
