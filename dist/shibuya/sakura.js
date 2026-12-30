import * as T from './three.js';
import {ground,isRoad,isBuilding,isWalk} from './geo.js';

// A gently curved street, surveyed south to north. Planting uses the curb
// sampled from the same road and sidewalk masks as the driving simulation.
const axis=[[166,462],[179,422],[184,412],[186,408],[197.4,378.5],[207.4,353.1],[228,301.2],[230,296],[234,286]];
const {sin,cos,PI,abs,hypot,min,max}=Math;
const TAU=2*PI;
const anchor=(z,side)=>{
  let i=1;while(i<axis.length-1&&z<axis[i][1])i++;
  const [ax,az]=axis[i-1],[bx,bz]=axis[i];
  const angle=Math.atan2(bx-ax,az-bz),c=cos(angle),s=sin(angle);
  let x=ax+(bx-ax)*(az-z)/(az-bz);
  // The uphill lane has a small offset on some survey vintages.
  if(!isRoad(x,z)){
    let found=false;
    for(let t=.2;t<11&&!found;t+=.2)for(const dir of [1,-1]){
      if(isRoad(x+dir*t,z)){x+=dir*t;found=true;break}
    }
    if(!found)return null;
  }
  let x1=x,x2=x;
  while(x-x1<8&&isRoad(x1-.2,z))x1-=.2;
  while(x2-x<8&&isRoad(x2+.2,z))x2+=.2;
  if(x2-x1>10||x2-x1<2.3)return null;
  x=(x1+x2)*.5;
  for(let t=1.28;t<=8.6;t+=.14){
    const X=x+t*c*side,Z=z+t*s*side;
    if(isRoad(X,Z)||isRoad(X-.62*c*side,Z-.62*s*side))continue;
    if(t<2.25||[-.32,.32].some(u=>isRoad(X-.4*c*side+u*s,Z-.4*s*side-u*c)))continue;
    if(isBuilding(X,Z)||isBuilding(X+.13*c*side,Z+.13*s*side))continue;
    if(!isWalk(X,Z)&&t<2.5)continue;
    if(!isRoad(X-.93*c*side,Z-.93*s*side))continue;
    return {x:X,z:Z,y:ground(X,Z),c,s,side,angle,dist:t};
  }
  return null;
};
const S=1024, sprays=[[3,3,506,360],[515,3,506,360],[3,372,506,360],[515,372,506,360]];
const SIGN=[3,744,584,195],HALO=[600,743,276,276],LANTERN=[885,743,133,215],WHITE=[5,987,16,16],SCATTER=[34,950,543,68];
function materials(rand){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=S;
  const c=canvas.getContext('2d');
  const disk=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const grad=(x,y,u,v,cols)=>{
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;
  };
  const sector=([x,y,w,h],paint)=>{
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();paint(w,h);c.restore();
  };
  function blossom(x,y,r,phase,col){
    c.beginPath();
    for(let i=0;i<5;i++){
      const a=phase+i*TAU/5,co=cos(a),si=sin(a);
      c.moveTo(x+co*r*.26,y+si*r*.26);
      c.ellipse(x+co*r*.55,y+si*r*.55,r*.55,r*.325,a,0,TAU);
    }
    c.fillStyle=col;c.fill();
  }
  // Layered sprays of small five-petal flowers grow from fine twig forks.
  // Each tree has several differently oriented sprays, not a single billboard.
  for(let k=0;k<sprays.length;k++)sector(sprays[k],(w,h)=>{
    const clumps=[];
    for(let i=0;i<28;i++){
      const q=i*2.4+.49*k,r=Math.sqrt(i/28);
      const x=w*(.5+.393*cos(q)*r),y=h*(.48+.32*sin(q)*r)+12*(rand()-.5)+.11*abs(x-250);
      clumps.push([x,y,29+rand()*32]);
    }
    for(const [x,y,r] of clumps){
      c.beginPath();c.moveTo(w*.5,h*.8);
      c.quadraticCurveTo(x+(rand()-.5)*60,h*.64,x,y);
      c.strokeStyle='#703654';c.lineWidth=1+rand()*2;c.stroke();
      for(let j=0;j<10;j++){
        const a=TAU*rand(),d=r*Math.sqrt(rand());
        disk(x+d*cos(a),y+d*sin(a)*.7,6+rand()*14,['#85396b','#953c77','#bc5692','#b1437b'][j%4]);
      }
    }
    const col=['#f6a0cd','#ffb4d2','#ffc7dd','#ffe7e6','#fff3e8'];
    for(const [x,y,r] of clumps){
      const light=rand();
      for(let i=0;i<80;i++){
        const a=rand()*TAU,d=r*Math.sqrt(rand());
        const X=x+d*cos(a),Y=y+d*sin(a)*.715;
        const v=max(0,min(4,Math.floor(3*light+2.6*rand()+.48*sin(a)-.75)));
        if(i<41)disk(X,Y,3+rand()*7,['#b8457d','#da679f','#ec86b9','#efa1ca','#ffd3e4'][v]);
        else blossom(X,Y,2.9+rand()*5.8,a,col[v]);
      }
    }
    for(let i=0;i<125;i++){
      const [x,y,r]=clumps[Math.floor(rand()*clumps.length)],a=TAU*rand();
      blossom(x+cos(a)*r*1.24,y+sin(a)*r*.82,1.8+rand()*4.1,a,col[i%5]);
    }
  });
  sector(SIGN,(w,h)=>{
    rect(0,0,w,h,'#131529');
    rect(4,4,w-8,h-8,grad(0,0,w,h,['#9da8c0','#454864','#dedce9']));
    rect(9,9,w-18,h-18,grad(0,0,0,h,['#383448','#171828','#282234']));
    c.fillStyle='#ffb9de';c.textAlign='center';c.textBaseline='middle';
    c.shadowColor='#ff64b9';c.shadowBlur=10;
    c.font='bold 102px "Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", sans-serif';
    c.fillText('さくら坂',w*.57,72,422);
    c.font='600 37px Arial,sans-serif';c.fillStyle='#fff0f6';c.fillText('Sakura-zaka Hill',w*.567,151,417);
    blossom(76,92,48,-.23,'#ffbbdc');disk(76,92,9,'#db5095');
    for(let k=0;k<5;k++)disk(76+12*cos(k*TAU/5),92+12*sin(k*TAU/5),3,'#fff6e4');
  });
  sector(HALO,(w,h)=>{
    const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    [0,.083,.25,.52,1].forEach((t,i)=>g.addColorStop(t,'rgba(255,255,255,'+[1,.72,.29,.077,0][i]+')'));
    rect(0,0,w,h,g);
  });
  sector(LANTERN,(w,h)=>{
    rect(0,0,w,h,grad(0,0,0,h,['#d90c65','#ff507d','#ffe7d6','#fff5dd','#ffe1cc','#ff487f','#bd084d']));
    for(let i=0;i<24;i++)rect(0,i*h/24,w,1.25,'#8e295c78');
    blossom(w/2,h/2,30,.08,'#c11651');disk(w/2,h/2,6,'#fff0d0');
  });
  sector(SCATTER,(w,h)=>{
    for(let i=0;i<87;i++){
      c.beginPath();c.ellipse(rand()*w,rand()*h,1.3+rand()*2.45,1+rand()*1.2,rand()*PI,0,TAU);
      c.fillStyle=['#fc8cb6','#fff1e8','#f8c0ce','#ae5a8c'][i%4];c.fill();
    }
  });
  rect(0,980,30,30,'white');
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=2;
  return [
    new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.41,side:T.DoubleSide,toneMapped:false}),
    new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false})
  ];
}

