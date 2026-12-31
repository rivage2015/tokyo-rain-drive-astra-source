// Reuse the city model, including the flared copper roof, rather than a
// billboard tied to the road. World coordinates match district.js.
import * as T from './three.js';
import {budokan} from './budokan.js';
import {masonry,treeArt} from './garden-night.js';
import {cycle,loopAt} from './c1-path.js?v=ramp78';

const {PI,sin,cos,hypot,min,max,abs}=Math;
// Ground elevation sampled from the district DEM at the arena centre.
export const budokanSite={x:4649,y:21.238,z:-3745,height:42};
const {x:X,y:Y,z:Z}=budokanSite;
const ease=f=>(f=max(0,min(1,f)),f*f*(3-2*f));
export function budokanWindow(d){
  d=cycle(d);
  return ease((d-7620)/270)*ease((9410-d)/500);
}

// Preserve both open-air views on either side of the short tunnel. Only
// remove invented lots whose footprint could project across the roofline.
const rays=[];
for(let d=7950;d<=8710;d+=20){
  const p=loopAt(d);
  if(p.tunnel)continue;
  const dx=X-p.x,dz=Z-p.z,len=hypot(dx,dz);
  rays.push({x:p.x,z:p.z,u:dx/len,v:dz/len,len});
}
export function budokanClearing(x,z,r=0){
  if(abs(x-X)>600+r||z<Z-145-r||z>Z+510+r)return false;
  if(hypot(x-X,z-Z)<145+r)return true;
  for(const a of rays){
    const u=x-a.x,v=z-a.z,t=u*a.u+v*a.v;
    if(t>=-r&&t<=a.len&&abs(u*a.v-v*a.u)<r+12+62*t/a.len)return true;
  }
  return false;
}

// One packed texture and a single opaque draw for the hall and its park.
// The source paintings keep their own top-left origin and UV subdivisions.
const W=1024,H=512;
const tiles={
  budoCopper:[0,0,512,256],budoFascia:[0,256,512,32],budoLouvre:[0,288,512,64],
  budoHall:[0,352,512,128],budoDoor:[512,0,512,128],budoKan:[512,128,256,80],
  stone:[512,364,504,92],water:[768,128,256,96],white:[40,488,32,20]
};
const full=[[0,1],[1,1],[1,0],[0,0]];
function* model(quad,crowns){
  const sheet=crowns===null?null:document.createElement('canvas');
  if(sheet){sheet.width=W;sheet.height=H}
  const g=sheet?.getContext('2d');
  const paintings=[];
  function texture(key,w,h,draw){
    if(g)paintings.push({key,w,h,draw});
  }
  budokan({quad,texture,glow(){}});
  for(const {key,w,h,draw} of paintings){
    yield;
    const [x,y,u,v]=tiles[key];
    g.save();g.translate(x,y);g.scale(u/w,v/h);
    g.beginPath();g.rect(0,0,w,h);g.clip();draw(g);g.restore();
  }
  if(g){
    yield;
    g.fillStyle='#fff';g.fillRect(0,480,512,32);
    masonry(g,...tiles.stone);
    // The rolling road chunks stop short of the park on the outside of
    // a broadside view. Continue the water below their ground plane.
    yield;
    if(crowns){
      const [u,v,U,V]=crowns.water,src=crowns.map.image;
      g.drawImage(src,u*src.width,(1-V)*src.height,(U-u)*src.width,(V-v)*src.height,...tiles.water);
    }else{
      g.fillStyle='#14223b';g.fillRect(...tiles.water);
    }
    const plane=(x,z)=>[x,-11.25-Y,z];
    for(let x=-950;x<950;x+=380)for(let z=-950;z<950;z+=380)
      quad(plane(x,z),plane(x+380,z),plane(x+380,z+380),plane(x,z+380),0x9cadcf,'water');
    for(let i=0;i<4;i++){
      yield;
      const tile=tiles['tree'+i]=[512+i*128,224,128,128];
      const key=[0,2,4,5][i];
      if(!crowns){treeArt(g,...tile,key);continue}
      const [u,v,U,V]=crowns.crowns[key],src=crowns.map.image;
      g.drawImage(src,u*src.width,(1-V)*src.height,(U-u)*src.width,(V-v)*src.height,...tile);
    }
  }
  // Stepped, wooded banks join the raised terrace to the river level.
  const edge=(a,d,h,k)=>[d*sin(a)+k*d*Math.tan(PI/8)*cos(a),h,d*cos(a)-k*d*Math.tan(PI/8)*sin(a)];
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    for(const [d,y,e,h,t,tex] of [[156,-33,138,-22,0x98acc9,'stone'],[138,-22,75,-1,0x183441],
        [75,-1,48,-1,0x263144],[48,-1,41,0,0x545664]]){
      quad(edge(a,d,y,-1),edge(a,d,y,1),edge(a,e,h,1),edge(a,e,h,-1),t,tex);
    }
  }
  let n=1964;
  const rand=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
  for(let i=0;i<104;i++){
    const a=(i+rand())*2.4,r=84+rand()*55,x=sin(a)*r,z=cos(a)*r;
    const dist=r*cos(a-Math.round(a*4/PI)*PI/4);
    const base=-1-(dist-75)/3,w=6+5*rand(),top=base+w*1.62;
    for(const b of g?[a,a+PI/2]:[0]){
      const u=w*cos(b),v=w*sin(b);
      quad([x-u,base-2,z-v],[x+u,base-2,z+v],[x+u,top,z+v],[x-u,top,z-v],0xbacfe5,'tree'+i%4);
    }
  }
  return sheet;
}

