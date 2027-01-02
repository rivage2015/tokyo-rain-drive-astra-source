// Station east exit: PLATEAU outlines in local metres. Model the stepped
// theatre, Sky's curved urban core and Stream's white rain-screen separately.
import * as T from './three.js';
import {buildings,ground} from './geo.js';
export const replace=[1441,1402,1354,1369];

function skins(rand){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
 const c=canvas.getContext('2d',{alpha:false}),font='"Helvetica Neue",Arial,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const grad=(x,y,X,Y,...colors)=>{
  const g=c.createLinearGradient(x,y,X,Y);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
 };
 const text=(s,x,y,n,w,color='#fff',weight=500)=>{
  c.font=weight+' '+n+'px '+font;c.textBaseline='middle';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y,w);
 };
 const tile=(x,y,w,h,f)=>{
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();f(w,h);c.restore();
  return [(x+1.5)/2048,1-(y+h-1.5)/1024,(w-3)/2048,(h-3)/1024];
 };
 rect(0,0,2048,1024,'#182439');
 const offices=[];
 for(let i=0;i<3;i++)offices.push(tile(i*512,0,512,640,(w,h)=>{
  const n=[36,36,40][i],m=[28,23,29][i],W=w/n,H=h/m;
  rect(0,0,w,h,grad(0,0,0,h,'#223959','#46647b','#17263f'));
  for(let y=0;y<m;y++){
   const dim=rand()<.19;
   for(let x=0;x<n;){
    const group=Math.min(n-x,Math.floor(rand()*9+2));
    const day=!dim&&rand()<.53,warm=rand()<.3;
    const light=day?(warm?'#fbd6a0':'#cdf9ff'):rand()<.55?'#3e5481':'#345168';
    const tint=day?(warm?'#654a48':'#23517c'):'#10172c';
    const glaze=grad(0,y*H,0,(y+1)*H,light,tint,day?'#253b50':'#12233c');
    for(let j=x;j<x+group;j++){
     const X=j*W,Y=y*H,t=rand();
     rect(X+.75,Y+1,W-1.35,H-3,glaze);
     if(day){
      rect(X+2,Y+3,W-3,1.7,warm?'#fff6bf':'#f5ffff');
      rect(X+2,Y+H*.38,W-4,1,'#ffffff55');
      if(t<.2)rect(X+1,Y+1,W-2,H*.7,'#51697dbb');
      else if(t<.54)rect(X+2,Y+H*.55,W*.43,H*.28,'#101426aa');
     }
     rect(X,Y,1,H,'#0b1428');rect(X,Y+H-2,W,1.6,'#0b1627');
     if(i===2&&rand()<.22+(1-y/m)*.24){
       rect(X,Y,W-1,H,rand()<.5?'#b1bdc7':'#909fac');
       rect(X+.3,Y,.9,H,'#e6ecf4');
     }else if(i===0&&rand()<.09)rect(X+1,Y,3,H,'#101c29');
    }
    x+=group;
   }
  }
  for(let j=0;j<12;j++)rect(rand()*w,0,rand()*25+2,h,'#9fb8ff0e');
  if(i===1)for(let j=1;j<=6;j++)rect(j*w/7-1.5,0,3,h,'#acc9d9');
 }));
 const shop=tile(1536,0,512,320,(w,h)=>{
  // Warm recessed shops seen through two layers of glazing.
  rect(0,0,w,h,grad(0,0,0,h,'#26293f','#bf805c','#ffdb9b','#e7ae80','#513132'));
  for(let i=0;i<10;i++){
   const X=i*52;
   rect(X,75,49,194,i%3?'#efb87d':'#824841');
   rect(X+6,85,36,165,grad(X,0,X+36,0,'#693a35','#e8bf9b','#795246'));
   for(let y=126;y<242;y+=35){
    rect(X+5,y,38,5,'#462933');rect(X+5,y+5,38,2,'#ffda99');
    for(let j=0;j<3;j++)rect(X+7+11*j,y-6-rand()*9,7,10,'#fff8c9');
   }
   rect(X,37,49,4,'#fff2bb');rect(X+14,14,23,5,'#fff3d5');
  }
  for(let i=0;i<8;i++){
   const x=i*64;rect(x,0,64,h,grad(x,0,x+55,h,'#3965a652','#f7fff312','#3b448a80'));
   rect(x,0,4,h,'#252a3b');rect(x+4,0,1.6,h,'#b7cdd9');
   rect(x+9,65,45,112,'#b1d4f124');
  }
  rect(0,46,w,6,'#17273c');rect(0,266,w,6,'#1c2e40');
  rect(0,309,w,11,'#293144');
 });
 const glass=tile(1536,320,512,320,(w,h)=>{
  rect(0,0,w,h,grad(0,0,w,h,'#557a9a','#142239','#165676','#ad9c99','#14283b'));
  for(let i=0;i<16;i++){
   const x=i*32;rect(x,0,32,h,rand()<.5?'#101a3955':'#a4efff26');
   for(let j=0;j<3;j++){const y=j*107;
    rect(x+4,y+11,24,4,'#bff2f9');rect(x+4,y+27,24,1,'#e6feff');
    rect(x+1,y+77,30,16,'#20344480');rect(x,y+90,32,15,'#101e32bb');
   }
   rect(x,0,2.4,h,'#0f2334');rect(x+3,0,1,h,'#849fac');
  }
 });
 const sign=[];
 for(let i=0;i<3;i++)sign.push(tile(0,640+i*128,1024,128,(w,h)=>{
  rect(0,0,w,h,grad(0,0,0,h,i===1?'#427684':'#203448','#0b1526'));
  c.shadowColor=i===1?'#a4f8ff':'#f4edc4';c.shadowBlur=9;
  if(i===0)text('SHIBUYA  SCRAMBLE  SQUARE',512,69,65,956,'#fffcf4',650);
  if(i===1){text('渋谷',277,80,59,160);text('Hikarino',540,70,112,455,'#ffffff',400);text('ひ か り',865,72,30,140,'#ffeeee')}
  if(i===2){
   for(let j=0;j<4;j++)rect(64+j*11,73-j*10,55,6,'#ffd44a');
   text('SHIBUYA   STREAM',561,66,81,760,'#fffdf6',650);
  }
 }));
 const way=[];
 for(let i=0;i<3;i++)way.push(tile(1024,640+i*128,512,128,(w,h)=>{
  const accent=['#70dcff','#90efec','#ffce32'][i];
  rect(0,0,w,h,grad(0,0,w,h,'#25354b','#111925'));
  rect(0,0,10,h,accent);text(['SHIBUYA VIEW','渋谷シアター','渋谷リバー'][i],w/2,49,48,460,'#ffffff',750);
  text(['展望台入口    /    14F','THEATRE ORB    /    11F','INARIBASHI   SQUARE'][i],w/2,98,23,435,accent,600);
 }));
 const skyAd=tile(1536,640,512,384,(w,h)=>{
  rect(0,0,w,h,grad(0,0,w,h,'#0f2d76','#208ed4','#e68abf','#ffcc94'));
  for(let i=0;i<115;i++){
   const x=rand()*w,y=h-140*rand(),sz=8+rand()*44;
   rect(x,y,sz,h-y,'#18245399');for(let j=0;j<15;j++)rect(x+3+rand()*(sz-5),y+rand()*(h-y),3,2,'#ffdf83');
  }
  c.shadowBlur=9;c.shadowColor='#45589e';
  text('SHIBUYA',256,90,47,380,'#fff',600);text('S K Y',256,183,106,425,'white',700);
  text('渋谷上空  229m',256,330,28,384);
 });
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return {map,offices,shop,glass,sign,way,skyAd};
}

