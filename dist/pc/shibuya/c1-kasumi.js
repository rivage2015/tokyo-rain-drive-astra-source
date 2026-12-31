// Kasumigaseki at night. Two groups of office blocks, in metres relative
// to the tangent at each open section. Keep the western bank clear of the
// carriageway and the eastern bank clear of the moat on the second bend.
import * as T from './three.js';
import {loopAt,cycle,KASUMI_OPEN,CHIYODA_START} from './c1-path.js?v=ramp78';
import {glazing} from './garden-night.js';

const {min,max,abs,sin,cos,round,ceil,exp}=Math;
function district(d,from,to,sites){
  const p=loopAt(d),c=cos(p.a),s=sin(p.a);
  const blocks=sites.map(([x,z,width,length,floors,style,angle=0])=>{
    const a=p.a+angle;
    return {x:p.x+c*x+s*z,z:p.z+s*x-c*z,c:cos(a),s:sin(a),width,length,floors,style};
  });
  return {from,to,blocks};
}
const middle=(KASUMI_OPEN+CHIYODA_START)/2;
const wards=[
  district(4920,4000,5155,[
    [-56,-152,42,64,14,1], [79,-114,48,61,21,2],
    [-91,-48,52,62,30,0], [-37,-40,32,73,10,3],
    [49,-14,30,74,16,0], [116,8,56,38,27,1],
    [-53,55,55,62,17,2], [74,93,56,74,20,3],
    [-46,151,51,72,12,1], [-114,173,43,60,28,2],
    [60,186,50,57,15,0], [109,259,56,44,25,2,.1],
    [-37,254,44,65,21,0,.1], [76,313,40,37,12,1,.19],
    [-13,383,48,37,29,3,.22]
  ]),
  // Looking northwest, the government district is on the left only.
  // Step back at the next curve to keep the Chiyoda approach clear.
  district(middle,KASUMI_OPEN-160,CHIYODA_START+40,[
    [-54,-36,42,60,11,1], [-56,47,45,76,12,2],
    [-116,56,46,80,16,0], [-93,139,60,44,9,3,-.11],
    [-158,210,67,73,10,1,-.35]
  ])
];
const gap=loopAt(middle);
export function kasumiClearing(x,z,r=0){
  if(x<3250||x>5000||z> -700||z< -2700)return false;
  // Keep automatic buildings and rooftop signs off the cut, the moat
  // and the palace grounds to the right, in both renderers.
  const dx=x-gap.x,dz=z-gap.z;
  const across=dx*cos(gap.a)+dz*sin(gap.a),along=dx*sin(gap.a)-dz*cos(gap.a);
  if(along> -135-r&&along<450+r&&across> -55-r&&across<330+r)return true;
  return wards.some(w=>w.blocks.some(b=>{
    const dx=x-b.x,dz=z-b.z;
    return abs(dx*b.c+dz*b.s)<b.width*.5+6+r && abs(dx*b.s-dz*b.c)<b.length*.5+6+r;
  }));
}