export function makeBudokan(scene,crowns){
  const work=prepareBudokan(scene,crowns);
  let step;do{step=work.next()}while(!step.done);
  return step.value;
}
export function* prepareBudokan(scene,crowns){
  const pos=[],rgb=[],uv=[],idx=[],color=new T.Color();
  const sheet=yield* model((a,b,c,d,t,tex,coords=full)=>{
    const n=pos.length/3;
    pos.push(...a,...b,...c,...d);idx.push(n,n+1,n+2,n,n+2,n+3);
    const [x,y,w,h]=tiles[tex||'white'];
    color.setHex(t);
    for(const [u,v] of coords){
      uv.push((x+2+u*(w-4))/W,1-(y+2+v*(h-4))/H);
      rgb.push(color.r,color.g,color.b);
    }
  },crowns);
  yield;
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const geom=new T.BufferGeometry();
  for(const [name,data,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])
    geom.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geom.setIndex(idx);geom.computeBoundingSphere();
  // At this distance the dense road fog would erase the illuminated roof.
  const material=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.35,fog:false,toneMapped:false});
  const hall=new T.Mesh(geom,material);
  hall.name='日本武道館 ｜ 北の丸公園';hall.position.set(X,Y,Z);scene.add(hall);
  function update(s){
    const k=budokanWindow(s.highway.d);
    hall.visible=!!k&&!s.highway.tunnel;
    if(hall.visible)material.color.setRGB(.90*k,.96*k,k);
  }
  update.dispose=()=>{scene.remove(hall);geom.dispose();material.dispose();map.dispose()};
  return update;
}

