// Shibuya street furniture. Curb placements sampled from the common edges of
// 2025 PLATEAU Shibuya pedestrian and road polygons, or broad road edges where
// only LOD1 is available. The two central junctions
// use individually aligned stripes based on those edges and OSM crossing ways.
// Sign designs, planting and positions of individual lamps are artistic estimates.
import {tint as leds} from './led-head.js';
import {ground} from './geo.js';
import {place} from './routes.js';
import {signals,signalState,westStopPaint} from './lights.js?v=gridlock98';
import {westPositions} from './signal-positions.js?v=gridlock98';
import * as T from './three.js';

const PI=Math.PI, white=0xffffff;
const point=([x,y,z],cx,cz,a)=>[cx+x*Math.cos(a)+z*Math.sin(a),y,cz+z*Math.cos(a)-x*Math.sin(a)];
const colors=new Map();
function rgb(c) {
  if (!colors.has(c)) colors.set(c,new T.Color(c));
  return colors.get(c);
}
class Batch{
  constructor(){this.xyz=[];this.col=[];this.uv=[];this.index=[];}
  face(v,c,uv=null,f=1){
    if(this.topOnly){
      const [p,q,r]=v;
      if ((q[2]-p[2])*(r[0]-p[0])<(r[2]-p[2])*(q[0]-p[0]))v.reverse();
    }
    const k=this.xyz.length/3, a=rgb(c);
    for(let i=0;i<v.length;i++){
      const p=v[i];
      this.xyz.push(...p);this.col.push(a.r*f,a.g*f,a.b*f);
      this.uv.push(...(uv?uv[i]:[p[0]*.24,p[2]*.24]));
      if (i>1)this.index.push(k,k+i-1,k+i);
    }
  }
  slab(x,y,z,w,d,c,a=0){
    const v=[[-w/2,y,-d/2],[w/2,y,-d/2],[w/2,y,d/2],[-w/2,y,d/2]];
    this.face(v.map(q=>point(q,x,z,a)),c);
  }
  box(x,y,z,w,h,d,c){
    const lo=y-h/2, hi=y+h/2, l=x-w/2, r=x+w/2, t=z-d/2,b=z+d/2;
    const A=[l,lo,t],B=[r,lo,t],C=[r,lo,b],D=[l,lo,b],E=[l,hi,t],F=[r,hi,t],G=[r,hi,b],H=[l,hi,b];
    this.face([A,E,F,B],c);this.face([B,F,G,C],c,null,.65);
    this.face([C,G,H,D],c,null,.48);this.face([D,H,E,A],c,null,1.12);
    this.face([E,F,G,H],c,null,1.4);this.face([A,B,C,D],c,null,.28);
  }
  pole(x,z,base,top,r,s,c,n=6){
    for (let i=0;i<n;i++){
      const p=(i,y,R)=>[x+R*Math.cos(i*2*PI/n),y,z+R*Math.sin(i*2*PI/n)];
      this.face([p(i,base,r),p(i,top,s),p(i+1,top,s),p(i+1,base,r)],c,null,[.4,.68,1,.68,.3,.7,1,1.5][i%8]);
    }
  }
  geom(){
    const g=new T.BufferGeometry();
    for (const [name,a,n] of [['position',this.xyz,3],['color',this.col,3],['uv',this.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,n));
    g.setIndex(this.index);
    return g;
  }
}
// Only submit nearby block instances. Reuse the same list for mirrors and the main
// camera: no angle-dependent clipping and no per-frame matrix or array allocations.
function compactNearby(scene){
  const before=scene.onBeforeRender;
  const lists=[];
  let lastX=Infinity,lastZ=Infinity;
  scene.onBeforeRender=function(renderer,scene,camera,target){
    before.call(this,renderer,scene,camera,target);
    const m=camera.matrixWorld.elements,x=m[12],z=m[14];
    if(!lists.changed&&Math.abs(lastX-x)+Math.abs(lastZ-z)<3)return;
    lists.changed=false;
    lastX=x;lastZ=z;
    for(const {mesh,locations} of lists){
      let count=0;
      for(const a of locations){
        const dx=a.x-x,dz=a.z-z;
        if(dx*dx+dz*dz<a.max2)mesh.setMatrixAt(count++,a.matrix);
      }
      mesh.count=count;
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
  return lists;
}
function instances(scene,b,m,poses,label,lists,range=151){
  const mesh=new T.InstancedMesh(b.geom(),m,poses.length);
  mesh.geometry.computeBoundingSphere();
  const bound=mesh.geometry.boundingSphere;
  const locations=poses.map((matrix,i)=>{
    mesh.setMatrixAt(i,matrix);
    const center=bound.center.clone().applyMatrix4(matrix);
    return {x:center.x,z:center.z,matrix,max2:(range+bound.radius)**2};
  });
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;
  lists.push({mesh,locations});
  mesh.name=label;
  if(m.transparent)mesh.renderOrder=1;
  scene.add(mesh);
  return lists.at(-1);
}
function tex(w,h,pixel){
  const data=new Uint8ClampedArray(w*h*4);
  let state=135886;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    data.set(pixel(x,y,state/4294967296),4*(x+y*w));
  }
  const t=new T.DataTexture(new Uint8Array(data.buffer),w,h);
  t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.anisotropy=4;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;
  return t;
}
function lamp(b,z){
  const x=9.42,metal=0x536582;
  b.pole(x,z,.13,.62,.183,.139,0x2c374f);
  b.pole(x,z,.62,6.32,.105,.068,metal);
  b.pole(x,z,.68,.84,.109,.109,0xb8bfcd);
  b.pole(x,z,.87,1.01,.109,.109,0xe58b41);
  b.box(8.54,6.27,z,1.85,.106,.129,metal);
  b.box(7.56,6.23,z,.98,.15,.33,0x8094aa);
  b.box(7.56,6.129,z,.91,.062,.295,0xc5eeff);
  b.slab(7.56,6.095,z,.89,.286,white);
  b.face([[9.42,5.58,z],[9.42,5.71,z],[8.67,6.23,z],[8.45,6.23,z]],metal);
  b.box(x-.12,1.53,z,.17,.51,.283,0x29374d);
  b.box(x-.212,1.58,z,.006,.238,.196,0x5675ab);
}
function railing(b){
  const c=0x8ba2bd;
  b.box(0,.794,0,.088,.079,4.08,c);
  b.box(0,.421,0,.05,.046,4.07,0x7687a0);
  for(const z of [-1.94,1.94]){
    b.box(0,.372,z,.094,.911,.112,0x576582);
    b.box(-.01,.683,z,.1,.084,.135,0xffca7d);
  }
}
function cone(b,z){
  b.box(9.39,.153,z,.374,.047,.375,0x512e36);
  b.pole(9.39,z,.176,.768,.157,.022,0xff4d2c,8);
  b.pole(9.39,z,.408,.532,.111,.082,0xfbfcff,8);
}
// One transparent-cutout atlas for an entire row. The low crown, forked
// stems and strong top light survive the reduced software render resolution.
let treePaint;
function treeMaterial(){
  if(treePaint)return treePaint;
  const paper=document.createElement('canvas');
  paper.width=768;paper.height=256;
  const ctx=paper.getContext('2d');
  let seed=214655;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {cos,sin,sqrt}=Math;
  for(let i=0;i<3;i++){
    const u=128+256*i;
    const palette=i===2?['#542f4a','#814969','#a86884','#cd89a4','#e6b1bc','#ffe0d9']
                       :['#142734','#173e41','#215548','#317557','#538964',i?'#8fbd73':'#73aa8a'];
    ctx.save();ctx.beginPath();ctx.rect(u-125,2,250,252);ctx.clip();
    const clumps=[];
    for(let j=0;j<31;j++){
      const t=2.395*j+i*.7, r=sqrt((j+.5)/31);
      const X=u+94*r*cos(t),Y=117+81*r*sin(t)+(.27*Math.abs(X-u));
      const q=14+rand()*17;
      clumps.push([X,Y,q]);
      ctx.beginPath();ctx.moveTo(u,228);
      ctx.quadraticCurveTo((X+u)*.5,185+rand()*32,X,Y);
      ctx.strokeStyle=j%2?'#413c45':'#2b2638';ctx.lineWidth=1.1+rand()*1.4;ctx.stroke();
    }
    // Slightly drooping leaves shaded by the branch, rimmed by cool signs.
    for(const [X,Y,q] of clumps){
      const shadow=rand()*.4+(Y-110)/220;
      for(let k=0;k<35;k++){
        const t=6.283*rand(),r=q*sqrt(rand()),x=X+r*cos(t),y=Y+r*sin(t);
        const n=Math.min(5,Math.max(0,Math.floor(2.5+rand()*3-shadow*4+.4*cos(t)-1.45*sin(t)-(k<12?2:0))));
        ctx.fillStyle=palette[n];
        ctx.beginPath();
        ctx.ellipse(x,y,2.8+rand()*4.4,2+rand()*2.5,t*.45+rand(),0,PI*2);
        ctx.fill();
        ctx.fillStyle=palette[Math.min(5,n+1)];
        ctx.beginPath();ctx.ellipse(x+2*cos(t),y-3.6,3.1,1.15,t,0,PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  // The planter and branches use the neutral patch in the bottom left.
  ctx.fillStyle='#fff';ctx.fillRect(0,235,20,21);
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  return treePaint=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.36,side:T.DoubleSide});
}
const leafUV=[0,1,2].map(i=>{
  const u=(i*256+(i?3:25))/768,v=(i*256+253)/768;
  return [[u,.02],[v,.02],[v,.98],[u,.98]];
});
// Static clusters for parks and the forecourt. Tilt the cards in different
// directions so crowns still read from directly below, even in reflections.
export function canopyBatch(){
  const b=new Batch(),{cos,sin}=Math;
  let seed=0;
  function spray(x,y,z,w,h,d,shade=1,pink=false){
    const k=++seed,a=k*2.4+x*.61+z*.53;
    const broad=w>1.3, count=broad?4:2;
    for(let i=0;i<count;i++){
      const angle=a+i*PI*.5+(i>=2?.77:0),u=cos(angle),v=sin(angle);
      const scale=i<2?1.13:.88,lean=i===3?.78:.29*sin(k+i);
      const offset=i<2?0:.27;
      const P=(s,t)=>[x+w*(s*scale*u-v*(offset+t*lean)),
                     y+h*((i===3?.54:1.14)*t+offset+s*.13*cos(angle*3)),
                     z+d*(s*scale*v+u*(offset+t*lean))];
      b.face([P(-1,-1),P(1,-1),P(1,1),P(-1,1)],white,leafUV[pink?2:(k+i)%2],
             shade*(.81+.09*i+.11*cos(angle)));
    }
  }
  function finish(scene,name){
    if(!b.index.length)return;
    const mesh=new T.Mesh(b.geom(),treeMaterial());
    mesh.name=name;scene.add(mesh);
  }
  return {spray,finish};
}
function tree(b){
  const x=9.78,z=-3.4,{cos,sin}=Math;
  b.box(x,.28,z,.999,.31,1.95,0x3a4961);
  b.box(x,.447,z,1.067,.061,2.077,0x72819b);
  b.slab(x,.481,z,.93,1.895,0x1b2330);
  b.pole(x,z,.46,.82,.156,.108,0x50424a);
  b.pole(x,z,.82,2.65,.108,.079,0x54464c);
  b.pole(x,z,2.65,4.73,.079,.029,0x59494c,5);
  const shoots=[];
  for(let k=0;k<9;k++){
    const a=k*2.4,h=2.46+k*.219,d=.35+.47*sin(k*.34+.72);
    const dx=cos(a)*d,dz=sin(a)*d;
    const end=[x+dx,h+.85+.27*(k%2),z+dz];
    const p=(v,i,r)=>[v[0]+cos(i*PI*.5)*r,v[1],v[2]+sin(i*PI*.5)*r];
    const start=[x,h,z];
    for(let i=0;i<4;i++)b.face([p(start,i,.054),p(end,i,.025),p(end,i+1,.025),p(start,i+1,.054)],0x55434d,null,[.51,.9,1.16,.62][i]);
    shoots.push([end,a,1.62+(k%3)*.2]);
  }
  for(let i=0;i<b.uv.length;i+=2){b.uv[i]=.012;b.uv[i+1]=.039}
  for(let k=0;k<shoots.length;k++){
    const [[X,Y,Z],a,size]=shoots[k];
    for(let j=0;j<2;j++){
      const angle=a+j*PI*.5,dx=cos(angle)*size*.58,dz=sin(angle)*size*.58;
      const bot=Y-.29,top=Y+size*.71;
      const P=(s,t)=>[X+dx*s+.26*cos(a)*t,bot+(top-bot)*t+s*.09,Z+dz*s+.26*sin(a)*t];
      b.face([P(-1,0),P(1,0),P(1,1),P(-1,1)],white,leafUV[k%2],.57+.057*k);
    }
  }
}
function signal(b,lit){

  const x=9.42,z=14.13,silver=0x617087;
  b.pole(x,z,.129,.69,.185,.148,0x424960);
  b.pole(x,z,.69,5.82,.125,.084,silver);
  b.box(x,5.82,z,.169,.09,.169,0x8597ab);
  b.box(6.594,5.576,z,5.735,.115,.132,silver);
  b.box(4.49,5.18,z,1.283,.45,.138,0x677680);
  b.box(4.49,5.18,z-.076,1.25,.416,.024,0x1b232d);
  b.box(7.145,5.101,z,3.131,.908,.145,0x657a9c);
  for(const xx of [4.04,4.94])b.box(xx,5.46,z,.069,.245,.112,0x596574);
  for(let i=0;i<3;i++){
    const x=4.49+.42*(i-1);
    b.box(x,5.36,z-.15,.342,.023,.135,0x384653);
    function disc(X,Y,r,d,col,n=20){
     const v=[];
     for(let k=n-1;k>=0;k--)v.push([X+r*Math.cos(k*2*PI/n),Y+r*Math.sin(k*2*PI/n),z-d]);
     b.face(v,col);
    }
    disc(x,5.18,.18,.094,0x59636a);
    disc(x,5.18,.171,.10,0x0c141b);
    disc(x,5.18,.153,.105,i===lit?leds[i]:0x23313b);
    if(i===lit)for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){
     if(u*u+v*v<=10)disc(x+.042*u,5.18+.042*v,.011,.11,[0xff9984,0xfff7ad,0xabfff2][i],5)
    }
  }
  b.box(9.136,2.68,z,.313,.754,.385,0x1f283e);
  b.box(8.966,2.68,z,.041,.673,.319,0x0b132c);
  for(const s of [-1,1]){
    const Y=2.68+.153*s;
    const color=lit!==0&&s===1?0xff494c:0x1c3141;
    const c=lit===0&&s===-1?0x5affe2:color;
    b.box(8.936,Y+.083,z,.018,.045,.05,c);
    b.box(8.936,Y+.014,z,.018,.079,.097,c);
    for (const d of [-1,1]) b.box(8.936,Y-.064,z+.04*d,.018,.078,.035,c);
  }
  b.box(9.418,1.25,z+.19,.275,.78,.25,0x36465d);
  for(let i=0;i<3;i++)b.pole(x,z,.745+.14*i,.829+.14*i,.129,.129,0xf4ab36);
}
// Give the street signs and HUD the same local names. The 109 approach
// gets a two-way sign rather than a single misleading 'straight' arrow.
const streetNames=[['DOGENZAKA','道玄坂',-1],['BUNKAMURA DORI','文化村通り',1]];
function plateId([x,z]){
  const [english,name]=Math.hypot(x-181,z-11)<35?['SHIBUYA STATION','渋谷駅前']:
    Math.hypot(x-78,z-6)<22?['DOGENZAKA-SHITA','道玄坂下']:place({x,z});
  const id=streetNames.findIndex((pair,i)=>i>1&&name===pair[1]);
  if(id>=0)return id;
  streetNames.push([english,name]);return streetNames.length-1;
}
function signAtlas(){
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=960;
  const c=canvas.getContext('2d');
  const font=' "Noto Sans CJK JP","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif';
  for(let i=0;i<streetNames.length;i++){
    const [en,ja,dir]=streetNames[i];
    c.save();c.translate(i%4*384,(i>>2)*120);
    c.fillStyle='#173669';c.fillRect(0,0,384,120);
    c.fillStyle='#d9efff';c.fillRect(3,3,378,114);
    const g=c.createLinearGradient(0,0,0,120);
    g.addColorStop(0,'#2162b8');g.addColorStop(1,'#153b8a');
    c.fillStyle=g;c.fillRect(7,7,370,106);
    c.fillStyle='#f1faff';c.textAlign='center';c.textBaseline='middle';
    const x=dir?192-dir*30:192;
    c.font='800 56px'+font;c.fillText(ja,x,44,dir?278:339);
    c.font='700 24px Arial,sans-serif';c.fillText(en,x,90,dir?274:335);
    if(dir){
      c.translate(dir<0?52:332,60);c.rotate(dir*Math.PI*.25);
      c.beginPath();c.moveTo(0,-38);c.lineTo(31,0);c.lineTo(10,0);c.lineTo(10,36);
      c.lineTo(-10,36);c.lineTo(-10,0);c.lineTo(-31,0);c.closePath();c.fill();
    }
    c.restore();
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}
function plate(b,m,i,off=0){
  const u=(i%4)*.25+.001,v=1-(i>>2)*.125-.002;
  b.face([[8.704,5.554,14.045],[5.586,5.554,14.045],[5.586,4.648,14.045],[8.704,4.648,14.045]].map(([x,y,z])=>move(m,x,y+off,z)),white,
    [[u,v],[u+.248,v],[u+.248,v-.121],[u,v-.121]]);
}
// Batched camera-facing light sprites. Only the tiny emissive cores are opaque.
function halos(scene,lights){
  const b=new Batch();
  for(const [p,c,r] of lights)b.face([p,p,p,p],c,[[-r,-r],[r,-r],[r,r],[-r,r]]);
  const g=b.geom();
  const radius=[];
  for(const [p,c,r] of lights)radius.push(r,r,r,r);
  g.setAttribute('radius',new T.Float32BufferAttribute(radius,1));
  const m=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexColors:true,forceSinglePass:true,
    vertexShader:`
    attribute float radius;
    varying vec2 fuv; varying vec3 tint; varying float fade;
    void main(){
      vec4 q=modelViewMatrix*vec4(position,1.);
      fade=1.-smoothstep(38.,137.,-q.z);
      q.xy+=uv;
      q.z+=0.16;
      gl_Position=projectionMatrix*q;
      fuv=uv/radius;tint=color;
    }`,
    fragmentShader:`
    varying vec2 fuv;varying vec3 tint;varying float fade;
    void main(){
      float d=length(fuv);
      float trail=max(0.,1.-abs(fuv.x));
      float a=0.37*pow(max(0.,1.-d),3.)+0.19*exp(-65.*abs(fuv.y))*trail*trail;
      gl_FragColor=vec4(tint,a*fade);
      #include <colorspace_fragment>
    }`
  });
  const mesh=new T.Mesh(g,m);mesh.renderOrder=3;mesh.name='Rain • lamp haze';scene.add(mesh);
  return g;
}

const move=(m,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(m).toArray();
// +Z runs along a lane, +X points from the road to the sidewalk. For rails,
// shear along the tangent to seat both feet on the slope while keeping posts vertical.
function anchor([x,z,degrees],dx=0,dz=0,base=.134,follow=false) {
  const a=degrees*PI/180, matrix=new T.Matrix4().makeRotationY(a);
  if(follow){
    const u=2*Math.sin(a),v=2*Math.cos(a);
    matrix.elements[9]=(ground(x+u,z+v)-ground(x-u,z-v))*.25;
  }
  matrix.setPosition(x,ground(x,z)-base,z);
  return matrix.multiply(new T.Matrix4().makeTranslation(-dx,0,-dz));
}
// Both renderers use the same measured endpoints and stop bars.
function paintCrossings(stroke){
  for (const [i,[ax,az,bx,bz,width]] of stripes.entries()){
    const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),n=Math.max(3,Math.round(L/.915));
    const u=dz/L*width*.5,v=-dx/L*width*.5;
    for(let j=0;j<n;j++){
      const x=ax+dx*(j+.5)/n,z=az+dz*(j+.5)/n;
      if(i===6&&Math.hypot(x-77.66,z-12.04)<2.42)continue;
      stroke(x-u,z-v,x+u,z+v,.235,0xe6edff);
    }
  }
  for(const bar of westStopPaint)stroke(...bar,.192,0xe2edff);
}

// Pre-filter the two busy crossings into a compact linear mask. A thin
// painted stripe covers only a fraction of a pixel when seen from a car.
// Mipmaps preserve its true coverage rather than alternating white / black.
export function crossingMap(){
  const w=2048,h=1024,px=160/w, bits=new Uint16Array(w*h);
  paintCrossings((x0,z0,x1,z1,width)=>{
    const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz),u=dx/len,v=dz/len;
    const left=Math.floor((Math.min(x0,x1)-56-width-px)/px);
    const right=Math.ceil((Math.max(x0,x1)-56+width+px)/px);
    const top=Math.floor((Math.min(z0,z1)+24-width-px)/px);
    const bottom=Math.ceil((Math.max(z0,z1)+24+width+px)/px);
    for(let j=top;j<=bottom;j++){
      const z=(j+.5)*px-24-z0;
      for(let i=left;i<=right;i++){
        const x=(i+.5)*px+56-x0,along=x*u+z*v,off=z*u-x*v;
        const edge=Math.min(width-Math.abs(off),along,len-along);
        if(edge<=-px*.5)continue;
        const alpha=Math.round(15*Math.min(1,.5+edge/px));
        // RGBA4 is filterable in both WebGL 1 and 2 and halves upload size.
        bits[j*w+i]=Math.max(bits[j*w+i],alpha*0x1111);
      }
    }
  });
  const texture=new T.DataTexture(bits,w,h,T.RGBAFormat,T.UnsignedShort4444Type);
  texture.generateMipmaps=true;texture.anisotropy=4;
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
  texture.needsUpdate=true;
  return texture;
}
function crosswalks(scene) {
  const b=new Batch();
  b.topOnly=true;
  // Chord lengths are kept short for the sloped road and cambered intersections.
  function stroke(ax,az,bx,bz,halfWidth,paint){
    const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);
    const n=Math.max(1,Math.ceil(l/.76));
    const u=dz/l*halfWidth,v=-dx/l*halfWidth;
    const path=(i,side)=>{
      const x=ax+dx*i/n+u*side,z=az+dz*i/n+v*side;
      return [x,ground(x,z)+.029,z];
    };
    for(let i=0;i<n;i++)b.face([path(i,-1),path(i,1),path(i+1,1),path(i+1,-1)],paint);
  }
  paintCrossings(stroke);
  const grit=tex(256,256,(x,y,r)=>{
    const f=r*31+212+7*Math.sin(x/7+y/27);
    return [f,f,f,r<.024?38:186+r*65];
  });
  const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.FrontSide,map:grit,transparent:true,
      depthWrite:false,opacity:.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const mesh=new T.Mesh(b.geom(),paint);mesh.name='渋谷駅前 • 道玄坂下';mesh.renderOrder=1;scene.add(mesh);
}
export function makeStreets(scene){
  const lists=compactNearby(scene);
  const opaque=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const poles=new Batch(),guard=new Batch(),treesB=new Batch(),conesB=new Batch(),signs=new Batch();
  const glows=[],heads=[];
  lamp(poles,0);railing(guard);tree(treesB);cone(conesB,0);
  const placed=lamps.map(p=>anchor(p,9.42));
  for (const m of placed)glows.push([move(m,7.56,6.092,0),0x8bd4ff,2.45]);
  for (const [i,p] of signals.entries()){
    const [x,z]=westPositions[i];
    const m=anchor([x,z,p[2]],9.42,14.13);
    heads.push(m);
    if(p[0]===97.8&&p[1]===16.37){
      plate(signs,m,0,.913);plate(signs,m,1);
    }else plate(signs,m,plateId(p));
    glows.push([move(m,4.49,5.18,13.906),0xffbd3b,1.11]);
  }
  instances(scene,poles,opaque,placed,'Shibuya • streetlamps',lists,146);
  instances(scene,guard,opaque,rails.map(p=>anchor(p,0,0,0,true)),'Shibuya • guardrails',lists,95);
  const treePoses=trees.map(([x,z,a],i)=>{
    const m=anchor([x,z,a+(i%2?180:0)],0,0,.17,true);
    m.scale(new T.Vector3(1,.917+.136*(i*.618%1),1));
    return m.multiply(new T.Matrix4().makeTranslation(-9.78,0,3.4));
  });
  instances(scene,treesB,typeof document==='undefined'?opaque:treeMaterial(),treePoses,'Shibuya • rain trees',lists,145);
  instances(scene,conesB,opaque,cones.map(p=>anchor(p,9.39)),'Shibuya • safety cones',lists,92);
  // Share one nearby instance batch per lens state. Change only the
  // membership and the small light-haze attributes when the clock ticks.
  const pools=[0,1,2].map(lit=>{
    const b=new Batch();signal(b,lit);
    return instances(scene,b,opaque,heads,'Shibuya • signals',lists,158);
  });
  const locations=pools[0].locations.slice();
  const bulbs=heads.map(m=>[0,1,2].map(i=>move(m,4.49+.42*(i-1),5.18,13.906)));
  if(typeof document!=='undefined'){
    const signMesh=new T.Mesh(signs.geom(),new T.MeshBasicMaterial({map:signAtlas(),side:T.DoubleSide}));
    signMesh.name='Shibuya • intersection plates';scene.add(signMesh);
  }
  const haze=halos(scene,glows),{position,color}=haze.attributes;
  const tint=[0xff1c3b,0xffbd3b,0x19ffc4].map(rgb);
  if(!scene.userData.roadPaint)crosswalks(scene);
  let last=-1;
  const states=new Int8Array(heads.length).fill(-1);
  function updateSignals(time){
    const tick=time;
    if(last===tick)return;
    last=tick;
    for(const pool of pools)pool.locations.length=0;
    let changed=false;
    for(let i=0;i<heads.length;i++){
      const light=signalState(i,time);
      pools[light].locations.push(locations[i]);
      if(light===states[i])continue;
      states[i]=light;changed=true;
      const q=bulbs[i][light],c=tint[light];
      const start=(placed.length+i)*4;
      for(let v=start;v<start+4;v++){
        position.setXYZ(v,q[0],q[1],q[2]);
        color.setXYZ(v,c.r,c.g,c.b);
      }
    }
    if(changed){lists.changed=true;position.needsUpdate=color.needsUpdate=true}
  }
  updateSignals(0);
  return updateSignals;
}

