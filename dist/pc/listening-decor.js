// Fixed furniture in doorway coordinates. A single atlas carries the record
// spines and the face-out jackets so the whole collection batches together.
const ivory=0xffffff, oak=0x532820, brass=0xb76c36, edge=0xffcc84
const tau=Math.PI*2
function paint(texture,id,w,h,scale,brush){
 texture(id,Math.round(w*scale),Math.round(h*scale),g=>{
  g.scale(scale,scale)
  let seed=19830418
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const ink=(x,y,u,v,c)=>{g.fillStyle=c;g.fillRect(x,y,u,v)}
  const fade=(x,y,u,v,...c)=>{
   const p=g.createLinearGradient(x,y,u,v)
   c.forEach((s,i)=>p.addColorStop(i/(c.length-1),s));return p
  }
  const halo=(x,y,w,h,c)=>{
   g.save();g.translate(x,y);g.scale(w,h)
   const p=g.createRadialGradient(0,0,0,0,0,1)
   p.addColorStop(0,c);p.addColorStop(.54,c.slice(0,7)+'3b');p.addColorStop(1,c.slice(0,7)+'00')
   ink(-1,-1,2,2,p);g.restore()
  }
  brush({g,ink,rand,fade,halo})
 })
}

function collection({g,ink,rand,fade,halo}){
 // Twelve metre-wide rows, eight 12-inch sleeves, and a strip of oiled walnut.
 ink(0,0,1536,1024,'#1a0e13')
 const stock=['#805441','#914634','#b88a62','#efce99','#dcb997','#487273','#822421','#824432','#e1caac','#906955','#2f3d4c','#246473','#ae2e26','#262335','#181828']
 for(let j=0;j<12;j++){
  g.save();g.translate(j%3*512,Math.floor(j/3)*192)
  g.beginPath();g.rect(0,0,512,192);g.clip()
  ink(0,0,512,192,fade(0,0,0,192,'#844021','#1f1117','#1b1516','#421e17'))
  for(let x=0;x<512;){
   const lean=(rand()-.46)*6,n=4+(rand()*13|0)
   for(let i=0;i<n;i++){
    const width=3+Math.floor(rand()**2*6),base=186-rand()*3,h=145+rand()*10
    const c=stock[Math.floor(rand()*stock.length)]
    g.save();g.translate(x,base);g.transform(1,0,lean/152,1,0,0)
    ink(0,-h,width,h,c)
    ink(0,-h,1,h,'#0e0a1390')
    ink(1,-h,.66,h,'#fff3b644')
    const inkCol=rand()>.5?'#fff0bd9f':'#120d18ba'
    ink(.8,-h+8,width-1.2,6,inkCol)
    ink(width*.35,-h+30,width*.34,26+rand()*41,inkCol)
    ink(.65,-14,width-1,2,'#efe0b899')
    if(width>4)ink(.5,-20,width-1,5,rand()>.5?'#214046':'#9c3122')
    g.restore();x+=width
   }
   x+=rand()*6
  }
  ink(0,0,512,192,fade(0,0,0,192,'#170c10f0','#3d1b0e24','#4715060e','#13060b4a','#13070aba'))
  halo(112+rand()*272,10,279,156,'#ffb54442')
  ink(0,0,512,192,fade(0,0,512,0,'#0c0510a4','#25111300','#24111000','#0d06118f'))
  ink(0,186,512,6,'#170c0c')
  g.restore()
 }
 // Original, two- and three-colour paper jackets inspired by mid-century print.
 const inks=[
  ['#f5d7a1','#143a42','#ca4220','FIRESIDE'],
  ['#1c2638','#f7ce77','#ce7043','SUMIDA'],
  ['#b03e27','#ffe4b0','#2f2023','PULSE'],
  ['#176160','#eed297','#22202d','SAZANAMI'],
  ['#edab61','#311d24','#a43e2d','AFTER FIVE'],
  ['#14282d','#e99956','#e6d6ac','CRESCENT'],
  ['#ded6b4','#2d3841','#448383','DUSK'],
  ['#3b161f','#f2ce99','#cc532c','LATE SET']
 ]
 for(const [i,[paper,a,b,title]] of inks.entries()){
  g.save();g.translate(192*i,768);g.beginPath();g.rect(0,0,192,192);g.clip()
  ink(0,0,192,192,paper)
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
  if(i===0){
   dot(93,112,61,b)
   for(let k=0;k<6;k++)ink(6+k*14,55+k*7,8,137-k*7,a)
  }else if(i===1){
   dot(114,108,62,a)
   for(let k=0;k<9;k++){
    const y=136-rand()*51
    ink(k*21,y,19,174-y,paper);ink(k*21+10,y-6,1,7,paper)
   }
   for(let j=0;j<6;j++)ink(0,146+j*7,192,2,b)
  }else if(i===2){
   for(let k=0;k<11;k++){
    const h=111-67*Math.sin(.59*k)**2
    ink(11+k*16,111-h/2,10,h,k%3?a:b)
   }
  }else if(i===3){
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    for(let d=5;d>0;d--)dot(k*88+(j%2)*44,77+j*32,8*d,d%2?a:b)
   }
  }else if(i===4){
   for(let j=0;j<3;j++){
    dot(59+j*45,86+21*j,44,j%2?b:a);dot(59+j*45,86+21*j,14,paper)
   }
  }else if(i===5){
   dot(96,110,66,b);dot(64,86,56,paper)
   for(let j=0;j<19;j++)dot(52+rand()*50,73+rand()*51,1+rand()*2,a)
  }else if(i===6){
   for(let j=0;j<6;j++)ink(68+j*14,54,9,109,a)
   dot(63,109,48,b);dot(63,109,11,paper)
  }else{
   for(let j=0;j<3;j++){
    dot(43+53*j,107,25,j===1?b:a);ink(39+j*53,125,7,67,j===1?b:a)
   }
  }
  g.font='bold 26px Georgia,serif';g.fillStyle=a;g.fillText(title,10,32,172)
  ink(10,40,171,1.5,a);ink(11,8,29,3,b)
  ink(0,0,192,192,fade(0,0,192,155,'#fff9db12','#d08b3b0a','#1a071244'))
  g.restore()
 }
 ink(0,960,1536,64,fade(0,960,0,1024,'#b46332','#68371e','#74351c','#46201c','#37171a'))
 for(let i=0;i<570;i++)ink(rand()*1536,960+rand()*64,22+rand()*143,.6+rand(),i%2?'#31151645':'#fead5a26')
}