// Four elevations share a single atlas. Lights follow neighbouring rooms
// and entire floors. Bake the warm spill into the masonry once per atlas.
const size=1024,tile=512,step=20,row=28;
function* paint(g){
  let seed=88447;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  for(let k=0;k<4;k++){
    g.save();g.translate(k%2*tile,(k>>1)*tile);
    rect(0,0,tile,tile,['#293b56','#5b5250','#30445f','#454b5e'][k]);
    for(let i=0;i<18;i++){
      yield;
      const y=4+i*row,full=rnd()<.28,quiet=rnd()<.12;
      const light=quiet?.48:k===0?.91:.82;
      rect(0,y,tile,3,'#132338');
      rect(0,y+row-3,tile,2,'#accfea60');
      let lit=true,tint;
      for(let j=0;j<25;j++){
        const x=6+j*step,inset=k===1?3:1;
        if(!j||rnd()<.37){
          lit=full||rnd()<light;
          tint=rnd()<(k%2?.68:.23)?'#ffdb9d':rnd()<.5?'#dffaff':'#fffae4';
        }
        const a=x+inset,b=y+4,w=step-inset*2,h=k===1?17:20;
        if(lit)rect(x,y,step,row,tint+'35');
        rect(a,b,w,h,lit?tint:'#132139');
        glazing(g,a,b,w,h,lit,k*512+i*25+j);
        if(lit){
          rect(a+.8,b+2,w-1.6,2,'#ffffff');
          if(rnd()<.2)rect(a,b,w,h,'#243e6145');
        }
        if(k!==1)rect(x+10,b,1,h,'#192a42a0');
        if(j%[6,4,3,5][k]===0){
          rect(x-2,y,4,row,'#344056');rect(x-2,y,1.4,row,'#98a9ba');
        }
      }
    }
    g.restore();
  }
  rect(0,0,6,6,'#fff');
}
function corners(b,w,l){
  return [[-w,-l],[w,-l],[w,l],[-w,l]].map(([x,z])=>
    [b.x+.5*(b.c*x+b.s*z),b.z+.5*(b.s*x-b.c*z)]);
}
// Share the floor counts, setbacks, parapets and equipment rooms with
// the canvas renderer. The atlas is sampled in whole floors and bays.
function elevations(b,wall,roof){
  const {width:w,length:l,floors:n,style:k}=b;
  function box(W,L,low,high,col,floors=0,offset=0){
    const pts=corners(b,W,L);
    for(let i=0;i<4;i++){
      const bays=min(25,round((i%2?L:W)/3.1));
      const tex=floors?[k%2*tile+6,(k>>1)*tile+4+offset*row,bays*step,floors*row]:null;
      wall(pts[i],pts[(i+1)%4],low,high,col,tex);
    }
    if(roof)roof(pts,high);
  }
  box(w+2,l+2,-10.58,.5,0x20314a);
  const top=n*3.9+.5;
  const lower=n<=18?n:round(n/2),mid=lower*3.9+.5;
  box(w,l,.5,mid,0xffffff,lower,18-lower);
  if(lower<n){
    box(w,l,mid,top,0xffffff,n-lower);
    box(w+.6,l+.6,mid-.56,mid+.4,0x1c2b41);
  }
  box(w+.9,l+.9,top,top+1,0x38465e);
  box(w+1,l+1,top+1,top+1.48,k%2?0xffd390:0xc4eaff);
  box(w*.62,l*.6,top+1.48,top+5.5,0x283852);
  if(n>20){
    box(w*.29,l*.38,top+5.5,top+8,0x374663);
    box(.6,.6,top+8,top+16,0x68788c);
    box(1.3,1.3,top+16,top+17.2,0xff4531);
  }
}

export function makeKasumi(scene){
  const work=prepareKasumi(scene);
  let step;do{step=work.next()}while(!step.done);
  return step.value;
}
export function* prepareKasumi(scene){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;yield* paint(canvas.getContext('2d'));
  yield;
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const mat=new T.MeshBasicMaterial({map,vertexColors:true,toneMapped:false});
  mat.color.setRGB(1.42,1.38,1.32);
  const meshes=wards.map(ward=>{
    const xyz=[],uv=[],rgb=[],ids=[],color=new T.Color();
    const point=(p,y)=>[p[0],y,p[1]];
    function quad(a,b,c,d,col,[x,y,w,h]=[3,3,0,0]){
      const i=xyz.length/3;xyz.push(...a,...b,...c,...d);
      ids.push(i,i+1,i+2,i,i+2,i+3);
      const u=x/size,v=1-(y+h)/size,U=(x+w)/size,V=1-y/size;
      uv.push(u,v,U,v,U,V,u,V);
      color.setHex(col);
      for(let j=0;j<4;j++)rgb.push(color.r,color.g,color.b);
    }
    for(const b of ward.blocks)elevations(b,(p,q,lo,hi,c,t)=>{
      quad(point(p,lo),point(q,lo),point(q,hi),point(p,hi),c,t||undefined);
    },([a,b,c,d],y)=>quad(point(a,y),point(b,y),point(c,y),point(d,y),0x263649));
    const geo=new T.BufferGeometry();
    for(const [name,v,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])
      geo.setAttribute(name,new T.Float32BufferAttribute(v,n));
    geo.setIndex(ids);geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,mat);mesh.name='霞が関 ｜ 官庁街';mesh.visible=false;scene.add(mesh);
    return mesh;
  });
  function update(s){
    const d=cycle(s.highway.d);
    for(let i=0;i<wards.length;i++)meshes[i].visible=d>wards[i].from&&d<wards[i].to;
  }
  update.dispose=()=>{for(const m of meshes){scene.remove(m);m.geometry.dispose()}mat.dispose();map.dispose()};
  return update;
}

