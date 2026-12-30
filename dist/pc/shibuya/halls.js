// Cultural venues. Coordinates follow the PLATEAU rings. The facade patterns,
// lighting and suspension surfaces are drawn locally from architectural studies.
import * as T from './three.js';
import {buildings,ground} from './geo.js';
export const replace=[5303,3803,3194,3720,3781,3715,3719,3718];
const {cos,sin,PI,hypot,min,max,sqrt}=Math;
const mix=(a,b,t)=>a+(b-a)*t, blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
function surfaces(){
  const w=1536,h=1024,canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d',{alpha:false});
  let seed=826421;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(x,y,u,v,color)=>{c.fillStyle=color;c.fillRect(x,y,u,v)};
  const uv=(x,y,u,v)=>[(x+1)/w,1-(y+v-1)/h,(u-2)/w,(v-2)/h];
  const grad=(y,y1,...cols)=>{let g=c.createLinearGradient(0,y,0,y1);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g};
  const light=(x,y,r,col)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffba5000');rect(x-r,y-r,2*r,2*r,g)
  };
  rect(0,0,w,h,'#fff');
  const plain=uv(1420,900,84,80);
  // Split-face granite in half-running bond, tooled edges and irregular flecks.
  function masonry(x,y,W,H,u,v,base){
    c.save();c.beginPath();c.rect(x,y,W,H);c.clip();
    rect(x,y,W,H,'#291f29');
    for(let j=0;j<H/v;j++)for(let i=-(j%2)*.5;i<W/u;i++){
      const p=x+i*u,q=y+j*v,d=rand()*30-15;
      rect(p+.6,q+.6,u-1.1,v-1.2,'rgb('+base.map(n=>Math.round(n+d)).join(',')+')');
      rect(p+1,q+1,u-2,1,'#fff4cd63');rect(p+1,q+1,1,v-2,'#efd9ca54');
      rect(p+1,q+v-2,u-2,1,'#1510209c');
      for(let k=0;k<u*v/11;k++){
        const z=rand()*1.7;
        rect(p+u*rand(),q+v*rand(),z*2,z,rand()>.48?'#24142343':'#ffedc740')
      }
    }
    rect(x,y,W,H,grad(y,y+H,'#22264c33','#0c142320','#6035281c','#18132855'));
    c.restore();return uv(x,y,W,H);
  }
  const stone=masonry(0,0,768,512,128,64,[145,108,98]);
  const brick=masonry(768,0,384,512,32,12.8,[145,126,110]);
  const concrete=masonry(1152,0,384,512,128,128,[140,148,168]);
  // A five-bay foyer texture with ceiling lights, rails and chandeliers
  // behind reflected blue-black panes; metal columns are separate geometry.
  function lobby(x,y,night){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,512,432);c.clip();
    rect(0,0,512,432,grad(0,432,'#182035','#8a674e','#f4b272','#655353','#10152b','#9a6047','#33283c'));
    for(let row=0;row<2;row++){
      let base=203*row;
      for(let j=0;j<4;j++)for(let i=0;i<9;i++){
        let p=i*67-6-j*5,q=base+j*13+9;
        light(p,q,19,'#ffce7777');rect(p,q,16,2.6,'#fff9c5');
      }
      for(let i=0;i<9;i++){
        rect(i*69-11,base+60,44,119,grad(base+60,base+180,'#ffdea5b3','#eda85980','#271423'));
        rect(i*69-10,base+60,3,120,'#524253');
      }
      rect(0,base+170,512,12,'#64473a');rect(0,base+182,512,3,'#fff3ae');rect(0,base+185,512,18,'#352938');
      rect(0,base+142,512,3,'#463743');for(let j=0;j<512;j+=10)rect(j,base+142,2,30,'#473b45');
    }
    if(!night)for(let i=0;i<3;i++){
      let p=i*182+78;light(p,98,75,'#fff3b0b0');
      for(let j=-8;j<=8;j++){
        let height=119-j*j*.63;rect(p+j*4,21,1,height,'#ffd97d69');
        for(let k=0;k<9;k++)rect(p+j*4-1,20+rand()*height,2+rand()*1.5,3,'#fff6c3')
      }
    }
    for(let i=0;i<8;i++){
      let p=i*64;
      rect(p,0,64,432,night?'#1418358b':i%3?'#31254635':'#1b345675');
      rect(p,0,3.8,432,'#111328');rect(p+4,0,1.5,432,'#adbcc4');
      rect(p+8,310,47,92,'#1f243c77');rect(p+10,318,2,80,'#fff2af');rect(p+36,358,3,30,'#b7abb4');
    }
    for(let j=0;j<432;j+=101){rect(0,j,512,5,'#10162b');rect(0,j+5,512,1.4,'#d6bf9d')}
    c.restore();return uv(x,y,512,432)
  }
  const glass=lobby(0,512,false),hall=lobby(512,512,true);
  function title(x,y,W,H,name,back,ink,size=0.64){
    rect(x,y,W,H,back);
    c.save();c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+Math.round(H*size)+'px "Hiragino Kaku Gothic ProN","Noto Sans CJK JP",Arial,sans-serif';
    c.shadowBlur=H*.12;c.shadowColor=ink;c.fillStyle=ink;c.fillText(name,x+W*.5,y+H*.478,W*.93);
    c.restore();return uv(x,y,W,H)
  }
  const nhk=title(1024,512,512,104,'ＮＨＫホール','#111323','#fff7d7',.72);
  const shoto=title(1024,616,512,83,'渋谷区立 松濤美術館','#392a26','#f6d6a3',.59);
  const arena=title(1024,699,512,81,'国立代々木競技場','#19253c','#f0fafc');
  const arena2=title(1024,780,512,83,'第 一 体 育 館','#27354a','#fff7ee');
  const sign=title(0,944,512,80,'ＮＨＫ ＨＡＬＬ','#443932','#ffedc2');
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  return {mat:new T.MeshBasicMaterial({map:t,side:T.DoubleSide,vertexColors:true}),plain,stone,brick,concrete,glass,hall,nhk,shoto,arena,arena2,sign}
}

