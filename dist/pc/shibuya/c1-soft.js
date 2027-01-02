import {ghostOpacity} from './traffic-ghost.js?v=73';
import {wetSpotCut} from './wet-contrast.js'
import {softClouds} from './rain-sky.js'
import {OPPOSITE,hasOpposite,splitDeck,leftScreen,section} from './c1-opposite.js?v=ramp78';
import {glazing} from './garden-night.js';
import {drawBudokan,budokanClearing} from './c1-budokan.js?v=ramp78';
import {drawKasumi,kasumiClearing} from './c1-kasumi.js?v=ramp78';
import {drawTower,roofLimit,towerWindow} from './c1-tower.js?v=ramp78';
// Highway panorama and perspective-correct wet pavement for the CPU renderer.
import {gateAt,paintGate} from './c1-signs.js?v=ramp78';
import {at,cycle,KASUMI_OPEN,CHIYODA_START,cut,auxiliary,exitAt,tourRoad,loopAt,laneSplit,branchStart,branchEnd,entryLength,loopLength,sections} from './c1-path.js?v=ramp78';
const {sin,cos,min,max,abs,floor,PI}=Math, sat=x=>min(1,max(0,x)),mod=(x,m)=>x-m*floor(x/m);
const rand=n=>{let u=Math.imul(n^0x1abd03,0x7feb352d);u=Math.imul(u^u>>>16,0x846ca68b);return ((u^u>>>16)>>>0)/4294967296};
const tiles=new Map();
const facadeHigh=true; // PC-only artifact: generate a single cached sprite bank.
function sprite(name,w,h,paint){
 if(!tiles.has(name)){
  const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;
  paint(sheet.getContext('2d'));tiles.set(name,sheet);
 }
 return tiles.get(name);
}
function glow(ctx,x,y,r,tint='#ffd7a1',k=1){
 if(r<.8)return;
 const tile=sprite(tint,96,96,g=>{
  const p=g.createRadialGradient(48,48,0,48,48,48);
  for(const [n,a] of [[0,'ff'],[.06,'c8'],[.16,'64'],[.4,'29'],[1,'00']])p.addColorStop(n,tint+a);
  g.fillStyle=p;g.fillRect(0,0,96,96);
 });
 const a=ctx.globalAlpha;ctx.globalAlpha=a*min(1,k);
 ctx.drawImage(tile,x-r,y-r,2*r,2*r);ctx.globalAlpha=a;
}
function facade(key){
 const warm=tiles.get('block'+key);
 if(warm)return warm;
 const work=paintFacade(key);
 let step;do{step=work.next()}while(!step.done);
 return step.value;
}
function* paintFacade(key){
  const sheet=document.createElement('canvas');sheet.width=224;sheet.height=552;
  const g=sheet.getContext('2d');
  let i=3319*key+44312;const r=()=>rand(++i);
  const tint=['#20314b','#273753','#332a43','#17324b','#162138'][key%5];
  const led=['#80dfff','#fc8966','#eecaff','#79b0ff','#ff5c86'][key%5];
  const style=key%4,cols=style===1?9:14,step=166/cols;
  const sky=g.createLinearGradient(0,0,0,552);
  sky.addColorStop(0,tint);sky.addColorStop(.6,'#141b2f');sky.addColorStop(1,'#070d1e');
  g.fillStyle='#142037';g.fillRect(37,20,140,38);g.fillRect(86,11,65,39);g.fillRect(94,0,2,26);
  g.fillStyle=sky;g.fillRect(0,32,224,520);
  g.fillStyle='#c8eaff';g.fillRect(0,32,224,1);
  for(let y=40;y<552;y+=15){
   yield;
   const all=r()>.8,strip=r()>.68;
   const col=r()>.52?'#ffe3a7':r()>.2?'#addefd':'#fbf6ff';
   g.fillStyle='#090e1e';g.fillRect(0,y-1,224,11);
   if(facadeHigh){g.fillStyle='#8594ae55';g.fillRect(0,y+10,224,.8);g.fillStyle='#060c19ac';g.fillRect(0,y+11,224,1.4)}
   for(let k=0;k<cols+6;k++){
    const x=k<cols?step*k:168+(k-cols)*9,ww=k<cols?step-1.5:7.5;
    const lit=all||r()>(strip?.33:.74);
    g.fillStyle=lit?col:tint;g.globalAlpha=lit?.24+r()*.71:.22+r()*.47;
    g.fillRect(x,y,ww,9);g.fillStyle='#fdf9ea';if(lit)g.fillRect(x,y,ww,1.1);
    g.globalAlpha=1;glazing(g,x,y,ww,9,lit,key*5000+y*30+k);
    if(facadeHigh){
      g.fillStyle='#06101e86';g.fillRect(x,y+7.1,ww,1.9);g.fillRect(x,y,.65,9);
      g.fillStyle='#a7bbd345';g.fillRect(x+ww-.7,y,.65,9);
      if(!lit){g.fillStyle='#87b4d522';g.fillRect(x+1,y+1.2,ww*.30,5.9)}
    }
    if(r()>.67){g.fillStyle='#0d1830';g.fillRect(x,y+4,ww,5)}
   }
   g.globalAlpha=1;
   if(style===2||style===3&&y%3<1){g.fillStyle='#555b71';g.fillRect(0,y+11,224,1.4)}
  }
  if(facadeHigh){
    // Same cached sheet, coherent floor-sized illumination. Repaint the
    // previous stippled points as occupied office zones; no live light work.
    const rr=n=>rand(810327+key*9811+n*3319),group=[3,2,4,3][style];
    for(let y=40,j=0;y<552;y+=15,j++){
      const mode=rr(j*31),dark=mode<.34,whole=mode>.90;
      const col=(style===1||rr(j*31+1)<.43)?'#b2a080':'#91adbd';
      const start=floor(rr(j*31+2)*group);
      const width=whole?cols:group;
      for(let k=0;k<cols+6;){
        const n=k<cols?cols:cols+6,span=min(k===0&&start?start:width,n-k);
        const on=!dark&&(whole||rr(j*31+3+k)<.37),tone=on?col:'#15243a';
        // A broad interior pool across adjacent windows; faint sill and
        // mullion remain so building scale is still intelligible nearby.
        const lit=g.createLinearGradient(0,y,0,y+9);
        lit.addColorStop(0,on?'#4b5d72':'#17273b');lit.addColorStop(.24,tone);lit.addColorStop(.72,tone);lit.addColorStop(1,on?'#526274':'#091729');
        for(let t=k;t<k+span;t++){
          const x=t<cols?step*t:168+(t-cols)*9,ww=t<cols?step-1.5:7.5;
          g.fillStyle=lit;g.fillRect(x,y,ww,9);
          g.fillStyle='#09132160';g.fillRect(x,y,ww,.7);g.fillRect(x,y+7.6,ww,1.4);
          g.fillStyle='#030d1d6f';g.fillRect(x,y,.5,9);
          g.fillStyle='#b6cfe834';g.fillRect(x+ww-.6,y,.5,9);
        }
        k+=span;
      }
    }
  }
  if(facadeHigh){
    const f=g.createLinearGradient(0,32,224,32);
    [[0,'#08112066'],[.12,'#597fa51e'],[.34,'#a6cee224'],[.54,'#121b2b38'],[.75,'#4e90b41b'],[1,'#050c19b0']].forEach(([k,t])=>f.addColorStop(k,t));
    g.fillStyle=f;g.fillRect(0,32,224,520);
    const h=g.createLinearGradient(0,32,0,552);h.addColorStop(0,'#77a8d009');h.addColorStop(.55,'#06101c0c');h.addColorStop(1,'#040a1980');g.fillStyle=h;g.fillRect(0,32,224,520);
    for(let x=0;x<166;x+=42){g.fillStyle='#0a1325a0';g.fillRect(x,32,.9,520);g.fillStyle='#9daec74a';g.fillRect(x+.9,32,.65,520);}
    // Different concrete piers / glass curtain-wall modules survive distance.
    const solid=style===1||style===3,stride=solid?2:4;
    for(let k=stride;k<cols;k+=stride){
      const x=k*step,b=solid?3.2:2.1;
      g.fillStyle=solid?'#454653c7':'#14293ba8';g.fillRect(x-b*.5,32,b,520);
      g.fillStyle=solid?'#aeb4be6b':'#aecbe86b';g.fillRect(x-b*.5,32,.72,520);
      g.fillStyle='#07101caa';g.fillRect(x+b*.5-.65,32,.65,520);
    }
    const band=style===1?4:style===2?7:5;
    for(let y=40+band*15;y<552;y+=band*15){
      g.fillStyle=solid?'#454c5bc2':'#1d3045ab';g.fillRect(0,y-1.4,166,3.4);
      g.fillStyle='#a9c2d65d';g.fillRect(0,y-1.4,166,.7);
      g.fillStyle='#050e20bb';g.fillRect(0,y+1.4,166,.7);
    }
  }
  g.fillStyle='#020a1b7d';g.fillRect(167,32,57,520);
  g.fillStyle=tint;g.fillRect(162,32,6,520);
  if(style===1||style===3){g.fillStyle=led;g.fillRect(163,32,2,520);g.fillRect(0,33,165,2)}
  if(style===0){g.fillStyle='#26324c';g.fillRect(0,33,160,30);g.fillStyle=led;g.font='bold 20px sans-serif';g.fillText(['AZURE','TOKYO','ORBIT','NEXUS'][key/4%4],10,55)}
  glow(g,95,8,11,'#ff3539');glow(g,7,32,10,'#ff3539');glow(g,164,32,10,'#ff3539');
  tiles.set('block'+key,sheet);
  return sheet;
}
// This path only runs on machines without WebGL. Do not allocate a
// second set of facade sprites if the tour is restarted.
export function* prepareMotorway(){
 for(let i=0;i<16;i++)if(!tiles.has('block'+i))yield* paintFacade(i);
 yield;panel(36);
 yield;panel(220);
}
function panel(d){
 const gate=gateAt(cycle(d))
 if(gate)return sprite('sign'+gate,920,213,g=>{
   g.scale(920/1024,213/224);paintGate(g,gate)
 })
 const v=d<entryLength?d:entryLength+mod(d-entryLength,loopLength);
 const next=sections.find(p=>p.d>v+10&&p.name.includes('JCT'))||sections.find(p=>p.d>=entryLength)||sections[0];
 const key=d<entryLength?'3':'C1';
 return sprite('sign'+key+next.name,920,213,g=>{
  const bg=g.createLinearGradient(0,0,0,213);bg.addColorStop(0,'#069560');bg.addColorStop(.6,'#007250');bg.addColorStop(1,'#004332');
  g.fillStyle=bg;g.fillRect(0,0,920,213);g.strokeStyle='#efffeb';g.lineWidth=5;g.strokeRect(5,5,910,203);
  g.fillStyle='#f8fff8';g.textAlign='center';g.font='bold 77px "Noto Sans CJK JP", sans-serif';g.fillText(next.name.replace(/JCT|ジャンクション/g,''),338,94,286);
  g.font='bold 36px sans-serif';g.fillText(next.en||'JCT',338,143,299);
  g.font='bold 48px sans-serif';g.fillText('JCT',338,191);
  g.beginPath();g.arc(102,106,65,0,PI*2);g.stroke();
  g.font='bold 75px sans-serif';g.fillText(key,102,132,99);
  g.font='bold 56px "Noto Sans CJK JP", sans-serif';g.fillText('都心環状線',694,96,290);g.font='bold 32px sans-serif';g.fillText('Inner Circular',694,148,290);
  for(const x of [503,872]){g.lineWidth=14;g.beginPath();g.moveTo(x,171);g.lineTo(x,48);g.moveTo(x-26,82);g.lineTo(x,47);g.lineTo(x+26,82);g.stroke()}
 });
}
// Match the four front fascias in cars.js. Glow is added after the mesh
// pass, depth-tested against the centre barrier, other cars and tunnel walls.
const lensY=[.586,.636,.62,.756], nose=[2.336,2.056,2.33,2.34];
export function headlamps(s,cam,emit){
 for(const car of s.highway.oncoming||[]){
  if(!ghostOpacity(car)||!car.obj?.visible||car.tunnel&&s.highway.tunnel)continue;
  const t=car.obj.matrixWorld.elements;
  const dx=cam.position.x-t[12],dz=cam.position.z-t[14];
  const facing=-(dx*t[8]+dz*t[10])/max(1,Math.hypot(dx,dz));
  if(facing<.25)continue;
  const y=lensY[car.kind],z=-nose[car.kind];
  const warm=car.kind>=2,R=warm?255:191,G=warm?222:231,B=warm?176:255;
  const k=sat((facing-.25)*1.6)*ghostOpacity(car);
  for(const x of [-.63,.63]){
   const X=t[0]*x+t[4]*y+t[8]*z+t[12],Y=t[1]*x+t[5]*y+t[9]*z+t[13],Z=t[2]*x+t[6]*y+t[10]*z+t[14];
   emit(X,Y,Z,1.82,R,G,B,k*.84);
   emit(X,Y,Z,.46,R,G,B,k*2.45);
  }
 }
}
let noise;
function pavement(points,pix,w,h,s,eye){
 noise??=Float32Array.from({length:65536},(_,i)=>rand(i)-.5);
 const wet=s.rain?1:.46,side=s.highway.side||0,D=s.highway.d;
 // Reflect each pair of lamps, installed 32m apart, about deck height.
 const car=s.car||at(D,side),a=car.a-(s.highway.yaw||0),ex=eye[12]-car.x,ez=eye[14]-car.z;
 const flashX=car.obj?.visible&&car.obj.userData.signalLights?.rear[0];
 const lateral=side+ex*cos(a)+ez*sin(a),along=ex*sin(a)-ez*cos(a);
 const height=max(.62,eye[13]-car.y-along*(car.grade||0));
 const mirror=height/(height+7.77),mid=lateral*(1-mirror);
 const start=(D+along)*(1-mirror)+12*mirror,period=mirror*32;
 // Mirror each pair of headlights on the film of water. Reflection centres
 // move as the viewing height changes, with longer streaks at grazing angles.
 const lights=[];
 for(const car of s.highway.oncoming||[]){
  if(!ghostOpacity(car)||car.deckLight===0||!hasOpposite(car.d))continue;
  const head=car.d-D-nose[car.kind],range=head-along;
  if(range<1||range>136)continue;
  const u=height/(height+lensY[car.kind]);
  lights.push({head,side:car.side-OPPOSITE,inv:1/range,
   strength:ghostOpacity(car)*(car.deckLight??1)*sat((136-range)/60),warm:car.kind>=2,
   centre:along+range*u,span:1.5+min(10,.123*range)})
 }
 // Inverse-depth interpolation keeps the asphalt, joints and paint stationary
 // across grades. Original canvas pixels serve as an occlusion mask.
 function tri(A,B,C,tunnel,through,opposing,beams){
  if(A.y>B.y)[A,B]=[B,A];if(A.y>C.y)[A,C]=[C,A];if(B.y>C.y)[B,C]=[C,B];
  const by=B.y-A.y,cy=C.y-A.y,bx=B.x-A.x,cx=C.x-A.x,det=bx*cy-cx*by;
  if(abs(det)<.01)return;
  const y0=max(0,Math.ceil(A.y-.5)),y1=min(h,Math.ceil(C.y-.5));if(y0>=y1)return;
  const s0=cx/cy,s1=bx/(by||1),s2=(cx-bx)/(cy-by||1);
  const ux=((B.u-A.u)*cy-(C.u-A.u)*by)/det,uy=((C.u-A.u)*bx-(B.u-A.u)*cx)/det;
  const dx=((B.d-A.d)*cy-(C.d-A.d)*by)/det,dy=((C.d-A.d)*bx-(B.d-A.d)*cx)/det;
  const zx=((B.z-A.z)*cy-(C.z-A.z)*by)/det,zy=((C.z-A.z)*bx-(B.z-A.z)*cx)/det;
  for(let y=y0;y<y1;y++){
   const v=y+.5-A.y,l=A.x+s0*v,r=v<by?A.x+s1*v:B.x+s2*(v-by);
   const xa=max(0,Math.ceil(min(l,r)-.5)),xb=min(w,Math.ceil(max(l,r)-.5));
   const xx=xa+.5-A.x;
   let z=A.z+zx*xx+zy*v,u=A.u+ux*xx+uy*v,b=A.d+dx*xx+dy*v;
   for(let k=(y*w+xa)*4,last=(y*w+xb)*4;k<last;k+=4,z+=zx,u+=ux,b+=dx){
    if(abs(pix[k]-17)+abs(pix[k+1]-24)+abs(pix[k+2]-36)>15)continue;
    const q=1/z,x=u*q,fw=b*q,d=D+fw,ax=abs(x),sx=through||opposing?99:abs(x-side);
    const grain=noise[((floor(x*52)+floor(d*52)*2077)&65535)];
    const ripple=noise[((floor(x*14)+floor(d*33)*313)&65535)];
    const rough=.95+grain*.47+ripple*.23;
    const pool=abs(mod(d+2,32)-16),ill=1-pool/16;
    const tyre=abs(abs(ax-1.78)-.71);
    const seam=abs(mod(d+8,48)-24)<.045&&q<19;
    let t=(tunnel?37:21)+grain*11+5*ripple+(tunnel?5:12)*ill-sat(1-tyre*4)*5-(seam?11:0);
    const shade=s.rain&&!tunnel ? .80 : 1;
    let R=t*shade,G=(t+6)*shade,Bb=(t+15)*shade;
    const stripe=abs(ax-(tunnel?2.82:2.08)+.23*ripple);
    const glow=(tunnel?.68:.23+ill*.66)*rough*wet*(s.rain&&!tunnel ? .81 : 1);
    const hot=(1/(1+stripe*stripe*16)+.38/(1+stripe*stripe))*glow;
    const lamps=sat(.8-abs(ax-3.95)*1.7)*rough*wet*ill;
    R+=hot*116+lamps*66;G+=hot*(tunnel?82:108)+lamps*68;Bb+=hot*(tunnel?48:95)+lamps*78;
    if(s.rain&&!tunnel&&!through&&!opposing){
     const lane=abs(x-mid+.24*ripple+.05*grain)-mirror*2.88;
     const alongPulse=mod(d-start+period*.5+.6*ripple,period)-period*.5;
     const band=lane/(.12+.012*min(30,q));
     const core=sat(1-q/60)*(.85+grain*.29+ripple*.15)/(1+.39*alongPulse*alongPulse);
     const golden=core*(1/(1+band*band)+.36/(1+.11*band*band));
     R=R*.72+golden*151;G=G*.76+golden*102;Bb=Bb*.87+golden*52;
    }
    if(s.rain&&!tunnel){
     // Subtract the underlying asphalt before measuring lamp highlights.
     const open=!through&&!opposing;
     const r0=R-t*shade*(open?.72:1),g0=G-(t+6)*shade*(open?.76:1),b0=Bb-(t+15)*shade*(open?.87:1);
     const cut=wetSpotCut(r0,g0,b0);
     R-=cut*r0;G-=cut*g0;Bb-=cut*b0;
    }
    if(fw>1.2&&fw<33){
     const beam=sat(min(fw-1.2,(33-fw)*.056))*sat(1-abs(sx-.65)/(.8+.19*fw))*rough;
     R+=51*beam;G+=67*beam;Bb+=93*beam;
    }
    if(fw< -1.65&&fw> -9){
     const trail=sat(1-abs(fw+2.25)*.155)*sat(1-abs(sx-.58)*2)*rough;
     if(s.rain&&!tunnel){
       const axis=(sx-(s.taxi?.73:.54)+.07*ripple)/(.082-.031*fw);
       const strip=sat(1-abs(fw+2.43)*.17)*rough/(1+axis*axis);
       R+=(trail*.38+1.1*strip)*(s.brake?164:106);G+=strip*6;Bb+=strip*10;
       if(flashX&&!through&&!opposing){
         const delta=x-side-flashX+.05*ripple;
         const spill=sat(1-abs(fw+2.43)*.17)*rough/(1+delta*delta*63);
         R+=spill*132;G+=spill*106;
       }
     }else{R+=trail*(s.brake?156:95);G+=trail*4;Bb+=trail*7}
    }
    if(sx<1.22&&abs(fw)<2.68){
     const shadow=1-.8*sat((1.22-sx)*2.7)*sat((2.68-abs(fw))*1.95);R*=shadow;G*=shadow;Bb*=shadow;
    }
    if(opposing){
     for(const light of beams){
      const ahead=light.head-fw;
      if(ahead<0||ahead>38)continue;
      // A short diffuse patch remains in dry weather. A separate pair of
      // mirror streaks catches the grit and breaks up on the wet surface.
      const off=abs(x-light.side),spread=.38+.107*ahead;
      const cone=sat(min(ahead*1.9,(29-ahead)/23))*sat(1-abs(off-.63)/spread);
      let bright=cone*rough*52;
      if(s.rain){
       const k=(fw-along)*light.inv;
       const axis=(lateral-OPPOSITE)*(1-k)+light.side*k;
       const across=abs(x-axis+.123*ripple+.064*grain)-.63*k;
       const water=.51+noise[(floor(x*3)+floor(d*2)*311)&65535]*.43;
       const rx=across/(.17-water*.112+min(.29,.0021*q));
       const ry=(fw-light.centre+.46*ripple)/light.span;
       const core=1/(1+rx*rx+ry*ry*1.64);
       const haze=1/(1+rx*rx*.09+ry*ry*.73);
       const spec=(252*core+89*haze)*(.42+water+ripple*.46+grain*.17);
       bright+=spec*sat(ahead*2)*sat((38-ahead)/12)*(seam?.36:1);
      }
      bright*=light.strength;
      R+=bright*(light.warm?1:.65);G+=bright*.87;Bb+=bright*(light.warm?.65:1);
     }
    }
    const dash=mod(d,12);
    let line=max(.084-abs(ax-3.61),dash<6?.083-ax:-5);
    if(opposing){
     const tip=mod(-d,128),lane=abs(ax-1.78);
     if(tip<5.8)line=max(line,tip<4.5?.09-lane:.102-abs(lane-(5.8-tip)*.46));
    }
    if(line>-.14){
     const fade=sat(.5+line/min(.28,.013+.0022*q))*(.89+.16*grain+.09*ripple);
     R+=(218-R)*fade;G+=(227-G)*fade;Bb+=(230-Bb)*fade;
    }
    const fog=sat((q-27)/154);
    pix[k]=R+(60-R)*fog;pix[k+1]=G+(64-G)*fog;pix[k+2]=Bb+(92-Bb)*fog;
   }
  }
 }
 // Nearer spans own the pavement mask where two roads overlap in projection.
 for(let i=points.length-1;i>=0;i--){
  const [a,b,c,d,t,through,opposing]=points[i];
  const beams=opposing?lights.filter(l=>l.head>=a.d/a.z&&l.head<=a.d/a.z+42):null;
  tri(a,b,c,t,through,opposing,beams);tri(a,c,d,t,through,opposing,beams)
 }
}
export function motorway(ctx,cam,s,w,h,rgba,barrier=()=>{},rainLamps){
 const D=s.highway.d,M=cam.matrixWorldInverse.elements,F=h*.5*cam.projectionMatrix.elements[5];
 const eye=cam.matrixWorld.elements,heading=Math.atan2(-eye[8],eye[10]),horizon=h*.5-F*eye[9]/max(.4,eye[5]);
 const points=[],sides=[-1,1];
 function project(x,y,z){
  const depth=-(M[2]*x+M[6]*y+M[10]*z+M[14]),q=F/max(depth,.16);
  return {x:w*.5+(M[0]*x+M[4]*y+M[8]*z+M[12])*q,y:h*.5-(M[1]*x+M[5]*y+M[9]*z+M[13])*q,q,depth};
 }
 function station(d,road=loopAt){
  const p=road(d),X=cos(p.a),Z=sin(p.a);
  const pt=(x,y)=>project(p.x+X*x,p.y+y,p.z+Z*x);
  return {d,p,pt,L:pt(-4.76,0),R:pt(4.76,0)};
 }
 function line(a,b,col,width){
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=col;ctx.lineWidth=max(.52,width);ctx.stroke();
 }
 function quad(a,b,c,d,col,seal=false){
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();
  ctx.fillStyle=col;ctx.fill();
  if(seal){ctx.strokeStyle=col;ctx.lineWidth=col==='#111824'?2.75:1.4;ctx.stroke()}
 }
 function gradient(y1,y2,...colors){
  const g=ctx.createLinearGradient(0,y1,0,y2);
  colors.forEach((col,n)=>g.addColorStop(n/(colors.length-1),col));return g;
 }
 ctx.save();
 ctx.fillStyle=s.highway.midnight?gradient(0,max(8,horizon*1.24),'#010310','#050b21','#0b1631','#1b2341','#111b35'):
   s.rain?gradient(0,max(8,horizon*1.24),'#020616','#0b1830','#1b2b49','#46314b','#212e4a'):
   gradient(0,max(8,horizon*1.24),'#050a1b','#101e3c','#263359','#72516a','#323b58');
 ctx.fillRect(0,0,w,h);
 softClouds(cam,s,w,h,horizon,null,ctx);
 // Distant skyline turns at the camera heading. Nearby buildings exhibit parallax.
 for(let n=-20;n<=20;n++){
  const step=PI/40,j=floor(heading/step)+n,a=step*j-heading;
  if(abs(a)>1.49)continue;
  const id=mod(j,80),x=w*.5+F*Math.tan(a),bh=F*(.11+.32*rand(id+43)),bw=F*.099/cos(a)**2;
  ctx.globalAlpha=s.highway.midnight?.26:.41;ctx.drawImage(facade(id%12),x,horizon-bh*.7,bw,bh*1.3);
 }
 ctx.globalAlpha=1;
 const vista=towerWindow(D);
 if(vista){
  // A far bank of low blocks under the elevated carriageway. Keep it
  // anchored below the horizon when the chase camera tilts towards Shiba.
  ctx.globalAlpha=vista;
  ctx.fillStyle=gradient(horizon,h,'#253353','#111b30','#080d1b');
  ctx.fillRect(0,horizon,w,h-horizon);
  const strip=sprite('minato',768,280,g=>{
   for(let i=0;i<28;i++){
    const x=i*28,y=rand(147+i)*62;
    g.drawImage(facade(i%12),x,y,36,280);
   }
  });
  const width=F*1.6;
  for(let a=-mod(heading/(PI*.5),1)*width;a<w;a+=width){
    ctx.drawImage(strip,a,horizon-F*.075,width,F*.55);
  }
 }
 ctx.globalAlpha=1;
 const buildings=[];
 for(let j=floor(D/33)-2;j<=floor(D/33)+11;j++){
  for(const side of sides){
   const seed=2*j+(side===1?1:0),d=j*33+rand(seed+823)*14;
   const p=at(d,side*(23+rand(seed+633)*28)+(side>0&&hasOpposite(d)?OPPOSITE:0)),b=project(p.x,p.y-14,p.z);
   if(b.depth<4||budokanClearing(p.x,p.z,21)||kasumiClearing(p.x,p.z,21))continue;
   const width=17+rand(seed+844)*16,height=min(31+rand(seed+379)*62,roofLimit(p,width*.65)+14-p.y);
   if(b.x+width*b.q<0||b.x-width*b.q>w)continue;
   buildings.push({p,b,width,height,key:mod(seed,16),side});
  }
 }
 buildings.sort((a,b)=>b.b.depth-a.b.depth);
 drawTower(ctx,project,s,sprite,w);
 drawBudokan(ctx,project,s,w,h);
 drawKasumi(ctx,project,s,sprite,w,h);
 if(vista){
  // Overlapping apartment roofs put the tower's feet behind the city.
  const strip=sprite('shiba-shops',768,200,g=>{
   for(let i=0;i<40;i++){
    const x=i*19.2,y=rand(214+i)*22;
    g.drawImage(facade(i%12),x,y,25,190);
   }
  });
  const width=F*1.5;
  ctx.globalAlpha=.94*vista;
  for(let a=-mod(heading/(PI*.5),1)*width;a<w;a+=width)
    ctx.drawImage(strip,a,horizon-F*.076,width,F*.37);
  ctx.globalAlpha=1;
 }
 for(const {p,b,width,height,key,side} of buildings){
  const top=project(p.x,p.y-14+height,p.z),W=b.q*width;
  ctx.globalAlpha=sat(1.05-b.depth*.00285)*sat((b.depth-4)*.05);
  if(vista&&b.y<h){
    const previous=ctx.globalAlpha;ctx.globalAlpha*=vista;
    ctx.fillStyle='#101b34';ctx.fillRect(b.x-W*.5,b.y-1,W,h-b.y+1);ctx.globalAlpha=previous;
  }
  ctx.save();ctx.translate(b.x,b.y);if(key%4!==0)ctx.scale(side,1);ctx.drawImage(facade(key),-W*.5,top.y-b.y,W,b.y-top.y);ctx.restore();
 }
 ctx.globalAlpha=1;
 const stations=[];
 for(let d=floor(D/4)*4-20;d<=D+240;d+=4)stations.push(station(d));
 const end=stations[stations.length-1];
 if(end.p.tunnel&&end.L.depth>0){
  const p=end.pt;
  quad(p(-4.85,0),p(4.85,0),p(4.85,5.7),p(-4.85,5.7),'#342937',true);
  const center=p(0,2.3);glow(ctx,center.x,center.y,center.q*4.8,'#ffbb66',.34);
 }
 function uv(p,x,d){const z=p.q/F;return {x:p.x,y:p.y,u:x*z,z,d:(d-D)*z}}
 for(let i=stations.length-2;i>=0;i--){
  const A=stations[i],B=stations[i+1],d=A.d,a=A.pt,b=B.pt,t=A.p.tunnel;
  const twin=hasOpposite(d)&&!t,outer=OPPOSITE+4.7;
  const q=max(.1,min(600,(B.L.q+B.R.q)*.5));
  const k=mod(d,32),hour=.54+.46*cos((d-14)*PI/16);
  const km=cycle(d),branch=km>=branchStart&&km<branchEnd+48
  // The ramp can be in view even when the main carriageway is behind us.
  const mainVisible=max(A.L.depth,A.R.depth,B.L.depth,B.R.depth)>=.1&&
    min(A.L.x,A.R.x,B.L.x,B.R.x)<=w+35&&
    (max(A.L.x,A.R.x,B.L.x,B.R.x)>=-35||twin&&max(a(outer,0).x,b(outer,0).x)>=-35);
  const P=branch&&station(km,exitAt),Q=branch&&station(km+4,exitAt);
  if(branch&&max(P.L.depth,P.R.depth,Q.L.depth,Q.R.depth)>.1){
   const nose=km<branchStart+104
   const l=nose?A.L:P.R,r=nose?B.L:Q.R
   quad(P.L,l,r,Q.L,'#111824',true)
   points.push([uv(P.L,-4.76,d),uv(l,min(4.76,-laneSplit(km)-4.76),d),
      uv(r,min(4.76,-laneSplit(km+4)-4.76),d+4),uv(Q.L,-4.76,d+4),false,!tourRoad])
   for(const sign of sides){
    if(nose&&sign>0)continue
    const x=4.7*sign,H=km>=branchEnd-32?.18:.9
    quad(P.pt(x,.012),P.pt(x,H),Q.pt(x,H),Q.pt(x,.012),'#455165',true)
    line(P.pt(x,H),Q.pt(x,H),'#c6d7dd',min(P.L.q,100)*.14)
   }
  }
  if(!mainVisible&&!(branch&&tourRoad&&gateAt(km)))continue;
  const extra=auxiliary(km),farExtra=auxiliary(km+4)
  if(extra||farExtra){
   const L=a(-4.76-extra,0),R=b(-4.76-farExtra,0)
   quad(L,A.L,B.L,R,'#111824',true)
   points.push([uv(L,-4.76-extra,d),uv(A.L,-4.76,d),uv(B.L,-4.76,d+4),uv(R,-4.76-farExtra,d+4),false,true])
   line(a(-3.62-extra,.02),b(-3.62-farExtra,.02),'#e3ecf3',q*.16)
   if(km>=10800&&km<11224&&k%16<8){
    line(a(-5.3,.03),b(-5.3,.03),'#ba523c',q*.83)
    line(a(-1.8,.03),b(-1.8,.03),'#3864a5',q*.83)
   }
  }
  if(cut(km)){
   for(const x of [branch?-29:-5.4,14.95]){
    quad(a(x,-1),a(x,6.8),b(x,6.8),b(x,-1),'#3d4859',true)
    line(a(x,6.8),b(x,6.8),'#bac4cf',q*.19)
    line(a(x,0),a(x,6.8),'#242b36',q*.07)
   }
   for(const mid of [12360,12520,12760,12880,13500,13648])if(abs(km-mid)<10){
     quad(a(-6,7.6),a(16,7.6),b(16,7.6),b(-6,7.6),'#171c29',true)
     if(km===mid-8)line(a(-6,8),a(16,8),'#556075',q*.81)
   }
  }
  for(const [mid,span,dir] of [[4460,146,1],[11210,164,1],[15400,180,-1],[17860,136,1]]){
    if(abs(km-mid)>=span)continue
    const t=(km-mid)/span,v=t+4/span,x=4+dir*25*t+7*t*t,u=4+dir*25*v+7*v*v,y=10.9+2.1*t
    quad(a(x-5.6,y),a(x+5.6,y),b(u+5.6,y),b(u-5.6,y),'#151a27',true)
    for(const r of sides)line(a(x+r*5.6,y+.5),b(u+r*5.6,y+.5),'#57647a',q*1.4)
    if(km%40===0){const p=x<4?-11:21;line(a(p,-8),a(p,y-1),'#475268',q*2);line(a(p,y-1),a(x,y-1),'#475268',q*1.6)}
  }
  const split=splitDeck(km),gap=km>=KASUMI_OPEN&&km<CHIYODA_START;
  if(twin&&split){
   // At the crossover the upper surface hides the entire lower deck.
   const f=section(km),g=section(km+4);
   if(f.dx===0&&g.dx===0){
    const L=OPPOSITE-4.76,R=OPPOSITE+4.76;
    const p=a(L,-f.drop),r=a(R,-f.drop),v=b(R,-g.drop),u=b(L,-g.drop);
    quad(p,r,v,u,'#111824',true);
    points.push([uv(p,-4.76,d),uv(r,4.76,d),uv(v,4.76,d+4),uv(u,-4.76,d+4),false,false,true]);
    quad(r,a(outer,.87-f.drop),b(outer,.87-g.drop),v,'#445068',true);
    line(a(outer,1.12-f.drop),b(outer,1.12-g.drop),'#94a4bc',q*.1);
   }
  }else if(twin){
   const L=OPPOSITE-4.76,R=OPPOSITE+4.76;
   const p=a(L,0),r=a(R,0),v=b(R,0),u=b(L,0);
   quad(p,r,v,u,'#111824',true);
   points.push([uv(p,-4.76,d),uv(r,4.76,d),uv(v,4.76,d+4),uv(u,-4.76,d+4),false,false,true]);
   quad(r,a(outer,.87),b(outer,.87),v,gradient(r.y,a(outer,.87).y,'#202a40','#626e83'),true);
   if(gap)quad(a(outer,.84),a(outer,3.6),b(outer,3.6),b(outer,.84),'#4a5364',true);
   line(a(outer,.86),b(outer,.86),'#a0b0cc',q*.11);
   line(a(outer,1.22),b(outer,1.22),'#94a4bc',q*.1);
   line(a(outer,.82),a(outer,1.25),'#45546c',q*.11);
   if(k===12){
    const light=a(outer-2.02,7.78);
    line(a(outer,.74),a(outer,7.4),'#617185',q*.12);
    line(a(outer,7.4),light,'#879caf',q*.13);
    line(a(outer-1.52,7.68),light,'#e4faff',q*.16);
    if(light.depth>1)glow(ctx,light.x,light.y,min(h*.27,q*2.04),'#abdfff',.78);
   }
   if((!hasOpposite(d+4)||B.p.tunnel)&&u.depth>.16){
    const y=5.65;
    // A short view down the other bore keeps cars anchored to the
    // carriageway until they emerge past the central pier.
    ctx.save();
    quad(b(L,0),b(R,0),b(R,y),b(L,y),'#1c1721');
    ctx.clip();
    const axis=B.p,dx=sin(axis.a),dz=-cos(axis.a);
    function bore(x,h,d){
     return project(axis.x-dz*x+dx*d,axis.y+h+axis.grade*d,axis.z+dx*x+dz*d)
    }
    quad(u,v,bore(R,0,70),bore(L,0,70),'#33303a');
    for(const sign of sides){
     const x=OPPOSITE+sign*4.68;
     quad(bore(x,0,0),bore(x,y,0),bore(x,y,70),bore(x,0,70),'#59473f');
     line(bore(x,1.18,0),bore(x,1.18,70),'#896845',q*.15);
     for(let k=2;k<68;k+=8){
      const p=bore(x-sign*.87,5.07,k);
      line(p,bore(x-sign*.87,5.07,k+2),'#ffdab4',p.q*.18);
      glow(ctx,p.x,p.y,p.q*1.33,'#ffb566',.73);
      line(bore(OPPOSITE,.01,k),bore(OPPOSITE,.01,k+4),'#b8ab99',p.q*.108);
     }
    }
    ctx.restore();
    quad(b(L,y),b(R,y),b(R,8.1),b(L,8.1),'#34425d');
    for(const sign of sides){
     const x=OPPOSITE+4.61*sign,r=OPPOSITE+3.45*sign;
     quad(b(x,4.33),b(r,y),b(x,y),b(x+sign*.25,4.33),'#374860');
     line(b(x,0),b(x,4.33),'#75849a',q*.24);
     line(b(x,4.33),b(r,y),'#75849a',q*.16);
     const red=b(OPPOSITE+1.78*sign,6.3);
     glow(ctx,red.x,red.y,min(40,q*.62),'#ff481f');
    }
   }
  }
  quad(A.L,A.R,B.R,B.L,'#111824',true);
  points.push([uv(A.L,-4.76,d),uv(A.R,4.76,d),uv(B.R,4.76,d+4),uv(B.L,-4.76,d+4),t]);
  if(t){
   quad(a(-3.45,5.65),a(3.45,5.65),b(3.45,5.65),b(-3.45,5.65),'#282839',true);
   for(const u of [-2.2,0,2.2])line(a(u,5.65),b(u,5.65),'#181e2c',q*.078);
   if(k%8===0)line(a(-3.45,5.65),a(3.45,5.65),'#101725',q*.086);
  }
  for(const sign of sides){
   const x=sign*4.7-(sign<0?extra:0),u=sign*3.45;
   function band(lo,hi,col,seal=false){
    quad(a(x,lo),a(x,hi),b(x,hi),b(x,lo),col,seal);
   }
   if(branch&&sign===-1&&km<branchStart+104)continue
   if(branch&&sign===-1&&km===branchStart+104){
    line(a(x,0),a(x,1.53),'#ffab2e',q*.49)
    const p=a(x,1.59)
    glow(ctx,p.x,p.y,q*1.2,'#ff9e1e',.94)
   }
   if(t){
    band(.1,4.33,gradient(b(x,4.33).y,b(x,.27).y,'#8d735e','#d7b893','#908479','#463f44'),true);
    quad(a(x,4.33),a(u,5.65),b(u,5.65),b(x,4.33),'#5c514e',true);
    band(1.24,1.47,'#204f6a');band(1.53,1.58,'#d89739');
    if(q>6){
     for(let j=1.86;j<4.32;j+=.49)line(a(x,j),b(x,j),'#473c3d66',q*.013);
     line(a(x,1),a(x,4.33),'#624f49',q*.026);
    }
    line(a(u,5.55),b(u,5.55),'#131a25',q*.28);
    if(k%8===0){
     const p=a(u,5.49),e=b(u,5.49);
     line(p,e,'#ffb455',q*.23);line(p,e,'#fffbe3',q*.12);
     if(p.depth>1&&p.x>-65&&p.x<w+65)glow(ctx,p.x,p.y,min(h*.28,q*1.38),'#ffbe5d',.6);
    }
    if(mod(d,56)===0){
     band(1.63,2.34,'#156349');band(1.93,2.08,'#d8ffdf');
    }
   }
   if(sign>0&&twin&&!split){
    if(gap){
     barrier(a(x,-.1),a(x,1.74),b(x,1.74),b(x,-.1));
     band(-.04,1.74,'#465365',true);
     band(1.64,1.74,'#a7afbd');
     band(.07,.17,'#202b3a');
     continue;
    }
    // A single concrete median leaves a sightline onto wet opposing lanes.
    // The depth mask prevents projected wheels and lamps crossing the wall.
    barrier(a(x,-.1),a(x,.62),b(x,.62),b(x,-.1));
    let wash=0;
    for(const car of s.highway.oncoming||[]){
     const lead=car.d-d;
     if(ghostOpacity(car)&&!car.tunnel&&lead>0&&lead<26)
      wash+=ghostOpacity(car)*(car.deckLight??1)*sin(PI*lead/26)*(car.side<OPPOSITE?1:.4);
    }
    const l=floor(74+hour*29+min(92,84*wash));
    band(-.04,.59,gradient(a(x,.09).y,a(x,.61).y,'#19243a','#485369'),true);
    band(.04,.116,'#121a2b');
    quad(a(x,.59),a(x+.26,.59),b(x+.26,.59),b(x,.59),'rgb('+l+','+(l+14)+','+(l+30)+')',true);
    if(q>5)line(a(x,.045),a(x,.59),'#2a3644',q*.024);
    if(k%8===0){
     const p=a(x,.46);
     if(p.depth>.4)glow(ctx,p.x,p.y,min(28,.34*q),'#ff8c2e',.9);
    }
    continue;
   }
   if(split&&sign>0)barrier(a(x,-10),a(x,.86),b(x,.86),b(x,-10));
   if(!t&&sign<0&&(gap||leftScreen(km))){
    const top=gap?5.38:4;
    band(.79,top,gradient(a(x,top).y,a(x,.79).y,'#38485a','#5a6a79','#283345'),true);
    band(top-.08,top,'#a6b2ba');
    if(q>3){
     for(let y=1.44;y<top;y+=gap?1.4:.48)band(y,y+.038,'#364254');
     line(a(x,.84),a(x,top),'#8494a4',q*.12);
    }
   }
   if(t)barrier(a(x,-.1),a(x,5.7),b(x,5.7),b(x,-.1));
   const strength=floor(35+56*hour+(t?21:0));
   const shade='rgb('+strength+','+(strength+8)+','+(strength+22)+')';
   band(-.025,.86,gradient(a(x,.22).y,a(x,.89).y,'#1b2231',shade),true);
   band(.71,.835,'#aba9a5');band(.04,.14,'#080f1d');
   if(q>4)line(a(x,.04),a(x,.86),'#182431',q*.024);
   if(!t){
    line(a(x,.83),a(x,1.31),'#3d485c',q*.115);
    band(1.04,1.22,'#344258');band(1.19,1.25,'#bdcce0');
    band(.91,.96,'#8794a7');
   }
   if(k%8===0){
    const p=a(x,.59);if(p.depth>.4&&p.x>-24&&p.x<w+24){
     glow(ctx,p.x,p.y,min(52,.43*q),'#ff7317',.81);
     ctx.fillStyle='#ffd594';ctx.fillRect(p.x-q*.03,p.y-q*.057,max(1,q*.06),max(.8,q*.114));
    }
   }
   if(!t&&k===12){
    const p=a(x,7.32),e=a(sign*2.69,7.77);
    if(rainLamps&&d-D<48)rainLamps.offer(A.p.x+cos(A.p.a)*sign*2.69,A.p.y+7.77,A.p.z+sin(A.p.a)*sign*2.69,0xffcd89);
    if(p.depth>1){
     line(a(x,.68),p,'#303e52',q*.135);line(a(x,.68),p,'#92a1ae',q*.036);
     line(p,e,'#556176',q*.113);
     line(a(sign*3.26,7.7),e,'#fffbdc',max(1.2,q*.12));
     glow(ctx,e.x,e.y,min(h*.25,q*2.4),'#ffcd89',.88);
     glow(ctx,e.x,e.y,min(h*.085,q*.6),'#fffbea',.93);
    }
   }
  }
  if(t&&!stations[i-1]?.p.tunnel&&a(0,0).depth>.2){
   quad(a(-12,5.66),a(12,5.66),a(12,8.14),a(-12,8.14),'#334053');
   line(a(-12,8.14),a(12,8.14),'#9dafbd',q*.13);
   for(const sign of sides){
    const x=sign*4.7,r=sign*3.45,o=sign>0?OPPOSITE-4.7:sign*12;
    quad(a(o,-9),a(x,-9),a(x,5.66),a(o,5.66),'#27344a',true);
    barrier(a(o,-9),a(x,-9),a(x,5.66),a(o,5.66));
    quad(a(r,5.66),a(x,4.33),a(x,5.66),a(r,5.66),'#27344a',true);
    line(a(x,.18),a(x,4.33),'#8a95a3',q*.17);
    line(a(x,4.33),a(r,5.65),'#8a95a3',q*.17);
    const green=a(1.78*sign,6.34);glow(ctx,green.x,green.y,q*.76,'#34ff9a');
    line(a(1.56*sign,6.34),a(2*sign,6.34),'#abffdf',q*.095);
    for(let j=0;j<4;j++){
     const x=sign*(4.89+.32*j);
     line(a(x,1.04),a(x+sign*.29,1.62),'#ffb251',q*.16);
    }
   }
   line(a(-3.45,5.61),a(3.45,5.61),'#deefff',q*.083);
  }
  if(!t&&(gateAt(km)||d>50&&mod(d,208)===12&&(!tourRoad||d<branchStart-600))){
   const a=tourRoad&&branch?station(d,exitAt).pt:A.pt;
   const L=a(-4.57,7.03),R=a(4.57,7.03),bottom=a(-4.57,4.93),top=a(0,7.03);
   if(top.depth>1&&top.y>-h*.6&&R.x>L.x){
    for(const sign of sides)line(a(sign*4.54,.72),a(sign*4.54,7.06),'#77818e',q*.19);
    line(L,R,'#222f3f',q*.22);line(a(-4.57,4.91),a(4.57,4.91),'#17222f',q*.23);
    ctx.save();ctx.transform((R.x-L.x)/920,(R.y-L.y)/920,(bottom.x-L.x)/213,(bottom.y-L.y)/213,L.x,L.y);
    ctx.drawImage(panel(d),0,0);ctx.restore();
   }
  }
 }
 ctx.restore();
 rgba.set(ctx.getImageData(0,0,w,h).data);
 pavement(points,rgba,w,h,s,eye);
}
