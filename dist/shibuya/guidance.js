// Ground-level route paint. A single mesh is shared by WebGL and the software
// renderer. Its centre is opaque enough to read over zebra stripes, while the
// edges and the far end dissolve into the street.
import * as T from './three.js';
import {ground} from './geo.js';

const horizon=94, capacity=320;
function paint(){
  const w=64,h=96,pixels=new Uint8Array(w*h*4);
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  for(let y=0;y<h;y++){
    const fade=1-smooth((y/(h-1)-.44)/.56);
    for(let x=0;x<w;x++){
      const i=(x+w*y)*4,d=Math.abs((x+.5)/w*2-1);
      const core=1-smooth((d-.32)/.19);
      const rim=1-smooth((d-.48)/.43);
      pixels[i]=255;pixels[i+1]=228+15*core;pixels[i+2]=80+53*core;
      pixels[i+3]=Math.round(255*fade*(.82*core+.18*rim));
    }
  }
  const t=new T.DataTexture(pixels,w,h,T.RGBAFormat);
  t.colorSpace=T.SRGBColorSpace;t.magFilter=t.minFilter=T.LinearFilter;
  t.needsUpdate=true;
  return t;
}

export function makeGuidance(scene){
  const pos=new T.BufferAttribute(new Float32Array(capacity*6),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array(capacity*4),2).setUsage(T.DynamicDrawUsage);
  const triangles=new Uint16Array((capacity-1)*6);
  for(let i=0;i<capacity-1;i++){
    const p=2*i;
    triangles.set([p,p+1,p+2,p+2,p+1,p+3],6*i);
  }
  const g=new T.BufferGeometry().setAttribute('position',pos).setAttribute('uv',uv);
  g.setIndex(new T.BufferAttribute(triangles,1));
  const mat=new T.MeshBasicMaterial({map:paint(),transparent:true,opacity:.62,
    depthWrite:false,depthTest:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  // Direction changes on a three-point turn reverse the winding.
  mat.forceSinglePass=true;
  const mesh=new T.Mesh(g,mat);
  mesh.renderOrder=2;mesh.name='路面案内線';mesh.visible=false;scene.add(mesh);
  let path=null,start=-1,origin=0;
  return function guidance(s){
    const route=s.destination;
    if(s.autoDrive||!route?.path?.length){path=null;mesh.visible=false;return}
    const index=Math.max(0,Math.min(route.path.length-1,route.start|0));
    const first=route.path[index],next=route.path[index+1];
    if(!next){path=null;mesh.visible=false;return}
    const at=Math.max(first.d,Math.min(next.d,route.d??first.d));
    if(path===route.path&&start===index&&Math.abs(origin-at)<.32)return;
    path=route.path;start=index;origin=at;
    let rows=0;
    function edge(x,z,a,d){
      const r=.172+Math.min(.14,d*.007);
      const dx=Math.cos(a)*r,dz=Math.sin(a)*r;
      // Follow the same DEM triangles as the tyres, sampling both edges.
      pos.setXYZ(rows*2,x-dx,ground(x-dx,z-dz)+.039,z-dz);
      pos.setXYZ(rows*2+1,x+dx,ground(x+dx,z+dz)+.039,z+dz);
      const t=Math.min(.999,d/horizon);
      uv.setXY(rows*2,0,t);uv.setXY(rows*2+1,.999,t);
      rows++;
    }
    // Use the same waypoints and headings as the driver. Cubic Hermite
    // spans round the gaps between samples without shifting a waypoint.
    for(let i=index+1;i<path.length&&rows<capacity;i++){
      const p=path[i-1],q=path[i],length=q.d-p.d;
      if(p.d-origin>=horizon)break;
      if(length<.0001||q.d<=origin)continue;
      const dx=q.x-p.x,dz=q.z-p.z;
      const da=Math.atan2(Math.sin(q.a-p.a),Math.cos(q.a-p.a));
      const span=q.gear===-1?-length:length;
      const x0=span*Math.sin(p.a)-dx,z0=-span*Math.cos(p.a)-dz;
      const x1=span*Math.sin(q.a)-dx,z1=-span*Math.cos(q.a)-dz;
      // Shorten each tangent's reach on an abrupt bend instead of changing
      // its angle. t(1-t/r)^2 peaks at 4r/27, so even overlapping tangent
      // corrections stay within 6 cm of the driven chord.
      const err0=Math.hypot(x0,z0),err1=Math.hypot(x1,z1);
      const reach=.404/Math.max(.404,err0+err1);
      const begin=Math.max(0,(origin-p.d)/length),end=Math.min(1,(origin+horizon-p.d)/length);
      // Allocate more rows only to turns, keeping the ordinary straight
      // spacing and a finite budget even at a reversing point.
      const bend=Math.min(51,12*(err0+err1)/(length*reach));
      const pieces=Math.max(1,Math.ceil((end-begin)*Math.max(length/.75,Math.abs(da)/.075,bend)));
      for(let j=rows?1:0;j<=pieces&&rows<capacity;j++){
        const t=begin+(end-begin)*j/pieces,u=1-t;
        const h0=t*Math.max(0,1-t/reach)**2,h1=u*Math.max(0,1-u/reach)**2;
        edge(p.x+dx*t+h0*x0-h1*x1,p.z+dz*t+h0*z0-h1*z1,p.a+da*t,p.d-origin+length*t);
      }
    }
    if(!rows){mesh.visible=false;return}
    // The software renderer sees the whole buffer. Collapse the unused tail
    // onto the last point so it cannot leave a trace of a previous route.
    const end=rows*2-1;
    for(let k=rows*2;k<pos.count;k++)pos.copyAt(k,pos,end);
    pos.needsUpdate=uv.needsUpdate=true;
    g.setDrawRange(0,(rows-1)*6);g.computeBoundingSphere();
    mesh.visible=rows>1;
  };
}
