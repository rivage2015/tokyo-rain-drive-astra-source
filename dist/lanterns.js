// Eitai-dori. The two paper colours, their unlettered flanks, lacquer
// and posts share the same 1024 x 256 material.
const key='night-river';

// Software renderer only. The paper is a closed shell. Each panel
// starts with a horizontal edge.
export function hiddenPaper([a,b,c],eye){
 const x=b[0]-a[0],z=b[2]-a[2],h=c[1]-a[1];
 return h*(x*(eye.z-a[2])-z*(eye.x-a[0]))+
   (z*(c[0]-a[0])-x*(c[2]-a[2]))*(eye.y-a[1])<=0
}
// Prefilter at load time so subpixel ribs and brush strokes soften together.
// Power-of-two tiles keep the two paper colours separate at every scale.
export function paperLevels(source){
 const small=document.createElement('canvas');
 return [256,128,64,32].map(w=>{
  const h=w/4;
  small.width=w;small.height=h;
  const ctx=small.getContext('2d');
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(source,0,0,w,h);
  return {w,h,data:ctx.getImageData(0,0,w,h).data}
 })
}

// Outlines of 永 and 代, following the approved brush lettering. Bake
// once, so no font or language setting can substitute either character.
const ink=[
 'M33 17 Q34 14 39 15 Q58 16 60 25 Q61 31 55 30 L45 28 L40 29 L43 26 Z',
 'M19 37 Q23 40 41 31 Q46 29 49 30 Q62 34 57 41 Q54 45 55 61 L56 83 Q56 94 49 97 Q46 98 43 92 L26 81 L40 84 Q42 84 42 79 L42 43 L27 48 Q19 51 19 37Z',
 'M6 59 Q11 61 31 51 Q37 49 40 55 Q41 57 37 62 Q23 83 1 87 Q16 78 26 62 L15 66 Q9 67 6 59Z',
 'M54 55 Q69 44 67 37 Q77 38 81 48 Q80 51 73 52 L58 60 L53 61Z',
 'M54 55 Q69 71 96 82 Q87 87 78 87 Q73 87 68 80 L52 59Z',
 'M21 106 Q24 102 34 109 Q38 112 34 117 Q22 140 1 151 Q15 132 20 117 Q23 111 21 106Z',
 'M18 134 L24 124 Q30 127 28 132 L26 169 Q25 179 20 177 Q13 173 16 163Z',
 'M28 135 Q34 136 67 122 Q73 119 78 125 Q79 128 73 130 L39 144 Q33 147 28 135Z',
 'M43 107 Q50 99 58 108 Q55 122 61 138 Q67 155 78 162 L82 145 L84 163 Q90 181 80 179 Q60 175 50 138 Q47 112 43 107Z',
 'M63 108 Q68 104 75 110 Q81 114 76 120 Q71 122 63 108Z'
];
function atlas(g){
 const glyphs=ink.map(d=>new Path2D(d));
 for(let i=0;i<2;i++){
  // Lettering, plum crest, plain face, shaded flank.
  for(let design=0;design<4;design++){
   const side=design===3,x=side?768+i*64:256*design+128*i;
   const w=side?64:128;
   g.save();g.translate(x,0);g.scale(w/128,1);
   g.beginPath();g.rect(0,0,128,256);g.clip();
   const glow=g.createRadialGradient(65,131,9,65,127,145);
   const colours=i?['#ffac61','#f77540','#d94a2a','#a22c22','#68191e']:
                    ['#446aa0','#315589','#233f70','#192f59','#111d36'];
   colours.forEach((c,j)=>glow.addColorStop([0,.33,.62,.86,1][j],c));
   g.fillStyle=glow;g.fillRect(0,0,128,256);
   const shade=g.createLinearGradient(0,0,128,0);
   for(const [t,a] of [[0,.22],[.19,.045],[.5,0],[.81,.045],[1,.22]])
    shade.addColorStop(t,'rgba(21,11,30,'+a+')');
   g.fillStyle=shade;g.fillRect(0,0,128,256);
   // Bamboo ribs under the paper. Keep the ink opaque over the ribs.
   for(let j=0;j<30;j++){
    const y=13+7.85*j;
    for(const [dy,col] of [[0,'#23092158'],[1,'#fff5cf39']]){
     g.beginPath();g.moveTo(0,y+dy);
     g.quadraticCurveTo(64,y+dy+(y-128)*.041,128,y+dy);
     g.strokeStyle=col;g.lineWidth=.95;g.stroke();
    }
   }
   if(design===0){
    // Leave a generous margin of plain paper around the inscription.
    g.save();g.translate(64,116);g.scale(.64,.64);
    // A square-section lantern has a wider face. Preserve glyph proportions.
    g.scale(.71,1.035);g.translate(-48,-97);
    g.fillStyle=i?'#180e10':'#f7dfae';
    for(const p of glyphs)g.fill(p);
    g.restore()
   }
   if(design===1){
    g.save();g.translate(64,116);g.scale(.72,1);
    g.strokeStyle=g.fillStyle=i?'#180e10':'#f7dfae';
    g.lineWidth=4.5;
    g.beginPath();g.arc(0,0,46,0,2*Math.PI);g.stroke();
    const disc=(y,r)=>{g.beginPath();g.arc(0,y,r,0,2*Math.PI);g.fill()};
    disc(0,8);
    for(let n=0;n<5;n++){disc(-25,12.5);g.rotate(2*Math.PI/5)}
    g.restore()
   }
   // Gold seigaiha around the lower hem.
   g.lineWidth=1.06;
   if(design<2)for(let r=0;r<3;r++)for(let j=-1;j<=4;j++){
    const cx=j*32+16*(r%2),y=227+8*r;
    g.beginPath();g.arc(cx,y,16,Math.PI,2*Math.PI);
    g.fillStyle=i?'#b52916':'#1a3879';g.fill();
    for(let a=4;a<=16;a+=4){
     g.beginPath();g.arc(cx,y,a,Math.PI,2*Math.PI);
     g.strokeStyle='#e2ae62a0';g.stroke()
    }
   }
   const lacquer=g.createLinearGradient(0,0,128,0);
   for(const [t,c] of [[0,'#100e16'],[.22,'#443135'],[.33,'#150f15'],[.84,'#241b1b'],[1,'#080910']])lacquer.addColorStop(t,c);
   for(const y of [0,241]){
    g.fillStyle=lacquer;g.fillRect(0,y,128,15);
    g.fillStyle='#e6a34c';g.fillRect(0,y?242:13,128,1.3);
    g.beginPath();g.arc(64,y+7.5,2.5,0,2*Math.PI);g.fill()
   }
   if(side){g.fillStyle='#17102a45';g.fillRect(0,0,128,256)}
   g.restore()
  }
 }
 // Bronze shafts and dark cord.
 for(let i=0;i<2;i++){
  const x=896+i*64;
  g.fillStyle='#211c27';g.fillRect(x,0,64,256);
  const metal=g.createLinearGradient(x,0,x+64,0);
  for(const [t,c] of [[0,'#181621'],[.26,'#63524c'],[.35,'#37323a'],[1,'#151521']])metal.addColorStop(t,c);
  g.fillStyle=metal;g.fillRect(x,160,64,96);
  for(const y of [166,169,239,242]){g.fillStyle='#c68c51';g.fillRect(x,y,64,1.6)}
 }
}
const uv=(x,w,lo,hi)=>[[x,hi],[x+w,hi],[x+w,lo],[x,lo]];
const stem=uv(898/1024,5/1024,.636,.99);
const panels=[0,1].map(i=>[0,1,2].map(design=>[
 uv((256*design+128*i+2)/1024,124/1024,2/256,254/256),
 uv((770+64*i)/1024,60/1024,2/256,254/256)
]));
const wire=uv(.88,.04,.01,.52);
const repeat=[0,1,2,0,2,1];
// Tokyo Rain Drive v382 frame anchors and square lamp dimensions.
// Read each row from the left curb to the median: lower and upper pair,
// suspended lamps, then upper and lower pair. B indigo, R vermilion.
const blocks=[
 [8048,0,[2,5.75,3.5],['BBBB','BBBB','BBBB']],
 [5220,0,[2.75,-3.25,-3.25,3.5,4.75],['BBBB','BBRB','RBBB','BBBR','RBRB']],
 // Across the five blocks, vermilion rises from 0% to 25%, 60%, 75%, 100%.
 [5223,1,[2,3.75,4.5,-5,5.75,5.75],['BRRBR','RBBRR','RBRRB','RRBBR','BRRBR','RBRRB']],
 [3760,2,[5.75,4,2.25,-3.5,3.25,4,3.75],['BRRBRRBR','RBRRBRBR','RBRRBRRR','RRBRRRBR','RRRBRRBR','RRRRRBRR','RRRBRRRR'],
  [6,5.9,5.9,5.8,5.8,5.7,5.7]],
 [5037,3,[3,5.5,5.75,2,4,3.5],Array(6).fill('RRRRRRRRRRR'),[5.6,5.7,5.7,5.8,5.8,5.9]]
];
const positions=[[],[0],[-3,-1,1,3],[-3,-2,-1,0,1,2,3]];
// Distribute the extra lanterns between the original posts, leaving the
// junctions empty. The originals keep their poses and their colours.
function* strings(offsets,rows,median,L,phase){
 const frames=offsets.map((offset,n)=>({
  d:L*(n+.5)/offsets.length+offset,w:median?.[n]??6.05,
  h:phase?9.5+.58*Math.cos(n*.9):5.3
 }));
 const first=frames[0].d,range=frames.at(-1).d-first;
 const index=d=>Math.round((d-first)/range*(frames.length*5-1));
 let added=0;
 for(const [n,a] of frames.entries()){
  const b=frames[n+1];
  const steps=b?index(b.d)-index(a.d):1;
  for(let j=0;j<steps;j++){
   const blend=k=>!j?a[k]:a[k]+(b[k]-a[k])*(j/steps);
   const colours=j?rows[Math.floor(added++/4)]:rows[n];
   yield {d:blend('d'),h:blend('h'),w:blend('w'),colours,post:j===0,
          span:j?null:b,order:n+j/steps}
  }
 }
}
export function lanterns({net,local,texture,anchored}){
 texture(key,1024,256,atlas);
 for(const [id,phase,offsets,rows,median] of blocks){
  const e=net.edge(id);
  if(e.name!=='永代通り')continue;
  const dx=e.X-e.x,dz=e.Z-e.z,L=Math.hypot(dx,dz);
  let row=-1;
  for(const {d,h,w,colours,post,span,order} of strings(offsets,rows,median,L,phase)){
   row++;
   const t=d/L,x=e.x+dx*t,z=e.z+dz*t;
   const {quad:q,glow}=local(x,e.y+(e.Y-e.y)*t,z,-dx/L,-dz/L,anchored?.(x,z));
   const box=(X,y,r,height,ink=null,design=0)=>{
    const a=X-r,b=X+r,v=y+height;
    const P=[[a,y,r],[b,y,r],[b,y,-r],[a,y,-r]];
    for(let k=0;k<4;k++){
     const p=P[k],u=P[(k+1)%4];
     const face=ink===null?stem:panels[ink][design][k%2];
     q(p,u,[u[0],v,u[2]],[p[0],v,p[2]],0xffffff,key,face)
    }
    if(ink!==null){
     q(...P,ink?0xff9650:0x87caff);
     q(...P.map(([x,y,z])=>[x,v,z]),0xa88049)
    }
   };
   const lamp=(a,y,r,colour,offset=0)=>{
    const i=colour==='R'?1:0;
    box(a,y,r,r*3.2,i,repeat[(row+offset)%repeat.length]);
    glow(a,y+1.5*r,r+.045,i?0xff5824:0x406cc4,.55+r)
   };
   // Two rails per side carry the curb lanterns. Longitudinal wires
   // between the cross ropes carry the overhead pendants.
   const line=(a,y,b,v)=>{
    if(!span)return;
    const end=d-span.d,far=v-(e.Y-e.y)*end/L;
    q([a,y,0],[a,y+.045,0],[b,far+.045,end],[b,far,end],0xffffff,key,wire)
   };
   const across=j=>(j<0?6.05:w)*j/4;
   for(const s of [-6.05,w]){
    const r=s>0&&median ? .245 : .37;
    if(post)box(s,-.28,.102,h+.28);
    if(span){
     const next=s<0?s:span.w;
     line(s,3.5+3.2*r,next,3.5+3.2*r);
     line(s,h-.22+3.2*.255,next,span.h-.22+3.2*.255)
    }
    lamp(s,3.5,r,s<0?colours[0]:colours.at(-1));
    lamp(s,h-.22,.255,s<0?colours[1]:colours.at(-2),1)
   }
   if(!phase)continue;
   const fall=i=>h-.23-1.16*(1-i*i/16);
   if(post)for(let j=-4;j<4;j++){
    const a=across(j),b=across(j+1),p=fall(j),v=fall(j+1);
    q([a,p,0],[a,p+.115,0],[b,v+.115,0],[b,v,0],0xffffff,key,wire)
   }
   for(const [k,j] of positions[phase].entries()){
    const a=across(j),p=fall(j),r=phase===1?.4:phase===2?.29:.26;
    if(span)line(a,p,(j<0?6.05:span.w)*j/4,p+(span.h-h));
    const length=.27+.54*(.5+.5*Math.cos(order*1.3+j*1.36));
    q([a-.022,p-length,0],[a+.022,p-length,0],[a+.022,p,0],[a-.022,p,0],0xb3966a);
    lamp(a,p-length-3.2*r,r,colours[k+2],2+Math.abs(j))
   }
  }
 }
}
