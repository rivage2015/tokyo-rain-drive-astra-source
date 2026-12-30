import * as T from './three.js';
import {fixtures,colors} from './junctions.js';
import {ledFace} from './led-head.js';

// Shared geometry and one instance batch per aspect, independent of car count.
export function junctionView(scene,net){
 const visit=fixtures(net),part=new T.Object3D(),color=new T.Color();
 const mat=new T.MeshBasicMaterial({toneMapped:false});
 function pool(shape,count,material=mat){
  const mesh=new T.InstancedMesh(shape,material,count);
  mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.name='Local traffic lights';scene.add(mesh);
  return mesh
 }
 const boxes=pool(new T.BoxGeometry(),4096),posts=pool(new T.CylinderGeometry(.44,.53,1,10),768);
 const panels=colors.map((_,i)=>{
   const {w,h,data}=ledFace(i),map=new T.DataTexture(data,w,h);
   map.flipY=true;map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
   map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
   return pool(new T.PlaneGeometry(),256,new T.MeshBasicMaterial({map,toneMapped:false}))
 });
 const glow=new T.PlaneGeometry(),size=64,pixels=new Uint8Array(size*size*4);
 for(let i=0;i<size*size;i++){
   const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
   pixels.set([255,255,255,Math.round(138*Math.max(0,1-r)**2/(1+8*r*r))],4*i)
 }
 const map=new T.DataTexture(pixels,size,size);map.needsUpdate=true;
 const haze=pool(glow,256,new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 const pools=[boxes,posts,...panels,haze];
 let X=Infinity,Z=Infinity;
 function draw(g,x,z,pole,center,state,floor,along){
  part.rotation.y=Math.atan2(-g.u,-g.v);
  function put(mesh,r,y,t,w,h,d,tint){
   if(mesh.count>=mesh.instanceMatrix.count)return;
   part.position.set(x-g.v*r-g.u*t,floor+y,z+g.u*r-g.v*t);
   part.scale.set(w,h,d);part.updateMatrix();
   mesh.setMatrixAt(mesh.count,part.matrix);
   mesh.setColorAt(mesh.count++,color.setHex(tint))
  }
  const reach=Math.abs(center-pole),mast=reach>8.2?.245:.165;
  put(posts,pole,2.77,0,mast,6.13,mast,0x63707d);
  put(posts,pole,.36,0,mast+.09,.79,mast+.09,0x394451);
  put(boxes,(pole+center)/2,5.63,0,reach+1.04,reach>8.2?.21:.105,.11,0x818e98);
  put(boxes,center,5.35,.116,1.275,.445,.125,0x63727d);
  put(panels[state],center,5.35,.181,1.26,.42,1,0xffffff);
  const close=(x-X)**2+(z-Z)**2<75**2;
  if(close){
   for(const side of [-1,1]){
    put(boxes,center+.46*side,5.59,.066,.066,.224,.11,0x414d57);
    put(posts,pole,5.34+.26*side,0,mast+.038,.067,mast+.038,0xbac2c6)
   }
   for(const r of [center-.42,center,center+.42]){
    put(boxes,r,5.526,.238,.345,.025,.127,0x37434b);
    for(const side of [-1,1])put(boxes,r+side*.167,5.475,.224,.018,.107,.10,0x202932)
   }
  }
  put(haze,center+.42*(1-state),5.35,.198,.92,.92,1,colors[state]);
  const width=g.oneway?g.width:g.width*.5;
  if(g.barPose){
   g={...g,...g.barPose};x=g.x;z=g.z;along=g.setback
   part.rotation.y=Math.atan2(-g.u,-g.v)
  }
  put(boxes,g.oneway?0:-width/2,g.floor-floor+.062,g.setback-along,width-.44,.014,.36,0xc8cbca);
 }
 let prev='',batch=[];
 return s=>{
  const c=s.car;batch.length=0;
  visit(s,(...a)=>batch.push(a));
  const key=batch.map(a=>a[0].id+':'+a[0].road+':'+a[5]).join('/');
  if(key===prev&&Math.hypot(c.x-X,c.z-Z)<8)return;
  X=c.x;Z=c.z;prev=key;
  for(const mesh of pools)mesh.count=0;
  for(const a of batch)draw(...a);
  for(const mesh of pools)if(mesh.count){
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
  }
 }
}