function batch(){
  const pos=[],col=[],uv=[];
  const cc=new T.Color();
  function quad(a,b,c,d,tint,area=WHITE){
    const [x,y,w,h]=area;
    const colors=Array.isArray(tint)?tint:[tint,tint,tint,tint];
    function vert(p,i,a,b){
      cc.set(colors[i]);pos.push(...p);col.push(cc.r,cc.g,cc.b);uv.push((x+w*a)/S,1-(y+h*b)/S);
    }
    vert(a,0,0,1);vert(b,1,1,1);vert(c,2,1,0);vert(c,2,1,0);vert(d,3,0,0);vert(a,0,0,1);
  }
  function rod(a,b,r,s,tint,n=5){
    // A tapered, low-sided branch between arbitrary 3D endpoints.
    const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const u=new T.Vector3(abs(v.y)>.94?1:0,abs(v.y)>.94?0:1,0).cross(v).normalize();
    const w=new T.Vector3().crossVectors(v,u);
    const vertex=(p,r,j)=>{
      const co=cos(TAU*j/n)*r,si=sin(TAU*j/n)*r;
      return [p[0]+u.x*co+w.x*si,p[1]+u.y*co+w.y*si,p[2]+u.z*co+w.z*si];
    };
    for(let j=0;j<n;j++)quad(vertex(a,r,j),vertex(a,r,j+1),vertex(b,s,j+1),vertex(b,s,j),Array.isArray(tint)?tint[j%tint.length]:tint);
  }
  function panel(p,theta,w,h,texture,tint,tilt=0,slant=0){
    const co=cos(theta),si=sin(theta),q=cos(tilt),r=sin(tilt);
    const point=(x,y)=>[p[0]+co*x-si*y*r,p[1]+y*q+slant*x,p[2]+si*x+co*y*r];
    quad(point(-w/2,-h/2),point(w/2,-h/2),point(w/2,h/2),point(-w/2,h/2),tint,texture);
  }
  function push(group,mat){
    if(!pos.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const obj=new T.Mesh(g,mat);obj.name=mat.transparent?'Sakura / light':'Sakura / boughs';
    group.add(obj);
  }
  return {quad,rod,panel,push};
}

function point(a,across,up,along){
  return [a.x+across*a.c+along*a.s,a.y+up,a.z+across*a.s-along*a.c];
}
function halo(b,a,v,w,h,col){
  b.panel(v,a,w,h,HALO,col);
  b.panel(v,a+PI*.5,w,h,HALO,col);
}
function spill(b,a,off,width,length,col,area=HALO){
  // Short ground strips conform to the downhill DEM instead of floating.
  const pos=(u,v)=>{
    const p=point(a,u*width+off,0,v*length);
    p[1]=ground(p[0],p[2])+.047;return p;
  };
  for(let j=0;j<4;j++){
    const t=j/4-.5;
    b.quad(pos(-.5,t),pos(.5,t),pos(.5,t+.25),pos(-.5,t+.25),col,[area[0],area[1]+area[3]*(3-j)/4,area[2],area[3]/4]);
  }
}
function plant(q,b,a,rand,idx){
  const d=-a.side,sy=1.08+rand()*.12;
  const p=(x,y,z)=>point(a,x*d,y*sy+max(0,min(1,(y-2.5)/2))*1.38,z);
  const dark=[0x281b32,0x523248,0x61384c,0x251a2b,0x3f2b38,0x65435a],
    lit=[0x42253d,0x302234,0x90506c,0x74405c,0x3c253e],twig=[0x6c4961,0x432439,0x543247];
  const joint=p(.015+.08*sin(idx*2.4),1.38,.12),fork=p(.11+.125*cos(idx*2.7),2.53+.23*sin(.88*idx),.02);
  q.rod(p(0,-.2,0),joint,.242,.146,dark,7);
  q.rod(joint,fork,.155,.13,lit,6);
  const off=rand()*TAU;
  const tone=[0xffc5e4,0xffdff7,0xff8db7,0xf994cd,0xffc6dc,0xffe0ff,0xe890d3];
  for(let i=0;i<6;i++){
    const angle=off+i*TAU/6;
    const reach=1.7+.57*rand();
    const ux=cos(angle)*reach,uz=sin(angle)*(2.5+.81*rand());
    const h=5.48+rand()*.95;
    const knuckle=p(.33+ux*.33+.26*sin(angle*2),3.61+rand()*.31+.19*sin(idx+angle),.48*uz+.25*cos(angle*2));
    const node=p(.67+ux*.86,h-.79,uz*.83);
    const end=p(.79+ux,h,uz);
    q.rod(fork,knuckle,.105,.079,lit,5);
    q.rod(knuckle,node,.077,.041,twig,4);
    q.rod(node,end,.047,.013,twig,3);
    const lean=sin(angle)*.42;
    const q2=p(.71+ux*1.09,h-.26,uz+.88*cos(angle));
    q.rod(node,q2,.032,.004,twig,3);
    // Fine, wandering lateral shoots give the crown an airy silhouette.
    const shoot=p(.62+ux*.56+.51*sin(angle),h-.88,uz*.99+.55*cos(angle));
    q.rod(knuckle,shoot,.031,.012,twig,3);
    q.rod(shoot,p(.68+ux*.51+.78*sin(angle),h-.27,uz+.88*cos(angle)),.015,.004,twig,3);
    const sideHue=tone[(idx+2*i)%tone.length];
    q.panel(end,a.angle+.41+angle*.93,3.53+rand()*.97,2.45+rand()*.94,sprays[(idx+i)%4],[sideHue,0xffe7f2,sideHue,0xd6a0cb],lean+.2,(rand()-.5)*.3);
    q.panel(q2,a.angle-.55+angle*.65,2.36+rand()*.47,1.85+rand()*.53,sprays[(idx+i+2)%4],[0xffb7d3,0xffbedb,0xffb7d3,sideHue],1.05-.6*lean,lean*.34);
  }
  // A high arch over the centre preserves the sight line below it.
  const crown=p(a.dist*.78+.21,6.57,.2);
  q.rod(fork,p(1.06,4.82,-.3),.104,.074,lit,4);
  q.rod(p(1.06,4.82,-.3),crown,.076,.013,twig,4);
  q.panel(crown,a.angle,4.32,2.96,sprays[idx%4],[0xf7bfda,0xffa2cc,0xf7bfda,0xe595c1],.09,.04*d);
  q.panel(p(.39,6.95,-.28),a.angle+1.28,5.16,3.26,sprays[(idx+2)%4],[0xd79bd0,0xfba7df,0xd79bd0,0xb275b2],.27,.23*d);
  // A small spotlight in the tree pit, shafts reflected on the wet surface.
  const bulb=p(.158,.236,-.19);
  q.rod(p(.2,.055,-.19),bulb,.092,.112,0x463352,5);
  q.rod(bulb,p(.15,.273,-.19),.112,.102,0xff98d7,5);
  halo(b,a.angle,p(.14,.34,-.19),.68,1.15,0xff4f97);
  b.panel(p(.14,2.36,-.19),a.angle,1.87,5.43,HALO,0x623357);
  spill(b,a,d*.43,2.71,4.42,0x881b58);
  spill(q,a,d*.62,4.76,1.14,0xdc98c1,SCATTER);
}
function light(q,b,a,hasSign=false){
  const d=-a.side,p=(x,y,z=0)=>point(a,x*d,y,z);
  const stem=[0x222337,0x574357,0x867288,0x392837,0x303453];
  const head=p(1.19,4.22);
  q.rod(p(0,-.15),p(0,.57),.158,.131,stem,6);
  q.rod(p(0,.52),p(0,4.54),.082,.054,stem,6);
  q.rod(p(0,4.54),p(.31,4.64),.056,.056,stem,5);
  q.rod(p(.30,4.64),p(1.21,4.64),.055,.044,stem,5);
  q.rod(p(1.2,4.64),p(1.19,4.43),.045,.045,stem,5);
  q.rod(p(1.19,4.48),p(1.19,4.37),.082,.248,0x3a3145,8);
  q.rod(p(1.19,4.366),head,.204,.168,0xfff0c8,8);
  q.rod(head,p(1.19,4.18),.164,.118,0xffc274,7);
  halo(b,a.angle,head,2.8,2.43,0xffb877);
  spill(b,a,d*1.26,3.79,5.42,0x805848);
  if(hasSign){
    const a0=-.34*d,a1=2.53*d;
    const s=(u,v,depth=.04)=>point(a,u,v+2.08,depth);
    q.quad(s(a0,2.74),s(a1,2.74),s(a1,3.703),s(a0,3.703),0x252032);
    // Printed on both sides. The face read while descending points uphill.
    q.panel(s((a0+a1)/2,3.22,-.068),a.angle,2.87,.962,SIGN,0xffffff);
    q.panel(s((a0+a1)/2,3.22,.089),a.angle+PI,2.87,.962,SIGN,0xe9d5ef);
    q.rod(p(0,4.54),p(0,5.81),.055,.046,stem,5);
    for(const h of [4.825,5.79])q.rod(p(-.37,h),p(2.56,h),.046,.046,stem,5);
  }
}
function festoon(q,b,start,end,index){
  const d=-start.side;
  const w=hypot(start.x-end.x,start.z-end.z);
  if(w>11.4||w<4.65)return;
  const p=point(start,.21*d,3.456,0),r=point(end,.21*d,3.456,0);
  const sample=t=>[p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t-.242*sin(PI*t),p[2]+(r[2]-p[2])*t];
  for(let j=0;j<4;j++)q.rod(sample(j/4),sample((j+1)/4),.012,.012,0x272136,3);
  for(let j=0;j<3;j++){
    const [x,y,z]=sample((j+.5)/3),base=y-.35;
    const pt=(h,r=0,i=0)=>[x+r*cos(i*PI/4),base+h,z+r*sin(i*PI/4)];
    const shade=(index+j)%3===1?0xffe8e1:0xffaccd;
    q.rod(pt(.34),pt(.212),.011,.009,0x211929,3);
    for(let k=0;k<8;k++){
      const col=k%4===0?0xffcae4:shade;
      q.quad(pt(-.216,.118,k),pt(-.216,.118,k+1),pt(.182,.128,k+1),pt(.182,.128,k),col,LANTERN);
    }
    q.rod(pt(.183),pt(.222),.124,.104,0x351d34,6);q.rod(pt(-.258),pt(-.216),.099,.118,0x27162c,6);
    b.panel(pt(0),start.angle,1.3,1.38,HALO,0xff387a);
    b.panel(pt(0),start.angle+PI/2,1.24,1.38,HALO,0xff4480);
  }
}
export function makeSakura(scene){
  let seed=27138;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const [mat,glow]=materials(rand),group=new T.Group();group.name='さくら坂';
  const stations=[465,457,449,441,433,425,404,396,388,375,367,359,349,341,333,325,317,309,301,296];
  const rows=[batch(),batch(),batch()],halos=[batch(),batch(),batch()];
  const roots=[];
  const site=(z,dir,minGap)=>{
    for(const s of [0,.56,-.56,1.11,-1.11,1.68,-1.68,2.27,-2.27]){
      const a=anchor(z+s,dir);
      if(a&&roots.every(q=>hypot(q.x-a.x,q.z-a.z)>minGap))return a;
    }
    return null;
  };
  const section=z=>z>415?0:z>352?1:2;
  // Signposts are kept clear of branch bases and oriented to the approach.
  for(const [z,dir,sign] of [[467,1,true],[447,-1,false],[434,1,false],[401,-1,true],[393,1,false],[384,-1,false],[371,1,false],[361,-1,false],[346,1,false],[334,-1,false],[322,1,false],[310,-1,false],[298,1,true]]){
    const a=site(z,dir,2.43);if(!a)continue;
    const k=section(z);light(rows[k],halos[k],a,sign);roots.push(a);
  }
  for(const dir of [-1,1]){
    let prev=null;
    for(let j=0;j<stations.length;j++){
      const z=stations[j]+dir*.38,a=site(z,dir,1.21);
      if(!a)continue;
      const k=section(z);
      plant(rows[k],halos[k],a,rand,j+(dir>0?2:0));
      if(prev)festoon(rows[k],halos[k],prev,a,j);
      roots.push(a);prev=a;
    }
  }
  for(let j=0;j<3;j++){
    rows[j].push(group,mat);halos[j].push(group,glow);
  }
  scene.add(group);return group;
}