export function stationTowers(scene){
 let seed=3181;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const a=skins(random),mat=new T.MeshBasicMaterial({map:a.map,vertexColors:true,side:T.DoubleSide});
 const white=[.0001,.0001,0,0];
 // Two-pixel white swatch in the lower margin for untextured metalwork.
 const ctx=a.map.image.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,1012,12,12);
 white[0]=6/2048;white[1]=6/1024;
 let pos=[],uv=[],rgb=[],ix=[];
 const color=new T.Color();
 function quad(A,B,C,D,tex=white,col=0xffffff){
   const n=pos.length/3,[u,v,w,h]=tex;
   for(const [i,p] of [A,B,C,D].entries()){color.setHex(Array.isArray(col)?col[i]:col);pos.push(...p);rgb.push(color.r,color.g,color.b)}
   uv.push(u,v,u+w,v,u+w,v+h,u,v+h);ix.push(n,n+1,n+2,n,n+2,n+3);
 }
 function flush(name){
  const g=new T.BufferGeometry();g.setIndex(ix);
  for(const [k,v,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));
  g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mat);mesh.name=name;scene.add(mesh);pos=[];uv=[];rgb=[];ix=[];
 }
 const at=([x,z],y)=>[x,y,z];
 function line(A,B){
   const len=Math.hypot(B[0]-A[0],B[1]-A[1]),u=(B[0]-A[0])/len,v=(B[1]-A[1])/len;
   const xy=(x,d)=>[A[0]+u*x-v*d,A[1]+v*x+u*d];
   const face=(l,r,b,t,d,tex,c)=>quad(at(xy(l,d),b),at(xy(r,d),b),at(xy(r,d),t),at(xy(l,d),t),tex,c);
   const slab=(l,r,b,t,d,e,c,top=0x6e859b,under=0x1c2938)=>{
     const corners=[xy(l,d),xy(r,d),xy(r,e),xy(l,e)];
     for(let j=0;j<4;j++){
      const m=corners[j],n=corners[(j+1)%4];quad(at(m,b),at(n,b),at(n,t),at(m,t),white,j%2?0x445669:c)
     }
     quad(...corners.map(p=>at(p,t)),white,top);quad(...corners.map(p=>at(p,b)),white,under);
   };
   return {xy,face,slab,len};
 }
 const side=(ring,i)=>line(ring[(i+1)%ring.length],ring[i]);
 function block(ring,low,high,tex,col=0xffffff,cap=0x49556e){
  const triangles=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]);
  for(let j=0;j<ring.length;j++){
    const f=side(ring,j);f.face(0,f.len,low,high,0,tex,col);
  }
  for(let [u,v,w] of triangles){
   for(let y of [low,high])quad(at(ring[u],y),at(ring[v],y),at(ring[w],y),at(ring[w],y),white,y===low?0x202537:cap);
  }
 }
 function office(ring,lo,hi,t){
  block(ring,lo,hi,a.offices[t]);
  for(let i=0;i<4;i++){
   const f=side(ring,i);
   f.slab(0,f.len,hi-1,hi,.02,.36,0x7894ae);
   for(let j=0;j<20;j++){
    const q=f.len*j/20;
    if(t===2){
     for(let k=0;k<5;k++){
      const y=lo+(hi-lo)*(k+.3*random())/5;
      f.face(q,q+.64,y,Math.min(hi,y+4+random()*13),.28,white,0xd4d8d7);
     }
    }else{
     f.face(q,q+.14,lo,hi,.15,white,j%3===0?0x657d97:0x254259);
     if(t===0){
       const y=lo+(hi-lo)*random()*.78;
       f.face(q+.15,q+.56,y,y+12+random()*15,.2,white,0x101727);
     }
    }
   }
   f.face(0,.29,lo,hi,.23,white,0x9fd5e3);
   f.slab(.15,.8,hi,hi+.5,.01,.45,0xff3351,0xff6b67);
  }
 }
 function retail(f,y,t,sign=false){
  const {len:L,slab,face,xy}=f;
  const n=Math.max(1,Math.round(L/9)),bay=L/n;
  for(let j=0;j<n;j++){
   const s=j*bay,e=s+bay,g=ground(...xy((s+e)/2,0));
   face(s,e,g-.4,y+5.2,.07,a.shop,j%2?0xdceeff:0xffffff);
   for(let k=0;k<4;k++)face(s+bay*k/4,s+bay*k/4+.06,g-.25,y+5.25,.12,white,0x24334a);
   slab(s,s+.48,g-1,y+9,.11,.49,t===1?0x6d9ba5:0x617589);
   face(s+.02,s+.08,g,y+8.9,.5,white,0xd5edff);
   slab(s,e,y+4.72,y+5.05,.03,1.34,0x455776,0x658098,0xa79376);
   face(s,e,y+4.73,y+4.81,1.35,white,0xffefaf);
  }
  if(!sign)return;
  const l=Math.max(.7,L*.12),r=Math.min(L-.5,l+27);
  slab(l,r,y+5.04,y+7.9,.08,.73,0x131d29);
  face(l,r,y+5.05,y+7.86,.75,a.sign[t]);
  face(l,r,y+7.86,y+7.95,.76,white,t===2?0xffde3a:0xaeebf5);
  if(L>20)face(L-7.6,L-.6,y+2.4,y+4.2,.65,a.way[t]);
 }
 function perimeter(ring,y,col,d=.45){
  for(let i=0;i<ring.length;i++){
   const f=side(ring,i);f.slab(0,f.len,y,y+.38,-.06,d,col);
  }
 }
 // Freestanding entrance blades are set back from the road. Their
 // cross-street faces remain legible when approaching parallel to the glass.
 function blade(f,x,y,t,width){
  const accent=[0x96dbff,0x9bfff3,0xffd547][t];
  const d=width+.18;
  f.slab(x-.22,x+.22,y-.5,y+4.8,.1,d,0x1d3445);
  f.face(x-.215,x+.215,y+.02,y+4.65,d+.02,white,accent);
  for(const dir of [-1,1]){
   const l=f.xy(x+dir*.235,dir===1?d:.15),r=f.xy(x+dir*.235,dir===1?.15:d);
   const edge=line(l,r);
   edge.face(0,edge.len,y+2.65,y+4.5,0,a.way[t]);
   edge.face(0,edge.len,y+4.5,y+4.6,0,white,accent);
  }
 }
 // Scramble Square: scooped corner, horizontal ribbons, free-standing
 // aluminium fins, a media screen and the glazed rooftop observatory.
 {
  const base=buildings[1441].p,Y=15,local=line(base[0],base[1]).xy;
  const ring=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(p=>local(...p));
  block(base,Y-2,Y+9,a.glass);
  for(let i=0;i<4;i++)retail(side(base,i),Y,0,i!==3);
  blade(side(base,2),37,Y,0,3.5);
  for(let k=0;k<10;k++){
   const y=Y+9+k*6.1,r=10-7.8*k/9,pts=[[0,0],[59-r,0]];
   for(let j=1;j<=7;j++){
    const t=j*Math.PI/14;
    pts.push([59-r+r*Math.sin(t),r-r*Math.cos(t)]);
   }
   pts.push([59,65],[0,65]);
   const p=pts.map(v=>local(...v));
   block(p,y,y+6.1,a.glass);
   for(let i=0;i<p.length;i++){
    const f=side(p,i),L=f.len;
    f.face(0,L,y+.02,y+.48,.07,white,k%3?0x778697:0xdef4fb);
    if(i!==p.length-1)for(let u=0;u<L-.2;u+=1.62){
      const d=.24+.36*(1+Math.cos(.23*u-k*.53));
      const A=f.xy(u,.03),B=f.xy(u,d);
      quad(at(A,y+.4),at(B,y+.4),at(B,y+6.1),at(A,y+6.1),white,0x7796ae);
      f.face(u,u+.12,y+.4,y+6.1,d,white,0xc3d0d8);
    }
   }
  }
  for(const i of [0,2]){
   const f=side(base,i),x=i===2?8:16;
   f.slab(x,x+21,Y+10,Y+26.3,.1,1.17,0x202633);
   f.face(x+.25,x+20.75,Y+10.25,Y+26,1.19,a.skyAd);
  }
  const deck=ring(0,59.2,0,65);perimeter(deck,Y+69.75,0xc8d6e5);
  flush('渋谷スクランブルスクエア・アーバンコア');
  office(ring(.2,59,.15,64.9),Y+70,Y+207,0);
  block(ring(1,58,1,64),Y+207,Y+218,a.glass);
  for(let k=0;k<3;k++)perimeter(deck,Y+207+k*5.2,0xb8ebff);
  block(ring(2,57,2,63),Y+218,Y+220,white,0x768fac);
  block(ring(13,50,12,43),Y+220,Y+226,a.glass);
  // Small mapped pavilion in front of the station. Keep the curved tower
  // and screen readable above the glazed secondary entrance.
  const annex=[[336,174.2],[348.5,168.9],[349,170.25],[337,175.45]];
  block(annex,Y-1.5,Y+6.9,a.glass);
  for(let j=0;j<annex.length;j++){
    const f=side(annex,j),L=f.len;
    f.face(.04,L-.04,Y+.2,Y+4.2,.07,a.shop,0xbdc8da);
    for(let x=.12;x<L-.12;x+=1.7)f.face(x,x+.08,Y-.04,Y+6.6,.12,white,0x606e78);
    f.slab(0,L,Y+4.12,Y+4.36,.08,.59,0x212b3b);
    f.face(0,L,Y+4.08,Y+4.17,.62,white,0xffe6ab);
    if(j===2)f.face(.55,L-.55,Y+4.42,Y+6.5,.15,a.way[0])
  }
  perimeter(annex,Y+6.88,0xaec0c1,.24);
  flush('SHIBUYA VIEW');
 }
 // Hikarino: a stepped civic podium, pale theatre box, golden sky lobby and office tower.
 {
  const Y=17.3,base=buildings[1402].p,local=line(base[9],base[8]).xy;
  const ring=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]].map(p=>local(...p));
  block(base,Y-3,Y+17,a.glass);
  for(const i of [8,9,10,7])retail(side(base,i),Y,1,i===8||i===9);
  const west=side(base,9),south=side(base,8);
  blade(south,40,Y+1,1,3.2);
  for(let i=0;i<4;i++){
    const p=ring(i%2?-1:1,90-i*1.4,-50,.35-i%2);
    block(p,Y+17+5.6*i,Y+22.6+5.6*i,i%2?a.glass:white,i%2?0xffddb8:0x8094a3);
    perimeter(p,Y+17+5.6*i,0x82999f,1.2);
  }
  for(const f of [south,west]){
    for(let j=0;j<7;j++){
     const x=f.len-13+1.75*j;
     f.slab(x,x+1.14,Y-1,Y+34,.18,.97,j%3?0x246f78:0x39878b);
     f.face(x,x+.08,Y-.25,Y+34,1,white,0x9bf3ef);
    }
    f.face(1,26,Y+12,Y+15.9,1.2,a.sign[1]);
    for(let j=1;j<7;j++){
     f.face(j*4,j*4+.19,Y+8,Y+35,1.21,white,0xb1c8cf);
    }
  }
  for(const i of [1,3,6])retail(side(base,i),Y+6,1,false);
  const theatre=ring(6,92,-51,-6);
  block(theatre,Y+39.4,Y+47,a.glass,0xffdfab);
  block(theatre,Y+47,Y+81,white,0x909ca9);
  for(let i=0;i<4;i++){
   const f=side(theatre,i);
   for(let j=0;j<f.len;j+=4.2)f.face(j,j+.096,Y+47,Y+81,.025,white,0x596777);
   for(let j=0;j<16;j++)f.face(0,f.len,Y+47+j*2.09,Y+47.08+j*2.09,.035,white,0x637180);
   f.face(.5,f.len*.4,Y+56,Y+72,.08,a.glass);
   if(i>1)f.face(3,22,Y+49,Y+53.75,.41,a.way[1]);
  }
  perimeter(theatre,Y+80.65,0xc5d5d8);
  flush('渋谷ひかり野・劇場');
  block(ring(9,81,-48,-8),Y+81,Y+86,a.glass,0xffdda8);
  office(ring(5,79,-50,-6),Y+86,Y+169,1);
  block(ring(11,73,-45,-10),Y+169,Y+173.6,white,0x485568);
  flush('渋谷ひかり野・オフィス');
 }
 // The north-west projection over Stream's access road is overhead only.
 {
  const base=buildings[1354].p,Y=14.55,local=line(base[2],base[3]).xy;
  const p=[...base.slice(2,12),local(28,31),local(0,31)];
  block(p,Y-1.5,Y+6,a.glass);
  block(base,Y+6,Y+18,a.glass);
  perimeter(base,Y+6,0xffbc13,.68);perimeter(base,Y+11.5,0x96a7b3,1);
  perimeter(base,Y+17.5,0xd1e0e6,1.3);
  for(const j of [2,6,8,9,10])retail(side(base,j),Y,2,j===10||j===6);
  // A broad, blue-lit stair is set inside the footprint on the river side.
  const stair=side(base,12);
  for(let j=0;j<33;j++){
    const d=-j*.394,lo=Y+j*.184;
    stair.slab(.2,27.8,lo-.38,lo+.184,d-.405,d,0x314565,0x768595);
    stair.face(.3,27.7,lo+.087,lo+.144,d+.02,white,j%6===0?0xffdf8a:0x53c5ff);
    if(j%3===0)for(const x of [.36,13.7,27.4])stair.face(x,x+.1,lo+.16,lo+1.16,d+.05,white,0x9ca8b5);
  }
  for(const x of [.36,13.7,27.4]){
    const u=stair.xy(x,0),v=stair.xy(x,-12.65);
    quad(at(u,Y+1),at(v,Y+6.94),at(v,Y+7.05),at(u,Y+1.11),white,0xf6c863)
  }
  stair.face(1,27,Y+8,Y+11.3,.34,a.sign[2]);
  blade(stair,27.46,Y,2,3.1);
  const north=line(local(0,0),local(0,44.9));
  north.face(1,43.5,Y-1,Y+6,-.03,a.shop);
  north.face(0,20,Y+6.6,Y+9.3,.16,a.sign[2]);
  north.face(3,18,Y+2.7,Y+4.6,.08,a.sign[2]);
  const over=side(base,15);over.face(.25,12.25,Y+6.5,Y+8.3,.1,a.sign[2]);
  for(let i=0;i<5;i++){
    const f=side(base,10);
    f.slab(i*5.7+.24,i*5.7+.68,Y-1,Y+6,.5,.86,0x426652);
    f.face(i*5.7+.68,i*5.7+.76,Y+.3,Y+6,.87,white,0xffca34);
  }
  flush('渋谷リバー・稲荷橋広場');
  const tower=[[2,1],[84,1],[84,34],[2,39]].map(p=>local(...p));
  office(tower,Y+18,Y+165,2);
  block(tower,Y+165,Y+171.3,a.glass,0xb9cbd7);
  perimeter(tower,Y+171.1,0xafccdf);
  flush('渋谷リバー・白いパネル');
 }
 // Covered east-exit pedestrian deck to Hikarino, above traffic.
 {
  const f=line([356,105],[407,78]),L=f.len,Y=26;
  f.slab(0,L,Y-1.15,Y,-2.7,2.7,0x8599a9,0x73878c,0x38455c);
  f.slab(0,L,Y+3.8,Y+4.12,-2.96,2.96,0xd5edf1,0x728595,0x87745f);
  // Opaque reflected glass: do not render the interior or a second
  // transparent pass. Narrow structural frames and large blue-grey panes.
  for(const k of [-1,1]){
   const d=k*2.65,n=24;
   f.face(0,L,Y,Y+.40,d,white,0x39495b);
   f.face(0,L,Y+3.51,Y+3.8,d,white,0x526879);
   for(let i=0;i<n;i++){
    const l=i*L/n,r=(i+1)*L/n;
    const shade=i%5===1?[0x243d58,0x2c4661,0x486581,0x3b5672]:
      [0x182d45,0x233b54,0x3a5776,0x304c67];
    f.face(l,r,Y+.40,Y+3.51,d,white,shade);
    f.face(l,l+.12,Y+.39,Y+3.52,d+k*.023,white,0x65788a);
   }
   f.face(L-.12,L,Y+.39,Y+3.52,d+k*.023,white,0x65788a);
   f.face(0,L,Y+1.91,Y+1.98,d+k*.028,white,0x4b6175);
   f.face(0,L,Y+3.54,Y+3.59,d+k*.036,white,0x8ba2b3);
  }
  flush('東口連絡通路');
 }
}