function carpet({g,ink,fade,halo,rand}){
 const w=1536,h=1088,U=w/11.6,V=h/8.25
 ink(0,0,w,h,fade(0,0,0,h,'#140f19','#30121a','#651325','#581125','#410e20'))
 // Cut-pile fan motif and a narrow woven border, aligned to the door.
 g.lineWidth=1.55
 for(let y=100;y<1150;y+=52){
  g.beginPath()
  for(let x=(y-100)%104?40:0;x<=w+40;x+=80){
   for(let k=0;k<3;k++){
    const r=42-k*9
    g.moveTo(x-r,y);g.arc(x,y,r,Math.PI,Math.PI*2)
   }
  }
  g.strokeStyle='#ee955728';g.stroke()
 }
 for(const offset of [0,6,10,24,29]){
  g.lineWidth=offset===6?3:1.6;g.strokeStyle='#c07c5360'
  g.strokeRect(442+offset,567+offset,652-2*offset,580)
 }
 for(const x of [460,w-460])for(let y=597;y<h+10;y+=13){
  g.beginPath();g.moveTo(x,y-5);g.lineTo(x+4,y);g.lineTo(x,y+5);g.lineTo(x-4,y)
  g.fillStyle='#d3a46562';g.fill()
 }
 for(let j=0;j<8200;j++){
  const x=rand()*w,y=rand()*h
  ink(x,y,1+rand()*2,rand()*2+1,j%2?'#e99e671e':'#17071d45')
 }
 for(let y=0;y<h;y+=3.9)ink(0,y,w,.8,'#29071433')
 const pool=(x,z,r,s,c)=>halo(w/2+x*U,h+V*z,U*r,V*s,c)
 for(const k of [-1,1]){
  pool(k*1.3,-4.35,2.4,1.63,'#eb6f3642')
  pool(k*3.53,-2.5,2.45,2.98,'#ed7c454f')
  pool(k*2.63,0,1.47,1.81,'#83b3dd5c')
 }
 pool(0,-2.12,2.51,2.15,'#f2673428')
 ink(0,0,w,h,fade(0,0,w,0,'#08051ab4','#2d101300','#2d101300','#2d101300','#08051ab4'))
 ink(0,273,w,199,fade(0,273,0,472,'#090414c4','#0f0616cc','#16061400'))
 ink(0,h-127,w,127,fade(0,h-127,0,h,'#250a1400','#200812ad'))
 function shadow(x,z,r){
  pool(x,z+.046,r*1.92,r*1.60,'#160414da')
  pool(x,z,r*1.16,r*1.19,'#090612e8')
 }
 pool(-2.99,-3.23,.52,.25,'#080611e0')
 pool(2.948,-2.035,.35,.52,'#090711de')
 for(const x of [-3.95,-2.35,-1.19,0,1.19,2.35,3.95])shadow(x,x===0?-4.59:-4.78,.49)
 for(const k of [-1,1])for(const z of [-3.68,-1.54]){
  shadow(k*2.87,z,.45);shadow(k*3.94,z,.71)
  pool(k*4.98,z,1.24,2.18,'#090711bc')
 }
}