// CPU fallback projects the same physical roof and finial. Shade the
// small windows as strips without redrawing large canvas textures.
let software;
function prepare(){
  const faces=[],points=[],ids=new Map();
  function vertex(p){
    const key=p.join(',');
    if(!ids.has(key)){
      ids.set(key,points.length);points.push([X+p[0],Y+p[1],Z+p[2]]);
    }
    return ids.get(key);
  }
  const geometry=model((a,b,c,d,t,tex,uv)=>{
    const tree=tex?.startsWith('tree');
    if(tex==='budoCopper'){
      const k=.78+.18*uv[0][1]+.10*(a[2]-b[2])/hypot(a[0]-b[0],a[2]-b[2]);
      t=(Math.round(119*k)<<16)+(Math.round(186*k)<<8)+Math.round(178*k);
    }else if(tex==='budoFascia')t=0xe79c61;
    else if(tex==='budoLouvre')t=0x665a51;
    else if(tex==='budoKan')t=0x962526;
    else if(tex==='budoHall'||tex==='budoDoor')t=0x2c374e;
    else if(tex==='stone')t=0x283244;
    else if(tree)t=[0x173142,0x1f3c43,0x26494b,0x182c35][tex[4]];
    const css='#'+t.toString(16).padStart(6,'0');
    faces.push({a:vertex(a),b:vertex(b),c:vertex(c),d:vertex(d),css,tex,depth:0,tree});
  },null);
  // No sheet or paintings on the geometry-only software path.
  geometry.next();
  return {faces,points,screen:[],visible:[]};
}
export function drawBudokan(ctx,project,s,w,h){
  const k=budokanWindow(s.highway.d);
  if(!k||s.highway.tunnel)return;
  const p=project(X,Y,Z);
  if(p.depth<135||abs(p.x-w/2)>w/2+180*p.q||abs(p.y-h/2)>h/2+80*p.q)return;
  const {faces,points,screen,visible}=software??=prepare();
  for(let i=0;i<points.length;i++)screen[i]=project(...points[i]);
  visible.length=0;
  for(const f of faces){
    const a=screen[f.a],b=screen[f.b],c=screen[f.c],d=screen[f.d];
    const area=(b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x);
    if(!f.tree&&area>-.07)continue;
    if(min(a.depth,b.depth,c.depth,d.depth)<1)continue;
    f.depth=a.depth+b.depth+c.depth+d.depth;visible.push(f);
  }
  visible.sort((a,b)=>b.depth-a.depth);
  ctx.save();ctx.globalAlpha=k;ctx.lineWidth=.55;
  // Keep the horizon and the foot of the bank attached as the camera pans.
  const line=project(X,8,Z).y,water=project(X,-10.6,Z).y;
  if(line<h){
    ctx.globalAlpha=k*ease((w/2+180*p.q-abs(p.x-w/2))/(100*p.q));
    const color=ctx.createLinearGradient(0,line,0,max(line+1,h));
    color.addColorStop(0,'#202d41');color.addColorStop(.3,'#132538');color.addColorStop(1,'#091427');
    ctx.fillStyle=color;ctx.fillRect(0,line,w,h-line);
    for(let i=0;i<100;i++){
      const x=p.x+p.q*(i%9-4)*66+sin(13*i)*9,y=water+(h-water)*(.5+.5*cos(4.3*i));
      ctx.fillStyle=i%3?'#84b7e52a':'#ffc19b4a';ctx.fillRect(x,y,3+4*(i%4),1);
    }
    ctx.globalAlpha=k;
  }
  for(const f of visible){
    const a=screen[f.a],b=screen[f.b],c=screen[f.c],d=screen[f.d];
    ctx.fillStyle=f.css;
    if(f.tree){
      const x=(d.x+c.x)*.5,r=(a.y-d.y)*.47,y=d.y+r;
      if(r<.4)continue;
      ctx.beginPath();
      for(let j=0;j<8;j++){
        const t=j*PI/4+f.a,dx=x+cos(t)*r*.58,dy=y+sin(t)*r*.53,size=r*(.4+.14*cos(f.a+j*5));
        ctx.moveTo(dx+size,dy);ctx.arc(dx,dy,size,0,2*PI);
      }
      ctx.fill();ctx.beginPath();ctx.arc(x,y,r*.55,0,2*PI);ctx.fill();
      continue;
    }
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();
    ctx.strokeStyle=f.css;ctx.fill();ctx.stroke();
    if(f.tex==='budoLouvre'||f.tex==='budoHall'||f.tex==='budoDoor'){
      const slats=f.tex==='budoLouvre',n=slats?32:16;
      ctx.beginPath();
      for(let j=0;j<n;j++){
        if(!slats&&j%3===1)continue;
        const u=(j+.5)/n;
        ctx.moveTo(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u);
        ctx.lineTo(d.x+(c.x-d.x)*u,d.y+(c.y-d.y)*u);
      }
      ctx.strokeStyle=slats?'#f2d9ae':'#c59462';
      ctx.lineWidth=max(.5,abs(b.x-a.x)*.48/n);ctx.stroke();ctx.lineWidth=.55;
    }
  }
  ctx.restore();
}
