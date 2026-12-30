import {bronze} from './hachi-bronze.js?v=157';
// Shibuya station forecourt. The original five crossing ways, stop bars,
// traffic signals and kerbs live in streets.js. These buildings use their
// PLATEAU outlines. Glazing, signs, sculpture and night lighting are hand-built.
import * as T from './three.js';
import {canopyBatch} from './streets.js';
import {buildings,ground} from './geo.js';

export const replace=[2003,1412,1431,1432];
const {sin,cos,PI,hypot,max,min}=Math;
const tau=2*PI;
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const W=1536,H=1280;
function paint(){
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d',{alpha:false}),R=rng(302);
  const rect=(x,y,w,h,v)=>{g.fillStyle=v;g.fillRect(x,y,w,h)};
  function gradient(x,y,w,h,...colors){
    const t=g.createLinearGradient(x,y,x+w,y+h);colors.forEach((s,i)=>t.addColorStop(i/(colors.length-1),s));return t;
  }
  function text(t,x,y,size,w,color,weight=800){
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
    g.font=weight+' '+size+'px "Helvetica Neue",Arial,"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
    g.fillText(t,x,y,w)
  }
  function line(x,y,a,b,color,w=1){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
  }
  function tile(x,y,w,h,draw){
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);
    draw(w,h);g.restore();
    return [(x+1.2)/W,1-(y+h-1.2)/H,(w-2.4)/W,(h-2.4)/H]
  }
  function glass(x,y,w,h,n,shop=false){
    g.save();g.translate(x,y);
    const unit=w/n;
    rect(0,0,w,h,gradient(0,0,0,h,'#1e2b48',shop?'#e4ac78':'#486283',shop?'#694655':'#1e304a'));
    for(let i=0;i<n;i++){
      const a=i*unit;
      rect(a+2,0,unit-3,h,R()>.55?'#edd09731':'#06163442');
      rect(a+unit*.13,h*.14,unit*.74,2.5,shop?'#fff0d6':'#9cbecd');
      if(shop){
        rect(a+1,h*.49,unit-2,h*.32,'#402d3bc0');
        for(let k=0;k<8;k++)rect(a+unit*R(),h*(.25+R()*.3),2+R()*4,h*.21*R()+2,['#653444','#2e4348','#9e7058','#e4ac7d'][k%4]);
        rect(a+3,h*.55,unit-6,3,'#eece99');
        if(R()>.29){
          const cx=a+unit*.5;
          g.beginPath();g.arc(cx,h*.51,h*.059,0,tau);g.fillStyle='#392f43';g.fill();
          rect(cx-h*.069,h*.56,h*.138,h*.26,'#392f43');
        }
      }
      rect(a,0,3.5,h,'#111c2d');rect(a+3.5,0,1,h,'#c1d7e7aa');
    }
    rect(0,h*.32,w,2,'#192137');rect(0,h*.81,w,3,'#1f3545');
    rect(0,0,w,h,gradient(0,0,w,h,'#a4cde810','#638fbe22','#2e3e7055','#7fd2e442','#362f6144'));
    g.restore()
  }
  const q=tile(0,0,640,1024,(w,h)=>{
    rect(0,0,w,h,gradient(0,0,w,0,'#152440','#607990','#24314d','#405b72','#142941'));
    for(let j=0;j<9;j++)glass(0,14+j*110,w,106,15);
    // Wrap the glass screen in its stainless-steel mullion grid.
    for(let x=0;x<w;x+=40){rect(x,0,4,h,'#142438');rect(x+4,0,1,h,'#b9d7fa')}
    for(let y=0;y<h;y+=27)rect(0,y,w,2,'#0d1f2dbd');
    rect(36,5,568,88,'#13253a');text('Q N I G H T',320,45,56,510,'#ddfafc',500);
    rect(69,110,502,587,'#07101d');
    rect(77,120,486,180,gradient(80,140,490,10,'#293b84','#6c69ac','#1d3077'));
    text('S H I B U Y A',320,191,62,435,'#ffffff');
    text('T O K Y O     /     J A P A N',320,253,24,402,'#f6cef6',500);
    // A fictional record release on the twin Q's EYE screens.
    rect(77,310,486,286,gradient(0,310,0,270,'#061748','#5a2d9b','#ff6370','#ffd183'));
    g.save();g.beginPath();g.rect(77,310,486,286);g.clip();
    for(let i=0;i<170;i++)rect(77+R()*486,310+R()*180,2,2,'#fff6');
    g.fillStyle='#fff0b9';g.beginPath();g.arc(418,468,77,0,tau);g.fill();
    for(let x=77;x<563;){
      const w=6+R()*32,y=510+R()*62;
      rect(x,y,w,595-y,'#291932');
      for(let j=y+4;j<595;j+=6)for(let i=x+3;i<x+w-3;i+=5)if(R()<.38)rect(i,j,2.7,2,'#ffbe8f');
      x+=w
    }
    text('東京雨景',226,421,59,234,'#fff6ee');text('TOKYO RAIN DRIVE',226,472,21,230,'#ffdfd7');
    g.restore();
    for(let y=120;y<595;y+=4)rect(77,y,486,1,'#09153440');
    text('Q’s EYE    /    SHIBUYA',320,631,22,442,'#c9fbff');
    rect(0,676,640,348,'#102834');
    glass(0,678,640,178,13,true);glass(0,873,640,153,13,true);
    rect(0,665,640,60,'#113736');text('STARLIGHT COFFEE',320,694,41,580,'#c3ffdc');
    rect(0,835,640,55,'#17212c');text('S H I B U Y A   T S U T A Y A',320,862,34,570,'#ffffff');
    for(let j=0;j<4;j++){rect(223+j*48,894,44,130,'#203148cc');rect(224+j*48,898,40,4,'#fff1c6')}
  });
  const magnet=tile(640,0,576,832,(w,h)=>{
    rect(0,0,w,h,gradient(0,0,w,h,'#3d4760','#738399','#222f43','#5d677a'));
    for(let y=0;y<h;y+=10){rect(0,y,w,3,'#182036');rect(0,y+3,w,1,'#e7f5ff99')}
    rect(13,14,550,478,'#faf8f1');
    // Original outdoor poster with studio lighting, knurled bezel and subdials.
    rect(23,24,530,458,gradient(0,30,415,440,'#112244','#1c3551','#09101a','#363346'));
    g.save();g.translate(280,266);g.rotate(.34);
    for(let i=-8;i<=8;i++){
      rect(-72,30*i,144,29,gradient(-72,0,144,0,'#171d23','#b7cad4','#2b3740','#4e586b','#bfd6e5','#2f3843'));
    }
    for(const [r,col] of [[172,'#171b22'],[168,'#e8edf0'],[164,'#788299'],[157,'#1b273e'],[146,'#b8bec7'],[142,'#0e1927']]){
      g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,tau);g.fill()
    }
    for(let i=0;i<60;i++){line(0,-136,0,i%5?-129:-113,'#fffdef',i%5?1.8:7);g.rotate(tau/60)}
    for(const x of [-55,55]){
      g.beginPath();g.arc(x,15,34,0,tau);g.strokeStyle='#9eaab9';g.lineWidth=3;g.stroke();
      line(x,15,x-7,-9,'#f5c898',2)
    }
    line(0,0,74,-90,'#d9e6e9',7);line(0,0,-87,-23,'#f9ebdc',10);line(-11,13,96,-86,'#ff7752',2);
    text('23:17',0,84,23,138,'#ffc98a');
    g.restore();
    text('M I D N I G H T',288,60,36,480,'#ffffff',500);
    rect(0,534,w,79,'#171923');text('MAGNIA',243,572,66,390,'white');
    text('by',459,565,17,42,'#ffffff');text('106',500,588,27,76,'#ffffff');
    glass(0,620,w,116,12,true);
    rect(0,736,w,100,'#101728');
    for(let x=9;x<570;x+=59){rect(x,748,54,90,'#d8b58f');rect(x+3,753,48,79,'#344559');rect(x+6,759,42,4,'#fcfff1')}
    text('M A G N E T',288,737,20,226,'white')
  });
  const side=tile(1216,0,320,832,(w,h)=>{
    rect(0,0,w,h,'#1f3048');
    for(let i=0;i<8;i++)glass(0,104*i,w,98,7,i>=6);
    for(let x=0;x<w;x+=40)rect(x,0,3,h,'#91b4c775');
    for(let y=0;y<620;y+=26)rect(0,y,w,2,'#011630cc')
  });
  const top=tile(640,832,576,192,(w,h)=>{
    rect(0,0,w,h,'#e6f0ff');text('すべての人にインターネット',288,37,29,488,'#162439');
    text('GMO',288,118,120,480,'#233657',900);
    rect(10,180,w-20,5,'#237dfb')
  });
  const gate=tile(0,1024,768,256,(w,h)=>{
    rect(0,0,w,h,'#293743');
    for(let x=0;x<w;x+=64){
      rect(x+4,104,56,152,gradient(0,104,0,152,'#a5bec0','#263143','#242a42','#828a89'));
      rect(x+7,123,50,6,'#fcfff8');rect(x+9,196,9,57,'#9fadac');rect(x+9,194,9,7,'#63ff99');
    }
    rect(0,0,w,105,'#f2f7ef');rect(0,87,w,18,'#4da142');
    text('東都',80,43,65,135,'#38883b');text('渋谷駅',257,34,47,183,'#141923');
    text('Shibuya Station',257,70,21,175,'#273130');
    text('ハチ公口',551,34,44,210,'#161616');text('Hachiko Exit',551,71,22,182,'#192324')
  });
  const bronze=tile(1216,832,158,448,(w,h)=>{
    rect(0,0,w,h,'#5e5139');rect(4,4,w-8,h-8,'#2d3737');
    for(let i=0;i<5;i++)text('忠犬ハチ公'[i],w/2,48+i*87,77,w-22,'#ead8ab',500)
  });
  const band=tile(768,1024,448,256,(w,h)=>{
    rect(0,0,w,h,'#0e192b');rect(0,0,w,16,'#93f0c5');
    text('ハチ公前広場',224,88,66,400,'#fffef6');text('Hachiko Square',224,162,37,380,'#e4f8ff');
    rect(0,222,w,34,'#40766d')
  });
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return {texture,q,side,magnet,top,gate,band,bronze}
}

