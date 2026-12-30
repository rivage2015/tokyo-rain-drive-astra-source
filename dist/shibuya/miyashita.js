// MIYASHITA GARDEN. The PLATEAU podium includes its bridge in one outline.
// Split it at the road underneath. Coordinates are metres, including y.
import * as T from './three.js';
import {canopyBatch} from './streets.js';
export const replace=[536,493];
const W=2048,H=1536,pi=Math.PI;
const {cos,sin,round,min,max,hypot}=Math;
function atlas(){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d',{alpha:false});
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 const line=(x,y,X,Y,t,w=1)=>{c.strokeStyle=t;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const gradient=(w,h,...colors)=>{const g=c.createLinearGradient(0,0,w,h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const label=(t,x,y,f,w,color='#fff8eb',weight=750,font='Arial')=>{
  c.font=weight+' '+f+'px '+font+', "Noto Sans CJK JP",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y,w)
 };
 let seed=1892;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const uv={};
 function tile(name,x,y,w,h,fn){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
   fn(w,h);c.restore();uv[name]=[(x+2)/W,1-(y+h-2)/H,(x+w-2)/W,1-(y+2)/H];
 }
 rect(0,0,W,H,'#0c1720');
 function glass(w,h,sun=false){
  rect(0,0,w,h,sun?gradient(0,h,'#584840','#fff1c5','#a67153','#654334','#dbb185'):gradient(0,h,'#222236','#676077','#485777','#213951','#6e6b8e'));
  for(let i=0;i<6;i++){
   let x=i*w/6;
   rect(x+4,h*.09,w/6-11,h*.023,'#fcf1c9');
   rect(x,h*.18,6,h*.66,'#1a2333');
   rect(x+6,h*.39,w/6-8,h*.022,'#382d3a');
   rect(x+6,h*.67,w/6-8,h*.015,'#e4ba8f');
   for(let j=0;j<6;j++){
    const l=x+10+j*(w/6-20)/6;
    rect(l,h*.445,4+rnd()*7,h*(.11+.2*rnd()),['#f5dfc7','#41383c','#c77352','#6b6986','#312f45'][rnd()*5|0]);
   }
   rect(x+10,h*.8,w*.106,h*.12,'#34303a');
  }
  rect(0,0,w,h,gradient(w,h*.2,'#18274998','#a2b7d341','#181d3c68','#a9dfee42','#3329404a'));
  for(let i=0;i<w;i+=w/10){rect(i,0,4,h,'#1b2232');rect(i+4,0,1,h,'#a6b4c4');rect(i+7,0,11,h,'#c0e5f018')}
  rect(0,0,w,h*.035,'#25273a');rect(0,h*.24,w,3,'#222333');rect(0,h*.945,w,h*.055,'#1b1e27');
 }
 tile('glass',0,0,512,192,glass);tile('cafe',512,0,512,192,(w,h)=>glass(w,h,true));
 tile('bridge',1024,0,1024,192,(w,h)=>{
  rect(0,0,w,h,gradient(0,h,'#283646','#101c2a','#061124','#202734'));
  for(let x=0;x<w;x+=32)rect(x,0,1,h,'#515558');
  c.shadowColor='#dffff7';c.shadowBlur=11;label('MIYASHITA GARDEN',w/2,101,104,w-75,'#f9fffd',900);c.shadowBlur=0;
 });
 const names=['LUNE VELVET','PARANA','BELLE LUMIÈRE','GIOIA','MIYASHITA GARDEN','sequent','渋 谷 横 丁','宮 下 公 園'];
 names.forEach((t,i)=>tile('s'+i,i%4*512,192+(i>>2)*96,512,96,(w,h)=>{
  rect(0,0,w,h,i===6?'#f8e8c1':i===7?'#305243':i===4?'#17312e':'#111623');
  c.shadowBlur=6;c.shadowColor=i===6?'#e6bb6b':'#def7ff';
  label(t,w/2,51,i===5?67:58,438,i===6?'#291927':'#fff9f0',i===5?500:750,[1,3].includes(i)?'Georgia':'Arial')
 }));
 tile('north',0,384,512,512,(w,h)=>{
  rect(0,0,w,h,gradient(w,h,'#607997','#aaafb6','#faf1da','#f5e1c1','#adaba4','#727677'));
  // Ribbed light boxes and the pale folded pattern behind the boutique glazing.
  for(let y=-16;y<h;y+=40)for(let x=-16;x<w;x+=40){
    c.beginPath();c.moveTo(x,y);c.lineTo(x+19,y+20);c.lineTo(x+40,y);c.lineTo(x+19,y-20);c.closePath();
    c.fillStyle=rnd()>.48?'#ffffed6c':'#3a527140';c.fill();
  }
  for(let x=0;x<w;x+=5)rect(x,0,1.65,h,'#2f384550');
  for(let x=0;x<w;x+=64)rect(x,0,2,h,'#433d46ae');
  for(let y=0;y<h;y+=96)rect(0,y,w,2,'#56505f8a');
 });
 tile('hotel',512,384,512,512,(w,h)=>{
  rect(0,0,w,h,'#111a29');
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){
   rect(x+4,y,56,56,gradient(155,512,'#364467','#536277','#192a3f','#49415a'));
   if(rnd()<.43)rect(x+4,y,56,56,rnd()<.45?'#dbc5a3':'#a28a76');
   rect(x+4,y+2,56,8,'#2128389e');rect(x+6,y,8,55,'#b2b7b248');
   rect(x+33,y,3,56,'#202831');rect(x+57,y,3,60,'#131e2c');
   rect(x,y+59,64,3,'#5a6873');rect(x+1,y,2,64,'#717e83');
   for(let i=0;i<4;i++)rect(x+5+i*5,y,1,55,'#b5b1ad50');
  }
 });
 tile('bars',1024,384,1024,512,(w,h)=>{
  rect(0,0,w,h,gradient(0,h,'#515566','#29363e','#2e2a2c','#5a5241'));
  for(let i=0;i<4;i++){
   const x=256*i;
   rect(x+7,60,242,80,'#f7d79d');rect(x+7,67,242,67,'#fff2c5');
   label(['九州食市','北海道食市','関東食市','魚 市 場'][i],x+128,100,47,211,'#332324');
   rect(x+8,145,240,331,gradient(0,h,'#fff3c6','#f1bb66','#b05c37','#56382b'));
   for(let j=0;j<7;j++){rect(x+12+j*34,208,31,70,'#f7e9bd');label('大衆酒場天然魚'[j],x+27+j*34,245,25,27,'#32221f')}
   for(let j=0;j<5;j++)rect(x+16+j*48,276,6,201,'#3b2420');
   for(let j=0;j<32;j++)rect(x+15+j*7,312+12*rnd(),5,25,['#685929','#434629','#75191a'][j%3]);
   rect(x+9,346,236,13,'#553127');rect(x+9,373,236,38,'#6a3520');
   rect(x+8,411,240,73,'#231a21');rect(x+8,148,240,58,i%2?'#ad372d':'#26374c');label('渋  谷  横  丁',x+128,177,32,216);
  }
 });
 // Gallery window panes and punched metal balustrades.
 tile('screen',0,896,1024,384,(w,h)=>{
  rect(0,0,w,h,gradient(0,h,'#101823','#344755','#58617a','#38415a'));
  for(let x=0;x<w;x+=32){rect(x+2,16,28,h-20,rnd()<.5?'#1119249a':'#08132258');rect(x,0,2,h,'#9ba9b5')}
  for(let y=0;y<h;y+=13)rect(0,y,w,3,'#151c2a8c');
  for(let x=0;x<w;x+=128){rect(x,0,4,h,'#1a2133');rect(x+5,0,2,h,'#878fa0')}
 });
 tile('poster',1024,896,512,640,(w,h)=>{
  rect(0,0,w,h,gradient(w,h,'#0d2930','#506851','#143c38','#152231'));
  for(let i=0;i<190;i++){
   const x=rnd()*w,y=rnd()*h;
   c.fillStyle=['#aac8843f','#0f231c6b','#708f5d44'][i%3];c.beginPath();c.ellipse(x,y,60,17,-pi*rnd(),0,2*pi);c.fill()
  }
  label('MIYASHITA',256,241,81,437,'white',900);label('PARK',256,337,108,430,'white',900);
  label('渋谷区立 宮下公園',256,549,34,395,'#e4f4d2',600);
 });
 tile('rail',0,1280,1024,160,(w,h)=>{
  rect(0,0,w,h,gradient(0,h,'#3c5468','#8399a7','#566c7f','#3e4f60'));
  for(let x=0;x<w;x+=14)rect(x,0,4,h,'#172233ab');
  for(let x=0;x<w;x+=128)rect(x,0,6,h,'#161c26');
  rect(0,0,w,6,'#9fada6');rect(0,146,w,14,'#141928');
 });
 tile('art',1536,896,512,640,(w,h)=>{
  rect(0,0,w,h,gradient(w,h,'#131443','#b63450','#ff842e'));
  for(let i=0;i<22;i++){c.beginPath();c.strokeStyle='#ffdcc4a8';c.lineWidth=4;c.arc(350-i*7,225+i*7,40+i*13,0,pi*2);c.stroke()}
  label('RAYARD',256,390,62,439);label('MIYASHITA GARDEN',256,455,46,440);label('S H I B U Y A',256,545,28,430)
 });
 tile('paper',72,1444,312,92,(w,h)=>{
  rect(0,0,w,h,gradient(w,0,'#841417','#ff3820','#ff9e50','#ff4023','#841417'));
  for(let j=1;j<h;j+=6)rect(0,j,w,1,'#70271f66');
  label('酒',w/2,h/2,64,w*.7,'#411115',800,'serif')
 });
 tile('curtain',400,1444,620,92,(w,h)=>{
  rect(0,0,w,h,gradient(0,h,'#3c1823','#a1392b','#6d1d2d'));
  for(let k=0;k<6;k++){
   rect(k*w/6,0,4,h,'#30152c');rect(k*w/6+4,0,2,h,'#ffa06f');
   label('渋谷小路食堂'[k],(k+.5)*w/6,h/2,52,80,'#ffe9c0',800,'serif')
  }
 });
 // Neutral swatch for all untextured steel, lights and planted elements.
 rect(0,H-56,56,56,'#ffffff');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return {map,uv};
}

export function miyashita(scene){
 const {map,uv}=atlas();
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide});
 const batches=new Map(),color=new T.Color();
 // Small areas get separate buffers so driving past the hotel does not
 // submit the shopping street at the other end of the park.
 function quad(a,b,c,d,surface){
  let sector=Math.floor((a[2]+b[2]+c[2]+d[2])/144);
  let g=batches.get(sector);
  if(!g){g={p:[],col:[],uv:[],idx:[]};batches.set(sector,g)}
  let n=g.p.length/3;g.p.push(...a,...b,...c,...d);
  const tex=uv[surface];
  color.setHex(tex?0xffffff:surface);
  for(let i=0;i<4;i++)g.col.push(color.r,color.g,color.b);
  const [u,v,U,V]=tex||[28/W,28/H,28/W,28/H];g.uv.push(u,v,U,v,U,V,u,V);
  g.idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 const y0=16.03;
 const xyz=(p,y)=>[p[0],y+y0,p[1]];
 const wall=(a,b,l,h,t)=>quad(xyz(a,l),xyz(b,l),xyz(b,h),xyz(a,h),t);
 const plate=(a,b,c,d,l,t)=>quad(xyz(a,l),xyz(b,l),xyz(c,l),xyz(d,l),t);
 const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
 function rod(a,b,size,col){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=hypot(x,z),len=hypot(x,y,z);
   if(len<1e-3)return;
   const u=h>1e-6?[size*z/h,0,-size*x/h]:[size,0,0];
   const v=h>1e-6?[-size*x*y/(h*len),size*h/len,-size*z*y/(h*len)]:[0,0,size];
   const j=add(u,v,-1),k=add(u,v);
   quad(add(a,j),add(b,j),add(b,k),add(a,k),col);
   quad(add(a,j,-1),add(b,j,-1),add(b,k,-1),add(a,k,-1),col);
   quad(add(a,j),add(b,j),add(b,k,-1),add(a,k,-1),col);
   quad(add(a,k),add(b,k),add(b,j,-1),add(a,j,-1),col)
 }
 const beam=(a,l,b,h,s,c)=>rod(xyz(a,l),xyz(b,h),s,c);
 let seed=1396;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const canopies=new Map();
 function leaves(q,y,r){
   const sector=Math.floor(q[1]/72);
   if(!canopies.has(sector))canopies.set(sector,canopyBatch());
   canopies.get(sector).spray(...xyz(q,y+.1*r),r,.79*r,r,.96+.11*sin(q[0]));
 }
 const lit=0xffefc8,steel=0xc1c9c6,iron=0x253039;
 // Two different depths along Meiji-dori. The frontage on the south
 // building is staggered back to make space for the outdoor dining lane.
 const north=[[292.4,-385.6],[315.75,-384],[320.8,-268.4],[281.8,-278.1]];
 const south=[[281,-259.8],[318.4,-249.4],[292.75,-87.8],[270.7,-90.6]];
 function lerp(p,q,t){return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]}
 function block(corners,n){
   const [a,b,c,d]=corners;
   plate(a,b,c,d,17.12,0x486349);
   plate(a,b,c,d,16.3,0x494949);
   for(let j=0;j<4;j++){
    const p=corners[j],q=corners[(j+1)%4];
    const len=hypot(p[0]-q[0],p[1]-q[1]),count=round(len/9.5);
    const P=(t,l=0)=>[p[0]+((q[0]-p[0])*t+(q[1]-p[1])*l)/len,p[1]+((q[1]-p[1])*t-(q[0]-p[0])*l)/len];
    // Viewed from outside, the clockwise perimeter runs right to left.
    const panel=(start,end,L,H,out,t)=>wall(P(end,out),P(start,out),L,H,t);
    panel(0,len,-2,1,0,iron);
    for(let i=0;i<count;i++){
      const s=i*len/count,e=(i+1)*len/count;
      const yoko=!n&&j===1&&i>=5;
      const front=n&&j===1,bright=(i+2*j)%4===1;
      panel(s,e,-.46,5.33,0,yoko?'bars':bright?'cafe':'glass');
      panel(s,e,5.33,10.91,0,front?'north':i%2?'glass':'cafe');
      panel(s,e,10.91,16.34,0,j===1&&i%4!==1?'glass':'screen');
      panel(s,e,16.34,17.13,.35,0x5c6b6c);
      panel(s,e,17.13,18.28,.1,'rail');
      beam(P(s,.11),.03,P(s,.11),16.58,.155,iron);
      for(const h of [5.33,10.91,16.32]){
        plate(P(s),P(e),P(e,.82),P(s,.82),h,0x2d3646);
        panel(s,e,h-.3,h+.08,.82,iron);panel(s,e,h-.24,h-.185,.83,h>15?0xbde9e9:lit)
      }
      if(front){
        // High window "rooms" sit forward of the upper gallery.
        if(i>2){
          panel(s+.15,e-.15,.05,2.5,.13,'cafe');
          panel(s+.1,e-.1,2.5,9.1,.14,'north');
          if(i%2===1)panel(s+.45,e-.45,4.78,6.19,.26,'s'+[3,1,2,0,0][(i-3)>>1])
        }
      }
      if(yoko){
        plate(P(s),P(e),P(e,1.65),P(s,1.65),3.53,0x342421);
        panel(s,e,3.22,3.55,1.65,0x7e3020);
        // Bars, split curtains and counter edges below the projecting eaves.
        panel(s+.1,e-.1,1.94,2.42,.44,'curtain');
        for(let m=0;m<4;m++){
          const mid=s+(e-s)*(m+.5)/4;
          const a=mid-.92,b=mid+.92;
          plate(P(a,.12),P(b,.12),P(b,.88),P(a,.88),.86,0xb97547);
          panel(a,b,.745,.86,.88,0x753e2f);
          panel(a,b,.69,.745,.86,0xffb667);
          panel(a,b,-.52,.71,.72,0x46262b);
          for(let off of [-.58,.58]){
            const t=mid+off;
            beam(P(t,1.25),-.49,P(t,1.25),.38,.063,0x382c37);
            beam(P(t-.153,1.25),.39,P(t+.153,1.25),.39,.12,0xab392a)
          }
        }
        for(let k=0;k<8;k++){
          const t=s+(k+.5)*(e-s)/8,m=P(t,1.53);
          beam(m,3.53,m,2.45,.055,iron);
          const red=(k%4)>0;
          // Small individual paper lanterns with black end caps.
          for(let j=0;j<5;j++){
            const pt=a=>P(t+.203*cos(a),1.56+.203*sin(a));
            wall(pt(j*2*pi/5),pt((j+1)*2*pi/5),2.52,3.055,red?(j%3===0?0xff4c27:0xfc271c):lit)
          }
          panel(t-.154,t+.154,2.537,3.049,1.772,red?'paper':0xffedbb);
          for(let y of [2.518,3.055])beam(P(t-.092,1.56),y,P(t+.092,1.56),y,.069,iron);
        }
        if(i%4===2)panel(s+.45,e-.45,3.65,5.1,.22,'s6')
      }
      if(j===1||j===3){
        const lift=(i%2?10.9:16.28);
        beam(P(s,1),lift,P(e,1),27.18-lift,.24,steel);
        beam(P(s,.88),10.74,P(s,.88),16.54,.145,0x77868b);
      }
      // Small trees, larger crowns and planters are staggered on the roof.
      if(j!==0||!n){
        const t=(s+e)*.5,m=P(t,-1.56),top=19.14+rnd()*1.47;
        beam(m,17,m,top,.114,0x463d38);
        if(j!==1||i%3!==1){
          leaves(m,top,1.38+rnd()*.57);leaves(P(t+1.41,-1.87),top-.41,1.24);
          leaves(P(t-.83,-1.92),top-.5,1.16)
        }else leaves(m,top,.58);
        for(let k=0;k<4;k++)leaves(P(s+(e-s)*(k+.5)/4,-.16),18.1,.69+rnd()*.52)
      }
    }
    if(j===2&&!n){
      panel(3,len-1,6.75,16.3,1.1,'poster');
      panel(1,len-1,4.14,6.65,.91,'s4')
    }
    if(j===1){
      // Lighted letters on the street side. Keep the central truss open.
      const s=n?len-63:2.8;
      panel(s,s+23,11.36,15.7,1.33,'bridge');
      panel(s,s+23,11.12,11.34,1.34,0xb3eee4);
      if(!n){
        panel(28,38,4.97,14.97,1.35,'art');
        // The garden stair / shopping arcade entrance at street level.
        panel(11,25,.12,4.88,.43,'cafe');
        panel(10,26,4.25,5.18,1.24,0x202232);
        panel(10,26,4.18,4.26,1.26,0xffe6bc);
        panel(13,23,3.54,4.16,.56,0x624942);
        for(let j=0;j<6;j++){
          let u=11+j*2.8;
          beam(P(u,.66),0,P(u,.66),4.14,.09,0x44475b);
          beam(P(u,.77),.04,P(u,.77),4.09,.025,0xffddaa);
        }
      }
      if(n)panel(1.5,15,5.36,7.4,.94,'s5')
    }
    if(j===3&&!n)panel(38,58,6.17,9.91,.99,'s4')
   }
   // The open arched steel trellis continues over the planted deck.
   const ribs=n?21:31,steps=12;
   let prev;
   for(let i=0;i<=ribs;i++){
    const t=(i+.16)/(ribs+.32),L=lerp(a,d,t),R=lerp(b,c,t);
    const profile=[];
    for(let j=0;j<=steps;j++){
      const angle=j*pi/steps;
      const v=xyz(lerp(L,R,.5-.47*cos(angle)),17.36+7.21*Math.pow(sin(angle),.84));
      if(j)rod(profile.at(-1),v,.148,j%4===0?0xc1d4ec:0xf6f2ff);
      if(prev&&j%2===0)rod(prev[j],v,.068,j===2||j===10?0xc8adff:0x838da9);
      profile.push(v)
    }
    prev=profile;
   }
 }
 block(north,true);block(south,false);
 // Long, unobstructed passage through the middle at street level.
 const [,,r,l]=north,[L,R]=south;
 for(const y of [8,13.45,17.02]){
  plate(l,r,R,L,y,0x545a60);
  for(const [u,v] of [[r,R],[L,l]]){
    wall(u,v,y-.55,y+.03,iron);
    wall(u,v,y,y+1.03,'rail');
    beam(u,y-.07,v,y-.07,.058,lit);
    if(y===8){
      for(let i=0;i<6;i++)beam(lerp(u,v,i/6),y+(i%2?5:0),lerp(u,v,(i+1)/6),y+(i%2?0:5),.157,steel)
    }
  }
 }
 // Backlit garden name below the truss. Japanese faces northbound traffic.
 wall([319.16,-249.4],[321.46,-268.4],13.46,16.95,'rail');
 wall([319.75,-253.67],[320.97,-263.76],14.05,16.45,'s7');
 wall(l,L,13.45,16.93,'bridge');
 for(let t=0;t<1;t+=.15)beam(lerp(l,r,t),7.58,lerp(L,R,t),7.58,.096,0xd6e9d3);
 for(let i=0;i<5;i++)leaves(lerp(r,R,(i+.5)/5),18.4,2.05);
 // Pedestrian footbridge across Meiji-dori and a sloping stair flight.
 const A=[316.9,-245.9],B=[357.45,-243.3],C=[357.22,-239.1],D=[316.8,-241.73];
 plate(A,B,C,D,6.1,0x36414b);plate(A,B,C,D,6.82,0x7a868c);
 for(const [p,q] of [[A,B],[C,D]]){
   wall(p,q,6.1,6.84,0x8796a1);wall(p,q,6.84,7.9,'rail');beam(p,6.18,q,6.18,.055,0xf9e8b5);
   beam(p,7.92,q,7.92,.056,steel)
 }
 for(const p of [[319.5,-243],[356,-240]])beam(p,-1,p,6.22,.4,0x65697a);
 wall([332.8,-240.58],[343.6,-239.83],6.13,7.73,'s7');
 wall([343.6,-244.22],[332.8,-244.95],6.13,7.73,'s7');
 const stairs=(x,z,dx,dz,w,h,len)=>{
   const at=(d,r)=>[x+dx*d-dz*r,z+dz*d+dx*r];
   for(let i=0;i<34;i++){
     let d=i*len/34,e=d+len/34;
     wall(at(d,-w),at(d,w),i*h/34-.17,(i+1)*h/34,0x75828c);
     plate(at(d,-w),at(d,w),at(e,w),at(e,-w),(i+1)*h/34,0x424959);
     if(i%3===0)beam(at(d,-w),i*h/34,at(d,w),i*h/34,.027,lit)
   }
   for(let k of [w,-w]){
     beam(at(0,k),0,at(len,k),h,.17,0x49515f);
     beam(at(0,k),1,at(len,k),h+1,.051,lit);
     for(let j=0;j<=10;j++)beam(at(j*len/10,k),j*h/10,at(j*len/10,k),j*h/10+1,.037,steel)
   }
 };
 stairs(352,-221,.119,-1,1.34,6.82,18.45);
 stairs(270,-108,-.07,1,1.57,5.32,16.9);
 // sequent hotel, tall regular grid of guestroom bays and dark louvres.
 const tower=[[294,-421],[313.1,-417.6],[315.8,-384.38],[292.54,-385.66]];
 for(let i=0;i<4;i++){
   const a=tower[i],b=tower[(i+1)%4];
   const p=t=>lerp(a,b,t),rows=[-.7,5.4,11,16.7,21.1,47.8,74.5];
   for(let j=1;j<rows.length;j++){
     wall(b,a,rows[j-1],rows[j],j>4?'hotel':j===1?'screen':'glass');
     if(j<5)beam(a,rows[j],b,rows[j],.25,iron)
   }
   for(let k=0;k<=14;k++)beam(p(k/14),18.5,p(k/14),76.2,.114,0x4d5863);
   wall(b,a,74.5,78.27,'screen');beam(a,78.34,b,78.34,.109,0xa8aeab);
   if(i<3){
     const u=[(b[1]-a[1])*.028,(a[0]-b[0])*.028];
     const ext=t=>[p(t)[0]+u[0],p(t)[1]+u[1]];
     wall(ext(.92),ext(.08),13.03,16.48,'s5')
   }
 }
 plate(...tower,78.29,0x303540);
 for(const [sector,canopy] of canopies)canopy.finish(scene,'MIYASHITA GARDEN 樹冠 '+sector);
 for(const [sector,q] of batches){
   const b=new T.BufferGeometry();
   for(const [name,key,k] of [['position','p',3],['uv','uv',2],['color','col',3]])b.setAttribute(name,new T.Float32BufferAttribute(q[key],k));
   b.setIndex(q.idx);b.computeBoundingBox();b.computeBoundingSphere();
   const mesh=new T.Mesh(b,mat);mesh.name='MIYASHITA GARDEN '+sector;scene.add(mesh);
 }
}