// Compact placement tables generated from the street geometry, in meters.
// Crosswalk [xA,zA,xB,zB,width]. Signal poles are in lights.js.
// Lamps, rails, cones and trees [x,z,headingDegrees].
import {stripes} from './crosswalks.js'
const lamps = [
  [-575.5,131.9,119.4],[-553.0,119.28,119.3],[-582.12,146.96,-60.5],[-579.68,434.03,30.8],[-566.49,456.2,31.3],[-455.29,76.01,-60.5],
  [-477.78,88.65,-61.0],[-500.33,101.19,-60.6],[-522.8,113.86,-60.6],[-441.01,56.32,120.1],[-418.63,43.48,119.3],[-335.12,-7.16,-54.7],
  [-354.61,9.64,-47.5],[-374.18,26.49,-52.1],[-395.17,41.55,-57.9],[-390.48,26.55,125.1],[-370.5,10.36,131.3],[-350.99,-6.53,130.4],
  [-330.75,-22.56,126.4],[-367.61,450.13,147.9],[-352.7,429.05,130.3],[-332.47,413.0,128.4],[-354.49,-359.29,-151.4],[-341.27,-140.26,126.1],
  [-320.42,-155.44,126.2],[-283.54,452.09,-73.2],[-308.24,459.55,-73.2],[-331.34,469.53,-41.3],[-312.79,-498.99,-149.6],[-326.13,-518.19,-59.7],
  [-300.93,-39.03,116.9],[-279.05,-51.73,158.2],[-297.68,-67.14,-123.3],[-319.18,-81.4,-123.6],[-279.52,-443.65,-149.7],[-292.59,-465.88,-149.1],
  [-310.34,393.7,109.4],[-295.67,373.84,167.8],[-305.78,-514.42,30.0],[-291.65,-174.72,126.2],[-270.83,-189.96,126.2],[-153.91,-312.92,-130.9],
  [-172.31,-331.04,-135.2],[-190.5,-349.34,-135.2],[-208.61,-367.72,-136.2],[-275.67,337.54,153.3],[-264.06,314.5,153.1],[-252.41,291.48,153.2],
  [-240.79,268.45,153.2],[-87.4,-71.2,-110.1],[-111.56,-80.3,-112.2],[-135.49,-89.89,-110.2],[-184.11,-82.49,-67.1],[-207.85,-72.4,-67.0],
  [-231.61,-62.33,-67.0],[-255.35,-52.26,-66.3],[-276.66,366.33,-25.4],[-288.26,389.39,-28.1],[-290.81,409.82,96.5],[-268.15,400.81,158.9],
  [-238.82,-479.96,127.1],[-218.23,-495.51,127.0],[-197.9,-511.24,136.3],[-164.38,-533.83,119.2],[-141.1,-544.67,130.5],[-243.56,-208.75,124.5],
  [-219.35,389.49,106.2],[-194.57,382.31,106.2],[-169.77,375.18,105.8],[-145.0,367.99,106.1],[-133.0,336.41,-139.3],[-177.13,420.49,-73.8],
  [-201.92,427.64,-73.9],[-226.71,434.8,-73.9],[-251.25,442.29,-58.9],[-197.2,262.45,-138.8],[-230.92,279.55,-27.4],[-235.68,216.64,-134.1],
  [-249.3,194.81,-151.8],[-188.52,-500.3,-53.2],[-209.16,-484.82,-53.3],[-229.74,-469.27,-52.9],[-250.34,-453.73,-53.5],[-243.99,-414.9,44.6],
  [-204.97,-171.65,-150.0],[-218.59,-193.53,-147.5],[-256.59,-189.63,-54.5],[-277.61,-174.67,-54.5],[-298.58,-159.64,-55.0],[-336.4,-126.62,-19.0],
  [-331.15,-103.18,37.7],[-246.77,-65.23,115.4],[-223.25,-75.87,113.9],[-199.66,-86.32,113.9],[-176.04,-96.68,113.7],[-135.87,-309.2,57.6],
  [-113.51,-296.39,57.3],[-217.36,222.87,69.5],[-201.03,205.34,144.3],[-190.94,-224.83,42.2],[-177.86,171.94,144.3],[-162.91,150.92,144.6],
  [-147.97,129.89,144.4],[-131.24,110.26,135.1],[-115.76,91.37,-161.0],[-12.23,91.85,167.6],[-22.88,68.84,-153.8],[-40.7,61.0,-69.0],
  [-64.19,71.52,-62.7],[-86.64,84.11,-57.4],[-105.35,101.58,-44.4],[-184.6,202.66,-34.1],[-193.3,222.94,71.8],[-159.24,305.89,-140.0],
  [-176.02,286.64,-113.7],[-162.33,-518.99,-59.2],[-169.46,-154.81,-47.4],[-162.18,-136.02,44.4],[-143.92,-117.82,46.8],[-100.19,-91.31,63.2],
  [-143.32,-199.65,78.9],[-161.87,286.16,39.5],[-106.19,399.47,-74.4],[-131.05,406.39,-74.4],[-155.09,414.32,-37.0],[-128.13,41.35,150.6],
  [-118.6,-550.27,102.2],[-93.14,-554.54,99.3],[-67.77,-559.2,99.7],[-42.34,-563.55,99.7],[-16.91,-567.9,99.7],[-80.06,-249.02,-145.9],
  [-114.1,343.4,40.3],[-84.39,67.25,126.3],[-46.74,-548.58,-80.4],[-72.18,-544.27,-80.4],[-97.56,-539.71,-80.8],[-122.88,-535.12,-75.1],
  [-144.65,-525.08,3.3],[-135.88,-501.02,19.4],[-127.09,-476.74,14.8],[-120.94,-451.66,11.3],[-116.1,-426.34,13.4],[-110.66,-401.11,11.2],
  [-105.7,-375.79,11.0],[-101.02,-350.38,3.0],[-63.44,-232.98,31.2],[-50.16,-210.86,30.9],[-39.46,-293.26,-160.7],[-63.04,-293.95,-83.6],
  [-88.28,-289.56,-72.0],[-14.63,364.3,-68.3],[-38.61,373.83,-68.3],[-62.59,383.35,-68.3],[-57.99,-71.23,65.0],[-34.62,-60.31,65.0],
  [-12.37,-56.29,149.5],[-1.54,-79.65,155.2],[-43.71,-187.89,-149.0],[-57.31,52.91,108.9],[-32.91,44.53,109.2],[-8.51,36.14,108.9],
  [15.9,27.78,108.9],[40.35,19.53,107.2],[32.96,-16.17,-114.5],[9.51,-26.95,-115.0],[-13.86,-37.88,-115.2],[9.98,-104.38,154.7],
  [19.23,-127.7,-160.0],[-2.52,-140.31,-120.5],[-25.67,-147.06,-115.1],[-8.69,-308.95,96.5],[-30.21,-179.23,34.0],[-14.32,-159.22,45.3],
  [45.89,-494.33,-163.4],[38.5,-519.05,-163.3],[13.77,-558.57,-81.6],[-11.66,-554.32,-79.5],[25.41,174.88,155.1],[6.2,127.88,-153.2],
  [-5.02,104.64,-153.8],[0.5,316.58,101.7],[24.47,307.25,111.6],[48.45,297.75,111.6],[34.67,35.4,-71.4],[10.21,43.61,-71.7],
  [-14.25,51.8,-72.0],[12.93,381.31,-157.6],[5.45,-314.65,11.4],[28.11,-310.67,92.4],[53.88,-311.74,93.6],[63.83,-330.41,-178.5],
  [63.16,-356.21,-179.8],[64.18,-382.0,177.8],[63.96,-406.53,167.9],[132.28,-215.41,-133.2],[113.5,-233.11,-133.8],[95.29,-251.4,-135.4],
  [79.28,-271.64,-150.5],[68.92,-295.23,-158.7],[6.97,-42.05,84.0],[30.41,-30.73,64.6],[30.48,423.88,-159.4],[18.99,403.08,-79.3],
  [39.1,-72.1,-112.2],[60.19,178.14,-125.5],[39.34,171.24,-41.1],[63.14,426.51,-79.7],[62.9,-62.3,-113.8],[59.61,-429.25,154.9],
  [51.93,-452.94,-166.0],[67.27,-126.59,81.9],[92.79,-122.98,85.4],[119.93,-557.61,-117.8],[94.43,-558.63,-91.2],[68.64,-559.21,-91.2],
  [44.97,-552.54,-50.9],[85.38,187.96,54.5],[133.1,-3.73,81.1],[151.01,-18.86,-135.3],[132.48,-36.8,-134.4],[138.44,65.09,101.9],
  [152.05,47.44,166.5],[141.21,14.71,-101.9],[59.8,-477.34,10.9],[74.1,-429.88,86.6],[49.58,-121.37,-102.2],[27.64,-84.2,66.4],
  [96.48,-59.64,77.4],[91.88,280.5,112.1],[115.79,270.79,112.1],[76.5,-368.67,-88.5],[114.92,-306.65,82.9],[140.52,-303.46,83.0],
  [163.89,-305.2,163.1],[127.59,-105.12,-103.8],[104.24,-112.98,-103.4],[119.78,222.34,-165.1],[100.24,206.34,-123.7],[87.01,-581.55,-40.0],
  [139.99,-565.42,89.0],[165.79,-564.99,89.0],[170.53,407.9,-113.9],[146.63,398.23,-112.0],[124.07,397.29,-53.8],[131.13,184.24,113.3],
  [154.81,174.02,113.5],[162.07,157.66,-163.0],[153.48,133.72,-159.8],[161.46,-105.6,77.4],[186.37,-99.26,79.4],[202.89,-133.98,-179.0],
  [198.66,-158.41,-138.4],[178.12,-173.73,-132.6],[159.23,-191.24,-126.9],[121.22,-57.75,7.2],[193.11,-40.95,166.9],[198.72,-66.12,168.0],
  [172.33,-93.9,-107.2],[252.49,-508.59,174.1],[255.14,-534.26,174.1],[216.06,-551.44,-97.7],[190.5,-554.94,-98.0],[146.0,80.95,-171.0],
  [157.24,360.76,-36.4],[140.5,380.43,-43.3],[132.1,233.96,23.1],[93.67,-299.43,-97.0],[95.33,-267.58,40.0],[112.86,-248.83,46.9],
  [131.69,-231.19,46.9],[150.89,-213.98,48.6],[201.96,-216.18,-179.5],[201.76,-241.98,-179.6],[201.71,-267.79,179.6],[201.75,-325.3,180.0],
  [201.92,-351.1,179.5],[207.4,-376.01,154.0],[220.84,-398.07,140.7],[238.55,-416.88,136.1],[248.07,-466.32,174.1],[250.33,-491.81,-164.9],
  [180.16,-564.75,55.7],[205.09,-561.46,111.7],[246.76,446.52,-130.5],[223.85,434.92,-115.2],[200.49,423.97,-114.9],[236.72,-556.53,82.5],
  [258.17,304.97,-116.2],[328.76,-241.05,-176.5],[261.54,-269.51,-107.3],[236.82,-276.88,-106.9],[217.78,-243.63,-0.7],[217.75,-217.83,0.0],
  [217.75,-192.03,0.0],[217.75,-166.23,0.0],[217.85,-140.43,0.0],[217.87,-114.64,0.6],[213.82,-63.36,-12.0],[208.41,-38.12,-13.8],
  [230.74,6.53,173.0],[221.7,25.73,-94.9],[186.25,47.6,-16.7],[179.46,72.31,-15.8],[186.18,121.34,31.5],[208.57,130.57,83.9],
  [228.21,144.85,22.9],[238.25,168.61,23.0],[247.65,192.7,6.7],[244.75,217.55,40.6],[268.88,212.92,106.8],[277.44,8.31,96.7],
  [303.06,5.3,96.6],[328.61,1.79,97.0],[337.16,-65.51,-177.2],[335.99,-91.28,-177.6],[334.72,-117.05,-177.5],[333.56,-142.82,-177.6],
  [332.26,-168.59,-177.6],[330.94,-194.35,-177.3],[267.79,-561.13,-6.1],[256.64,-433.34,33.5],[279.39,-435.82,113.7],[303.46,-445.18,93.9],
  [321.83,-482.9,164.4],[329.5,-507.56,159.1],[340.97,214.52,-67.0],[293.72,235.25,-67.3],[270.85,246.8,-56.7],[247.42,257.64,-67.1],
  [252.39,291.02,63.9],[275.56,302.37,63.9],[321.74,-383.7,-177.8],[320.36,-409.35,-166.4],[284.43,-421.54,-66.4],[260.98,-411.03,-57.1],
  [240.53,-395.61,-43.1],[225.7,-374.83,-27.8],[219.23,-350.19,-6.0],[217.8,-324.47,-2.2],[217.91,-298.73,5.6],[325.33,-320.86,-177.3],
  [323.49,-346.6,-177.7],[333.25,-537.2,52.4],[545.6,465.28,-152.3],[532.44,443.16,-146.1],[517.67,422.03,-144.2],[502.7,401.01,-144.8],
  [487.75,379.98,-144.8],[472.9,358.88,-145.0],[458.1,337.75,-145.4],[440.43,319.45,-122.7],[417.56,307.61,-119.9],[395.95,293.47,-127.4],
  [376.38,276.61,-132.1],[352.36,-144.07,2.7],[353.53,-118.3,2.8],[356.31,-93.35,47.2],[357.23,-240.16,-82.9],[349.64,-218.91,2.2],
  [350.64,-193.12,2.2],[352.32,-167.41,5.5],[355.52,-77.41,3.1],[356.79,-51.65,3.8],[358.62,-25.96,8.7],[393.39,-8.83,100.4],
  [391.46,280.05,49.9],[455.99,321.35,89.5],[478.31,309.6,108.7],[499.78,296.14,135.8],[501.09,277.32,-136.9],[483.51,258.43,-137.1],
  [465.92,239.56,-136.8],[448.09,220.94,-134.7],[430.15,202.38,-138.3],[365.91,-382.37,-16.6],[358.65,-357.62,-16.4],[343.27,-342.48,1.4],
  [344.62,-316.73,2.8],[345.91,-290.96,2.9],[346.73,-265.16,-2.0],[399.04,-265.84,154.1],[421.82,-312.13,153.6],[433.32,-335.23,153.8],
  [444.75,-358.36,153.7],[456.23,-381.46,153.8],[378.44,-424.86,-16.5],[371.11,-400.12,-16.8],[397.22,-488.03,-16.5],[389.9,-463.29,-16.5],
  [499.6,-187.92,-111.4],[475.57,-197.3,-111.2],[451.51,-206.63,-111.2],[427.45,-215.95,-111.4],[433.78,-17.86,101.6],[459.07,-22.94,101.1],
  [420.81,-0.6,-86.6],[372.54,12.17,-25.7],[377.76,36.16,20.6],[428.88,106.51,109.8],[453.16,97.79,109.7],[477.46,89.1,109.6],
  [501.76,80.45,109.6],[570.37,-30.74,-117.9],[545.65,-25.52,-78.9],[520.34,-20.48,-79.4],[495.06,-15.34,-78.9],[469.77,-10.31,-78.3],
  [444.46,-5.25,-78.9],[467.85,-407.28,121.2],[536.55,-305.86,144.4],[551.67,-326.77,144.0],[566.83,-347.64,144.1],[582.02,-368.5,143.8],
  [495.73,-30.04,101.4],[521.02,-35.15,101.4],[470.71,321.64,-59.6],[530.81,401.89,146.5],[545.05,380.38,146.5],[558.45,361.58,143.6],
  [548.33,326.29,-127.0],[530.04,308.04,-136.4],[420.09,138.73,21.4],[439.2,148.6,97.9],[464.79,145.29,96.7],[490.39,142.19,97.7],
  [514.98,135.72,120.9],[570.71,-145.23,178.4],[552.68,-161.74,-126.0],[530.85,-174.83,-97.3],[520.0,175.56,-85.0],[494.37,178.34,-82.9],
  [468.77,181.53,-82.9],[471.79,216.3,46.8],[490.58,233.98,46.8],[509.37,251.66,46.7],[546.66,176.39,-86.8],[410.94,-279.0,-26.4],
  [523.62,-190.07,68.3],[542.76,282.31,46.1],[561.89,295.7,120.3],[549.85,-40.82,102.4],[572.95,-48.35,174.5],[546.98,394.26,-33.8],
  [570.79,175.23,-80.7],[552.19,91.03,145.1],[567.06,69.93,143.7],[582.35,49.15,143.7],[573.58,311.17,47.4],[580.37,-353.08,-36.4],
  [573.82,94.02,-37.1],[568.38,112.41,63.6],[32.45,408.5,23.0],[48.09,423.28,98.9],[96.04,406.14,117.0],[199.18,276.65,-86.7],
  [175.47,286.13,-63.4],[152.37,297.64,-68.2],[128.44,307.31,-68.6],[104.41,316.7,-68.8],[80.37,326.06,-68.9],[56.39,335.58,-68.4],
  [32.46,345.19,-67.9],[339.29,-426.45,1.1],[340.17,-400.69,2.9],[341.94,-374.96,3.2],[383.11,-503.9,-108.3],[359.67,-509.59,-103.4],
  [347.49,-491.5,-13.7],[342.38,-466.26,-8.7],[339.78,-440.65,-3.6],[136.4,13.97,-95.5],[103.6,15.16,-80.5],[140.7,-2.79,83.2],
  [211.1,-47.4,-14],[-665.33,178.49,111.4],[-641.48,168.72,113.6],[-618.86,156.43,119.4],[-655.62,262.09,23.0],[-645.83,285.96,21.1],
  [-626.2,333.66,22.6],[-616.39,357.53,22.2],[-606.65,381.42,21.8],[-594.69,402.84,77.7],[-661.15,230.43,5.4],[-594.14,153.8,-60.5],
  [-588.21,138.98,119.1],[-553.17,478.28,31.7],[-538.49,502.35,31.1],[-524.95,524.3,31.8],[-489.86,558.19,68.2],[-465.36,565.45,82.4],
  [-426.2,540.28,143.5],[-412.56,517.27,75.0],[-397.38,498.42,147.5],[-419.0,599.42,-41.7],[-437.15,617.79,-47.4],[-433.25,657.51,42.6],
  [-415.75,676.47,43.0],[-398.14,695.32,43.2],[-346.57,494.23,-30.4],[-360.35,516.06,-33.1],[-373.46,538.25,-32.4],[-387.87,559.67,-34.7],
  [-402.74,580.76,-35.4],[-383.23,474.79,137.5],[-367.83,728.67,41.9],[46.15,-593.9,128.0],[64.78,-611.63,134.8],[82.52,-630.33,137.1],
  [95.41,-644.26,121.0],[112.75,-663.18,138.2],[129.4,-682.85,141.2],[110.45,-640.49,-49.4],[102.54,-600.03,-35.9],[143.36,-674.26,-81.6],
  [125.45,-656.66,-41.7],[261.8,-599.12,174.3],[267.08,-628.41,167.4],[272.72,-653.58,167.4],[278.53,-678.72,167.3],[283.59,-703.93,173.8],
  [286.5,-729.57,173.5],[289.39,-755.21,173.4],[281.98,-629.03,-13.8],[632.28,638.35,-143.7],[618.37,616.58,-151.7],[606.68,593.56,-154.5],
  [595.59,570.27,-154.6],[584.49,546.98,-154.3],[573.41,523.68,-154.8],[562.31,500.39,-154.3],[551.33,477.04,-155.3],[565.25,484.67,-139.7],
  [683.66,169.66,-112.7],[658.11,170.53,-87.4],[632.35,171.87,-86.9],[606.58,173.26,-87.5],[585.8,44.46,143.7],[598.11,23.16,-160.2],
  [603.24,335.2,87.9],[612.3,374.11,-129.5],[592.39,357.69,-129.8],[623.11,-109.54,-131.1],[602.31,-124.73,-126.1],[591.39,-368.05,-36.4],
  [615.47,4.87,143.9],[630.64,-16.0,143.7],[640.1,-37.16,-139.0],[618.93,-44.72,-75.2],[594.05,-37.93,-74.5],[607.39,702.13,149.9],
  [620.28,679.79,150.5],[632.95,657.31,150.4],[658.58,612.52,150.1],[671.43,590.15,150.1],[652.21,646.44,-29.8],[619.2,426.95,46.4],
  [637.64,445.01,44.5],[597.2,63.12,-37.1],[595.93,129.79,92.6],[621.7,128.6,92.6],[647.47,127.36,92.7],[673.24,126.15,92.7],
  [629.84,359.23,114.3],[634.14,-270.02,130.3],[654.2,-286.27,128.4],[674.15,-302.61,129.4],[699.17,-34.79,-138.1],[678.86,-41.53,-44.8],
  [662.31,-21.8,-39.3],[646.02,-1.81,-37.4],[630.61,18.87,-36.7],[616.47,39.81,-6.5],[717.75,-292.32,-125.3],[696.82,-307.42,-125.8],
  [698.96,458.56,-139.3],[682.14,438.99,-139.3],[664.36,420.39,-133.5],[645.41,402.88,-133.6],[608.65,-56.31,105.8],[633.48,-63.33,105.8],
  [658.26,-70.27,114.7],[651.91,-88.95,-125.5],[645.85,377.98,46.3],[664.5,395.8,46.3],[661.07,-341.14,51.5],[681.4,-325.3,54.8],
  [645.66,-105.58,53.7],[666.46,-90.3,53.7],[708.3,-104.85,129.0],[728.35,-121.09,129.0],[673.05,678.15,36.0],[697.29,541.5,152.7],
  [709.32,518.66,152.0],[721.78,496.32,153.1],[686.91,413.72,-12.8],[701.44,433.58,41.5],[762.95,166.17,-88.6],[737.17,167.09,-88.0],
  [711.41,168.38,-87.0],[738.52,608.27,-139.6],[721.05,589.38,-133.6],[701.14,573.02,-131.2],[727.91,123.24,92.6],[753.61,121.73,98.9],
  [759.77,100.99,-173.9],[756.95,75.35,-173.6],[754.02,49.73,-172.1],[745.56,22.41,-155.4],[731.53,1.05,-138.2],[734.37,847.3,-145.1],
  [719.56,826.16,-146.0],[725.27,460.87,64.1],[743.43,448.79,152.4],[754.7,425.65,159.8],[745.43,-98.3,-50.8],[725.45,-81.99,-50.8],
  [705.46,-65.68,-50.4],[720.7,-26.46,56.4],[786.85,357.68,154.6],[798.01,334.42,154.7],[807.79,311.04,-172.7],[789.56,294.16,-126.3],
  [758.88,-145.36,129.1],[778.98,-161.55,128.4],[799.06,-177.74,129.0],[819.16,-193.89,130.7],[689.16,702.57,36.8],[704.65,723.21,37.0],
  [720.73,743.34,40.6],[737.56,762.88,40.9],[744.87,470.29,-25.6],[767.59,512.05,36.1],[782.98,532.74,37.3],[798.7,553.2,37.8],
  [815.71,572.42,47.8],[835.01,589.52,48.7],[763.56,406.22,153.8],[773.28,383.19,-156.4],[772.62,239.92,145.6],[777.73,216.48,-174.3],
  [774.96,190.84,-173.9],[762.29,37.81,15.1],[766.41,63.3,6.5],[768.87,88.99,5.5],[771.86,114.61,6.3],[792.04,124.16,93.6],
  [817.52,121.56,76.4],[842.87,121.5,93.3],[868.15,120.04,82.1],[893.83,118.56,93.1],[909.74,101.21,165.8],[818.82,-151.78,-121.6],
  [798.17,-139.82,-51.0],[778.14,-123.56,-51.0],[800.72,353.8,-25.5],[789.51,377.04,-25.8],[778.25,400.25,-25.6],[850.63,223.62,154.3],
  [861.89,200.41,153.8],[873.07,177.2,158.7],[865.05,158.86,-78.5],[839.63,162.03,-86.7],[813.93,162.45,-84.5],[788.6,165.59,-61.1],
  [825.43,277.23,154.4],[836.57,253.96,153.7],[821.94,309.49,-25.5],[903.84,-161.06,147.7],[892.82,-182.73,-146.1],[875.24,-199.07,-85.1],
  [854.3,-185.07,-50.3],[834.26,-168.81,-51.1],[840.67,-211.15,129.0],[860.87,-227.21,127.0],[881.54,-242.66,126.8],[902.22,-258.08,126.9],
  [922.88,-273.53,126.7],[943.77,-288.69,125.2],[964.45,-304.09,126.9],[985.07,-319.59,126.9],[1005.69,-335.1,126.9],[866.42,215.57,-25.7],
  [855.12,238.77,-25.9],[863.31,603.03,-35.6],[984.64,146.06,-82.5],[959.01,149.1,-84.4],[933.39,152.1,-83.6],[907.77,155.12,-83.7],
  [877.65,192.26,-27.0],[917.74,-163.86,28.8],[927.61,-140.01,16.7],[934.99,-115.3,16.3],[942.43,-90.59,16.3],[949.45,-65.73,11.7],
  [949.98,-14.21,-3.1],[948.62,11.55,-2.8],[945.71,37.21,-12.1],[937.49,61.71,-21.2],[935.07,-78.3,-163.0],[927.56,-102.98,-163.0],
  [920.04,-127.65,-162.6],[919.22,81.85,159.5],[941.65,-43.73,180.0],[934.28,113.79,96.9],[959.91,110.73,96.6],[985.53,107.75,96.8],
  [-467.99,586.41,134.7],[-919.31,-925.14,86.6],[-938.89,-951.92,1.6],[-939.57,-977.32,1.9],[-940.45,-1002.71,2.8],[-980.46,-983.05,-178.4],
  [-1009.7,-900.56,-93.9],[-986.16,-895.44,-134.0],[-977.2,-869.93,-178.8],[-976.69,-844.54,-178.8],[-976.18,-819.14,-178.8],[-974.71,-777.59,179.5],
  [-975.59,-739.53,176.4],[-999.71,-695.89,128.1],[-979.48,-672.98,176.7],[-988.07,-650.14,147.4],[-984.9,-580.3,177.1],[-986.21,-554.94,176.2],
  [-987.9,-529.6,176.2],[-990.63,-486.8,176.5],[-992.14,-461.44,176.4],[-993.72,-436.09,176.4],[-995.63,-410.77,175.3],[-1000.04,-375.67,172.0],
  [-1003.84,-350.56,171.5],[-1009.91,-316.36,162.3],[-1008.75,-232.74,-138.1],[-991.58,-214.01,-135.3],[-973.84,-195.84,-136.5],[-956.31,-177.45,-136.4],
  [-941.13,-157.26,-145.9],[-926.88,-136.24,-146.3],[-912.8,-115.11,-146.3],[-899.06,-93.76,-147.9],[-878.68,-61.57,-147.7],[-856.47,-26.82,-148.1],
  [-836.82,5.82,-148.8],[-823.12,27.23,-145.1],[-801.94,58.16,-145.2],[-787.39,78.98,-145.3],[-934.09,130.47,12.0],[-974.81,222.52,68.5],
  [-1009.92,480.08,-93.6],[-986.84,531.84,-84.0],[-1005.6,685.31,15.3],[-901.33,769.88,119.7],[-923.53,782.1,112.6],[-947.41,790.65,108.5],
  [-971.49,798.74,108.3],[-994.61,809.21,121.9],[-1000.53,857.32,-67.8],[-977.01,847.72,-68.0],[-953.51,838.08,-67.9],[-922.44,848.25,-138.2],
  [-905.68,867.33,-138.8],[-888.81,886.32,-138.5],[-872.39,905.69,-139.7],[-878.69,931.91,130.1],[-900.37,959.37,160.6],[-909.01,983.16,159.0],
  [-917.95,1006.94,159.4],[-804.48,983.41,-139.6],[-788.02,1002.75,-139.7],[-258.47,959.85,-84.3],[-161.42,986.81,-117.3],[-144.64,1002.81,-138.7],
  [-121.14,926.71,6.9],[-122.22,901.36,2.7],[-122.32,876.53,-28.0],[35.57,911.61,-154.7],[113.14,1005.48,-54.3],[234.83,924.98,-54.7],
  [256.3,911.46,-57.1],[292.74,884.92,-51.0],[312.56,869.04,-51.4],[387.4,946.89,-162.1],[411.14,995.24,145.9],[499.79,923.75,-34.6],
  [561.59,934.81,-37.6],[528.75,870.35,-28.7],[617.35,892.91,-26.3],[649.41,979.76,161.6],[795.24,1008.25,-171.3],[840.52,981.08,-58.6],
  [869.31,987.18,-154.1],[880.41,1010.01,-155.1],[888.64,955.36,-61.9],[926.77,933.98,-61.8],[952.85,942.25,-156.9],[964.04,965.05,-150.1],
  [976.71,987.07,-150.1],[1008.73,985.8,33.2],[995.41,964.24,28.2],[983.21,942.58,24.9],[980.41,913.48,-76.9],[947.09,655.49,-46.4],
  [965.47,637.95,-46.0],[983.76,620.33,-46.2],[978.1,527.53,-56.0],[1009.69,506.23,-56.1],[1002.46,458.86,-48.2],[898.07,-208.13,-9.5],
  [915.62,-224.66,-53.6],[936.02,-239.79,-54.0],[956.41,-254.94,-53.3],[976.77,-270.12,-53.4],[997.15,-285.28,-52.7],[1008.76,-747.1,-119.5],
  [1009.06,-789.49,59.8],[987.03,-802.14,60.2],[964.96,-814.73,60.4],[942.91,-827.32,60.4],[920.83,-839.87,59.7],[898.73,-852.4,60.6],
  [876.61,-864.9,61.0],[854.5,-877.39,60.2],[832.36,-889.83,60.6],[810.2,-902.23,60.6],[902.5,-911.48,-130.3],[781.01,-919.24,59.6],
  [744.17,-940.14,60.9],[752.35,-975.45,-34.9],[689.59,-971.04,60.1],[656.58,-990.07,60.2],[559.41,-1002.61,-118.9],[581.55,-990.17,-119.7],
  [594.25,-970.32,-161.9],[584.51,-948.28,150.3],[561.89,-935.87,69.3],[303.81,-1005.26,172.3],[300.34,-980.1,171.9],[297.77,-954.82,175.9],
  [295.97,-929.48,176.1],[294.15,-904.15,175.5],[292.28,-878.82,175.9],[290.46,-853.48,175.9],[288.44,-828.17,175.5],[283.48,-804.29,138.5],
  [260.05,-797.83,98.9],[235.03,-793.48,106.0],[211.34,-784.26,117.0],[191.96,-767.99,135.7],[175.5,-748.62,140.1],[159.26,-729.09,139.9],
  [143.03,-709.55,140.3],[11.73,-589.35,24.3],[-345.02,-588.65,29.7],[-357.85,-610.57,30.2],[-370.63,-632.52,30.2],[-383.47,-654.44,30.2],
  [-396.37,-676.32,30.4],[-377.87,-699.87,114.5],[-414.2,-706.71,30.7],[-428.42,-727.78,39.3],[-446.2,-745.91,49.7],[-467.24,-760.19,61.3],
  [-489.33,-772.62,55.6],[-506.7,-797.15,38.3],[-530.03,-817.45,31.9],[-543.71,-838.86,32.7],[-557.54,-860.16,33.0],[-571.38,-881.46,32.4],
  [-574.0,-911.77,-73.1],[-549.71,-919.19,-72.9],[-525.44,-926.68,-72.8],[-501.14,-934.04,-74.5],[-476.37,-939.44,-80.4],[-451.2,-942.39,-86.8],
  [-425.83,-943.5,-87.5],[-402.73,-930.95,-113.7],[-375.05,-931.06,-153.2],[-349.24,-935.8,-87.7],[-323.86,-936.91,-87.2],[-298.49,-938.03,-87.4],
  [-273.11,-939.03,-87.2],[-247.74,-940.13,-87.7],[-222.36,-941.32,-87.2],[-196.98,-942.55,-86.1],[-173.56,-949.37,-87.2],[-148.19,-950.65,-87.6],
  [-122.82,-951.67,-87.3],[-97.45,-952.68,-87.8],[-72.07,-953.81,-87.4],[-46.7,-955.0,-87.3],[-21.33,-956.2,-87.3],[4.04,-957.45,-87.5],
  [29.42,-958.64,-87.0],[54.79,-959.74,-87.6],[80.16,-960.92,-87.2],[105.53,-962.17,-87.2],[130.9,-963.37,-87.0],[156.16,-966.34,-79.8],
  [180.88,-972.28,-71.8],[204.47,-981.75,-65.6],[227.11,-993.3,-62.2],[249.56,-1005.17,-62.1],[148.53,-1010.21,105.9],[124.78,-1001.91,96.5],
  [99.77,-1004.35,78.7],[74.44,-1004.13,98.5],[49.22,-1004.56,89.6],[24.13,-1002.13,86.4],[-1.17,-999.93,105.6],[-25.78,-995.13,89.1],
  [-50.82,-998.96,86.1],[-75.94,-995.62,107.8],[-100.47,-990.67,90.8],[-125.84,-989.21,93.4],[-151.2,-987.84,92.4],[-176.57,-986.79,92.1],
  [-201.76,-984.98,85.9],[-226.41,-990.87,82.2],[-251.58,-987.98,88.1],[-276.88,-988.97,100.1],[-301.87,-986.85,87.3],[-326.86,-982.85,103.3],
  [-352.09,-981.42,92.0],[-377.46,-980.24,92.6],[-402.82,-978.62,106.3],[-432.67,-969.92,92.6],[-458.05,-968.65,94.5],[-483.22,-965.11,99.7],
  [-508.03,-959.59,105.0],[-532.36,-952.24,107.1],[-556.55,-944.5,107.0],[-580.8,-936.96,106.8],[-604.55,-936.09,62.6],[-619.0,-956.32,32.4],
  [-632.79,-977.66,33.6],[-646.47,-999.05,32.4],[-672.0,-1001.65,-149.8],[-705.15,-971.91,34.9],[-133.13,981.05,40.8],[-9.28,797.67,25.8],
  [140.95,887.92,-83.2],[196.82,938.13,121.5],[130.7,917.21,-63.9],[123.47,766.89,26.9],[175.83,661.3,0.9],[234.45,644.79,-126.4],
  [244.95,667.22,-160.5],[253.29,691.2,-162.0],[261.16,715.35,-161.9],[269.28,739.43,-160.7],[277.85,763.33,-160.9],[286.55,787.2,-159.7],
  [295.37,811.02,-159.7],[263.58,845.43,117.4],[195.56,868.34,104.8],[90.2,494.11,8.1],[-658.88,945.28,-9.3],[-496.08,859.7,175.5],
  [-489.32,883.76,-143.0],[-471.85,902.26,-135.3],[-377.39,918.32,95.4],[-439.09,921.97,45.0],[-351.39,775.65,-137.6],[-334.36,794.5,-137.5],
  [-317.33,813.33,-138.0],[-291.78,841.59,-137.8],[-624.28,711.64,-70.8],[-710.21,656.77,79.6],[-735.54,654.49,91.2],[-760.56,657.77,110.8],
  [-788.98,631.12,2.6],[-783.14,606.62,-18.4],[-773.2,583.34,-16.7],[-617.06,664.3,98.5],[-629.68,516.57,-104.2],[-757.01,531.84,-21.6],
  [-747.59,508.25,-21.8],[-722.89,492.44,-105.4],[-698.39,499.13,-104.5],[-673.79,505.49,-103.8],[-787.74,453.27,81.1],[-752.77,420.43,158.5],
  [-762.92,442.64,164.0],[-888.71,282.52,69.0],[-881.17,255.73,-119.2],[-706.3,313.51,159.1],[-715.3,337.26,159.3],[-724.27,361.03,159.3],
  [-733.57,384.65,158.0],[-807.03,214.6,-96.7],[-782.2,210.17,-74.7],[-747.46,136.37,-144.8],[-733.07,157.28,-145.7],[-737.86,189.65,98.9],
  [-762.92,193.63,99.3],[-815.98,127.51,36.5],[-773.53,99.08,-145.1],[-752.03,70.19,34.9],[-766.41,49.25,33.9],[-780.73,28.27,34.9],
  [-799.04,1.74,34.7],[-814.55,-18.39,37.4],[-670.8,-278.67,125.3],[-629.64,-224.71,-54.8],[-626.58,-103.63,124.7],[-817.89,-294.27,104.7],
  [-737.74,-467.49,-67.5],[-714.35,-477.41,-67.2],[-690.77,-486.81,-68.6],[-904.95,-500.96,-2.7],[-794.2,-587.75,-131.2],[-729.1,-576.16,-146.2],
  [-760.47,-624.31,-50.1],[-587.35,-587.64,148.8],[-754.49,-701.03,144.0],[-815.56,-850.9,37.8],[-811.11,-874.66,-48.9],[-787.21,-872.39,-100.8],
  [-762.22,-867.8,-99.9],[-737.27,-863.06,-100.8],[-635.26,-926.1,159.8],[-657.47,-916.95,107.4],[-833.25,-47.04,32.2],[-846.79,-68.53,32.0],
  [-863.71,-94.92,31.9],[-874.52,-117.57,17.0],[-958.8,-581.74,176.4],[-960.4,-556.39,176.4],[-961.99,-531.04,176.3],[-967.72,-502.31,178.2],
  [-968.44,-476.91,178.5],[-967.43,-451.53,-175.6],[-967.82,-426.22,177.0],[-969.61,-400.92,172.9],[-973.2,-375.83,168.2],[-977.62,-350.8,171.7],
  [-981.35,-325.68,170.8],[-985.29,-300.58,172.1],[-941.02,-512.25,85.6],[-912.41,-764.72,113.6],[-934.59,-772.71,0.8],[-849.98,-779.34,-72.1],
  [-804.01,-691.82,101.2],[-843.85,-958.79,-125.6],[-857.48,-920.03,82.1],[-882.74,-922.82,84.9],[-979.59,-951.69,-178.7],[-988.54,-930.46,135.4],
  [-691.27,-931.23,-148.8],[-702.86,-903.82,73.1],[-731.74,-898.93,92.7],[-753.13,-908.84,72.2],[-935.31,-807.7,1.5],[-935.92,-833.09,1.2],
  [-936.62,-858.49,2.0],[-933.41,-881.91,-45.3],[-887.0,-888.68,-95.3],[-803.6,-909.89,79.3],[-828.54,-914.69,78.8],[-941.25,-627.46,-2.8],
  [-939.88,-652.82,-3.0],[-901.21,-654.86,-87.1],[-983.07,-606.69,176.9],[-957.65,-608.04,177.6],[-962.58,-641.36,-5.7],[-938.01,-689.08,-3.1],
  [-935.45,-727.08,-4.9],[-911.18,-416.36,168.6],[-934.1,-218.6,34.6],[-946.89,-240.37,23.7],[-954.27,-264.57,15.0],[-961.81,-291.36,15.8],
  [-893.26,-160.03,36.0],[-908.16,-180.59,35.3],[-956.83,453.98,97.1],[-994.18,460.82,111.5],[-916.63,321.12,-145.2],[-892.23,449.15,92.5],
  [-917.61,450.33,93.2],[-895.43,410.97,-7.7],[-811.06,449.92,85.5],[-836.45,448.77,88.6],[-887.85,174.62,174.1],[-857.4,190.53,-122.2],
  [-809.86,248.49,58.2],[-754.57,757.77,-68.2],[-730.74,749.06,-70.8],[-706.76,740.67,-70.6],[-682.81,732.22,-70.7],[-658.83,723.85,-70.8],
  [-692.26,850.36,79.6],[-717.25,845.82,79.0],[-765.86,833.65,54.6],[-755.27,805.02,-10.5],[-764.63,782.31,40.8],[-790.34,697.99,2.2],
  [-773.4,677.58,-97.6],[-772.35,720.79,112.5],[-980.89,481.36,-87.8],[-955.51,480.6,-87.0],[-922.86,493.15,-171.3],[-902.12,475.63,-87.6],
  [-863.89,474.66,-91.9],[-820.74,476.8,-91.7],[-837.77,502.62,167.6],[-791.36,517.27,-162.7],[-793.33,540.99,159.1],[-802.4,564.71,159.1],
  [-775.47,490.13,-168.7],[-831.3,715.73,-174.4],[-863.29,728.96,108.0],[-883.94,742.89,154.1],[-889.09,629.76,14.7],[-824.14,637.61,173.2],
  [-824.39,662.99,-178.9],[-815.18,597.74,164.1],[-944.44,614.88,-88.3],[-839.7,738.26,-74.2],[-861.44,752.05,111.9],[-647.92,676.81,109.4],
  [-671.87,685.28,109.3],[-695.83,693.71,109.5],[-719.79,702.12,109.3],[-743.77,710.51,109.3],[-817.19,861.67,-180.0],[-822.45,886.37,167.7],
  [-864.93,879.33,42.0],[-756.83,857.48,164.6],[-763.56,881.97,164.6],[-770.35,906.45,164.7],[-784.4,862.51,2.6],[-783.89,806.82,8.8],
  [-889.08,819.73,-75.8],[-883.7,858.55,40.2],[-864.21,802.12,-68.0],[-840.64,792.66,-68.1],[-766.52,972.15,29.3],[-769.11,938.28,-15.6],
  [-839.88,943.04,-138.7],[-823.05,962.03,-138.4],[-827.64,922.02,40.5],[-748.55,997.99,38.0],[-706.03,-540.71,-71.6],[-654.16,-510.47,107.6],
  [-596.54,-657.37,-15.3],[-550.95,-645.05,-118.7],[-531.78,-628.74,-132.8],[-609.87,-524.16,107.7],[-583.88,-484.31,6.3],[-697.32,-733.79,-70.8],
  [-692.52,-858.34,-100.3],[-570.73,-831.03,-142.1],[-546.84,-801.39,-137.1],[-532.03,-782.33,-144.7],[-506.83,-753.74,-133.2],[-606.9,-892.0,-109.5],
  [-612.09,-849.11,78.4],[-634.53,-859.15,46.2],[-647.59,-884.26,-72.9],[-504.21,-696.19,33.7],[-453.7,-723.76,-135.6],[-424.67,-682.3,-147.3],
  [-393.68,-627.13,-162.7],[-391.51,-584.46,-174.0],[-704.72,401.77,-20.4],[-696.06,377.92,-21.0],[-686.91,354.23,-21.1],[-676.33,328.44,-21.3],
  [-655.45,312.88,-157.3],[-687.8,164.44,34.3],[-702.04,143.41,34.2],[-611.98,28.81,171.2],[-672.6,34.1,92.8],[-589.2,24.77,56.3],
  [-586.79,-115.94,-160.1],[-723.27,112.25,34.3],[-737.57,91.26,34.0],[-701.92,212.86,-159.6],[-696.18,236.35,-172.6],[-696.93,260.47,127.0],
  [-672.28,293.15,135.1],[-569.32,519.87,71.1],[-593.24,511.39,69.0],[-637.33,493.36,76.3],[-724.98,469.23,30.2],[-717.33,434.28,-20.6],
  [-560.59,708.5,-168.7],[-587.99,698.94,-70.4],[-486.17,760.5,-173.0],[-484.42,832.56,-5.1],[-553.14,542.05,-107.8],[-530.33,552.02,-137.6],
  [-510.47,584.41,-148.7],[-500.1,606.28,167.6],[-525.5,630.59,117.4],[-548.46,641.32,112.0],[-572.23,650.24,109.5],[-546.97,684.49,-70.5],
  [-523.37,675.06,-65.0],[-500.69,663.58,-60.8],[-266.83,868.33,-135.6],[-249.05,886.47,-135.5],[-231.74,905.03,-138.3],[-214.85,923.99,-138.3],
  [-197.96,942.96,-138.5],[-181.08,961.95,-138.3],[-224.39,882.14,42.4],[-150.97,961.31,44.0],[-158.43,830.33,-135.3],[-100.5,827.22,146.6],
  [-52.42,743.53,120.9],[-163.92,676.62,29.3],[-131.04,574.42,-143.2],[-168.8,512.66,50.0],[-37.56,510.85,-160.6],[-214.71,481.17,-125.2],
  [-270.48,723.01,141.7],[-325.53,770.26,42.3],[-342.62,751.47,42.3],[-197.84,628.21,142.8],[-249.29,851.93,42.2],[-266.3,833.08,42.2],
  [-283.34,814.25,42.2],[-300.35,795.39,42.2],[-350.91,921.93,-84.0],[95.17,613.27,171.8],[93.62,742.35,-132.4],[119.39,680.51,-159.4],
  [-14.45,569.26,-155.4],[341.73,880.76,36.4],[352.77,836.27,-51.9],[372.57,820.35,-50.1],[394.5,808.05,-67.8],[458.95,836.36,-139.3],
  [499.1,892.92,151.0],[468.78,933.2,136.2],[451.17,951.49,135.2],[433.16,969.4,135.2],[545.84,839.29,-28.7],[590.69,756.96,-30.0],
  [603.37,734.95,-29.0],[740.92,794.97,-161.6],[756.58,825.8,-145.2],[779.38,853.17,-143.4],[794.51,873.59,-142.1],[810.95,892.97,-138.6],
  [825.61,913.59,-146.4],[839.51,934.83,-148.4],[793.81,919.05,21.5],[782.63,896.22,27.3],[768.8,874.89,35.1],[713.4,862.89,107.5],
  [679.51,880.28,118.9],[533.43,565.64,32.7],[511.85,534.23,35.1],[497.11,513.55,34.4],[482.73,492.61,35.8],[415.01,489.82,168.2],
  [708.03,375.57,138.9],[684.02,303.54,136.4],[620.72,243.07,-43.1],[655.51,241.29,-108.4],[663.73,272.88,137.2],[633.05,69.65,-128.5],
  [617.32,-240.72,-122.0],[660.26,-217.61,60.8],[633.32,-442.51,-132.4],[703.03,-553.87,-140.9],[601.98,-527.8,-155.4],[663.71,-569.47,122.6],
  [561.87,-667.27,-60.3],[584.0,-679.74,-60.6],[606.12,-692.22,-60.4],[638.83,-711.79,-51.0],[656.27,-730.22,-37.5],[671.56,-750.52,-33.0],
  [622.23,-801.69,57.0],[595.68,-909.55,55.1],[609.72,-941.19,-29.3],[625.49,-958.7,-73.4],[300.04,840.88,-74.5],[233.47,604.19,-32.1],
  [478.15,648.15,-77.4],[520.53,695.05,120.0],[499.59,709.49,132.0],[480.74,726.45,125.9],[406.12,-600.55,-34.2],[370.68,-602.73,146.4],
  [389.66,-631.33,146.8],[334.03,-654.08,88.6],[304.79,-779.58,-5.7],[307.37,-804.86,-4.7],[318.32,-944.13,-4.5],[320.83,-969.39,-6.3],
  [429.96,-690.56,145.3],[415.69,-669.54,145.7],[225.3,-637.39,59.2],[161.63,-689.02,-43.7],[175.45,-709.8,-13.4],[213.28,-759.3,-52.5],
  [247.77,-773.87,-81.4],[272.92,-777.43,-81.7],[248.9,499.33,-12.1],[287.33,538.81,168.0],[377.8,-776.35,132.4],[368.68,-869.58,-7.6],
  [514.2,-822.9,150.1],[501.28,-801.08,148.0],[482.49,-771.65,147.3],[468.97,-750.15,147.8],[455.41,-728.67,147.7],[486.33,-638.65,130.0],
  [467.54,-621.54,139.3],[432.45,-595.94,25.0],[421.5,-618.81,18.6],[431.48,-640.34,-33.3],[445.39,-661.59,-33.0],[541.43,-655.8,-60.5],
  [456.35,-588.97,-36.4],[537.89,-809.05,-28.7],[550.23,-831.18,-29.3],[485.88,-725.31,-32.0],[499.29,-746.89,-31.8],[513.08,-768.2,-33.0],
  [563.85,-905.0,150.5],[551.3,-882.92,150.1],[532.42,-849.83,150.4],[561.71,-851.62,-29.5],[574.24,-873.71,-29.8],[467.78,-696.35,-32.8],
  [595.8,-393.24,52.4],[548.68,802.6,151.2],[572.15,680.6,-95.1],[571.21,792.64,-28.1],[752.62,260.73,104.5],[691.07,251.64,60.3],
  [868.94,42.77,-143.6],[795.94,-230.88,-102.3],[706.9,-163.88,-62.8],[770.97,762.26,-30.7],[784.28,697.5,169.9],[777.59,721.91,160.4],
  [746.2,520.53,-144.7],[760.9,541.24,-144.7],[783.31,572.06,-143.2],[800.75,590.51,-133.4],[834.94,625.07,158.6],[823.34,656.9,168.8],
  [810.56,676.84,137.4],[908.89,559.64,124.0],[887.84,573.85,124.0],[784.42,950.45,-167.9],[903.01,-110.95,-162.9],[887.42,-72.62,36.5],
  [920.85,13.78,-5.7],[904.69,278.98,-106.2],[857.01,639.73,-131.0],[875.18,657.41,-135.7],[898.87,687.09,-148.0],[913.28,722.23,-159.8],
  [918.46,808.57,94.8],[937.64,889.28,-176.2],[913.14,912.1,5.9],[891.63,867.16,37.8],[852.37,817.27,36.7],[835.04,715.34,-142.2],
  [938.18,586.8,-132.6],[921.52,665.67,133.7],[927.87,490.79,-133.0],[945.63,534.79,124.1],[1006.33,417.99,-142.4],[965.21,594.75,49.0],
  [965.16,879.93,4.0],[963.4,854.59,4.0],[961.65,829.26,4.0],[952.99,743.82,11.1],[941.38,705.43,23.5],[805.2,973.66,11.2],
  [783.63,-771.37,172.5],[730.76,-843.37,54.5],[744.64,-874.87,-31.7],[767.91,-883.91,-120.9],[712.62,-752.55,140.0],[687.97,-771.63,-35.5],
  [719.85,-911.72,-118.6],[718.99,-954.35,60.2],[846.48,-839.23,-119.4],[868.59,-826.73,-119.5],[890.69,-814.22,-119.9],[923.05,-795.83,-119.5],
  [978.24,-764.43,-119.5],[923.43,-507.59,-131.5],[878.05,-547.58,-130.1],
];
const trees = [
  [-560.36,123.04,119.3],[-544.66,114.23,119.3],[-574.29,142.89,-65.0],[-583.14,427.69,31.3],[-573.87,443.12,30.6],[-448.11,72.29,-60.2],
  [-463.77,81.17,-60.5],[-495.22,98.68,-60.8],[-510.91,107.52,-60.6],[-528.78,104.98,112.0],[-481.69,78.79,119.6],[-434.65,52.29,119.9],
  [-424.25,59.12,-61.4],[-345.18,1.79,-48.9],[-358.64,13.73,-47.9],[-386.79,36.23,-53.0],[-385.85,22.91,125.1],[-358.61,-0.48,130.8],
  [-344.89,-12.14,130.4],[-358.75,435.48,147.7],[-345.59,423.0,128.4],[-309.3,-163.96,126.2],[-290.02,454.38,-73.2],[-324.38,464.74,-65.0],
  [-317.63,-506.47,-148.7],[-307.37,-36.11,117.0],[-291.47,-44.49,118.6],[-299.39,-476.57,-146.7],[-304.2,387.92,138.3],[-313.28,-21.46,-42.8],
  [-310.96,-524.01,30.4],[-301.94,-508.44,30.9],[-285.97,-179.27,126.2],[-292.82,364.62,94.2],[-283.78,350.73,156.8],[-258.26,302.35,153.1],
  [-250.15,286.29,153.2],[-102.24,-76.4,-110.7],[-119.0,-83.04,-112.6],[-202.86,-74.17,-67.0],[-219.44,-67.14,-67.0],[-266.9,-43.97,-23.4],
  [-258.34,329.21,-34.1],[-266.2,345.26,-25.8],[-274.0,361.48,-25.4],[-281.74,377.73,-25.7],[-243.51,-476.82,127.1],[-229.15,-487.67,127.1],
  [-188.28,-522.42,138.3],[-149.05,-541.66,113.9],[-187.55,-78.03,89.2],[-236.34,-216.78,-169.0],[-182.22,378.4,106.2],[-130.58,362.96,111.8],
  [-161.67,417.7,-137.7],[-195.22,426.04,-73.9],[-222.81,267.03,-32.9],[-241.43,297.19,-26.6],[-249.42,313.31,-26.3],[-231.65,247.38,113.5],
  [-199.88,-491.4,-53.0],[-214.29,-480.6,-53.4],[-243.04,-458.93,-53.3],[-256.84,-447.6,-46.8],[-212.51,-183.38,-147.5],[-248.73,-194.85,-54.4],
  [-263.39,-184.4,-54.5],[-292.7,-163.51,-53.9],[-322.0,-142.57,-54.5],[-336.98,-113.82,16.1],[-313.43,-88.2,56.2],[-298.46,-78.19,56.1],
  [-283.52,-68.16,56.1],[-237.48,-69.91,113.9],[-188.1,-91.77,113.6],[-189.97,188.59,176.6],[-183.51,260.86,41.5],[-168.14,157.73,144.6],
  [-157.73,143.04,144.8],[-135.82,114.41,135.1],[-123.12,101.66,135.1],[-55.48,67.59,-63.7],[-71.43,75.85,-61.6],[-100.11,96.69,-44.6],
  [-112.75,109.52,-45.2],[-125.53,122.2,-45.2],[-137.59,135.31,-35.1],[-147.9,150.06,-35.0],[-158.26,164.79,-35.3],[-168.48,179.58,-34.4],
  [-178.6,194.47,-34.6],[-188.74,209.34,-34.1],[-155.25,-522.49,-75.3],[-170.14,-513.37,-40.3],[-171.31,-145.79,41.9],[-164.89,281.73,34.5],
  [-153.6,295.65,39.7],[-124.27,-549.24,103.6],[-106.54,-552.59,99.4],[-53.38,-561.99,99.7],[-0.86,-571.98,128.0],[-98.11,-274.27,-137.1],
  [-105.51,83.78,130.4],[-91.52,72.41,128.2],[-77.03,61.69,125.9],[-66.4,-544.93,-80.4],[-84.05,-541.71,-76.6],[-136.64,-530.45,-70.0],
  [-7.77,361.92,-68.3],[-24.5,368.56,-68.3],[-74.68,388.54,-69.2],[-79.49,-81.66,64.3],[-63.21,-74.02,65.0],[-46.9,-66.4,65.0],
  [-42.76,47.58,108.9],[-25.75,41.7,109.0],[8.32,30.04,108.9],[25.35,24.21,108.9],[19.26,-22.07,-114.9],[2.92,-29.59,-114.3],
  [-29.64,-44.98,-115.5],[-45.89,-52.72,-115.5],[-62.15,-60.43,-115.3],[-10.15,-144.48,-122.7],[-32.96,-306.29,97.1],[-15.1,-308.52,97.1],
  [35.47,-528.03,-162.3],[19.56,-558.42,-104.6],[-4.76,314.14,35.3],[10.56,312.42,110.9],[60.76,292.54,111.6],[16.26,41.94,-71.7],
  [-0.81,47.62,-70.9],[18.02,395.47,170.0],[13.25,-310.38,92.4],[63.37,-335.93,-178.5],[63.44,-371.97,177.5],[148.06,-200.95,-132.9],
  [121.42,-225.16,-133.2],[108.4,-237.63,-135.5],[83.78,-263.98,-143.1],[35.1,-300.79,-87.6],[-6.48,-50.44,5.2],[16.56,-37.65,64.6],
  [29.7,-133.75,70.7],[48.86,-481.25,-132.8],[55.49,-442.67,-152.4],[41.96,-541.98,21.6],[50.27,-529.15,90.4],[124.27,-4.76,89.3],
  [53.8,-502.84,12.9],[149.63,56.13,166.5],[153.84,38.63,166.5],[129.96,13.86,-93.7],[62.96,-465.4,13.3],[67.09,-447.88,13.1],
  [84.37,283.13,106.0],[101.0,276.45,112.1],[73.6,-423.64,-58.0],[72.5,-347.23,-12.8],[127.84,-305.36,82.9],[95.83,-114.57,-102.1],
  [81.38,-567.62,54.3],[155.06,141.81,-169.8],[137.08,-111.48,75.6],[154.61,-107.46,77.4],[202.78,-121.48,-179.0],[202.48,-139.48,-179.0],
  [172.11,-178.86,-132.8],[190.14,-29.72,166.7],[194.25,-47.24,166.9],[253.29,-519.48,174.1],[210.55,-551.89,-98.0],[174.96,-556.73,-92.6],
  [153.18,182.08,112.9],[151.49,-291.84,-97.0],[133.63,-294.13,-97.3],[115.77,-296.37,-97.1],[105.98,-255.68,47.0],[119.13,-243.39,46.9],
  [145.65,-219.08,48.5],[172.11,-194.28,45.4],[184.91,-181.86,54.9],[201.77,-201.29,-179.5],[201.35,-255.29,-179.6],[201.42,-273.28,-179.5],
  [176.37,-289.19,-97.3],[201.53,-334.65,179.3],[204.31,-370.53,154.9],[212.68,-386.58,146.9],[249.44,-482.8,174.1],[270.9,-266.27,-107.3],
  [253.71,-271.59,-106.8],[218.07,-204.94,0.0],[218.17,-132.94,0.0],[217.87,-96.96,0.8],[209.94,-43.64,-12.0],[206.01,-26.08,-12.2],
  [222.36,8.96,86.0],[227.48,26.31,-90.7],[182.36,61.74,-18.2],[192.83,127.13,61.1],[233.02,155.46,22.8],[246.46,206.81,-12.8],
  [271.01,8.43,86.5],[288.77,6.65,96.7],[340.37,-2.84,148.6],[337.31,-55.95,-177.2],[334.71,-109.89,-177.2],[333.87,-127.86,-176.3],
  [328.01,-160.9,-176.6],[314.2,-196,-177.3],[269.68,-576.31,-5.8],[262.28,-504.69,-6.0],[258.58,-468.89,-5.8],[256.77,-450.98,-5.6],
  [319.57,-469.55,178.8],[379.65,198.24,-66.2],[280.55,241.11,-65.1],[265.19,250.47,-67.1],[269.81,299.2,63.9],[320.73,-399.79,-177.5],
  [317.97,-417.42,-175.7],[274.74,-416.94,-66.3],[232.32,-385.43,-38.8],[218.62,-334.71,-2.8],[218.07,-316.76,0.0],[247.99,-284.19,70.6],
  [265.08,-278.69,73.0],[316.86,-264.18,87.3],[326.17,-292.2,-168.8],[325.57,-308.66,-177.8],[324.6,-326.58,-175.1],[322.5,-362.48,-173.3],
  [342.57,-542.08,-129.3],[354.44,-152.73,-54.0],[353.06,-136.13,2.6],[354.72,-100.16,2.5],[350.43,-206.79,2.2],[357.32,-83.52,-44.4],
  [356.3,-66.62,2.0],[360.92,-13.0,12.3],[408.27,-12.12,125.1],[367.58,254.67,-32.1],[496.67,273.06,-137.0],[472.18,246.68,-137.0],
  [459.89,233.53,-137.3],[434.71,207.81,-136.9],[356.55,-350.13,-34.5],[344.54,-324.78,2.9],[345.43,-306.8,2.8],[347.25,-270.8,-0.3],
  [367.35,-248.53,72.9],[484.14,-193.62,-111.4],[467.36,-200.14,-111.2],[433.78,-213.12,-111.3],[417.03,-219.7,-111.4],[420.52,-15.41,102.3],
  [473.46,-26.09,101.1],[414.28,0.94,-79.9],[396.58,4.19,-79.6],[378.95,7.4,-74.1],[392.5,69.69,35.2],[399.31,86.54,20.7],
  [532.5,-22.56,-78.9],[514.86,-19.05,-78.1],[479.56,-11.95,-78.6],[461.9,-8.41,-79.2],[514.96,-34.25,101.4],[532.6,-37.82,101.4],
  [476.84,319.77,-102.2],[462.81,328.31,-21.6],[524.64,409.05,114.2],[534.92,395.1,146.5],[554.48,366.32,141.1],[537.75,316.74,-135.3],
  [525.4,303.63,-136.4],[499.91,307.59,-50.9],[417.66,131.9,24.0],[425.29,147.5,55.7],[477.85,143.44,96.7],[495.68,141.15,98.2],
  [526.67,125.8,139.5],[565.23,-152.22,-126.0],[480.51,180.39,-82.9],[462.82,182.85,-74.1],[465.26,209.57,45.0],[478.28,221.97,46.8],
  [504.5,246.64,46.7],[533.61,177.48,-85.0],[426.26,-229.23,68.2],[442.97,-222.54,68.2],[459.69,-215.87,68.3],[476.41,-209.21,68.3],
  [493.13,-202.55,68.3],[509.86,-195.89,68.3],[566.3,-45.19,103.8],[559.57,-169.88,57.9],[551.18,388.55,-33.8],[547.99,96.5,145.2],
  [558.31,81.75,144.9],[580.61,-50.99,31.2],[580.12,86.22,-37.1],[569.25,100.55,-36.6],[41.83,423.56,71.1],[76.01,416.03,114.7],
  [187.3,281.41,-67.3],[170.95,288.77,-63.2],[138.19,303.74,-68.0],[121.45,310.39,-68.6],[87.92,323.49,-68.7],[71.16,330.04,-68.2],
  [37.73,343.37,-67.7],[21.02,350.08,-68.2],[339.76,-415.85,1.5],[344.56,-477.01,-10.7],[341.74,-459.29,-6.8],[144.6,16.46,-102],
  [119,-4.78,89],[-646.69,170.78,115.1],[-630.69,162.69,119.0],[-649.29,276.4,21.8],[-628.88,326.38,22.5],[-621.96,343.0,22.2],
  [-608.34,376.33,21.8],[-601.4,392.9,24.2],[-659.15,187.07,-68.6],[-608.7,162.38,-60.4],[-596.67,143.33,120.8],[-542.96,494.33,31.0],
  [-533.62,509.7,31.7],[-475.9,563.2,75.2],[-458.28,566.09,84.5],[-431.44,546.96,144.6],[-420.79,532.43,143.5],[-405.02,509.81,147.5],
  [-432.13,613.51,-45.0],[-445.3,625.74,-43.1],[-423.65,667.48,42.6],[-411.4,680.67,43.0],[-386.85,706.9,47.8],[-339.63,483.19,-35.8],
  [-367.54,529.28,-28.7],[-377.12,544.58,-33.1],[-397.66,574.18,-35.4],[-378.38,716.43,37.4],[-354.43,742.94,57.3],[35.28,-587.29,121.9],
  [75.22,-622.95,136.9],[85.24,-636.11,-160.0],[104.77,-654.94,137.4],[116.8,-668.3,138.9],[136.67,-694.58,-128.3],[106.46,-635.62,-42.3],
  [94.38,-622.32,-40.1],[131.28,-662.72,-41.7],[119.32,-649.29,-40.2],[260.73,-591.47,174.5],[270.64,-645.78,167.4],[274.74,-663.31,166.7],
  [282.67,-698.37,170.9],[284.62,-716.23,173.4],[300.55,-764.1,-6.3],[298.57,-746.21,-6.3],[296.54,-728.32,-6.5],[289.95,-674.7,-9.3],
  [287.11,-656.94,-8.6],[284.24,-639.16,-9.3],[280.29,-621.52,-16.5],[274.37,-604.48,-19.6],[667.65,170.4,-86.9],[649.66,171.24,-87.4],
  [613.73,173.27,-86.8],[595.74,174.08,-87.3],[593.69,33.19,143.7],[591.54,327.25,47.4],[623.41,383.74,-136.2],[607.26,-120.72,-126.1],
  [592.73,-131.35,-126.3],[604.78,15.13,84.3],[626.84,-11.34,144.0],[637.43,-25.9,144.0],[605.11,-40.67,-74.6],[587.76,-35.89,-75.0],
  [604.17,-136.69,52.9],[618.53,-125.83,52.8],[601.38,711.75,149.9],[610.45,696.2,149.9],[646.08,633.63,150.1],[655.05,618.03,150.1],
  [664.01,602.42,150.1],[676.5,604.76,-29.6],[667.55,620.38,-30.1],[658.57,635.97,-29.6],[649.63,651.59,-29.8],[640.7,667.22,-29.6],
  [631.83,682.89,-29.6],[622.84,698.49,-30.0],[613.84,714.08,-30.3],[601.59,57.85,-37.1],[590.72,72.21,-37.1],[611.84,128.73,92.6],
  [629.83,127.9,92.6],[665.78,126.18,92.7],[683.77,125.34,92.5],[611.58,340.17,-33.1],[619.89,353.04,46.1],[708.17,-24.08,-138.2],
  [669.9,-30.54,-39.9],[658.49,-16.63,-39.3],[636.34,11.7,-36.7],[625.59,26.13,-36.7],[693.82,453.07,-139.3],[598.63,-53.81,105.8],
  [615.95,-58.71,105.8],[650.61,-68.45,105.6],[635.21,-100.35,-120.9],[634.98,366.8,23.3],[660.54,391.58,46.3],[673.55,404.01,46.3],
  [692.36,-317.97,54.9],[656.9,-97.72,53.7],[671.4,-87.06,53.5],[700.57,-99.0,129.0],[714.56,-110.33,129.0],[737.5,-134.05,-157.9],
  [704.14,527.75,151.4],[712.6,511.87,151.8],[712.12,445.18,41.5],[769.65,167.99,-125.6],[752.54,166.86,-88.0],[698.65,169.35,-84.0],
  [706.01,549.33,-27.5],[713.17,120.17,51.7],[747.5,121.79,93.0],[755.04,61.23,-173.5],[752.49,43.5,-168.2],[737.67,9.31,-146.6],
  [726.18,-4.34,-137.0],[725.07,834.61,-144.9],[715.55,818.99,180.0],[720.97,455.19,0.2],[751.94,430.78,154.7],[752.09,-103.32,-50.8],
  [738.15,-91.94,-50.8],[710.26,-69.18,-50.8],[790.51,349.32,153.7],[769.77,-154.65,129.1],[783.88,-165.84,128.4],[811.92,-188.42,128.8],
  [685.07,696.54,36.5],[695.84,710.96,36.8],[729.49,753.09,40.4],[741.28,766.69,40.9],[791.2,542.99,37.5],[802.22,557.22,37.8],
  [827.51,582.5,48.7],[841.05,594.36,48.9],[757.45,444.7,-24.6],[777.91,231.63,147.8],[759.44,28.03,21.7],[764.46,45.43,10.7],
  [768.51,81.27,4.4],[770.31,99.15,6.8],[786.71,124.17,92.8],[804.11,121.97,109.4],[857.56,119.11,93.5],[875.3,119.3,93.3],
  [811.86,-150.46,-52.2],[783.89,-127.82,-50.7],[769.92,-116.47,-50.8],[803.35,349.02,-25.4],[795.56,365.26,-25.7],[772.13,413.9,-25.3],
  [845.69,233.14,154.3],[853.5,216.92,154.3],[869.23,184.54,153.7],[874.61,167.94,-179.2],[845.56,162.01,-86.7],[827.54,163.05,-90.3],
  [785.83,190.86,5.7],[775.49,253.8,-33.7],[822.23,283.13,154.4],[829.99,266.89,154.6],[900.32,-170.88,-146.3],[849.59,-180.75,-51.1],
  [825.08,-157.11,12.2],[835.07,-207.07,124.8],[849.03,-218.34,129.0],[892.09,-250.98,126.3],[906.53,-261.71,127.0],[935.43,-283.21,125.2],
  [950.05,-293.66,126.9],[978.83,-315.3,126.9],[993.21,-326.11,126.9],[846.76,258.4,-26.4],[870.61,207.6,-34.1],[886.36,175.11,-25.9],
  [905.99,-182.8,34.0],[924.11,-151.63,23.9],[929.61,-134.4,16.5],[939.93,-99.93,17.0],[945.09,-82.68,16.8],[951.19,-29.21,-3.6],
  [948.09,24.72,-5.9],[944.72,42.51,-15.6],[932.28,76.36,-21.0],[930.98,-90.66,-162.8],[925.74,-107.89,-163.4],[915.15,-142.29,-162.9],
  [917.04,86.59,153.3],[929.65,52.97,159.5],[939.71,0.5,177.7],[940.52,-17.49,177.3],[939.67,-52.58,-140.4],[922.54,100.61,-22.7],
  [923.42,114.52,81.5],[-929.21,-930.73,43.2],[-938.76,-964.63,1.3],[-939.5,-990.02,1.9],[-976.86,-726.88,176.5],[-981.63,-661.03,151.1],
  [-987.54,-542.3,176.2],[-1000.58,-223.0,-137.9],[-948.63,-167.53,-146.1],[-934.37,-146.5,-145.6],[-920.22,-125.42,-146.2],[-906.2,-104.26,-147.6],
  [-892.7,-82.75,-147.7],[-850.37,-15.68,-149.3],[-940.37,139.9,-122.9],[-994.61,215.16,145.2],[-997.34,481.73,-95.8],[-975.35,533.25,-124.5],
  [-935.59,786.03,109.9],[-988.58,852.97,-67.8],[-965.09,843.31,-67.6],[-931.28,839.12,-138.1],[-914.41,858.09,-138.7],[-897.62,877.16,-138.3],
  [-880.97,896.31,-139.9],[-864.55,915.69,-139.7],[-888.72,939.71,129.9],[-905.04,971.17,159.6],[-913.93,994.88,159.4],[-903.85,1004.8,-20.6],
  [-796.61,993.39,-139.6],[-158.9,994.76,157.0],[-151.98,1005.93,-41.2],[-121.27,914.04,2.4],[302.94,877.34,-51.4],[320.65,870.69,-140.5],
  [328.68,880.53,-140.5],[403.81,1005.62,146.3],[424.61,1004.76,-32.4],[431.32,994.05,-35.7],[813.29,1005.84,7.2],[851.8,975.34,-63.5],
  [874.45,998.8,-153.8],[893.2,1004.77,26.0],[947.42,930.81,-153.7],[989.83,952.83,27.7],[956.62,647.08,-46.4],[988.9,520.83,-55.9],
  [994.29,100.34,73.2],[905.69,-216.73,-53.5],[926.09,-231.87,-53.3],[946.48,-247.0,-53.6],[966.87,-262.15,-53.3],[987.25,-277.31,-53.6],
  [1007.56,-292.56,-53.4],[987.73,-303.01,126.7],[977.55,-295.42,126.7],[967.38,-287.83,126.7],[957.2,-280.23,126.7],[947.02,-272.64,126.7],
  [936.84,-265.05,126.7],[926.65,-257.47,126.4],[916.45,-249.89,126.8],[906.29,-242.28,126.8],[896.12,-234.66,126.8],[885.96,-227.11,124.3],
  [998.28,-796.23,60.2],[976.23,-808.85,60.3],[954.17,-821.43,60.1],[932.1,-834.01,60.5],[770.2,-925.94,60.5],[678.82,-977.79,60.1],
  [650.77,-999.89,16.2],[570.29,-996.05,-119.3],[589.85,-982.24,-161.9],[590.39,-959.55,150.3],[577.79,-937.49,150.3],[301.62,-992.74,172.4],
  [298.2,-967.53,175.2],[296.38,-942.19,175.9],[294.62,-916.84,176.1],[292.72,-891.52,175.9],[290.89,-866.18,175.9],[288.97,-840.87,175.2],
  [286.87,-815.56,174.7],[272.55,-800.13,98.1],[247.43,-796.34,98.7],[222.77,-789.95,111.0],[200.34,-777.62,132.1],[183.27,-758.68,140.1],
  [167.02,-739.15,140.3],[150.78,-719.62,140.3],[6.95,-601.12,24.3],[-1.31,-593.81,-155.3],[-351.07,-599.83,30.1],[-363.82,-621.79,30.5],
  [-376.61,-643.75,30.7],[-389.49,-665.64,30.8],[-378.27,-687.45,-65.7],[-389.52,-694.77,116.0],[-400.9,-689.15,115.1],[-420.45,-717.83,34.0],
  [-436.38,-737.77,45.6],[-456.17,-753.84,54.9],[-478.15,-766.71,61.4],[-499.31,-780.43,52.8],[-522.78,-807.02,32.6],[-536.44,-828.43,32.7],
  [-550.18,-849.8,33.2],[-564.05,-871.08,33.1],[-577.74,-892.44,31.6],[-561.71,-915.01,-73.1],[-537.42,-922.46,-72.8],[-513.17,-929.97,-73.1],
  [-488.69,-936.48,-77.3],[-463.76,-940.84,-82.3],[-438.5,-942.47,-87.5],[-413.12,-943.57,-87.4],[-385.04,-933.8,-87.7],[-362.04,-928.63,26.9],
  [-336.53,-935.8,-87.8],[-311.16,-936.98,-87.7],[-285.78,-938.07,-87.7],[-260.41,-939.23,-87.7],[-235.03,-940.24,-87.4],[-209.66,-941.44,-87.4],
  [-185.64,-947.52,-61.0],[-160.85,-949.54,-86.9],[-135.48,-950.56,-87.1],[-110.12,-951.72,-87.8],[-84.73,-952.73,-87.3],[-33.99,-955.12,-87.3],
  [-8.62,-956.32,-87.2],[16.75,-957.48,-87.7],[42.12,-958.72,-87.6],[67.5,-959.81,-87.3],[92.87,-961.07,-87.2],[118.24,-962.29,-87.4],
  [143.63,-964.01,-82.9],[168.75,-968.4,-74.7],[193.04,-976.13,-67.8],[216.09,-986.93,-62.8],[238.56,-998.8,-62.2],[136.68,-1005.48,114.8],
  [112.25,-1002.52,84.0],[87.1,-1006.06,88.2],[61.97,-1004.1,83.3],[36.47,-1003.37,103.7],[11.35,-1002.67,94.7],[-13.34,-996.54,102.4],
  [-38.15,-997.47,79.4],[-63.63,-999.06,98.2],[-88.1,-992.04,105.5],[-113.19,-990.44,93.4],[-138.55,-988.89,93.5],[-163.91,-987.82,92.4],
  [-189.3,-986.59,93.9],[-213.84,-988.56,73.9],[-239.24,-990.46,100.3],[-264.13,-990.11,87.8],[-289.25,-986.88,93.6],[-314.62,-986.28,103.5],
  [-339.41,-982.34,92.0],[-364.82,-981.37,93.6],[-390.16,-980.1,92.5],[-420.0,-970.97,92.6],[-445.38,-969.82,92.7],[-470.78,-967.73,99.2],
  [-495.78,-963.1,101.8],[-520.36,-956.43,107.1],[-544.62,-948.85,108.1],[-568.83,-941.2,107.7],[-593.09,-933.75,106.0],[-611.71,-945.92,33.1],
  [-625.39,-967.31,32.4],[-639.28,-988.57,32.4],[-652.81,-1010.04,31.2],[-135.39,971.32,-23.0],[101.62,1001.39,124.4],[240.08,655.54,-156.5],
  [248.74,679.35,-160.5],[256.77,703.42,-161.9],[264.67,727.58,-161.2],[273.14,751.54,-160.1],[281.68,775.46,-159.8],[290.52,799.27,-159.7],
  [298.48,822.84,-160.1],[155.51,-675.19,-70.8],[-495.53,872.52,-164.4],[-465.65,894.64,45.0],[-343.25,785.41,-138.1],[-326.18,804.22,-137.4],
  [-309.19,823.09,-137.9],[-283.61,851.33,-137.8],[-722.79,654.62,85.0],[-748.25,654.21,91.1],[-786.38,618.82,-12.5],[-778.12,595.12,-28.4],
  [-768.89,571.43,-19.7],[-751.86,520.22,-21.8],[-742.43,496.64,-21.8],[-710.78,496.27,-105.4],[-661.6,509.04,-103.9],[-729.3,372.68,158.2],
  [-743.5,408.03,157.9],[-769.84,207.22,-74.2],[-750.45,191.15,98.7],[-766.7,109.79,-145.4],[-821.38,-29.07,34.1],[-702.42,-481.72,-68.7],
  [-678.81,-490.91,-73.0],[-743.15,-476.83,111.9],[-741.0,-596.18,123.1],[-774.81,-869.57,-100.2],[-724.86,-860.3,-100.3],[-870.0,-105.91,28.7],
  [-976.11,-363.42,171.3],[-979.94,-338.3,171.8],[-991.97,-296.45,103.0],[-816.43,-688.85,108.3],[-870.04,-922.04,83.8],[-983.29,-945.19,-179.5],
  [-998.53,-929.66,88.1],[-718.96,-973.76,-145.3],[-711.84,-963.25,-145.9],[-722.21,-902.91,158.3],[-935.71,-845.8,1.4],[-936.59,-871.2,2.0],
  [-956.65,-658.81,179.4],[-956.79,-646.11,179.4],[-957.05,-633.44,177.7],[-957.59,-620.75,177.6],[-928.11,-748.83,-66.7],[-954.09,-423.41,-2.6],
  [-964.73,-329.42,-8.4],[-904.94,449.25,92.7],[-930.31,450.65,93.3],[-742.57,753.7,-70.8],[-718.58,745.35,-70.6],[-694.62,736.91,-70.5],
  [-670.66,728.49,-70.8],[-775.56,825.62,48.5],[-759.95,817.02,-42.7],[-756.44,792.22,25.1],[-769.52,764.34,-68.1],[-784.27,725.21,112.5],
  [-783.47,513.47,152.4],[-802.03,485.45,-107.8],[-851.2,724.98,105.9],[-875.35,733.34,120.2],[-891.29,617.34,8.6],[-863.91,745.61,-69.2],
  [-851.77,742.23,-74.5],[-825.16,741.53,112.0],[-824.42,683.12,-177.9],[-720.75,665.35,-93.6],[-708.27,667.16,-98.8],[-660.06,680.59,109.9],
  [-684.01,689.03,109.4],[-707.96,697.48,109.3],[-747.8,665.36,-90.0],[-735.09,665.26,-89.8],[-820.08,873.87,166.7],[-785.13,837.37,2.7],
  [-781.94,900.52,3.6],[-782.76,887.86,3.0],[-783.34,875.18,2.6],[-784.78,794.21,3.4],[-785.52,781.53,3.3],[-771.5,791.14,-148.4],
  [-890.17,967.59,-19.7],[-857.29,931.03,-49.5],[-666.41,-507.13,107.0],[-678.53,-503.15,111.0],[-690.32,-498.4,111.7],[-702.11,-493.71,111.4],
  [-541.16,-637.34,-135.7],[-622.11,-520.75,107.9],[-584.9,-497.01,8.6],[-524.44,-772.08,-139.6],[-598.49,-883.79,-146.1],[-591.96,-873.02,-151.8],
  [-473.8,-738.94,-121.1],[-418.32,-671.31,-148.2],[-594.08,-480.26,-176.6],[-657.05,-496.25,-72.4],[-644.95,-500.07,-72.7],[-632.85,-503.96,-72.4],
  [-608.66,-511.68,-72.6],[-626.56,-235.67,126.6],[-691.07,366.24,-21.1],[-694.5,153.65,33.9],[-708.75,132.62,33.9],[-599.5,17.33,56.3],
  [-732.88,204.16,-71.3],[-752.36,202.62,-82.8],[-667.45,274.69,-157.2],[-610.84,504.48,67.8],[-573.5,481.11,-148.9],[-566.96,492.0,-148.5],
  [-560.39,502.85,-149.0],[-553.86,513.73,-149.5],[-661.74,487.07,76.4],[-674.07,484.05,75.8],[-686.38,480.91,76.4],[-560.48,645.43,111.0],
  [-489.4,657.67,-58.1],[-263.2,949.49,67.3],[-258.31,877.77,-135.6],[-223.65,914.83,-138.3],[-206.76,933.8,-138.3],[-189.88,952.78,-138.3],
  [-172.99,971.75,-138.2],[-159.6,952.05,41.9],[-176.7,933.25,43.2],[-185.24,923.87,42.3],[-193.81,914.49,42.2],[-202.35,905.09,42.5],
  [-137.85,876.04,-168.8],[-136.42,888.48,-177.8],[-152.99,820.21,25.6],[-378.21,-588.99,1.2],[-333.73,760.56,42.0],[67.01,-593.2,-43.8],
  [75.72,-602.45,-43.3],[84.36,-611.72,-44.9],[334.77,870.16,34.4],[327.6,859.69,33.6],[363.06,828.81,-51.8],[383.3,813.93,-62.7],
  [492.55,903.81,151.1],[485.28,914.05,143.2],[477.25,923.72,136.1],[459.64,942.03,136.2],[415.91,962.57,44.4],[407.06,953.46,44.2],
  [398.19,944.37,44.4],[597.45,746.21,-30.7],[688.57,588.58,-27.5],[694.36,577.3,-28.4],[670.58,691.6,-144.1],[707.48,743.25,-145.2],
  [714.75,753.67,-145.1],[728.69,773.76,-141.6],[741.53,805.26,-149.3],[748.83,815.74,-143.8],[763.52,836.5,-142.1],[771.51,843.18,-144.4],
  [786.54,863.68,-143.2],[802.28,883.66,-139.9],[818.28,903.22,-146.3],[832.3,924.4,-145.9],[845.73,945.91,-148.3],[846.02,966.14,118.9],
  [834.99,972.31,114.7],[788.61,907.44,25.9],[776.35,885.13,33.8],[761.84,864.25,35.4],[754.5,853.89,35.3],[747.17,843.52,35.6],
  [734.81,823.58,44.8],[727.44,813.82,35.3],[504.86,523.61,35.7],[490.39,502.77,33.9],[475.7,482.02,35.8],[600.76,419.97,157.8],
  [666.83,246.88,-116.0],[626.2,227.54,90.1],[613.5,227.54,90.0],[658.2,231.67,70.5],[622.81,62.11,-128.5],[640.2,-50.06,-74.6],
  [606.06,-256.65,71.1],[595.31,-685.54,-60.5],[664.43,-739.96,-37.9],[630.55,-720.32,128.1],[616.35,-952.03,-29.3],[636.68,-958.13,-120.0],
  [258.95,897.24,123.3],[355.96,814.97,94.4],[308.69,817.76,19.5],[304.39,805.8,20.1],[300.03,793.87,20.1],[295.66,781.95,20.1],
  [291.29,770.02,20.5],[286.83,758.13,20.6],[282.36,746.25,19.4],[278.42,734.2,18.1],[274.46,722.13,18.1],[270.51,710.07,18.1],
  [266.55,698.0,18.1],[262.6,685.93,18.1],[258.44,673.91,19.5],[249.53,650.92,19.5],[489.83,717.62,132.0],[469.68,732.4,127.7],
  [379.22,802.27,128.3],[369.22,810.1,128.3],[306.57,-792.16,-6.0],[308.83,-817.48,-4.4],[309.81,-830.15,-4.4],[310.79,-842.81,-4.4],
  [311.77,-855.46,-4.8],[312.83,-868.13,-4.4],[313.81,-880.79,-4.4],[314.77,-893.45,-4.3],[315.75,-906.11,-4.4],[316.75,-918.77,-4.7],
  [317.79,-931.43,-4.7],[319.85,-956.73,-5.8],[422.45,-680.31,145.7],[170.77,-697.89,-42.1],[180.19,-721.09,-37.7],[188.27,-730.84,-39.6],
  [196.38,-740.62,-39.7],[204.49,-750.36,-41.0],[224.11,-765.72,-61.7],[235.6,-770.64,-72.7],[260.41,-775.13,-82.1],[283.41,-774.27,-132.2],
  [232.1,634.21,-161.1],[242.18,481.36,168.9],[239.83,493.85,169.4],[389.17,-776.4,48.0],[476.26,-630.87,131.0],[552.72,-661.63,-60.5],
  [480.37,-618.31,-46.7],[490.17,-626.06,-58.1],[569.65,-916.31,150.8],[557.18,-894.19,150.3],[463.68,483.28,-146.0],[470.78,493.81,-146.0],
  [477.94,504.3,-145.6],[492.03,525.44,-144.7],[499.36,535.81,-144.7],[507.08,546.02,-136.4],[483.28,737.62,-49.9],[492.99,729.43,-49.9],
  [502.7,721.25,-49.9],[512.4,713.08,-50.8],[542.14,813.5,151.3],[580.76,730.37,150.0],[574.41,741.37,149.8],[758.62,801.73,36.7],
  [758.37,784.32,-30.5],[777.34,751.23,-25.3],[778.46,827.96,36.7],[717.82,734.12,35.5],[898.09,566.35,124.0],[726.51,869.33,-72.1],
  [747.36,870.87,-145.4],[908.84,813.56,178.5],[930.42,920.8,118.4],[919.21,926.77,118.2],[790.02,737.07,37.4],[788.83,726.04,-20.8],
  [793.34,714.17,-20.8],[878.6,595.44,-55.9],[930.31,656.5,134.0],[934.84,541.51,124.1],[991.91,502.92,124.3],[981.4,510.03,123.9],
  [970.86,517.13,124.0],[955.92,586.08,49.0],[964.76,867.23,4.0],[846.61,916.87,34.1],[803.19,961.11,11.2],[732.52,-852.57,-29.6],
  [738.72,-863.64,-30.0],[756.69,-889.87,-119.9],[708.22,-961.1,59.9],[857.3,-832.56,-119.5],[933.86,-789.15,-119.5],[553.08,489.99,-154.7],
  [563.99,512.93,-154.6],[574.81,535.91,-154.7],
];
const rails = [
  [-579.7,134.44,119.1],[-572.11,130.19,119.3],[-568.32,128.06,119.3],[-564.53,125.94,119.3],[-549.35,117.43,119.3],[-537.97,111.04,119.3],
  [-578.89,144.93,-60.5],[-576.89,438.98,31.1],[-572.46,446.47,30.6],[-570.25,450.22,30.6],[-568.03,453.96,30.7],[-563.49,461.38,31.6],
  [-561.21,465.09,31.1],[-556.81,472.59,31.1],[-443.39,69.1,-60.9],[-458.54,77.65,-60.5],[-473.7,86.19,-61.0],[-488.92,94.63,-61.0],
  [-492.72,96.74,-61.0],[-507.89,105.26,-60.6],[-515.47,109.53,-60.6],[-519.26,111.66,-60.6],[-526.84,115.93,-61.0],[-530.65,118.04,-60.6],
  [-534.43,120.19,-60.5],[-538.21,122.33,-60.5],[-542.0,124.48,-60.5],[-545.78,126.62,-60.5],[-549.57,128.77,-60.4],[-553.35,130.92,-60.4],
  [-557.13,133.07,-60.4],[-564.7,137.36,-60.4],[-522.07,102.25,119.6],[-518.28,100.11,119.6],[-514.5,97.96,119.6],[-510.72,95.82,119.6],
  [-506.93,93.67,119.6],[-503.15,91.52,119.6],[-495.58,87.23,119.6],[-491.8,85.09,119.6],[-476.66,76.5,119.6],[-472.87,74.37,119.0],
  [-465.26,70.15,119.0],[-461.46,68.04,119.0],[-453.85,63.82,119.0],[-446.27,59.56,119.7],[-431.19,50.87,119.9],[-427.42,48.71,119.6],
  [-423.64,46.57,120.4],[-325.09,-14.48,-54.8],[-328.64,-11.97,-54.7],[-332.19,-9.45,-54.7],[-342.36,-1.34,-48.5],[-348.9,4.39,-48.9],
  [-352.18,7.25,-49.1],[-365.15,18.85,-50.6],[-368.54,21.59,-51.0],[-371.88,24.36,-49.5],[-378.77,29.7,-53.4],[-382.26,32.29,-53.5],
  [-392.88,39.9,-57.5],[-381.41,20.17,131.2],[-378.14,17.3,131.3],[-374.87,14.43,131.3],[-368.33,8.69,131.3],[-365.07,5.82,131.3],
  [-355.2,-2.73,130.4],[-348.57,-8.36,130.4],[-338.48,-16.66,126.4],[-374.36,461.06,147.7],[-372.04,457.38,147.7],[-369.69,453.72,147.0],
  [-365.04,446.37,147.7],[-362.72,442.69,147.7],[-355.41,431.84,136.9],[-348.78,426.16,128.4],[-341.97,420.75,128.4],[-338.56,418.05,128.4],
  [-328.33,409.94,128.4],[-324.93,407.24,128.4],[-321.52,404.53,128.9],[-348.33,-134.9,124.8],[-344.82,-137.46,126.1],[-330.75,-147.7,126.0],
  [-327.23,-150.25,126.1],[-323.72,-152.82,126.2],[-316.69,-157.95,126.2],[-313.18,-160.52,126.2],[-306.17,-165.64,129.9],[-264.54,449.2,-111.3],
  [-268.65,448.2,-92.8],[-293.69,454.98,-73.2],[-297.86,456.24,-73.2],[-302.02,457.5,-73.2],[-314.52,461.26,-73.2],[-318.68,462.52,-73.2],
  [-309.47,-493.68,-149.6],[-320.54,-512.4,-150.0],[-312.93,-32.73,117.0],[-297.46,-40.67,118.6],[-286.0,-46.92,118.6],[-282.19,-49.0,119.8],
  [-286.87,-60.01,-124.7],[-290.45,-62.49,-124.7],[-294.03,-64.95,-123.7],[-301.3,-69.73,-123.6],[-304.92,-72.13,-123.6],[-308.55,-74.54,-123.6],
  [-312.17,-76.95,-123.6],[-315.8,-79.35,-123.6],[-323.04,-84.17,-123.6],[-293.7,-416.08,129.6],[-279.05,-431.71,148.4],[-277.46,-439.75,-165.3],
  [-281.5,-447.33,-149.3],[-290.28,-462.34,-149.2],[-294.69,-469.84,-149.5],[-296.93,-473.57,-149.0],[-304.04,-484.5,-147.3],[-301.69,385.84,138.8],
  [-297.38,378.44,154.2],[-291.26,-33.14,-65.3],[-295.2,-31.31,-64.6],[-310.78,-23.61,-63.2],[-304.39,-511.68,30.0],[-299.93,-504.22,31.5],
  [-280.03,-183.01,126.2],[-276.52,-185.58,126.2],[-273.01,-188.15,126.2],[-265.99,-193.29,126.2],[-262.48,-195.86,126.2],[-287.54,359.26,154.1],
  [-285.58,355.37,153.2],[-136.22,-300.45,-120.4],[-139.95,-302.69,-121.7],[-147.14,-307.63,-127.7],[-150.58,-310.31,-129.1],[-157.11,-316.08,-133.8],
  [-160.22,-319.13,-135.1],[-163.29,-322.21,-135.2],[-166.36,-325.3,-135.2],[-169.42,-328.38,-135.2],[-178.62,-337.64,-135.2],[-187.83,-346.9,-135.2],
  [-193.96,-353.07,-135.2],[-200.08,-359.24,-135.2],[-273.97,-427.8,-50.0],[-271.85,330.33,153.3],[-267.94,322.56,153.3],[-265.98,318.67,153.1],
  [-262.05,310.91,153.1],[-256.15,299.27,153.2],[-254.19,295.39,153.2],[-248.31,283.74,153.2],[-246.35,279.85,153.2],[-244.39,275.97,153.2],
  [-238.63,264.29,157.1],[-83.37,-69.81,-112.8],[-91.49,-72.9,-110.5],[-95.57,-74.42,-110.5],[-107.78,-79.01,-110.7],[-123.9,-85.61,-112.6],
  [-127.92,-87.24,-110.8],[-144.31,-92.99,-105.8],[-148.49,-94.02,-96.7],[-152.77,-93.94,-83.7],[-165.23,-90.38,-70.1],[-169.31,-88.89,-68.6],
  [-173.32,-87.21,-67.3],[-181.34,-83.84,-67.1],[-193.35,-78.74,-67.0],[-197.35,-77.04,-67.0],[-213.37,-70.25,-67.0],[-241.41,-58.36,-67.0],
  [-249.42,-54.96,-67.0],[-261.57,334.54,-25.8],[-263.46,338.46,-25.8],[-271.04,354.12,-25.4],[-272.91,358.05,-25.4],[-280.38,373.76,-25.5],
  [-284.25,381.56,-28.3],[-286.31,385.39,-28.3],[-290.37,393.08,-26.4],[-292.28,396.98,-24.9],[-294.02,400.96,-23.6],[-273.96,405.09,109.5],
  [-264.35,142.09,63.5],[-234.82,-482.77,127.1],[-210.51,-501.1,126.9],[-207.03,-503.71,126.7],[-200.09,-508.93,130.4],[-177.61,-525.39,122.8],
  [-173.95,-527.73,123.2],[-170.3,-530.11,122.6],[-158.9,-536.51,115.9],[-154.97,-538.38,115.6],[-192.43,-76.84,113.8],[-250.84,-203.53,121.9],
  [-247.27,-205.99,124.5],[-255.62,393.06,-22.2],[-248.94,398.2,106.1],[-232.22,393.38,106.1],[-228.04,392.18,106.1],[-223.86,390.97,106.1],
  [-215.5,388.55,106.2],[-211.32,387.34,106.2],[-207.15,386.13,106.2],[-198.79,383.71,106.2],[-190.43,381.29,106.2],[-186.26,380.08,106.2],
  [-177.9,377.66,106.1],[-173.71,376.47,105.8],[-165.35,374.07,106.4],[-161.18,372.85,106.4],[-152.82,370.42,106.0],[-148.64,369.22,106.1],
  [-140.28,366.8,106.1],[-136.11,365.6,107.4],[-124.28,360.44,127.4],[-122.77,348.98,-150.7],[-125.15,345.38,-143.4],[-127.92,342.06,-139.3],
  [-136.43,332.16,-139.3],[-139.27,328.88,-137.3],[-172.86,419.06,-73.6],[-181.21,421.49,-73.9],[-189.57,423.91,-73.9],[-206.29,428.73,-73.9],
  [-210.47,429.93,-73.9],[-214.65,431.14,-73.9],[-218.83,432.35,-73.9],[-223.01,433.55,-73.9],[-231.37,435.96,-73.9],[-235.55,437.17,-73.9],
  [-239.73,438.38,-73.9],[-248.07,440.79,-70.5],[-189.01,271.62,-139.1],[-191.85,268.33,-139.1],[-194.7,265.04,-138.9],[-200.43,258.5,-138.3],
  [-207.21,253.74,-99.3],[-217.9,258.56,-32.8],[-220.27,262.21,-32.9],[-229.69,276.83,-30.3],[-238.87,291.07,-27.5],[-244.73,302.72,-26.3],
  [-246.66,306.62,-26.3],[-223.87,240.13,143.3],[-221.5,236.56,154.1],[-228.95,222.94,-134.1],[-232.07,219.91,-134.1],[-238.31,213.85,-134.6],
  [-242.88,206.42,-151.8],[-244.94,202.59,-151.8],[-246.99,198.75,-151.8],[-251.13,191.11,-151.6],[-253.17,187.25,-153.4],[-181.69,-505.59,-55.6],
  [-185.18,-503.0,-53.4],[-192.15,-497.8,-53.2],[-195.63,-495.19,-53.2],[-219.98,-476.92,-52.6],[-223.44,-474.27,-52.6],[-226.89,-471.63,-52.7],
  [-233.85,-466.4,-53.3],[-254.45,-450.5,-47.3],[-261.7,-440.68,0.6],[-258.29,-429.16,44.6],[-255.23,-426.06,44.6],[-252.18,-422.96,44.6],
  [-249.12,-419.86,44.6],[-246.07,-416.77,44.6],[-239.96,-410.57,44.6],[-203.31,-169.01,-151.8],[-209.91,-180.22,-147.1],[-214.59,-187.56,-147.5],
  [-216.92,-191.23,-147.5],[-223.94,-202.24,-147.5],[-229.78,-207.52,-90.5],[-233.66,-206.25,-56.8],[-240.72,-201.18,-54.4],[-244.25,-198.65,-54.4],
  [-269.05,-180.97,-54.5],[-272.59,-178.45,-54.5],[-286.76,-168.36,-54.5],[-290.31,-165.83,-54.5],[-300.9,-158.21,-54.6],[-307.98,-153.16,-54.5],
  [-311.53,-150.64,-54.5],[-315.07,-148.11,-54.5],[-325.7,-140.54,-54.5],[-329.24,-138.01,-54.1],[-334.78,-131.72,-23.6],[-326.09,-97.09,45.0],
  [-319.44,-91.63,56.2],[-304.97,-81.96,56.2],[-301.36,-79.54,56.2],[-294.13,-74.7,56.1],[-286.91,-69.85,56.1],[-279.68,-64.99,54.4],
  [-276.24,-62.32,51.9],[-272.81,-59.59,46.0],[-258.06,-59.68,115.8],[-242.34,-67.15,115.4],[-230.43,-72.5,113.9],[-226.46,-74.26,113.9],
  [-214.52,-79.55,113.9],[-210.55,-81.31,113.9],[-206.57,-83.07,113.9],[-182.69,-93.6,113.6],[-178.7,-95.33,113.6],[-170.74,-98.84,114.0],
  [-166.77,-100.61,114.1],[-175.04,-123.38,-134.4],[-224.46,-394.78,44.3],[-221.41,-391.67,44.6],[-218.36,-388.57,44.6],[-215.31,-385.47,44.5],
  [-212.26,-382.37,44.5],[-203.12,-373.06,44.5],[-190.91,-360.66,44.7],[-187.85,-357.57,44.7],[-184.79,-354.48,44.7],[-175.61,-345.2,44.7],
  [-172.55,-342.11,44.7],[-169.49,-339.02,44.7],[-163.37,-332.83,44.7],[-157.25,-326.65,43.8],[-154.19,-323.57,46.7],[-151.01,-320.61,47.3],
  [-144.41,-315.0,53.1],[-140.91,-312.42,53.9],[-133.66,-307.65,58.3],[-129.9,-305.51,62.6],[-126.06,-303.51,63.5],[-122.18,-301.5,61.0],
  [-118.41,-299.31,58.4],[-203.12,208.54,144.3],[-198.04,201.47,144.3],[-195.5,197.94,144.3],[-192.97,194.41,144.3],[-188.52,-221.9,45.6],
  [-198.21,232.81,-70.1],[-197.62,245.8,42.9],[-194.66,249.0,41.5],[-188.89,255.51,41.5],[-186.01,258.77,41.5],[-180.24,265.28,41.5],
  [-177.37,268.53,44.6],[-183.71,180.23,138.4],[-176.05,169.7,144.6],[-160.93,148.43,144.8],[-153.4,137.77,144.6],[-150.87,134.23,144.3],
  [-145.8,127.16,144.4],[-143.27,123.62,144.4],[-140.72,120.07,140.2],[-137.66,116.95,135.1],[-128.45,107.7,135.1],[-119.24,98.46,135.1],
  [-116.26,95.35,144.1],[-33.06,57.88,-73.3],[-45.2,62.58,-67.5],[-49.21,64.27,-67.2],[-61.01,69.78,-63.7],[-83.93,82.18,-57.6],
  [-91.2,86.89,-50.0],[-97.27,93.09,-44.4],[-103.36,99.3,-44.3],[-115.6,111.67,-45.2],[-118.69,114.73,-45.2],[-121.78,117.79,-45.2],
  [-131.05,126.98,-45.2],[-134.14,130.04,-44.9],[-141.82,140.5,-34.9],[-144.31,144.07,-34.9],[-151.8,154.75,-35.1],[-154.3,158.31,-35.1],
  [-161.82,168.98,-34.8],[-164.27,172.57,-34.4],[-174.1,186.93,-34.4],[-181.44,197.72,-34.6],[-186.33,204.91,-34.1],[-191.21,212.11,-34.1],
  [-193.65,215.72,-34.1],[-155.69,309.83,-139.7],[-161.3,303.17,-140.0],[-164.1,299.84,-139.8],[-166.92,296.53,-139.6],[-169.74,293.22,-139.6],
  [-157.87,-131.38,44.4],[-154.83,-128.26,44.2],[-148.73,-122.08,46.6],[-135.86,-110.42,52.6],[-132.36,-107.85,54.1],[-121.06,-101.5,65.3],
  [-117.11,-99.66,63.9],[-109.34,-95.74,63.2],[-105.46,-93.78,63.2],[-97.68,-89.89,64.9],[-90.99,-91.71,146.0],[-137.74,-198.04,67.4],
  [-158.08,291.02,39.5],[-149.75,301.06,39.9],[-146.96,304.4,40.0],[-144.16,307.73,40.0],[-141.37,311.06,40.7],[-134.64,314.94,102.8],
  [-113.78,401.4,-74.4],[-117.97,402.57,-74.4],[-122.16,403.74,-74.4],[-126.35,404.9,-74.4],[-134.73,407.24,-74.4],[-147.3,410.74,-74.4],
  [-101.04,-553.04,99.8],[-88.18,-555.22,100.5],[-83.93,-556.09,102.9],[-79.67,-557.0,100.1],[-71.09,-558.46,99.7],[-62.51,-559.93,99.7],
  [-58.22,-560.66,99.7],[-36.79,-564.33,99.7],[-32.5,-565.06,99.7],[-28.21,-565.79,99.7],[-23.92,-566.53,99.7],[-11.06,-568.73,99.7],
  [-6.77,-569.46,99.7],[-105.67,-281.93,-130.2],[-109.1,-284.58,-127.0],[-119.62,-292.28,-125.2],[-123.23,-294.69,-122.6],[-123.5,332.59,40.3],
  [-120.68,335.91,40.3],[-117.87,339.23,40.3],[-112.24,345.86,40.3],[-109.19,348.8,58.2],[-105.22,350.0,87.8],[-100.71,80.45,129.5],
  [-97.36,77.69,129.5],[-87.13,69.57,128.2],[-80.12,64.4,125.4],[-40.23,-549.86,-83.7],[-53.08,-547.68,-80.4],[-57.37,-546.95,-80.4],
  [-78.82,-543.32,-80.4],[-100.21,-539.46,-81.2],[-104.52,-538.8,-81.5],[-108.82,-538.17,-81.7],[-117.35,-536.59,-77.2],[-129.98,-533.41,-73.6],
  [-142.16,-528.89,-62.1],[-144.31,-521.92,16.0],[-115.24,-421.97,13.4],[-114.23,-417.74,13.4],[-111.6,-404.95,11.2],[-109.06,-392.15,11.2],
  [-107.39,-383.61,11.0],[-106.56,-379.34,11.0],[-104.9,-370.79,11.0],[-104.07,-366.52,11.0],[-103.24,-362.26,11.1],[-102.4,-357.99,11.1],
  [-101.56,-353.72,10.3],[-100.9,-345.03,3.0],[-69.45,-242.66,29.1],[-67.26,-238.92,31.4],[-50.39,-295.39,-84.8],[-59.05,-294.57,-83.7],
  [-67.69,-293.6,-83.6],[-72.02,-293.11,-83.6],[-76.34,-292.63,-83.6],[-80.6,-292.03,-76.5],[0.94,360.91,-158.6],[-17.21,365.14,-68.3],
  [-21.26,366.75,-68.3],[-29.34,369.96,-68.3],[-33.38,371.57,-68.3],[-45.51,376.38,-68.3],[-53.6,379.6,-68.3],[-57.64,381.2,-68.3],
  [-77.92,389.1,-73.3],[-82.09,390.35,-73.3],[-69.48,-76.44,65.7],[-53.72,-69.05,65.0],[-37.96,-61.68,65.0],[-30.08,-58.0,65.0],
  [-26.14,-56.16,64.7],[-22.22,-54.26,64.4],[-9.95,-61.06,155.2],[-8.12,-65.01,155.2],[-6.3,-68.96,155.2],[-4.47,-72.9,155.2],
  [-2.64,-76.85,155.2],[1.0,-84.74,157.9],[-46.35,-192.61,-148.7],[-48.62,-196.32,-148.9],[-64.55,55.65,104.2],[-60.48,54.2,109.5],
  [-48.14,49.95,108.9],[-35.79,45.71,109.0],[-19.35,40.03,108.9],[-15.23,38.62,108.9],[-11.12,37.21,108.9],[-2.89,34.39,108.9],
  [21.81,25.94,108.9],[30.04,23.12,108.9],[34.15,21.71,108.9],[46.6,17.77,107.2],[42.14,-12.18,-114.5],[38.18,-13.99,-114.5],
  [30.26,-17.59,-114.5],[26.3,-19.39,-114.5],[22.34,-21.19,-114.5],[-1.35,-32.14,-115.5],[-17.08,-39.58,-115.2],[-21.02,-41.44,-115.2],
  [-24.95,-43.29,-115.4],[-32.81,-47.03,-115.5],[-36.73,-48.9,-115.5],[-40.66,-50.77,-115.5],[-52.45,-56.38,-115.3],[-56.38,-58.24,-115.3],
  [13.31,-111.01,154.7],[15.17,-114.94,154.7],[17.03,-118.87,154.7],[13.62,-132.1,-114.9],[9.67,-133.94,-114.9],[5.76,-135.87,-118.4],
  [1.95,-137.97,-119.6],[-5.61,-142.29,-120.1],[-29.19,-148.89,-115.1],[-37.64,-305.25,94.6],[-29.02,-306.29,97.1],[-24.7,-306.83,97.1],
  [-35.28,-186.45,34.0],[-32.85,-182.84,34.0],[-25.56,-172.02,34.0],[-17.4,-162.04,45.3],[-11.23,-155.93,48.3],[-7.85,-153.22,51.7],
  [-4.43,-150.54,51.9],[-1.0,-147.86,51.7],[10.02,-141.1,63.8],[13.92,-139.18,63.8],[-8.75,-298.74,-83.3],[-17.4,-297.8,-84.0],
  [-21.73,-297.35,-84.0],[-26.05,-296.9,-83.6],[-30.34,-296.35,-79.4],[43.77,-502.04,-163.4],[41.28,-510.38,-163.4],[40.03,-514.55,-163.4],
  [37.53,-522.88,-163.3],[34.91,-531.16,-160.8],[33.47,-535.26,-159.8],[31.85,-539.28,-156.5],[24.75,-555.08,-146.5],[-3.61,-555.91,-80.5],
  [-7.9,-555.19,-79.8],[-20.75,-552.9,-80.2],[-25.03,-552.17,-79.7],[4.52,124.1,-154.1],[-6.83,100.59,-153.7],[5.71,314.8,111.8],
  [13.84,311.68,111.5],[17.87,310.05,111.8],[30.0,305.24,111.6],[34.05,303.64,111.6],[42.13,300.44,111.6],[39.01,33.78,-72.2],
  [26.65,37.95,-70.9],[22.53,39.35,-71.7],[6.01,44.81,-71.7],[-6.36,48.98,-71.2],[-10.48,50.38,-71.4],[-18.73,53.07,-68.3],
  [-5.53,91.01,26.5],[15.2,386.37,-157.6],[11.89,378.32,-157.6],[8.58,370.28,-157.6],[16.91,-310.04,92.4],[21.25,-310.22,92.4],
  [34.29,-310.76,92.4],[42.98,-311.12,92.4],[47.33,-311.3,92.4],[63.6,-345.88,-178.5],[63.4,-358.95,177.9],[63.74,-367.64,177.5],
  [64.12,-376.33,177.5],[64.47,-385.02,177.8],[64.63,-389.37,177.8],[62.03,-397.28,-173.6],[63.96,-409.75,-177.3],[63.76,-414.07,-173.0],
  [145.93,-203.48,-131.3],[142.67,-206.35,-131.3],[139.4,-209.22,-131.3],[136.13,-212.09,-131.5],[126.58,-221.0,-133.2],[117.07,-229.93,-133.5],
  [104.66,-242.14,-135.5],[101.6,-245.24,-135.5],[98.55,-248.34,-135.4],[92.44,-254.53,-135.4],[86.64,-261.04,-141.7],[81.51,-268.1,-148.5],
  [75.21,-279.55,-154.0],[71.66,-287.52,-157.9],[70.08,-291.6,-163.8],[66.65,-299.25,-131.8],[50.23,-301.9,-87.7],[45.89,-301.73,-87.7],
  [41.54,-301.55,-87.7],[28.5,-300.98,-87.3],[19.81,-300.56,-87.3],[15.47,-300.36,-87.3],[20.44,-79.82,-112.0],[16.41,-81.45,-112.0],
  [12.39,-83.09,-110.9],[6.03,-80.62,-24.8],[4.21,-76.67,-24.7],[2.39,-72.72,-24.7],[0.57,-68.77,-24.7],[-4.89,-56.91,-25.3],
  [19.57,-35.68,64.6],[35.3,-28.23,64.6],[43.16,-24.5,64.6],[27.44,416.04,-157.7],[25.79,412.01,-157.7],[24.14,407.99,-157.7],
  [25.96,-134.54,70.7],[34.17,-131.66,71.4],[38.35,-130.7,80.3],[34.78,-74.05,-112.2],[78.13,190.71,-125.5],[74.59,188.19,-125.5],
  [67.5,183.14,-125.5],[63.95,180.62,-125.5],[56.87,175.57,-125.5],[53.32,173.05,-125.5],[49.78,170.53,-125.5],[59.44,-64.01,-113.3],
  [53.84,-424.79,102.1],[57.61,-426.48,129.3],[60.03,-433.97,-168.8],[58.51,-437.94,-153.9],[52.86,-449.74,-162.1],[58.25,-127.69,81.9],
  [71.17,-125.86,81.9],[75.47,-125.25,81.9],[84.09,-124.04,82.0],[88.4,-123.43,82.0],[111.65,-558.44,-91.2],[107.3,-558.53,-91.2],
  [102.95,-558.62,-91.2],[98.61,-558.71,-91.2],[89.91,-558.9,-91.4],[85.56,-559.03,-91.5],[81.21,-559.12,-91.2],[76.86,-559.21,-91.2],
  [72.51,-559.3,-91.2],[63.81,-559.48,-91.2],[59.49,-559.4,-86.4],[55.25,-558.77,-75.5],[47.67,-554.85,-54.4],[40.94,-549.41,-45.7],
  [44.53,-533.72,16.8],[59.93,169.99,54.5],[67.01,175.05,54.5],[70.55,177.58,54.5],[74.09,180.11,54.5],[77.63,182.64,54.5],
  [81.17,185.16,54.5],[91.79,192.75,54.5],[77.81,-264.58,36.2],[56.38,-490.28,14.3],[143.01,64.3,104.6],[146.95,62.69,121.7],
  [151.34,51.12,166.5],[153.38,42.66,166.5],[144.32,15.19,-101.9],[135.81,13.74,-94.1],[122.79,13.01,-91.2],[64.12,-458.39,13.4],
  [65.13,-454.15,13.2],[68.08,-441.44,13.1],[69.07,-437.21,13.1],[70.05,-433.0,18.8],[79.59,-110.09,168.6],[53.78,-120.65,-101.9],
  [45.27,-122.47,-102.2],[36.77,-124.31,-102.2],[32.52,-125.23,-102.2],[25.97,-122.99,-29.3],[24.11,-119.09,-24.4],[22.31,-115.13,-24.4],
  [20.52,-111.16,-24.4],[18.72,-107.2,-24.4],[15.14,-99.27,-24.4],[13.33,-95.33,-21.5],[16.51,-88.8,62.4],[20.49,-87.09,66.7],
  [36.48,-80.26,66.4],[40.46,-78.52,66.4],[52.44,-73.4,69.4],[75.32,-64.42,73.7],[94.66,279.55,112.1],[106.75,274.64,112.1],
  [110.78,273.01,112.1],[122.87,268.1,112.1],[126.9,266.46,112.1],[71.01,-419.09,0.5],[71.2,-414.75,2.0],[71.33,-410.4,1.7],
  [71.46,-406.05,1.7],[71.6,-401.7,1.8],[71.73,-397.35,1.8],[71.87,-393.01,2.3],[71.91,-388.64,-2.2],[71.71,-384.29,-2.6],
  [77.32,-375.58,85.1],[70.81,-363.56,-9.5],[73.98,-334.73,0.0],[73.06,-330.46,-26.1],[71.72,-322.21,2.5],[77.8,-312.1,66.6],
  [99.08,-308.46,82.9],[103.4,-307.92,82.9],[133.61,-304.14,82.9],[146.56,-302.58,83.4],[150.89,-302.08,83.5],[155.21,-301.59,83.5],
  [131.31,-99.58,161.9],[111.94,-111.4,-102.9],[107.7,-112.35,-102.7],[99.22,-114.31,-102.9],[90.7,-115.91,-97.1],[94.82,206.12,-72.5],
  [89.03,-566.41,88.6],[93.38,-566.31,88.6],[97.72,-566.2,88.6],[102.07,-566.1,88.6],[106.42,-565.99,88.6],[110.77,-565.89,88.6],
  [115.12,-565.78,88.6],[119.47,-565.68,88.5],[128.16,-565.46,88.9],[136.86,-565.31,89.0],[145.56,-565.16,89.0],[149.91,-565.08,89.0],
  [158.61,-564.94,89.0],[162.96,-564.86,89.0],[181.27,412.5,-114.0],[161.31,403.91,-111.4],[157.26,402.33,-111.4],[153.2,400.74,-112.0],
  [141.12,395.82,-112.0],[164.67,169.76,115.9],[164.73,163.47,-156.3],[158.17,147.55,-148.5],[152.73,131.17,-159.8],[126.74,-113.82,74.2],
  [130.92,-112.64,74.4],[143.56,-109.45,77.1],[177.19,-100.8,79.4],[181.46,-100.0,79.4],[190.02,-98.4,79.4],[194.29,-97.59,80.1],
  [203.13,-129.62,-179.0],[202.92,-142.67,-179.2],[202.86,-147.02,-179.2],[202.57,-151.28,-168.3],[201.06,-155.25,-151.2],[195.33,-161.49,-125.4],
  [191.72,-163.86,-120.4],[181.01,-171.31,-132.6],[168.23,-183.12,-132.8],[165.04,-186.08,-132.8],[161.85,-189.04,-132.8],[154.79,-191.58,-65.0],
  [122.11,-54.57,30.7],[188.43,-20.36,166.7],[191.44,-33.06,166.7],[198.18,-62.74,168.0],[199.98,-71.25,168.7],[200.77,-75.53,169.6],
  [202.02,-84.05,-176.3],[187.98,-91.02,-101.0],[183.71,-91.85,-101.0],[150.79,-98.58,-100.3],[144.01,-102.18,-100.5],[253.04,-512.3,174.1],
  [254.38,-525.28,174.1],[254.83,-529.61,174.1],[241.66,-548.21,-97.7],[237.35,-548.8,-97.7],[233.04,-549.38,-97.7],[228.73,-549.96,-97.7],
  [224.42,-550.55,-97.5],[220.1,-551.09,-97.1],[207.17,-552.82,-97.2],[198.55,-554.0,-97.9],[185.62,-555.8,-98.0],[181.31,-556.41,-98.0],
  [168.35,-557.27,-91.1],[164.01,-557.35,-91.1],[159.66,-557.44,-91.1],[155.31,-557.52,-91.1],[150.96,-557.6,-91.1],[142.26,-557.77,-91.1],
  [137.91,-557.86,-91.1],[143.74,116.26,96.7],[145.37,75.89,-167.9],[139.41,71.88,-81.4],[180.76,405.08,92.3],[212.41,331.69,153.1],
  [226.92,295.45,162.7],[213.09,278.09,11.8],[213.81,282.39,9.1],[212.96,286.55,-34.6],[156.76,181.1,112.9],[160.76,179.41,112.9],
  [125.98,220.63,29.5],[145.93,254.58,126.7],[144.74,-293.19,-97.3],[140.43,-293.75,-97.3],[127.48,-295.4,-97.1],[123.16,-295.93,-97.1],
  [105.9,-298.09,-97.0],[97.26,-299.15,-97.0],[88.65,-300.12,-91.8],[80.61,-285.51,23.9],[82.54,-281.63,27.2],[84.52,-277.77,29.4],
  [86.99,-274.24,37.0],[98.93,-263.15,37.6],[101.58,-259.7,37.5],[110.77,-250.55,47.0],[123.47,-238.65,46.9],[126.65,-235.68,46.9],
  [165.53,-200.08,45.4],[174.81,-190.92,45.4],[177.91,-187.86,45.4],[181.01,-184.81,45.7],[187.84,-179.82,70.7],[191.98,-179.35,97.2],
  [196.1,-180.43,111.9],[199.42,-182.84,142.2],[202.31,-195.08,-179.9],[202.2,-208.13,-179.5],[202.16,-212.48,-179.5],[202.09,-221.18,-179.5],
  [202.06,-225.53,-179.5],[202.02,-229.88,-179.6],[201.99,-234.23,-179.6],[201.96,-238.58,-179.6],[201.89,-247.28,-179.6],[201.83,-260.33,179.6],
  [201.86,-264.68,179.6],[201.83,-277.71,-176.2],[200.93,-281.84,-155.3],[186.17,-288.48,-97.0],[177.98,-299.07,83.4],[182.3,-298.55,82.8],
  [186.61,-297.99,82.6],[195.13,-297.62,104.8],[198.78,-299.64,132.1],[201.82,-311.56,180.0],[201.89,-320.27,179.4],[201.92,-328.96,180.0],
  [202.02,-342.01,179.9],[202.05,-346.36,179.5],[211.41,-383.65,150.4],[218.6,-394.56,146.4],[224.0,-401.4,137.2],[227.02,-404.54,136.2],
  [230.03,-407.68,136.2],[236.04,-413.98,136.5],[241.88,-420.34,146.6],[243.55,-424.25,163.3],[244.28,-428.47,173.8],[246.07,-445.78,173.9],
  [246.53,-450.11,173.8],[247.01,-454.43,173.8],[247.46,-458.75,174.1],[247.91,-463.08,174.1],[248.8,-471.74,174.1],[249.24,-476.06,174.1],
  [250.58,-489.04,175.3],[188.1,-563.04,82.3],[192.41,-562.46,82.3],[196.72,-561.88,82.3],[201.03,-561.3,82.3],[248.69,449.91,-167.9],
  [242.95,444.33,-117.8],[235.23,440.33,-116.4],[219.59,432.73,-115.2],[215.65,430.87,-115.2],[207.78,427.17,-115.0],[195.94,421.67,-114.9],
  [192.0,419.84,-114.9],[220.12,-558.55,80.5],[228.74,-557.41,82.5],[245.99,-555.18,82.9],[258.73,-567.0,174.0],[259.64,-575.65,174.0],
  [260.09,-579.98,174.0],[265.16,308.22,-116.2],[253.45,302.45,-116.2],[249.55,300.53,-116.3],[245.65,298.6,-116.3],[241.75,296.68,-116.3],
  [215.8,340.39,-21.2],[327.19,-222.1,111.3],[329.66,-228.88,-177.2],[328.19,-246.08,-159.0],[276.51,-264.97,-108.4],[230.75,-278.89,-105.5],
  [222.55,-278.1,-60.6],[217.78,-262.74,0.0],[217.78,-258.39,-0.2],[217.74,-254.04,-0.7],[217.68,-249.69,-0.7],[217.58,-236.64,0.0],
  [217.58,-232.29,0.0],[217.58,-227.94,0.0],[217.58,-223.59,0.0],[217.58,-214.89,0.0],[217.58,-197.49,0.0],[217.58,-188.79,0.0],
  [217.58,-184.44,0.0],[217.58,-180.09,0.0],[217.58,-175.74,0.0],[217.58,-162.69,0.1],[217.68,-145.29,0.0],[217.68,-136.59,0.0],
  [217.68,-127.89,0.0],[217.68,-123.54,0.0],[217.75,-110.49,0.6],[217.78,-106.14,0.1],[217.67,-101.77,-4.0],[217.68,-88.76,0.0],
  [215.38,-71.52,-12.0],[214.48,-67.27,-12.0],[211.75,-54.51,-12.0],[210.84,-50.25,-12.0],[204.3,-20.51,-12.2],[217.64,9.07,85.4],
  [226.31,9.65,87.6],[232.73,25.88,-90.4],[185.32,50.09,-16.7],[184.08,54.26,-16.5],[182.85,58.43,-16.5],[180.86,66.73,-15.8],
  [180.15,104.56,6.2],[188.17,124.17,44.4],[199.39,129.92,83.8],[203.73,130.2,84.4],[226.14,140.75,31.6],[229.67,148.74,22.9],
  [236.44,164.77,23.0],[239.84,172.78,23.0],[241.54,176.78,23.0],[243.24,180.79,23.0],[247.6,197.52,-5.0],[246.98,201.85,-9.6],
  [244.98,210.35,-17.5],[248.98,218.67,101.9],[253.15,217.52,104.8],[257.34,216.35,105.5],[261.53,215.19,105.5],[265.72,214.02,105.6],
  [278.05,209.92,112.5],[282.05,7.93,96.7],[295.01,6.41,96.7],[299.33,5.9,96.7],[312.27,4.3,98.1],[316.58,3.69,98.0],
  [325.18,2.42,98.6],[337.87,0.24,119.4],[342.0,-6.63,176.4],[341.22,-15.24,-173.2],[339.67,-28.2,-173.7],[338.42,-45.57,-176.1],
  [338.13,-49.91,-176.2],[336.4,-84.67,-177.8],[335.87,-97.71,-177.0],[335.63,-102.05,-176.8],[335.39,-106.39,-176.8],[334.59,-123.78,-177.4],
  [334.09,-132.46,-177.6],[333.94,-136.81,-178.0],[333.59,-145.5,-176.9],[333.33,-149.84,-176.5],[333.1,-154.18,-177.1],[332.65,-162.87,-176.8],
  [332.28,-171.57,-177.2],[332.07,-175.91,-177.2],[331.35,-188.94,-177.6],[330.55,-206.32,-177.3],[330.01,-210.53,-160.5],[269.58,-580.12,-5.8],
  [268.69,-571.47,-5.8],[268.25,-567.14,-5.9],[267.34,-558.49,-6.0],[266.89,-554.16,-6.0],[266.43,-549.83,-6.0],[264.69,-532.52,-6.0],
  [264.24,-528.2,-6.0],[263.79,-523.87,-6.0],[263.34,-519.55,-6.0],[262.89,-515.22,-6.0],[262.43,-510.89,-6.0],[260.59,-493.59,-6.1],
  [260.18,-489.26,-5.2],[259.73,-484.93,-5.8],[259.29,-480.61,-5.8],[256.64,-454.64,-5.7],[255.39,-441.65,-5.4],[271.6,-432.22,113.7],
  [275.58,-433.97,113.7],[283.55,-437.46,113.7],[287.53,-439.22,113.6],[291.53,-440.93,113.6],[308.27,-444.9,87.4],[312.57,-444.8,96.4],
  [316.48,-446.26,124.1],[319.66,-457.97,179.2],[320.25,-475.36,177.6],[321.09,-479.64,164.4],[323.44,-488.02,164.5],[327.13,-500.55,161.8],
  [328.6,-504.66,159.7],[331.69,-512.79,159.7],[373.78,200.29,-66.2],[369.79,202.03,-66.8],[298.0,233.28,-67.3],[274.45,244.26,-57.2],
  [259.15,252.49,-67.1],[255.14,254.19,-67.1],[251.14,255.88,-67.1],[243.13,259.27,-66.9],[239.13,260.98,-66.9],[241.69,285.38,50.8],
  [245.27,287.72,61.8],[256.98,293.46,63.9],[260.89,295.37,63.9],[272.61,301.11,63.9],[321.36,-396.61,-177.5],[320.96,-405.3,-177.2],
  [319.26,-413.7,-163.3],[308.42,-427.99,-92.5],[295.66,-426.48,-69.8],[287.65,-423.12,-66.7],[279.68,-419.64,-66.3],[271.71,-416.15,-66.6],
  [267.7,-414.45,-67.2],[263.72,-412.72,-65.6],[245.81,-400.63,-49.3],[242.52,-397.79,-48.4],[236.58,-391.51,-39.5],[226.8,-377.28,-27.8],
  [223.26,-369.44,-15.9],[222.07,-365.26,-15.9],[220.88,-361.07,-15.9],[218.64,-343.92,-3.4],[217.94,-330.9,-2.8],[217.58,-313.52,0.0],
  [217.58,-309.17,0.0],[217.58,-304.82,0.0],[220.56,-292.83,47.3],[236.74,-287.23,72.7],[240.9,-285.93,72.7],[253.27,-281.77,70.7],
  [257.42,-280.52,73.5],[261.59,-279.25,73.0],[269.91,-276.71,73.0],[274.07,-275.44,73.6],[278.25,-274.25,74.1],[323.97,-265.54,126.8],
  [327.47,-277.16,-177.4],[327.08,-285.85,-177.4],[325.87,-313.28,-177.7],[325.62,-317.61,-176.5],[324.75,-330.62,-175.1],[323.78,-343.64,-177.7],
  [323.43,-352.34,-177.7],[323.25,-356.68,-177.7],[319.23,-367.84,-115.3],[330.85,-545.86,-5.8],[335.8,-535.68,66.2],[549.01,471.58,-154.3],
  [540.72,456.31,-150.0],[538.55,452.54,-150.0],[536.36,448.79,-148.7],[529.1,437.97,-145.2],[524.14,430.82,-145.2],[514.02,416.67,-144.2],
  [509.01,409.56,-144.5],[506.48,406.02,-144.5],[493.89,388.3,-143.4],[486.31,377.66,-144.8],[483.8,374.11,-144.8],[481.29,370.56,-144.8],
  [478.78,367.0,-144.9],[476.29,363.44,-145.0],[468.81,352.74,-145.0],[461.31,342.06,-145.0],[456.35,334.91,-145.5],[453.76,331.47,-138.6],
  [450.84,328.25,-137.6],[447.81,325.17,-133.8],[444.56,322.31,-129.9],[437.45,317.45,-117.6],[429.62,313.66,-115.9],[425.71,311.76,-115.9],
  [410.46,303.34,-120.7],[399.64,296.01,-126.7],[392.76,290.67,-129.8],[386.08,285.09,-130.6],[382.83,282.19,-132.1],[379.6,279.28,-132.1],
  [352.04,-147.23,2.0],[352.84,-129.86,2.5],[353.03,-125.51,2.5],[353.22,-121.16,2.6],[353.86,-108.13,2.8],[354.07,-103.79,2.7],
  [390.71,-231.39,-114.5],[378.47,-235.75,-107.3],[374.32,-237.04,-107.3],[370.16,-238.34,-107.3],[361.78,-240.26,-95.9],[349.16,-227.58,2.0],
  [349.64,-214.54,2.2],[349.81,-210.2,2.2],[350.32,-197.16,2.2],[350.71,-188.47,3.8],[351.29,-179.79,3.8],[351.58,-175.45,3.9],
  [351.89,-171.12,4.1],[356.3,-56.44,3.5],[356.88,-47.76,3.8],[357.46,-39.08,3.8],[358.04,-30.4,3.8],[359.09,-21.8,8.7],
  [359.74,-17.5,8.7],[361.83,-9.22,27.9],[364.57,-6.07,52.4],[381.05,-6.13,103.9],[385.29,-7.17,101.8],[389.57,-7.95,100.4],
  [398.13,-9.52,100.4],[402.41,-10.3,100.4],[361.97,-526.71,-129.8],[395.5,283.68,49.9],[402.25,289.15,52.9],[409.26,294.26,56.2],
  [412.93,296.58,59.1],[416.67,298.79,58.6],[420.41,301.01,60.6],[424.2,303.12,61.9],[428.08,305.08,63.4],[431.98,307.0,64.0],
  [435.89,308.91,64.0],[439.77,310.88,61.7],[443.54,313.09,58.5],[447.16,315.54,51.5],[461.16,318.75,128.2],[468.41,313.92,117.4],
  [472.33,312.0,113.7],[488.31,305.29,120.4],[491.95,302.94,124.5],[495.44,300.4,129.5],[505.19,281.45,-136.9],[499.25,275.1,-136.9],
  [493.31,268.73,-137.1],[487.39,262.36,-137.1],[478.51,252.79,-137.2],[475.55,249.6,-137.2],[451.69,224.29,-135.0],[445.52,218.16,-134.7],
  [442.43,215.1,-134.7],[427.41,199.47,-124.6],[423.52,198.08,-94.5],[364.8,-379.22,-16.6],[363.55,-375.05,-16.6],[361.12,-366.7,-15.9],
  [359.92,-362.52,-16.3],[357.46,-354.17,-16.4],[351.72,-348.78,-86.3],[343.51,-334.21,3.3],[344.23,-321.18,2.9],[344.66,-312.49,2.8],
  [345.31,-299.46,2.9],[345.53,-295.11,2.9],[346.2,-282.08,3.1],[346.43,-277.74,3.1],[348.47,-256.54,34.6],[363.61,-249.2,72.3],
  [371.92,-246.62,73.0],[380.23,-244.08,74.3],[384.44,-243.13,80.2],[428.72,-325.49,153.8],[380.78,-433.33,-16.4],[379.54,-429.16,-16.6],
  [377.08,-420.82,-16.1],[375.87,-416.64,-16.1],[374.66,-412.46,-16.6],[372.14,-404.13,-16.8],[398.04,-491.38,-16.5],[395.57,-483.04,-16.5],
  [393.1,-474.7,-16.5],[391.86,-470.52,-16.5],[386.93,-453.84,-16.5],[385.69,-449.67,-17.2],[508.16,-184.79,-110.9],[504.09,-186.34,-111.1],
  [495.99,-189.51,-111.4],[491.94,-191.09,-111.4],[487.88,-192.68,-111.4],[479.78,-195.85,-111.3],[471.67,-198.99,-111.2],[459.5,-203.71,-111.2],
  [447.34,-208.42,-111.0],[443.28,-209.99,-111.0],[439.22,-211.55,-111.0],[423.01,-217.88,-111.4],[424.58,-15.8,101.7],[428.84,-16.68,101.6],
  [450.15,-21.02,101.0],[454.42,-21.85,101.1],[408.23,1.55,-79.6],[403.95,2.34,-79.6],[399.67,3.12,-79.6],[391.11,4.69,-79.6],
  [382.55,6.24,-80.0],[374.77,28.71,20.7],[376.31,32.78,20.7],[380.88,45.0,20.8],[401.16,92.49,22.0],[402.79,96.52,21.7],
  [404.37,100.58,21.1],[405.93,104.63,21.2],[564.86,-30.37,-74.8],[560.67,-29.22,-74.1],[556.47,-28.05,-75.8],[552.22,-27.11,-77.4],
  [539.44,-24.44,-78.5],[526.64,-21.88,-78.3],[509.58,-18.49,-78.8],[488.26,-14.19,-78.8],[483.99,-13.37,-79.0],[475.46,-11.64,-78.9],
  [466.94,-9.9,-78.3],[458.4,-8.24,-79.2],[441.34,-4.81,-78.9],[437.08,-3.96,-78.0],[471.39,-412.12,153.2],[469.15,-395.79,-26.4],
  [527.68,-293.39,144.3],[530.25,-296.9,143.8],[540.44,-311.0,144.4],[542.98,-314.53,144.0],[545.54,-318.05,144.0],[548.1,-321.57,144.0],
  [558.33,-335.64,144.0],[563.45,-342.68,144.0],[568.55,-349.72,144.1],[571.11,-353.24,144.1],[573.66,-356.76,144.1],[578.79,-363.79,143.8],
  [583.92,-370.82,143.8],[501.27,-30.99,101.4],[518.33,-34.43,101.4],[481.29,325.01,-151.3],[463.04,332.28,31.4],[465.49,335.85,34.5],
  [467.95,339.44,34.9],[473.01,346.51,35.6],[475.54,350.05,34.8],[480.48,357.21,35.1],[485.48,364.33,35.0],[490.47,371.46,35.0],
  [492.97,375.02,35.0],[498.0,382.12,35.7],[500.54,385.65,35.5],[503.04,389.21,35.1],[508.06,396.31,35.3],[510.58,399.86,35.3],
  [513.1,403.41,35.0],[515.57,406.99,34.5],[521.83,410.73,109.7],[528.38,405.86,146.5],[533.19,398.6,146.5],[542.79,384.1,146.5],
  [561.36,357.91,143.6],[563.94,354.41,143.7],[566.51,350.9,143.7],[569.08,347.39,143.6],[561.56,336.11,-126.5],[554.6,330.88,-127.6],
  [551.15,328.23,-127.6],[544.41,322.7,-133.4],[541.31,319.63,-136.5],[535.28,313.36,-137.2],[532.32,310.18,-136.5],[523.31,300.73,-136.4],
  [490.18,312.97,-64.2],[414.05,124.17,13.3],[415.48,128.21,24.0],[418.93,136.21,21.4],[422.21,144.23,27.2],[428.37,149.61,69.7],
  [432.47,149.75,98.2],[449.7,147.36,98.1],[454.01,146.72,97.6],[458.33,146.21,96.7],[505.69,139.82,106.0],[517.34,134.31,125.2],
  [520.87,131.77,126.3],[529.75,122.47,146.8],[531.92,118.77,157.3],[561.26,-155.71,-126.0],[557.74,-158.27,-126.0],[547.19,-165.94,-126.0],
  [539.85,-170.51,-118.3],[536.02,-172.57,-118.3],[528.18,-174.54,-72.0],[511.4,176.14,-85.0],[507.09,176.58,-82.9],[502.77,177.12,-82.9],
  [498.45,177.66,-82.9],[476.87,180.35,-82.9],[472.55,180.89,-82.9],[457.18,186.23,-28.2],[460.6,204.68,32.4],[475.66,220.17,46.8],
  [481.99,226.13,46.8],[485.16,229.11,46.8],[488.33,232.09,46.8],[497.84,241.03,46.8],[501.0,244.01,46.8],[513.67,255.95,46.7],
  [516.83,258.93,46.7],[549.93,176.04,-89.0],[536.92,176.76,-86.3],[528.74,-280.85,-111.7],[524.7,-282.46,-111.7],[402.56,-238.12,68.3],
  [430.85,-226.86,68.2],[434.89,-225.25,68.2],[447.0,-220.4,68.2],[451.04,-218.79,68.3],[455.08,-217.18,68.3],[463.17,-213.96,68.3],
  [467.21,-212.35,68.3],[471.25,-210.74,68.3],[487.41,-204.3,68.3],[503.58,-197.87,68.3],[515.7,-193.04,68.3],[519.75,-191.43,68.3],
  [527.83,-188.34,75.5],[531.77,-188.75,118.1],[536.27,276.3,46.1],[539.41,279.32,46.1],[548.82,288.36,46.1],[551.95,291.38,46.1],
  [555.09,294.39,46.1],[550.42,-174.93,59.9],[554.16,-172.69,57.9],[565.02,-165.43,52.5],[571.92,-160.13,52.5],[575.37,-157.48,52.5],
  [578.82,-154.84,52.5],[582.27,-152.21,56.2],[553.15,384.72,-33.8],[548.31,391.96,-33.8],[543.48,399.19,-33.8],[541.03,402.79,-34.4],
  [538.58,406.38,-34.4],[533.67,413.56,-34.1],[529.19,420.88,-16.7],[529.2,424.97,15.3],[533.57,432.32,34.2],[535.99,435.94,33.6],
  [540.8,443.19,33.6],[545.63,450.43,32.3],[551.96,461.86,27.6],[553.86,465.79,25.2],[555.71,469.73,25.2],[557.57,473.66,25.5],
  [580.16,174.47,-86.8],[575.81,174.71,-86.8],[556.08,85.78,144.9],[561.08,78.66,144.9],[563.58,75.1,144.9],[571.25,64.53,143.7],
  [573.82,61.03,143.7],[576.4,57.52,143.7],[578.98,54.02,143.7],[570.78,308.82,47.4],[580.39,317.65,47.4],[583.59,320.6,47.4],
  [582.65,-356.47,-36.4],[582.56,82.19,-37.1],[577.31,89.12,-37.1],[572.06,96.06,-37.1],[566.85,103.03,-36.6],[570.96,114.01,55.4],
  [574.22,116.97,41.7],[580.51,351.03,-73.0],[571.19,359.55,-41.4],[568.4,362.86,-37.5],[565.79,366.33,-37.0],[13.24,363.6,23.0],
  [18.34,375.61,23.0],[21.75,383.61,23.0],[26.84,395.63,22.7],[28.52,399.64,22.8],[30.21,403.65,23.0],[35.3,415.67,23.0],
  [37.0,419.67,22.9],[128.83,385.44,135.7],[131.84,382.31,136.1],[181.22,283.42,-67.3],[157.94,295.13,-64.0],[145.86,300.11,-67.7],
  [133.76,305.01,-68.0],[125.67,308.21,-68.6],[109.47,314.56,-68.7],[101.36,317.71,-68.8],[97.3,319.28,-68.8],[64.91,332.0,-68.2],
  [60.87,333.62,-68.2],[52.79,336.83,-68.4],[48.74,338.43,-68.4],[28.56,346.55,-68.6],[24.52,348.15,-68.2],[16.46,351.38,-65.2],
  [339.2,-421.92,0.7],[339.61,-408.89,2.8],[339.81,-404.54,2.7],[340.25,-395.85,2.9],[340.46,-391.51,2.6],[340.99,-382.84,6.3],
  [342.05,-369.83,3.0],[342.27,-365.48,2.7],[354.15,-367.07,161.7],[355.38,-371.23,163.8],[357.81,-379.58,163.8],[360.3,-387.92,163.1],
  [362.79,-396.26,163.6],[364.02,-400.43,163.6],[365.25,-404.6,163.6],[366.48,-408.77,163.6],[367.71,-412.95,163.6],[368.95,-417.12,163.5],
  [370.18,-421.29,163.5],[371.42,-425.46,163.5],[372.66,-429.63,163.5],[373.9,-433.8,163.5],[375.13,-437.97,163.5],[376.38,-442.14,163.3],
  [377.63,-446.3,163.3],[378.85,-450.47,163.8],[380.1,-454.64,163.4],[382.57,-462.98,163.5],[383.81,-467.15,163.5],[385.03,-471.33,163.6],
  [391.21,-492.18,163.3],[392.45,-496.34,165.4],[388.7,-502.23,-108.3],[376.31,-506.34,-108.4],[372.18,-507.71,-108.4],[368.05,-509.09,-108.4],
  [349.78,-500.78,-16.1],[348.58,-496.6,-15.2],[346.5,-488.16,-13.5],[343.0,-471.14,-10.2],[341.66,-462.55,-7.6],[340.68,-453.92,-5.6],
  [340.35,-449.59,-4.1],[339.37,-436.59,-3.3],[339.19,-432.25,-1.8],[-683.47,176.76,34.0],[-680.68,179.89,54.3],[-668.61,179.93,108.7],
  [-652.38,173.68,111.7],[-636.58,166.52,119.0],[-625.17,160.18,119.3],[-621.38,158.04,119.4],[-613.81,153.77,119.4],[-658.45,255.64,19.1],
  [-656.83,259.66,22.3],[-653.43,267.66,22.2],[-643.66,291.85,22.5],[-642.0,295.87,22.5],[-633.68,315.97,22.2],[-632.03,319.99,22.2],
  [-623.7,340.08,22.6],[-620.41,348.14,22.2],[-618.76,352.16,22.2],[-615.47,360.22,22.3],[-613.82,364.24,22.4],[-612.15,368.26,22.4],
  [-610.49,372.28,22.2],[-605.63,384.39,22.6],[-603.96,388.39,23.1],[-600.4,396.33,24.2],[-644.89,180.98,-67.8],[-648.95,182.56,-68.7],
  [-653.0,184.14,-68.7],[-665.19,188.81,-70.3],[-671.92,193.42,-26.7],[-672.82,197.43,2.1],[-668.81,209.66,21.5],[-665.5,217.7,21.8],
  [-663.89,221.74,22.0],[-660.72,238.79,4.5],[-660.42,243.13,3.1],[-586.75,149.41,-60.4],[-590.53,151.55,-60.4],[-601.9,157.96,-60.5],
  [-613.25,164.4,-60.4],[-617.03,166.54,-60.4],[-620.82,168.69,-60.7],[-624.63,170.79,-61.2],[-590.95,140.7,119.1],[-584.48,426.44,31.5],
  [-555.4,474.94,31.1],[-544.53,489.11,-8.1],[-530.67,515.39,31.8],[-512.12,545.29,34.1],[-501.81,552.86,60.7],[-497.92,554.78,64.1],
  [-494.02,556.68,65.6],[-485.96,559.93,68.2],[-469.48,565.07,82.4],[-448.22,564.86,108.0],[-444.25,563.27,118.8],[-435.74,553.85,144.6],
  [-428.17,543.22,144.0],[-422.99,536.23,143.5],[-417.82,529.23,143.5],[-415.23,525.73,143.5],[-402.12,506.17,147.5],[-399.78,502.5,147.5],
  [-395.1,495.17,147.5],[-412.91,592.33,-41.7],[-415.8,595.57,-41.7],[-421.57,602.09,-41.9],[-424.6,605.22,-44.7],[-440.22,620.38,-47.4],
  [-448.56,630.08,-28.6],[-442.03,648.2,42.6],[-439.09,651.4,42.6],[-436.14,654.61,42.6],[-427.31,664.21,42.6],[-421.42,670.62,42.7],
  [-409.57,683.35,43.0],[-406.6,686.53,43.1],[-403.63,689.71,43.1],[-400.66,692.88,43.2],[-394.71,699.23,43.2],[-391.73,702.4,43.2],
  [-341.89,485.91,-30.4],[-344.09,489.67,-30.4],[-348.48,497.17,-30.4],[-350.7,500.92,-30.9],[-353.03,504.6,-33.2],[-357.79,511.89,-33.7],
  [-371.14,534.29,-32.4],[-375.8,541.63,-32.3],[-383.09,552.47,-34.6],[-385.56,556.05,-34.7],[-390.52,563.2,-34.7],[-376.37,719.4,41.9],
  [-373.46,722.64,41.9],[-370.56,725.88,41.9],[-364.75,732.35,41.9],[-361.85,735.59,41.9],[-358.95,738.83,41.9],[31.84,-584.58,120.6],
  [39.23,-589.17,121.9],[42.92,-591.47,121.9],[49.88,-596.6,131.1],[52.96,-599.64,134.8],[59.13,-605.78,134.8],[62.21,-608.85,134.8],
  [68.38,-614.98,135.3],[71.37,-618.12,136.9],[80.28,-627.67,137.1],[102.6,-651.86,137.4],[120.04,-671.28,138.9],[125.65,-677.91,141.3],
  [133.85,-688.06,140.7],[102.99,-632.53,-42.3],[100.07,-629.31,-42.3],[97.14,-626.09,-42.3],[101.32,-609.61,42.3],[139.45,-672.61,-48.0],
  [136.58,-669.39,-41.7],[133.68,-666.14,-41.7],[122.1,-653.15,-41.7],[260.55,-584.44,174.4],[262.23,-601.76,174.3],[265.6,-621.05,167.4],
  [266.56,-625.29,167.4],[268.45,-633.78,167.6],[269.38,-638.03,167.6],[270.35,-642.27,167.4],[272.26,-650.76,167.4],[274.23,-659.24,166.1],
  [276.22,-667.7,167.3],[277.18,-671.94,167.3],[280.04,-684.67,167.3],[281.0,-688.92,167.0],[281.99,-693.16,166.9],[284.45,-710.32,173.8],
  [285.94,-723.29,173.4],[287.41,-736.25,173.7],[288.87,-749.22,173.4],[289.87,-757.87,173.5],[290.36,-762.19,173.5],[290.85,-766.51,173.6],
  [298.88,-753.49,-6.3],[297.44,-740.52,-6.5],[296.45,-731.87,-6.5],[295.46,-723.23,-6.8],[294.94,-718.91,-6.6],[294.47,-714.59,-6.2],
  [293.52,-705.94,-6.2],[293.05,-701.61,-6.2],[292.11,-692.96,-6.2],[291.02,-684.32,-8.7],[290.33,-680.02,-9.3],[288.22,-667.15,-9.3],
  [287.52,-662.86,-8.9],[285.53,-649.96,-9.4],[284.82,-645.66,-9.4],[282.71,-632.78,-11.0],[277.84,-616.05,-19.8],[276.46,-611.93,-18.1],
  [275.04,-607.81,-19.7],[272.22,-599.6,-16.3],[271.19,-595.41,-10.4],[270.26,-586.79,-5.5],[630.76,636.05,-143.1],[628.17,632.54,-145.9],
  [623.54,625.16,-148.2],[621.24,621.46,-149.2],[617.08,613.81,-151.7],[613.06,606.09,-152.8],[611.07,602.22,-152.8],[609.14,598.31,-154.5],
  [605.39,590.46,-154.5],[603.52,586.54,-154.5],[601.64,582.61,-154.5],[599.78,578.68,-154.6],[592.31,562.96,-154.6],[588.56,555.11,-154.5],
  [586.69,551.19,-154.5],[582.93,543.34,-154.3],[579.17,535.49,-154.7],[577.31,531.56,-154.8],[575.46,527.63,-154.8],[571.75,519.76,-154.8],
  [569.89,515.82,-154.7],[566.15,507.97,-154.3],[564.26,504.05,-154.3],[560.49,496.21,-154.5],[585.81,-373.4,143.8],[588.38,-376.91,143.8],
  [560.68,480.13,25.6],[562.56,484.06,25.6],[564.48,487.95,26.5],[568.23,495.81,25.4],[570.1,499.74,25.4],[573.83,507.6,25.3],
  [575.69,511.53,25.1],[577.51,515.48,24.8],[581.18,523.37,25.0],[583.02,527.31,25.0],[584.88,531.24,25.5],[586.75,535.17,25.5],
  [592.38,546.94,25.4],[594.24,550.87,25.4],[596.11,554.8,25.4],[597.97,558.73,25.4],[599.84,562.66,25.4],[601.7,566.59,25.4],
  [603.57,570.52,25.4],[605.43,574.45,25.4],[607.3,578.38,25.4],[609.16,582.31,25.4],[612.9,590.17,25.1],[614.72,594.12,26.0],
  [616.71,597.98,27.2],[618.69,601.85,27.2],[620.69,605.71,27.7],[629.08,620.92,31.9],[631.41,624.54,34.0],[633.81,628.15,34.6],
  [679.74,169.26,-87.5],[675.4,169.49,-86.9],[671.05,169.72,-86.9],[662.36,170.17,-87.4],[644.99,170.98,-86.6],[640.64,171.24,-86.7],
  [627.61,171.96,-86.9],[623.27,172.2,-86.9],[618.93,172.44,-86.6],[601.55,173.32,-87.3],[584.17,174.24,-86.8],[584.24,46.87,143.7],
  [591.97,36.36,143.7],[597.11,29.35,145.9],[598.9,334.27,64.0],[618.37,378.92,-129.7],[608.31,370.61,-129.5],[601.6,365.08,-129.5],
  [598.24,362.31,-129.5],[594.88,359.55,-129.6],[588.18,353.99,-131.5],[584.84,351.3,-121.9],[619.72,-112.23,-126.1],[598.64,-127.62,-126.2],
  [588.12,-135.34,-126.3],[584.62,-137.92,-126.3],[596.05,-374.67,-36.4],[593.47,-371.17,-36.4],[588.32,-364.16,-36.4],[585.74,-360.66,-36.4],
  [610.12,12.51,142.0],[612.65,8.99,143.9],[617.76,1.95,144.5],[620.31,-1.58,143.7],[622.88,-5.08,143.7],[633.15,-19.13,143.7],
  [635.72,-22.63,144.5],[627.02,-47.08,-78.4],[614.43,-43.7,-74.9],[601.84,-40.27,-74.5],[596.72,-141.7,52.9],[600.19,-139.08,52.9],
  [610.61,-131.21,52.9],[621.01,-123.33,52.8],[604.66,707.11,149.7],[609.05,699.6,149.9],[613.41,692.07,149.9],[615.59,688.31,150.0],
  [617.76,684.54,150.1],[622.06,676.98,150.7],[624.19,673.18,150.7],[626.32,669.39,150.7],[628.45,665.6,150.7],[630.58,661.81,150.5],
  [637.03,650.46,150.4],[639.18,646.68,150.4],[641.33,642.9,150.4],[643.49,639.12,150.1],[649.99,627.81,150.1],[660.83,608.95,150.1],
  [672.81,610.27,-29.6],[670.65,614.05,-30.1],[664.1,625.34,-30.1],[661.91,629.1,-30.0],[646.81,655.54,-29.8],[644.65,659.31,-29.7],
  [642.49,663.09,-29.7],[638.2,670.65,-29.5],[636.05,674.44,-29.5],[629.6,685.79,-30.0],[627.43,689.55,-30.0],[625.25,693.32,-30.0],
  [618.73,704.62,-30.0],[612.32,420.63,46.4],[615.47,423.63,46.4],[621.77,429.63,46.4],[603.53,54.47,-37.1],[593.03,68.35,-37.1],
  [587.78,75.28,-37.1],[586.43,130.4,92.6],[590.77,130.2,92.6],[599.46,129.8,92.6],[603.81,129.59,92.6],[608.15,129.39,92.6],
  [625.53,128.59,92.6],[638.57,127.99,92.7],[642.91,127.74,93.1],[651.6,127.33,92.7],[655.95,127.13,92.7],[660.29,126.93,92.7],
  [668.98,126.52,92.7],[677.67,126.11,92.7],[690.7,125.47,94.6],[613.63,347.71,46.1],[616.77,350.72,46.1],[623.04,356.75,46.1],
  [620.47,-258.83,125.0],[623.88,-261.5,128.1],[627.3,-264.19,128.1],[637.34,-272.51,130.3],[640.67,-275.31,129.7],[647.48,-280.74,128.3],
  [694.25,-40.72,-136.7],[691.0,-43.41,-119.4],[687.0,-44.68,-96.0],[682.81,-44.26,-73.0],[673.51,-35.62,-39.9],[665.17,-25.58,-39.3],
  [648.66,-5.37,-39.2],[643.34,1.49,-36.7],[640.74,4.98,-36.7],[638.14,8.47,-36.7],[632.94,15.45,-36.7],[627.74,22.42,-36.7],
  [622.55,29.4,-36.6],[619.97,32.9,-36.4],[617.37,36.38,-34.2],[652.16,-276.35,-49.7],[648.85,-273.54,-49.7],[645.53,-270.73,-49.7],
  [642.21,-267.91,-49.7],[638.89,-265.1,-50.1],[635.55,-262.31,-50.5],[632.12,-259.62,-52.4],[628.78,-256.88,-47.9],[625.63,-253.93,-39.5],
  [712.96,484.36,147.6],[714.53,480.45,167.1],[703.13,463.15,-139.5],[691.79,449.96,-139.3],[680.45,436.77,-139.3],[674.73,430.24,-135.4],
  [671.61,427.21,-134.3],[668.5,424.17,-134.4],[662.22,418.17,-132.5],[659.01,415.23,-132.5],[655.81,412.29,-132.5],[652.6,409.34,-132.5],
  [643.08,400.42,-133.6],[630.37,688.19,150.9],[587.75,-50.23,105.8],[591.94,-51.42,105.8],[604.5,-54.96,105.8],[612.87,-57.33,105.8],
  [621.24,-59.69,105.8],[629.62,-62.06,105.8],[642.18,-65.6,105.5],[646.37,-66.76,105.5],[654.75,-69.1,105.8],[658.35,-84.56,-128.8],
  [654.82,-87.08,-125.5],[647.74,-92.13,-125.5],[644.2,-94.66,-125.5],[640.66,-97.18,-125.4],[650.12,382.29,46.3],[653.26,385.3,46.3],
  [656.41,388.3,46.3],[668.98,400.33,46.3],[642.09,638.53,-24.9],[640.27,642.49,-26.7],[645.03,-353.67,51.5],[648.43,-350.96,51.5],
  [651.84,-348.25,51.5],[658.65,-342.84,51.5],[665.46,-337.43,51.5],[668.87,-334.72,51.5],[672.27,-332.01,51.5],[675.68,-329.31,51.5],
  [679.13,-326.69,54.8],[686.24,-321.67,54.8],[641.69,-109.97,4.7],[650.71,-101.66,53.7],[661.23,-93.94,53.7],[675.35,-84.15,75.3],
  [679.54,-83.76,95.6],[690.41,-90.16,127.6],[693.79,-92.88,129.0],[697.17,-95.62,129.0],[710.69,-106.57,129.0],[717.45,-112.05,129.0],
  [724.21,-117.52,129.0],[730.98,-123.0,129.0],[734.36,-125.73,129.0],[648.44,656.76,150.0],[656.54,655.68,35.9],[659.09,659.2,35.9],
  [661.64,662.72,35.9],[664.19,666.25,35.9],[666.74,669.77,36.0],[669.3,673.29,36.0],[690.4,555.34,153.1],[692.37,551.46,153.1],
  [694.35,547.58,152.9],[700.33,535.98,152.7],[706.46,524.47,152.3],[691.27,422.33,41.5],[694.15,425.59,41.5],[697.03,428.85,41.5],
  [708.55,441.89,41.5],[766.3,166.08,-99.9],[757.67,166.19,-88.0],[748.98,166.5,-88.0],[744.63,166.66,-88.0],[740.28,166.81,-88.0],
  [731.59,167.12,-87.9],[722.9,167.57,-86.8],[714.22,168.05,-86.8],[705.53,168.51,-87.1],[718.19,525.12,-27.4],[712.07,536.64,-27.6],
  [710.06,540.5,-27.6],[704.03,552.07,-27.5],[702.02,555.93,-27.5],[700.02,559.79,-27.5],[722.21,123.67,92.6],[730.9,123.26,93.3],
  [735.24,122.99,93.5],[743.93,122.48,93.1],[760.93,110.38,-174.3],[760.49,106.05,-174.0],[759.1,93.08,-173.8],[758.62,88.76,-173.6],
  [757.65,80.11,-173.6],[756.68,71.46,-173.6],[756.2,67.14,-173.5],[754.73,54.17,-173.5],[747.79,27.09,-156.5],[744.17,19.2,-152.9],
  [742.11,15.38,-150.3],[739.82,11.7,-147.0],[723.18,-8.28,-137.6],[729.96,840.7,-144.9],[727.45,837.14,-144.9],[722.45,830.03,-144.9],
  [722.96,459.52,50.3],[730.81,462.12,92.9],[740.46,454.95,153.4],[746.48,443.36,152.5],[750.24,435.53,154.7],[748.82,-101.28,-50.8],
  [742.08,-95.78,-50.8],[728.6,-84.78,-50.8],[721.86,-79.28,-50.8],[718.49,-76.53,-50.8],[715.12,-73.78,-50.8],[701.59,-62.86,-49.7],
  [698.94,-59.59,-28.9],[698.67,-51.53,21.7],[706.65,-41.45,41.7],[709.54,-38.2,41.7],[712.43,-34.95,41.7],[718.22,-28.45,41.7],
  [737.96,-7.73,41.6],[740.84,-4.47,41.6],[743.63,-1.11,36.8],[746.28,2.33,38.3],[748.99,5.73,39.3],[755.55,8.56,119.2],
  [780.92,370.59,154.6],[784.65,362.73,154.6],[788.37,354.87,154.6],[794.08,343.14,154.7],[801.5,327.4,154.3],[805.29,319.57,154.2],
  [807.1,315.63,158.1],[806.74,307.6,-148.6],[796.89,299.33,-126.4],[793.38,296.75,-126.3],[786.37,291.6,-126.3],[782.86,289.03,-126.4],
  [779.36,286.45,-126.4],[775.86,283.87,-126.4],[768.87,278.69,-126.0],[758.42,278.02,-126.3],[754.91,275.44,-126.3],[753.14,-140.47,129.1],
  [756.51,-143.22,129.1],[763.26,-148.71,129.1],[766.64,-151.45,129.2],[773.41,-156.92,128.4],[776.82,-159.62,128.4],[787.05,-167.72,128.7],
  [790.42,-170.46,129.2],[793.79,-173.21,129.2],[803.96,-181.39,128.7],[702.05,720.04,37.0],[707.29,726.99,37.0],[715.44,737.18,38.0],
  [718.1,740.6,39.9],[723.79,747.18,40.6],[726.62,750.48,40.5],[735.14,760.35,41.6],[743.54,770.38,35.4],[747.44,464.24,-24.0],
  [742.23,476.12,-11.4],[744.4,483.99,39.5],[747.34,487.18,41.2],[755.82,497.12,38.1],[758.53,500.52,39.0],[761.27,503.9,38.6],
  [763.91,507.37,36.6],[769.07,514.37,36.2],[771.65,517.87,36.5],[774.24,521.37,36.5],[776.83,524.86,36.5],[779.42,528.35,37.1],
  [784.7,535.27,37.3],[787.33,538.73,37.3],[795.29,549.07,37.8],[805.98,562.78,39.7],[808.83,566.04,44.1],[811.9,569.11,45.3],
  [821.53,577.89,48.8],[824.79,580.76,48.7],[844.41,597.92,55.0],[760.18,413.38,145.8],[762.14,409.55,154.1],[765.96,401.73,153.8],
  [769.8,393.92,153.7],[771.73,390.03,153.7],[761.49,434.98,-26.2],[759.58,438.88,-25.4],[754.08,450.72,-25.9],[767.99,247.1,146.7],
  [775.31,236.29,145.6],[778.71,224.66,-174.3],[778.28,220.33,-174.3],[777.39,211.68,-173.2],[776.86,207.37,-173.2],[775.51,194.38,-174.1],
  [774.59,185.73,-173.9],[756.98,22.37,9.4],[761.25,34.64,15.5],[765.43,55.98,6.0],[765.9,60.3,6.5],[766.86,68.95,5.9],
  [767.31,73.28,5.9],[768.43,86.28,5.5],[769.31,94.93,6.8],[770.94,107.88,7.4],[774.22,119.96,41.6],[777.44,122.74,57.8],
  [781.33,124.34,77.3],[798.6,123.93,93.4],[811.24,121.91,92.7],[823.97,122.68,93.2],[832.65,122.19,93.2],[837.0,121.95,93.0],
  [845.68,121.49,93.6],[850.02,121.22,93.6],[862.72,119.28,93.5],[871.18,120.03,93.3],[879.87,119.53,93.3],[888.55,119.02,93.4],
  [897.14,118.3,106.0],[906.17,109.74,154.1],[907.93,105.78,156.6],[807.73,-147.74,-51.2],[804.34,-145.01,-51.2],[800.95,-142.29,-51.1],
  [794.19,-136.82,-51.0],[790.81,-134.08,-51.0],[787.43,-131.34,-51.0],[780.68,-125.84,-51.0],[773.93,-120.36,-50.9],[806.95,340.31,-25.4],
  [797.58,359.94,-25.7],[788.14,379.53,-25.4],[786.27,383.46,-25.8],[784.34,387.36,-26.1],[782.41,391.26,-27.0],[780.5,395.16,-25.6],
  [776.75,403.01,-25.4],[774.88,406.94,-25.4],[769.27,418.73,-25.9],[852.18,220.79,154.3],[857.84,209.03,154.3],[859.72,205.11,154.3],
  [867.34,189.47,153.7],[871.18,181.66,154.3],[874.35,173.65,166.1],[869.32,159.26,-111.9],[852.58,161.12,-86.7],[835.21,162.11,-86.7],
  [830.87,162.37,-86.7],[822.15,162.08,-95.6],[817.86,161.9,-86.8],[804.88,163.15,-84.5],[800.55,163.57,-84.5],[791.9,164.4,-81.8],
  [784.19,180.91,6.9],[784.71,185.23,6.9],[786.07,198.22,5.7],[788.95,229.39,5.3],[783.49,240.96,-34.2],[781.05,244.56,-34.2],
  [778.62,248.17,-34.4],[771.43,259.05,-33.4],[769.32,262.74,-18.5],[777.31,276.13,53.1],[780.79,278.74,53.1],[784.27,281.35,53.3],
  [787.77,283.93,53.6],[794.78,289.09,53.6],[798.28,291.67,53.6],[805.26,296.85,55.3],[809.04,298.57,82.3],[813.14,298.04,113.2],
  [824.25,280.07,154.2],[828.0,272.23,154.6],[833.67,260.47,154.6],[835.53,256.55,155.0],[839.28,248.7,154.6],[825.68,301.16,-25.1],
  [823.83,305.1,-25.2],[820.1,312.96,-25.5],[889.94,-187.29,-145.8],[887.49,-190.89,-145.8],[885.0,-194.43,-143.2],[878.12,-199.01,-102.2],
  [862.97,-192.48,-51.2],[856.28,-186.93,-50.3],[846.18,-178.66,-51.2],[842.79,-175.93,-51.1],[839.41,-173.19,-50.9],[838.62,-209.27,129.2],
  [845.38,-214.75,129.0],[855.52,-222.97,127.1],[865.95,-230.82,126.7],[869.45,-233.41,126.5],[872.95,-235.99,126.5],[876.44,-238.58,127.3],
  [914.72,-267.29,126.1],[918.24,-269.84,127.1],[925.21,-275.05,126.7],[932.19,-280.25,126.7],[939.27,-285.31,125.2],[946.38,-290.32,125.5],
  [953.35,-295.52,126.9],[956.82,-298.14,126.9],[960.3,-300.75,126.9],[967.25,-305.98,126.9],[970.73,-308.59,126.9],[974.21,-311.21,126.9],
  [988.11,-321.67,126.9],[998.54,-329.51,126.9],[1002.02,-332.12,126.9],[1019.4,-345.19,126.9],[841.82,267.57,-24.5],[839.93,271.5,-26.3],
  [838.01,275.4,-26.4],[834.18,283.21,-25.6],[858.59,231.21,-26.0],[856.7,235.12,-25.8],[852.9,242.95,-26.0],[861.75,606.15,-13.8],
  [989.8,145.21,-82.5],[981.17,146.35,-82.5],[976.86,146.91,-82.5],[972.53,147.41,-84.4],[968.2,147.83,-84.1],[950.93,149.84,-82.5],
  [946.61,150.39,-82.9],[942.29,150.93,-83.3],[937.97,151.42,-83.6],[929.32,152.39,-83.4],[925.0,152.9,-83.1],[920.69,153.43,-83.0],
  [916.37,153.96,-83.1],[912.05,154.47,-83.5],[903.42,155.52,-81.6],[899.25,156.41,-69.1],[888.64,169.27,-26.0],[882.94,181.01,-26.0],
  [881.04,184.92,-25.9],[875.31,196.64,-24.4],[899.78,-191.15,34.1],[909.5,-176.72,34.0],[911.93,-173.11,33.6],[914.33,-169.48,33.1],
  [920.65,-158.03,26.2],[925.63,-145.94,17.0],[930.62,-129.27,16.6],[931.88,-125.11,17.1],[935.59,-112.6,16.4],[936.84,-108.44,16.8],
  [938.1,-104.28,16.8],[940.64,-95.95,17.0],[949.89,-62.39,9.4],[950.49,-58.07,7.2],[951.0,-53.75,5.8],[951.22,-40.68,-2.5],
  [951.0,-36.32,-3.8],[950.08,-18.96,-3.4],[949.39,-5.93,-2.6],[948.91,2.76,-3.5],[948.67,7.1,-2.8],[947.97,20.14,-3.9],
  [947.12,28.81,-7.9],[946.34,33.11,-11.3],[943.23,45.8,-16.6],[940.31,54.01,-21.1],[938.73,58.06,-21.3],[935.61,66.18,-20.7],
  [934.08,70.25,-20.7],[934.09,-82.13,-163.4],[930.28,-94.61,-163.1],[929.02,-98.77,-163.1],[925.25,-111.27,-163.1],[923.97,-115.42,-162.4],
  [922.64,-119.57,-163.2],[921.39,-123.74,-163.2],[918.86,-132.06,-163.5],[917.6,-136.22,-162.4],[913.53,-148.59,-158.6],[921.67,75.77,159.5],
  [923.19,71.7,159.5],[924.71,67.62,159.5],[926.23,63.55,159.5],[927.75,59.47,159.5],[932.31,47.25,160.1],[933.65,43.12,163.0],
  [936.08,34.78,165.7],[936.99,30.55,169.4],[937.8,26.28,169.1],[938.63,22.01,169.1],[939.7,9.05,176.0],[940.0,4.71,176.6],
  [940.34,-3.97,178.2],[940.76,-12.67,176.9],[941.19,-21.36,177.3],[941.39,-25.7,177.3],[941.6,-30.05,177.2],[941.81,-34.39,178.4],
  [941.82,-38.73,180.0],[941.72,-47.39,-174.3],[922.23,-114.69,17.7],[925.31,93.71,-25.3],[941.18,113.13,96.9],[945.5,112.6,96.9],
  [949.82,112.08,96.9],[954.14,111.56,96.6],[962.78,110.57,96.6],[967.1,110.07,96.6],[971.42,109.57,96.6],[975.74,109.07,96.6],
  [980.07,108.57,96.6],[988.7,107.55,96.8],[-470.22,588.85,134.7],[-464.03,582.74,135.5],[-461.11,579.53,138.4],[-464.68,576.02,-102.4],
  [-473.25,574.62,-101.5],[-481.57,572.01,-108.8],[-489.42,568.2,-117.7],
];
const cones = [
  [-203.53,-506.3,126.6],[-168.69,417.83,-73.6],[-225.83,225.97,-134.1],[-236.9,-407.48,44.6],[-202.59,-84.83,113.9],[-181.12,176.77,144.3],
  [-171.01,162.61,144.6],[-37.1,59.44,-69.0],[-109.45,105.51,-44.5],[-52.25,51.36,108.9],[1.23,32.98,108.9],[-9.21,-35.87,-115.3],
  [21.91,308.45,111.6],[24.16,-300.77,-87.3],[4.38,-42.8,65.8],[29.19,-583.11,118.5],[52.3,-507.19,13.2],[94.76,-309.0,83.1],
  [197.28,-58.49,168.0],[101.58,-298.62,-97.0],[209.42,-379.77,153.4],[231.33,438.4,-116.4],[325.85,-249.55,-134.6],[243.28,-275.22,-105.3],
  [244.94,184.79,23.0],[255.8,-445.98,-5.4],[343.27,-338.55,2.8],[343.77,-329.87,3.3],[445.89,-20.16,101.6],[379.36,40.93,20.4],
  [479.33,-207.52,68.3],[483.37,-205.91,68.3],[547.79,454.22,29.0],[546.06,99.99,142.5],[23.45,387.62,23.0],[113.52,312.97,-68.6],
  [-632.25,174.98,-61.2],[-528.38,519.09,31.8],[127.89,-659.65,-41.7],[287.89,-740.58,173.7],[296.94,-736.19,-6.5],[568.04,511.89,-154.5],
  [612.7,-117.36,-126.1],[654.16,-12.11,-39.3],[687.95,-308.07,-54.1],[714.67,509.12,151.1],[714.09,532.79,-27.7],[715.32,-31.7,41.7],
  [799.65,331.33,155.0],[691.61,706.12,36.8],[911.25,-264.67,127.1],[1008.97,-337.35,126.9],[1015.93,-342.58,126.9],[955.23,149.3,-83.9],
  [879.17,188.85,-25.7],[948.25,15.79,-2.8],
];