function district(scene,A,name,x0,y0,z0,a){
  const v=[],uv=[],colors=[],ix=[],col=new T.Color(),co=cos(a),si=sin(a);
  const pos=(x,y,z)=>[x0+x*co-z*si,y0+y,z0+z*co+x*si];
  const local=([x,z])=>[(x-x0)*co+(z-z0)*si,(z-z0)*co-(x-x0)*si];
  function q(a,b,d,e,color=0xffffff,t=A.plain,shade=1){
    const i=v.length/3;
    for(const p of [a,b,d,e])v.push(...pos(...p));
    col.setHex(color);for(let j=0;j<4;j++)colors.push(col.r*shade,col.g*shade,col.b*shade);
    const [s,r,u,w]=t;uv.push(s,r,s+u,r,s+u,r+w,s,r+w);
    ix.push(i,i+1,i+2,i,i+2,i+3);
  }
  function wall(p,r,y0,y1,color=0xffffff,t=A.plain,shade=1){
    q([p[0],y0,p[1]],[r[0],y0,r[1]],[r[0],y1,r[1]],[p[0],y1,p[1]],color,t,shade);
  }
  function box(x,y,z,w,h,d,color,skin){
    const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,lo=y-h/2,hi=y+h/2;
    wall([l,f],[r,f],lo,hi,color,skin,.9);wall([r,b],[l,b],lo,hi,color,skin,1);
    wall([r,f],[r,b],lo,hi,color,skin,.65);wall([l,b],[l,f],lo,hi,color,skin,.81);
    q([l,hi,b],[r,hi,b],[r,hi,f],[l,hi,f],color,A.plain,1.24);
    q([l,lo,b],[r,lo,b],[r,lo,f],[l,lo,f],color,A.plain,.39);
  }
  function slab(p,top,col){
    for(let [i,j,k] of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])){
      const t=i=>[p[i][0],top,p[i][1]];q(t(i),t(j),t(k),t(k),col)
    }
  }
  function beam(p,r,w,col){
    const u=new T.Vector3(...r).sub(new T.Vector3(...p)).normalize();
    const n=new T.Vector3().crossVectors(u,Math.abs(u.y)<.97?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize().multiplyScalar(.5*w);
    const m=new T.Vector3().crossVectors(u,n);
    const v=(p,dx,dz)=>[p[0]+dx*n.x+dz*m.x,p[1]+dx*n.y+dz*m.y,p[2]+dx*n.z+dz*m.z];
    const shape=[[1,1],[1,-1],[-1,-1],[-1,1]];
    for(let i=0;i<4;i++){
      const a=shape[i],b=shape[(i+1)%4];
      q(v(p,...a),v(r,...a),v(r,...b),v(p,...b),col,A.plain,[.7,1,.86,.43][i])
    }
  }
  function done(){
    const g=new T.BufferGeometry();
    for(const [key,data,n] of [['position',v,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,n));
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new T.Mesh(g,A.mat);m.name=name;scene.add(m);
  }
  return {pos,local,q,wall,box,slab,beam,done}
}
function shoto(scene,A){
  const {q,wall,slab,box,beam,done,local}=district(scene,A,'松濤美術館・紅雲石の壁',-620,30,112,1.089);
  const poly=buildings[3194].p.map(local);
  // Follow the returned corners of the granite wall. The gallery storey is
  // set behind a curved, suspended louvre crown.
  const inner=poly.map(([x,z])=>[mix(x,-4,.16),mix(z,-14,.17)]);
  const shade=0xcdbfbe;
  for(let i=0;i<poly.length;i++){
    const j=(i+1)%poly.length,a=poly[i],b=poly[j],p=inner[i],r=inner[j];
    const len=hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(len/10);
    for(let k=0;k<n;k++){
      const s=blend(a,b,k/n),t=blend(a,b,(k+1)/n);
      const u=A.stone.slice();u[2]*=min(1,len/n/10);
      wall(s,t,-1.2,7.45,0xfff0df,u);
      wall(blend(s,[-4,-14],-.002),blend(t,[-4,-14],-.002),.06,.41,0x372329);
      wall(blend(p,r,k/n),blend(p,r,(k+1)/n),7.45,13.8,shade,u,.64)
    }
    wall(p,r,13.8,14.3,0x49353a)
  }
  slab(poly,7.44,0x422e34);slab(inner,14.3,0x352c38);
  // The public entrance is recessed beneath a metal eyebrow. Its louvers
  // fan out along a shallow parabola, each picking up a lit bronze edge.
  const front=x=>2.84-.027*(x+3.6)**2;
  for(let i=0;i<50;i++){
    const x=-13.5+.405*i,X=x+.405,u=front(x),v=front(X);
    q([x,7.49,u],[X,7.49,v],[X,7.49,-4],[x,7.49,-4],0x4c3028);
    wall([x,u],[X,v],7.45,7.76,0x291c20);
    wall([x,u],[X,v],7.76,8.84,0x342121);
    wall([x,u],[X,v],8.84,8.97,0x98624b);
    box(x,8.29,u+.09,.135,1.13,.3,0x96543b);
    box(x,7.41,(u-1.5)*.5,.097,.17,u+1.5,0xbb8151);
    if(i%5===2)box(x,7.35,u-.57,.18,.04,.18,0xffe6b7)
  }
  const x=-3.45;
  wall([x-2,.98],[x+2,1.79],-.2,7.36,0x291c24);
  box(x,3.56,1.68,3.74,7.28,.55,0x39211e);
  wall([x-1.48,1.97],[x+1.48,1.97],.01,6.98,0xffdf9a,A.glass);
  for(let i=-8;i<9;i++){
    box(x+i*.199,3.6,2.013,.078,7.28,.13,0x653829);
    box(x+i*.199-.02,3.61,2.089,.018,7.14,.028,0xe5ae67)
  }
  for(const y of [.28,2.89,5.82,7.1])box(x,y,2.08,3.28,.105,.12,0x83513b);
  for(const off of [-.18,.18])box(x+off,1.18,2.2,.064,1,.1,0xf4cf80);
  box(x,.055,2.5,3.84,.12,.85,0x905040);
  box(.17,1.78,1.54,3.13,.61,.16,0x3c2824);
  wall([-1.38,1.634],[1.72,1.634],1.51,2.05,0xffffff,A.shoto);
  // Slender stone pylon on the return, visible up the approaching street.
  const a=[4.5,-.34],b=[2.36,1.14];
  wall(b,a,.5,2.39,0x947062,A.stone);
  wall([2.37,1.16],[4.51,-.32],1.4,1.86,0xffeed9,A.shoto);
  for(const y of [1.98,2.02])beam([2.37,y,1.16],[4.51,y,-.32],.042,0xffdb89);
  done()
}

function nhk(scene,A){
  const {q,wall,slab,box,beam,done,local}=district(scene,A,'NHKホール・ホワイエ',-192.2,33,-784.4,-.441);
  const poly=buildings[5303].p.map(local);
  const perimeter=(poly,y,h,color,tex)=>{
    for(let j=0;j<poly.length;j++){
      let p=poly[j],r=poly[(j+1)%poly.length];
      const n=Math.ceil(hypot(r[0]-p[0],r[1]-p[1])/15);
      for(let i=0;i<n;i++)wall(blend(p,r,i/n),blend(p,r,(i+1)/n),y,h,color,tex,.77+.23*Math.abs(p[0]-r[0])/n/15)
    }
    slab(poly,h,color)
  };
  perimeter(poly,-5,2,0x625960,A.concrete);
  perimeter(poly,2,16.4,0xffe8db,A.brick);
  perimeter(poly,16.4,16.84,0x9a9188);
  // Projecting fly tower, auditorium and service wing.
  box(36,21.3,30,58,9.7,50,0xe6d7cc,A.brick);
  box(27,29.1,30,23,8,36,0xe9dbd4,A.brick);
  box(27,33.32,30,23.6,.5,36.6,0x908688);
  box(56.8,27,30,16,2.1,50,0x57484c);
  for(let i=0;i<4;i++)box(56.8,26.4+i*.45,30,16.3,.096,50.26,0xb1a599);
  for(const x of [16.5,37.5])for(const z of [13,47])box(x,33.9,z,.26,.48,.26,0xff554a);
  // Front portico and the return facing the park access road.
  function portico(side,start,length,base){
    const loc=(u,d)=>side===1?[87+d,start+length-u]:[-.24-d,start+u];
    const pane=(u0,u1,y,h,d,color,t)=>wall(loc(u0,d),loc(u1,d),base+y,base+h,color,t);
    const piece=(u,y,d,w,h,b,col,mat)=>{
      let [x,z]=loc(u,d);box(x,base+y,z,b,h,w,col,mat)
    };
    const bays=side===1?8:5,span=length/bays;
    for(let i=0;i<bays;i++){
      let u=i*span;
      pane(u,u+span,0,12.6,.18,0xfff9de,A.glass);
      for(let k=1;k<4;k++)piece(u+k*span/4,6.3,.25,.075,12.6,.12,0x4c4853);
      for(let y of [3.14,6.28,9.42,12.53])piece(u+span/2,y,.25,span,.13,.16,0x2d2f3b)
    }
    for(let i=0;i<=bays;i++){
      const u=i*span;
      piece(u,6.35,.72,.83,13.42,1.08,0xfff1dc,A.concrete);
      piece(u,6.45,1.27,.6,12.7,.022,0xb7aa99);
      piece(u,.16,.82,1.08,.49,1.36,0x66616a);
      piece(u,12.58,.74,1.24,.74,1.61,0x56505a)
    }
    piece(length/2,13.45,.62,length+1.1,1.56,2.6,0x99877c);
    piece(length/2,12.73,1.45,length+.62,.1,.74,0xf2c887);
    const w=min(length-.75,38);
    piece(length/2,4.13,2.1,w,1.22,4.4,0x181925);
    piece(length/2,4.81,2.12,w+.08,.14,4.53,0x777273);
    piece(length/2,3.5,2,w-.2,.068,3.9,0x865644);
    for(let i=0;i<16;i++)for(const d of [1.6,3.45])piece(length/2+w*((i+.5)/16-.5),3.44,d,.3,.06,.26,0xffe0a8);
    pane(length/2-4.7,length/2+4.7,3.56,5.48,4.34,0xffffff,A.nhk);
    for(let i=-2;i<=2;i++){
      const u=length/2+i*3.3;
      pane(u-1.58,u+1.58,0,3.4,1.42,0xfff6f5,A.hall);
      for(const x of [-1.61,0,1.61])piece(u+x,1.69,1.49,.094,3.45,.15,0x92909a);
      for(const x of [-.14,.14])piece(u+x,1.24,1.58,.05,.65,.1,0xe2c194);
    }
    for(const pos of [.06,.94])piece(length*pos,1.54,3.48,.4,4.18,.46,0xab9e96);
  }
  portico(1,12,55,1.85);
  portico(-1,.45,22.5,-.8);
  box(-3.34,.35,14.55,.42,2.48,6.22,0x56483f);
  wall([-3.57,11.5],[-3.57,17.6],.58,1.52,0xffffff,A.sign);
  // The approaches step down on both sides. Solid retaining walls under
  // the entrance landings reach through the steep western embankment.
  box(-1.99,-2.95,11.7,4.02,4.30,23.55,0x655f68,A.concrete);
  box(89.03,.92,39.5,4.24,1.86,56,0x827876,A.concrete);
  for(let i=0;i<6;i++)box(91.28+i*.36,.68-i*.07,39.5,.38,2.06-i*.14,55,0x847977);
  for(let i=0;i<14;i++)box(-4.17-i*.36,-2.95-i*.092,6.95,.38,3.94-i*.184,12.3,0x796f70);
  // Small horizontal wayfinding marker beside the steps, set uphill
  // from the low point of the access lane.
  box(-8.34,-3.72,-1.04,.45,3.82,3.25,0x443c3a);
  wall([-8.58,-2.59],[-8.58,.51],-2.58,-1.94,0xffffff,A.nhk);
  box(-8.34,-1.79,-1.04,.49,.07,3.35,0xffdfa2);
  // Fins and corner lettering above the high windows, seen down the avenue.
  wall([6.96,19],[6.96,41],18.6,23.05,0xffffff,A.nhk);
  wall([65.04,41],[65.04,19],18.6,23.05,0xffffff,A.nhk);
  for(let i=0;i<=9;i++)box(8+6.1*i,21.42,4.85,.18,9.6,.34,0xb0a38d);
  for(let i=0;i<=9;i++)box(4.25+i*8.5,9.82,-1.32,5.36,1.68,.16,0x454452,A.hall);
  done()
}
function yoyogi(scene,A){
  const {box,beam,wall,q,done,local}=district(scene,A,'国立代々木競技場・二枚の吊り屋根',150,33,-893,-.136);
  const poly=buildings[3803].p.map(local);
  // Suspended spine between two concrete masts; the two auditorium arcs
  // terminate at opposite masts rather than on the same symmetric ellipse.
  const rise=x=>Math.abs(x)<65?25.3+14.35*(x/65)**2:39.65-(Math.abs(x)-65)*.57;
  const edge=(x,k)=>[x,rise(x),x*.063+k*(1.28+2.74*max(0,1-(x/65)**2))];
  for(let k of [-1,1]){
    let x=k*65,z=x*.063;
    box(x,18.84,z,3.24,44.5,7.8,0xd3cad4,A.concrete);
    box(x,40.86,z,4.22,1.65,8.25,0xe1dad8,A.concrete);
    box(x,42,z,.25,.79,.25,0xff745e);
    for(let j of [-1,1]){
      const u=x+k*8.5,d=z+j*3.4;
      beam([x+k,40,d],[u,.35,d],1.08,0xbdc1d0);
      beam([x-k,40,d],[x-k*5,.35,d],.85,0xc1c7ce);
      beam([x,40,z+j*2.5],[k*121,6,k*7.7+j*2],.36,0xbcc9df);
      beam([x,41,z+j*2.6],[k*121,6.2,k*7.7+j*2],.19,0xe2e9f3)
    }
    box(k*116,3.44,k*7.9,11,9.85,6,0xb0b7c5,A.concrete);
    box(k*117,3.26,k*3.87,12,7.72,8.38,0xa7b3cc,A.concrete);
    for(let i=0;i<30;i++){
      const x=-65+i*130/30,X=x+130/30;
      let p=edge(x,k),r=edge(X,k);
      beam(p,r,.77,0xadb6c9);
      beam([p[0],p[1]+.38,p[2]+k*.32],[r[0],r[1]+.38,r[2]+k*.32],.22,0xd4f7ff);
      if(k<0)continue;
      const a=edge(x,-1),b=edge(X,-1);
      q(p,r,b,a,0x6a738a);
      beam(a,p,.14,0xdce5ee);
      let c=blend(a,p,.5),d=blend(b,r,.5);c[1]+=.38;d[1]+=.38;
      beam(c,d,.92,0xd5efff)
    }
    // Close the sloping gable under the cable anchorage. The paired
    // ridge cables continue past the masts to the anchor blocks.
    for(let j=0;j<14;j++){
      const x=k*(65+j*55/14),X=k*(65+(j+1)*55/14);
      const p=edge(x,k),r=edge(X,k),a=edge(x,-k),b=edge(X,-k);
      q(p,r,b,a,0x778aa7);
      q([a[0],-2,a[2]],[b[0],-2,b[2]],b,a,0x73839c,A.concrete);
      beam(a,b,.34,0xd1ecff);
      beam(p,r,.34,0xd1ecff);
      beam([a[0],-2,a[2]],a,.32,0xb1bbca)
    }
    // Sample actual outline by arc length, omitting only service stair jogs.
    let arc=k>0?[89,88,86,85,82,79,77,74,73,72,70,67,65,63,60,57,54,51,48,46,43,41,39,38]:[93,94,97,99,101,0,3,6,9,11,14,17,20,22,24,26,28,30,32,34];
    const lengths=[0];
    for(let i=1;i<arc.length;i++){
      let p=poly[arc[i-1]],r=poly[arc[i]];lengths.push(lengths.at(-1)+hypot(p[0]-r[0],p[1]-r[1]))
    }
    const cornice=t=>{
      const L=t*lengths.at(-1);let i=1;
      while(i<arc.length-1&&L>lengths[i])i++;
      let [x,z]=blend(poly[arc[i-1]],poly[arc[i]],(L-lengths[i-1])/(lengths[i]-lengths[i-1]));
      const h=10.6+6.1*sin(PI*t)-3.9*(k>0?t:1-t);
      return [x,h,z];
    };
    const roof=(t,v)=>{
      const p=cornice(t),r=edge(max(-120,min(120,p[0])),k);
      // Hanging steel plates come down steeply from the ridge and flatten
      // as they approach the edge. Retain the kick at the free end.
      const lift=mix(p[1],r[1],v)-.29*(r[1]-p[1])*sin(PI*v);
      return [p[0],lift,mix(p[2],r[2],v)]
    };
    const inset=(p,s,y)=>[p[0]*s,y,p[2]*s];
    const bays=56;
    for(let i=0;i<bays;i++){
      let t=i/bays,T=(i+1)/bays;
      const a=cornice(t),b=cornice(T);
      for(let j=0;j<9;j++){
        const u=j/9,v=(j+1)/9;
        const p=roof(t,u),r=roof(t,v),s=roof(T,v),w=roof(T,u);
        const shade=(.53+j*.047)*(.97+.055*cos(t*47)+.12*cos(t*11));
        q(p,r,s,w,0x7b91b4,A.plain,shade);
        // Raised rolled seams catch the cool rim light on the metal roof.
        const l=roof(t+.00091,u),m=roof(t+.00091,v);
        l[1]+=.1;m[1]+=.1;
        q([p[0],p[1]+.08,p[2]],[r[0],r[1]+.08,r[2]],m,l,0x9eb1cb);
      }
      const e=[a[0],a[1]-.78,a[2]],f=[b[0],b[1]-.78,b[2]];
      q(a,b,f,e,0xb6bdcb);
      beam(a,b,.24,0xffedce);
      q(inset(a,.965,4.56),inset(b,.965,4.56),inset(b,.91,4.56),inset(a,.91,4.56),0x6e7588);
      q(inset(a,.964,4.55),inset(b,.964,4.55),inset(b,.964,4.19),inset(a,.964,4.19),0xbac4ce);
      beam(inset(a,.963,4.52),inset(a,.963,-2.1),.49,0x828ca2);
      const d=i%2?.82:1;
      q(inset(a,.972,a[1]-3.6),inset(b,.972,b[1]-3.6),f,e,0xf8c598,A.hall,d);
      q(inset(a,.972,a[1]-3.6),inset(b,.972,b[1]-3.6),inset(b,.976,b[1]-4.22),inset(a,.976,a[1]-4.22),0xb4b3bd);
      q(inset(a,.976,a[1]-4.22),inset(b,.976,b[1]-4.22),inset(b,.92,4.7),inset(a,.92,4.7),0x8e94a3,A.concrete,d);
      q(inset(a,.91,-2),inset(b,.91,-2),inset(b,.92,4.7),inset(a,.92,4.7),0xefd7bb,A.glass);
      beam(inset(a,.984,a[1]-.8),inset(a,.92,-2),.64,0xb0b6c8);
      beam(inset(a,.985,a[1]-3.55),inset(b,.985,b[1]-3.55),.12,0xffdcaa);
      beam(inset(a,.96,a[1]-4.3),inset(a,.92,-2.1),1.19,0x858899);
      if(i%2===0)beam(inset(a,.963,4.5),inset(b,.963,4.5),.24,0xffdda0)
    }
  }
  // Gate lodge and ticket building on the public approach. Match the
  // mapped outbuildings so their entrances face the street.
  for(let i of [3720,3781,3715,3718,3719]){
    const b=buildings[i],ring=b.p.map(local);
    let y=b.p.reduce((n,x)=>n+ground(...x),0)/ring.length-33;
    for(let j=0;j<ring.length;j++){
      let a=ring[j],r=ring[(j+1)%ring.length];
      wall(a,r,y-5,y+1,0x655f6a);
      const n=Math.ceil(hypot(a[0]-r[0],a[1]-r[1])/4.6);
      for(let u=0;u<n;u++)wall(blend(a,r,u/n),blend(a,r,(u+1)/n),y+1,y+b.h-.6,0xbfd2f8,A.hall);
      wall(a,r,y+b.h-.6,y+b.h,0x686e86);
      beam([a[0],y+b.h,a[1]],[r[0],y+b.h,r[1]],.27,0xbcc6d4);
      q([a[0],y+b.h,a[1]],[r[0],y+b.h,r[1]],[ring[0][0],y+b.h,ring[0][1]],[ring[0][0],y+b.h,ring[0][1]],0x394158)
    }
    if(i===3720){
      const p=ring[3],r=ring[2];
      for(const t of [.1,.42,.6,.91]){
        const [x,z]=blend(p,r,t);box(x,y+3.49,z,.34,2.91,.34,0xb6c6d9)
      }
      wall(p,r,y+3.68,y+5.89,0x28334c);
      const a=blend(p,r,.025),middle=blend(p,r,.52),e=blend(p,r,.975);
      wall([a[0],a[1]+.06],[middle[0],middle[1]+.06],y+3.77,y+5.79,0xffffff,A.arena);
      wall([middle[0],middle[1]+.06],[e[0],e[1]+.06],y+3.77,y+5.79,0xffffff,A.arena2);
    }
  }
  done()
}
export function halls(scene){
  const atlas=surfaces();
  shoto(scene,atlas);nhk(scene,atlas);yoyogi(scene,atlas);
}