// Canvas has no perspective texture mapping. Reuse the road renderer's
// inverse-depth convention so the window bands remain straight at speed.
let levels;
function mipmaps(sheet){
  const all=[];
  for(let i=0;i<=4;i++){
    const n=size>>i,canvas=document.createElement('canvas');canvas.width=canvas.height=n;
    const g=canvas.getContext('2d');
    g.drawImage(sheet,0,0,n,n);
    all.push(g.getImageData(0,0,n,n).data);
    sheet=canvas;
  }
  return all;
}
function triangle(A,B,C,tex,n,light,out,w,h){
  if(A.y>B.y)[A,B]=[B,A];if(A.y>C.y)[A,C]=[C,A];if(B.y>C.y)[B,C]=[C,B];
  const by=B.y-A.y,cy=C.y-A.y,bx=B.x-A.x,cx=C.x-A.x,det=bx*cy-cx*by;
  if(abs(det)<.01)return;
  const y0=max(0,ceil(A.y-.5)),y1=min(h,ceil(C.y-.5));
  const s0=cx/cy,s1=bx/(by||1),s2=(cx-bx)/(cy-by||1);
  const slope=(a,b,c)=>[((b-a)*cy-(c-a)*by)/det,((c-a)*bx-(b-a)*cx)/det];
  const [zx,zy]=slope(A.z,B.z,C.z),[ux,uy]=slope(A.u,B.u,C.u),[vx,vy]=slope(A.v,B.v,C.v);
  for(let y=y0;y<y1;y++){
    const dy=y+.5-A.y,l=A.x+s0*dy,r=dy<by?A.x+s1*dy:B.x+s2*(dy-by);
    const start=max(0,ceil(min(l,r)-.5)),end=min(w,ceil(max(l,r)-.5)),dx=start+.5-A.x;
    let z=A.z+zx*dx+zy*dy,u=A.u+ux*dx+uy*dy,v=A.v+vx*dx+vy*dy;
    for(let i=(y*w+start)*4,last=(y*w+end)*4;i<last;i+=4,z+=zx,u+=ux,v+=vx){
      const q=1/z,j=4*((u*q|0)+(v*q|0)*n);
      out[i]=tex[j]*light+out[i]*(1-light);
      out[i+1]=tex[j+1]*light+out[i+1]*(1-light);
      out[i+2]=tex[j+2]*light+out[i+2]*(1-light);
    }
  }
}
export function drawKasumi(ctx,project,s,sprite,w,h){
  const d=cycle(s.highway.d),ward=wards.find(a=>d>a.from&&d<a.to);
  if(!ward)return;
  levels??=mipmaps(sprite('kasumi',size,size,paint));
  const blocks=ward.blocks.map(b=>({b,depth:project(b.x,0,b.z).depth})).sort((a,b)=>b.depth-a.depth);
  const image=ctx.getImageData(0,0,w,h);
  // q already accounts for the near plane in motorway.project.
  const vertex=(p,u,v)=>({x:p.x,y:p.y,u:u*p.q,v:v*p.q,z:p.q});
  for(const {b,depth} of blocks){
    if(depth< -50||depth>580)continue;
    const light=exp(-((.00208*max(depth,0))**2));
    elevations(b,(p,q,lo,hi,col,tex)=>{
      const a=project(p[0],lo,p[1]),c=project(q[0],lo,q[1]);
      if(max(a.depth,c.depth)<1||c.x<=a.x)return;
      const A=project(p[0],hi,p[1]),C=project(q[0],hi,q[1]);
      if(max(C.x,c.x)<0||min(A.x,a.x)>w||max(a.y,c.y)<0||min(A.y,C.y)>h)return;
      const [x,y,W,H]=tex||[0,0,0,0];
      const mip=tex?max(0,min(4,round(Math.log2(2*H/max(1,a.y+c.y-A.y-C.y))))):0;
      const divisor=1<<mip,n=size>>mip,src=tex?levels[mip]:[col>>16,col>>8&255,col&255];
      const v=(P,u,v)=>vertex(P,(x+u*W)/divisor,(y+v*H)/divisor);
      const L=v(a,0,1),R=v(c,1,1),U=v(C,1,0),V=v(A,0,0);
      triangle(L,R,U,src,n,light,image.data,w,h);
      triangle(L,U,V,src,n,light,image.data,w,h);
    });
  }
  ctx.putImageData(image,0,0);
}