function ceiling({ink,fade,halo,rand}){
 ink(0,0,768,544,fade(0,0,0,544,'#763920','#3d2320','#27191a','#49231d'))
 for(let j=0;j<1160;j++)ink(rand()*768,rand()*544,rand()*83,1,j%2?'#14091337':'#f4925d1e')
 for(const k of [-1,1]){
  for(const x of [1.17,3.22,5.11])halo(384+66*k*x,154,101,118,'#e978324b')
  halo(384+66*k*3.53,385,131,131,'#ee8f4159')
 }
 ink(0,0,768,111,fade(0,0,0,111,'#ffd384','#eb963e23','#fdbb5600'))
 ink(0,0,768,544,fade(0,0,768,0,'#ffb44c73','#4a261400','#4a261400','#4a261400','#ffb44c73'))
}

export function listeningDecor({texture,face,wall,flat,panel,box,turn,L,R,B,H,pc}){
 paint(texture,'jazzArchive',1536,1024,pc?1:.625,collection)
 paint(texture,'jazzCarpet',1536,1088,pc?1:.625,carpet)
 paint(texture,'jazzVault',768,544,pc?1:.625,ceiling)
 flat(L,R,B,0,0,ivory,'jazzCarpet')
 flat(L,R,B,0,H,ivory,'jazzVault')
 for(let z=-.3;z>B+.5;z-=.48)box(L+.07,R-.07,H-.078,H-.002,z-.065,z+.013,0x42201a)
 panel(L,R,0,H,B,0x211619)
 // Preserve the lacquer mural between a pair of recessed listening libraries.
 panel(-1.03,1.03,.99,3.05,B+.126,ivory,'cafeMoon')
 for(const x of [-1.029,1.029])box(x-.016,x+.016,.92,3.13,B+.115,B+.144,brass,edge)
 for(const y of [.98,3.054])box(-1.03,1.03,y,y+.009,B+.115,B+.14,brass,edge)
 for(const y of [0,3.06])panel(-1.03,1.03,y,y===0?.98:3.52,B+.12,0xb69577,'cafeFlutes')

 // Map a local bay frame onto either the back wall or a side return. Only
 // visible edges have geometry. The stacked spines are intentionally mipmapped.
 const atlas=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([a,b])=>[a/1536,b/1024])
 function bays(at,columns,base,count,key,side){
  const width=columns.reduce((sum,v)=>sum+v,0),pitch=.394,top=base+count*pitch
  const frame=(l,r,y,Y,d,c,uv)=>face(at(l,y,d),at(r,y,d),at(r,Y,d),at(l,Y,d),c,uv?'jazzArchive':null,uv)
  const plank=(l,r,y,Y,d,c=ivory)=>frame(l,r,y,Y,d,c,atlas(5,963,1410,57))
  const ledge=(y,d,c)=>face(at(0,y,d),at(width,y,d),at(width,y,0),at(0,y,0),c)
  const end=(u,y,Y,d,c)=>face(at(u,y,0),at(u,y,d),at(u,Y,d),at(u,Y,0),c)
  frame(0,width,base-.15,top+.19,.004,0x201119)
  for(let i=0;i<=count;i++){
   const y=base+i*pitch
   ledge(y-.034,.313,0x321618);ledge(y,.313,0x874426)
   plank(0,width,y-.034,y,.314)
   if(i===count||i===0||i===count-2){
    frame(0,width,y-.045,y-.034,.305,0xffc063)
    frame(0,width,y-.04,y-.034,.307,0xffe7a9)
   }
  }
  plank(0,width,top+.002,top+.093,.328)
  frame(0,width,top+.093,top+.102,.312,0xffc570)
  ledge(top+.102,.33,brass);ledge(top+.002,.33,0x271614)
  plank(0,width,base-.127,base-.034,.325)
  ledge(base-.126,.328,0x2a1716)
  frame(0,width,base-.095,base-.091,.327,edge)
  let x=0
  for(let k=0;k<=columns.length;k++){
   const r=.024
   plank(x-r,x+r,base-.045,top,.323,0xc69777)
   end(x-r,base-.04,top,.323,0x391916);end(x+r,base-.04,top,.323,0x321715)
   if(k===columns.length)break
   const w=columns[k],l=x+r,R=x+w-r
   for(let i=0;i<count;i++){
    const y=base+i*pitch,n=(i*7+k*5+key)%12
    const reel=atlas(4+(n%3)*512,Math.floor(n/3)*192+3,Math.min(503,w*500),185)
    const tint=i===count-1?0xb98065:i===0?0xbb8e7b:i===count-2?0xffecd7:0xe9cfc2
    frame(l,R,y,y+.36,.211,tint,reel)
    const hero=w<.7
    // Keep one featured copy of each sleeve on a side, staggered with
    // the opposite wall. The central four sit just inside the monitors.
    const feature=side?i===(k*3+key+Math.floor(k/2))%5:
      hero?i===1||i===3:i===(k*2+key+Math.floor(k/2))%5
    if(feature){
     const u=(l+R)/2+(hero?0:((k+i+key)%3-1)*.159)
     const jacket=side?(3*k+key)%8:hero?(key*3+k+i*5)%8:(key===1?[2,5,0,3,7]:[1,6,3,4,7])[k]
     frame(u-.174,u+.167,y,y+.331,.225,0x211119)
     face(at(u-.159,y,.284),at(u+.159,y,.284),at(u+.159,y+.318,.24),at(u-.159,y+.318,.24),
       i===count-1?0xe4b99e:ivory,'jazzArchive',atlas(192*jacket+3,771,186,186))
     frame(u-.17,u+.17,y,y+.009,.288,brass)
    }
   }
   x+=w
  }
  if(side){
   end(0,base-.13,top+.103,.33,oak)
   end(width,base-.13,top+.103,.33,oak)
  }
 }
 for(const s of [-1,1]){
  const x=s*5.8
  wall(x,B,x,0,0,H,0x311e1b)
  for(let i=0;i<4;i++)wall(x-.01*s,B+i*2.06,x-.01*s,B+(i+1)*2.06,0,1.2,0xb5b8b4,'cafeFlutes')
  const start=s<0?-.49:-7.68
  bays((u,y,d)=>[x-s*d,y,start+s*u],[1,1.03,1.06,1,1.04,1,1.06],1.365,5,s<0?7:2,true)
  const a=s<0?-5.445:1.054
  const cols=[.565,.965,.965,.94,.956]
  bays((u,y,d)=>[u+a,y,B+d],s<0?cols.reverse():cols,.986,6,s<0?1:6,false)
  // Low storage cabinets and a few decanters at the service ends.
  const m=s*3.4
  box(m-2.15,m+2.15,.015,.84,B+.007,B+.627,oak,0x874425)
  panel(m-2.15,m+2.15,.824,.847,B+.629,brass)
  for(let j=0;j<5;j++){
   const c=[0x752a1f,0x215550,0x874426,0xb05e23,0x292223][j]
   const h=.162+.027*((j*3)%5)
   turn(s*(3.51+j*.19),B+.483,[[.84,.068],[.84+h,.068,c],[.879+h,.029,c],[.97+h,.023,c],[.995+h,.025,brass],[.995+h,0,edge]],8)
  }
 }
}