export function stationFront(scene){
  const A=paint(),R=rng(1462),ink=new T.Color();
  let flat,printed;
  const solid=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const enamel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:A.texture});
  function start(){
    flat={p:[],i:[],c:[],uv:[]};printed={p:[],i:[],c:[],uv:[]}
  }
  function finish(name){
    for(const b of [flat,printed]){
      const g=new T.BufferGeometry();
      for(const [k,f,d] of [['position','p',3],['color','c',3],['uv','uv',2]])g.setAttribute(k,new T.Float32BufferAttribute(b[f],d));
      g.setIndex(b.i);g.computeBoundingSphere();
      const mesh=new T.Mesh(g,b===flat?solid:enamel);mesh.name=name;scene.add(mesh)
    }
  }
  function panel(a,b,c,d,col=0xffffff,tex=null,shade=1){
    const B=tex?printed:flat,N=B.p.length/3;
    B.p.push(...a,...b,...c,...d);B.i.push(N,N+1,N+2,N,N+2,N+3);
    const [u,v,w,h]=tex||[0,0,1,1];
    B.uv.push(u,v,u+w,v,u+w,v+h,u,v+h);
    ink.setHex(col).multiplyScalar(shade);
    for(let i=0;i<4;i++)B.c.push(ink.r,ink.g,ink.b)
  }
  const P=(p,y)=>[p[0],y,p[1]];
  const wall=(a,b,y,Y,col,tex,light)=>panel(P(a,y),P(b,y),P(b,Y),P(a,Y),col,tex,light);
  function prism(p,y,Y,col){
    p.forEach((v,i)=>wall(v,p[(i+1)%p.length],y,Y,col,null,.65+(i%3)*.16));
    const faces=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[]);
    for(const [a,b,c]of faces)panel(P(p[a],Y),P(p[b],Y),P(p[c],Y),P(p[c],Y),col,null,1.38)
  }
  function edge(a,b){
    const len=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/len,v=(b[1]-a[1])/len;
    const pos=(d,r)=>[a[0]+u*d-v*r,a[1]+v*d+u*r];
    const beam=(l,r,y,Y,t,h,col)=>prism([pos(l,t),pos(r,t),pos(r,t+h),pos(l,t+h)],y,Y,col);
    const face=(tex,y,Y,t=.02,l=0,r=len,col)=>wall(pos(l,t),pos(r,t),y,Y,col,tex);
    return {pos,beam,face,len}
  }
  const crop=(tex,l,r)=>[tex[0]+l*tex[2],tex[1],(r-l)*tex[2],tex[3]];
  for(const id of replace){
    start();
    const q=id===2003,m=id===1412,gate=id===1432,h=q?35:m?33:gate?11.4:3.8;
    const p=m?buildings[id].p.map(([x,z],i)=>[i===6||i===7?x-1.6:x,z]):buildings[id].p;
    const y=ground(...p[0])-.1;
    prism(p,y-.8,y+h,q?0x37445c:m?0x41414c:0x647188);
    if(q){
      prism([[161,-31],[164,-40],[181,-36],[179,-28]],y+34.9,y+40.3,0x314157);
      prism([[164,-33],[165,-39],[175,-36],[174,-31]],y+39.9,y+45.9,0x212b40)
    }
    const wrap=[0,...(m?[hypot(7.9,8),hypot(7.9,8)+hypot(15.7,1.4)]:[])];
    for(let j=0;j<p.length;j++){
      const k=m&&j===0?8:(j+p.length-1)%p.length;
      const {pos,len:L,beam,face}=edge(p[j],p[k]);
      if(L<3)continue;
      const screen=q&&j===0,poster=m&&(j===0||j===8),exit=gate&&j===3;
      if(m&&j===9)continue;
      if(screen||poster){
        const from=j===8?wrap[1]/wrap[2]:0,to=j===8?1:wrap[1]/wrap[2];
        const sign=screen?A.q:crop(A.magnet,from,to);
        const top=screen?y+32:y+31;
        face(sign,y,top,.135);
        for(let i of [0,L])beam(i-.09,i+.09,y,top+.25,.04,.37,0x7c8faa);
        for(let i of (screen?[4.2,5.94,10.95,12.6,22.55,28.8,32]:[4.2,8.3,11.22,31])){
          beam(0,L,y+i-.08,y+i,.12,.36,0x5b6d7b);
          beam(.02,L-.02,y+i,y+i+.042,.46,.035,screen?0x8bc8e2:0xebe4d8)
        }
        const N=screen?12:10;
        for(let i=1;i<N;i++)beam(i*L/N-.034,i*L/N+.034,y,y+(screen?10.9:7.5),.13,.08,0x496170);
        beam(0,L,y+3.64,y+3.78,.16,1.5,0x2a3749);
        beam(0,L,y+3.58,y+3.64,1.56,.11,0xffeed4);
        if(poster){
          for(let x=0;x<L;x+=2.6)beam(x,x+.14,y+32.9,y+40,-.3,.18,0x535b74);
          beam(0,L,y+34.4,y+39.8,-.36,.52,0x252d43);
          face(crop(A.top,from,to),y+34.6,y+39.6,.18)
        }
      }else if(!q&&!m){
        if(gate){
          face(A.side,y+5.6,y+11.36,.04);
          if(exit||j===2)face(A.gate,y,y+5.6,.10);
          beam(0,L,y+3.55,y+3.75,.05,2,0x565968);
          beam(0,L,y+3.45,y+3.55,1.9,.15,0xfdfde4);
          for(let i=1;i<L;i+=5)beam(i-.15,i+.15,y-.25,y+3.45,1.42,.4,0x8b99a4)
        }else{
          face(crop(A.side,0,1),y,y+3.6,.03,0,L,0x8896a6);
          for(let x=0;x<L;x+=1.2)beam(x,x+.15,y,y+3.65,.04,.23,0x444e56);
          beam(0,L,y+3.6,y+3.84,.04,.27,0xd6eaf1);
          if(j===0){beam(2,L-2,y+1.5,y+3.36,.15,.2,0x151e2b);face(A.band,y+1.6,y+3.27,.37,2.1,L-2.1)}
        }
      }else{
        const n=Math.ceil(L/13);
        for(let i=0;i<n;i++)face(A.side,y,y+h,.035,i*L/n,(i+1)*L/n);
        for(let x=0;x<L;x+=1.42)beam(x,x+.075,y,y+h,.04,.115,0x7d8c9f);
        for(let v=0;v<=h;v+=4.2)beam(0,L,y+v,y+v+.16,.04,.14,0x313b51);
        if(m&&j===1){
          beam(L-15,L-.6,y+9.4,y+26.1,.19,.3,0x182234);
          face(A.magnet,y+9.64,y+25.9,.52,L-14.8,L-.8)
        }
        if(q&&j===1){
          beam(0,L,y+3.56,y+3.72,.19,1.4,0x262c40);
          beam(0,L,y+3.49,y+3.57,1.53,.08,0xfff4d9);
          face([A.q[0],A.q[1],A.q[2],A.q[3]*.35],y,y+10.9,.175);
        }
      }
    }
    finish(q?'Q NIGHT':m?'MAGNIA':gate?'ハチ公口':'駅前広場')
  }

  start();
  // Slightly staggered granite paving follows the relief of the plaza.
  const slab=(x,z,Y=0)=>[x,ground(x,z)+.023+Y,z];
  for(let j=0;j<17;j++){
    const z=40+j*1.93;
    const x0=189-(z-40)*.19;
    for(let i=0;i<10;i++){
      const x=x0+i*2.25;
      panel(slab(x,z),slab(x+2.24,z),slab(x+1.87,z+1.91),slab(x-.37,z+1.91),0x525668,null,.66+R()*.24);
    }
  }
  // Seated bronze, oriented toward the station. Coordinates are
  // metres relative to the top face of the granite pedestal.
  const X=193,Z=60,B=ground(X,Z),Y=B+1.5;
  function block(x,y,z,w,h,d,col){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
    prism([[a,c],[b,c],[b,e],[a,e]],y,y+h,col)
  }
  block(X,B-.13,Z,2.08,.28,1.84,0x747788);
  block(X,B+.15,Z,1.76,.13,1.56,0x9899a5);
  block(X,B+.28,Z,1.45,1.01,1.22,0x969595);
  block(X,B+1.29,Z,1.53,.045,1.29,0xb3b1a6);

  block(X+.74,B+.356,Z,.052,.853,.34,0x8a7651);
  wall([X+.77,Z+.153],[X+.77,Z-.153],B+.37,B+1.195,0xffffff,A.bronze);

  // Inscribed granite pedestal with a stepped, dark cast bronze base.
  block(X-.07,B+1.335,Z,1.645,.068,1.385,0x87827c)
  block(X-.097,B+1.403,Z,1.604,.097,1.185,0x463d35)
  bronze(scene,X,Y,Z,solid);
  for(let i=0;i<3;i++){
    const a=i*tau/3;
    block(X+cos(a)*1.23,B+.01,Z+sin(a)*1.11,.16,.05,.146,0xffe8b7)
  }
  const canopy=canopyBatch();
  // Hand-cut timber bench edges and the illuminated canopy framing Hachi.
  for(const [x,z,d] of [[193.2,55.3,1.05],[192.3,64.8,.84],[202,45.5,1.1],[200.7,67.3,.93],[202,36,.84]]){
    const y=ground(x,z);
    block(x,y-.1,z,2.8,.49,2.5,0x777886);
    block(x,y+.39,z,2.6,.14,2.2,0x273d37);
    for(const s of [-1,1])for(let j=0;j<3;j++)block(x,y+.387,z+s*(1+j*.19),3.2,.104,.171,j%2?0x896753:0xa98762);
    const branch=(a,b,size,col)=>{
      const u=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
      const v=new T.Vector3(-u.y,u.x,0).normalize().multiplyScalar(size);
      const w=new T.Vector3().crossVectors(u,v);
      const at=(p,r,i)=>p.map((x,j)=>x+r*(v.getComponent(j)*cos(tau*i/6)+w.getComponent(j)*sin(tau*i/6)));
      for(let i=0;i<6;i++)panel(at(a,1,i),at(a,1,i+1),at(b,.59,i+1),at(b,.59,i),col,null,.71+.25*cos(i))
    };
    const mid=[x+.13,y+3.1*d,z-.04];
    branch([x,y+.34,z],mid,.25,0x584141);
    for(let i=0;i<5;i++){
      const t=i*tau/5,root=[x+1.48*cos(t)*d,y+(4.7+R())*d,z+1.57*sin(t)*d];
      branch(mid,root,.117,0x514443);
      canopy.spray(...root,1.76*d,1.72*d,1.76*d,.89);
      // Split the outer limbs into small, uneven sprays of leaves.
      for(const side of [-1,1]){
        const a=t+side*1.25;
        const fork=[root[0]+.96*d*cos(a),root[1]+(.13+.49*R())*d,root[2]+.96*d*sin(a)];
        branch(root.map((v,k)=>.65*v+.35*mid[k]),fork,.057,0x56454b);
        canopy.spray(...fork,1.16*d,1.08*d,1.16*d,.95+.14*R());
      }
      // Sparse warm bulbs on branches and below the crown.
      for(let j=0;j<10;j++){
        const f=j*.1,t=.43*PI*j,u=mid[0]+(root[0]-mid[0])*f+.12*sin(t),v=mid[1]+(root[1]-mid[1])*f,w=mid[2]+(root[2]-mid[2])*f+.12*cos(t);
        const size=.025+R()*.034;
        panel([u-size,v,w-size],[u,v-size,w],[u+size,v,w+size],[u,v+size,w],0xffdf9f)
      }
    }
    for(let i=0;i<26;i++){
      const a=tau*i/7,u=x+.22*cos(a),w=z+.22*sin(a),v=y+.67+i*.077;
      panel([u-.033,v,w+.033],[u,v-.041,w],[u+.033,v,w-.033],[u,v+.041,w],0xffedbd)
    }
  }
  finish('忠犬ハチ公・ハチ公前広場');
  canopy.finish(scene,'ハチ公前広場の樹冠')
}
