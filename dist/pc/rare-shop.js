// Central Avenue. Dimensions inferred from frontage and the existing parcel.
// Local x runs to the right when facing the shop. Positive z faces the road.
export function rareShop({box:B,quad:Q,reserve,glow:G},texture){
 const black=0x191a21,iron=0x474754,al=0x89909e,light=0xfff8de
 reserve(11,12,17)
 function panel(id,x,y,z,w,h){
   Q([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],0xffffff,id,[[0,0],[1,0],[1,1],[0,1]])
 }
 const text=(g,s,x,y,w,size,c,stroke=false)=>{
  g.font='900 '+size+'px "Noto Sans CJK JP", sans-serif';g.textAlign='center';g.textBaseline='middle'
  if(stroke){g.lineWidth=6;g.strokeStyle=c;g.strokeText(s,x,y,w)}
  else {g.fillStyle=c;g.fillText(s,x,y,w)}
 }
 function board(id,x,y,z,w,h,paint,W=1024,H=256){
  B(x,y,z-.115,w+.09,h+.08,.21,black)
  texture(id,W,H,paint);panel(id,x,y,z,w,h)
 }
 B(0,3,-6.1,11,14,11.72,0x68646b)
 B(0,-.45,-8.3,11,3.5,7.4,0x302c31)
 for(let x of [-5.35,-3.54,2.94,5.34])B(x,-.3,-2.25,.28,3.6,4.65,iron)
 for(let y of [8.4,11.45,14.5]){
  B(0,y-.16,-.06,11,.18,.63,iron)
  for(let j=0;j<7;j++){
   let x=(j-3)*1.51
   B(x,y,.015,1.42,2.05,.12,0x232836)
   B(x,y+.08,.09,1.3,1.88,.04,(j+y|0)%4?0x192434:0x97836b)
   B(x,y,.14,.045,2,.09,al);B(x,y+.66,.14,1.42,.055,.09,iron)
  }
 }
 B(0,0,-1.96,11,.105,5.6,0x635b59)
 B(-.32,2.91,-1.83,6.32,.11,5.5,0xa99a82)
 for(let z of [-.1,-1.4,-2.7,-4])B(-.3,2.83,z,5.92,.065,.22,light)
 board('rareMain',-.31,4.35,.44,6.5,3.58,(g,w,h)=>{
  let c=g.createLinearGradient(0,0,0,h);c.addColorStop(0,'#0e838c');c.addColorStop(.74,'#0d6972');c.addColorStop(1,'#104056')
  g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='#221b21';g.fillRect(0,596,w,236)
  text(g,'電子工作と雑貨',748,126,1290,132,'#fff9de',true)
  text(g,'回路小町',932,377,1150,302,'#fffdf2')
  text(g,'秋葉原本店',768,701,1100,147,'#fff4df')
  // A lit square chip with gold contacts.
  g.fillStyle='#ffc370'
  for(let i=0;i<4;i++){
   g.fillRect(49,300+46*i,268,16);g.fillRect(106+46*i,243,16,268)
  }
  g.fillStyle='#202347';g.fillRect(80,274,206,206)
  g.fillStyle='#9ff7df';g.fillRect(108,302,150,150)
  g.fillStyle='#296069';g.fillRect(141,335,84,84)
 },1536,832)
 board('rareSub',-.3,3.14,.36,6.44,.94,(g,w,h)=>{
  g.fillStyle='#165870';g.fillRect(0,0,w,h);g.fillStyle='#211f29';g.fillRect(0,171,w,85)
  text(g,'机の上に、ひとつの発明。',512,105,994,95,'#fff1d3')
  text(g,'KAIRO KOMACHI   /   GADGETS',512,209,804,50,'#ede7da')
 })
 for(let x of [-3.64,3.02]){
  B(x,3,.31,.09,5.22,.11,al)
  for(let y=4.3;y<8.1;y+=.55)B(x,y,.13,.075,.08,.62,iron)
 }
 for(let x of [-2.75,-1.16,.51,2.08]){
  B(x,7.99,.78,.052,.055,1.25,iron);B(x,7.8,1.28,.36,.22,.26,black);B(x,7.777,1.24,.28,.03,.2,light)
  G(x,7.64,.65,0xffac51,1.64)
 }
 B(-.3,4.24,.52,6.61,.095,.2,al)
 // Rolled canvas and lower translucent turquoise light box.
 Q([-3.48,4.21,.54],[2.95,4.21,.54],[2.95,3.85,1.88],[-3.48,3.85,1.88],0x183257)
 B(-.265,3.72,1.88,6.45,.14,.055,0x112646)
 B(-.3,2.86,.64,6.47,.26,1.24,0x28b4ac)
 B(-.3,2.79,1.24,6.48,.07,.09,light)
 for(let x=-3.5;x<3.1;x+=.8)B(x,2.85,1.27,.026,.27,.04,0x195055)
 for(let x of [-2.5,-.32,1.82])G(x,2.74,1.31,0xffe9c1,1.8)
 for(let s of [-1,1]){
  let x=s<0?-4.55:4.18,w=s<0?1.64:2.21
  B(x,0,-.36,w,3.12,.52,0x25262e)
  board('rareSide'+s,x,3.23,.25,w,4.42,(g,W,H)=>{
   g.fillStyle=s<0?'#eceae3':'#ffd42e';g.fillRect(0,0,W,H)
   text(g,s<0?'買取':'レトロ',128,112,232,93,'#22202b')
   text(g,s<0?'センター':'ゲーム',128,233,229,96,'#cf3126')
   text(g,s<0?'中古':'販売',128,427,221,87,'#262236')
  },256,512)
 }
 // The recess stays open between the two demonstration tables.
 const colors=[0xe9e3d8,0xdf5e25,0x8fa3bc,0x363647,0xf8d968,0x49acb1,0xe2edf0]
 texture('rarePack',256,256,(g,W,H)=>{
  g.fillStyle='#f9f1e1';g.fillRect(0,0,W,H);g.fillStyle='#ed7322';g.fillRect(0,0,256,44)
  text(g,'USB  FAN',128,21,212,31,'white')
  g.fillStyle='#405673';g.beginPath();g.arc(128,130,73,0,7);g.fill()
  for(let i=0;i<5;i++){
   g.save();g.translate(128,130);g.rotate(i*1.257);g.fillStyle='#bfe9ea'
   g.beginPath();g.ellipse(24,12,35,18,.7,0,7);g.fill();g.restore()
  }
  text(g,'卓上ファン',128,226,190,29,'#223047')
 })
 for(let [i,label,price] of [[0,'USB 扇風機','980'],[1,'折りたたみ傘','1,980'],[2,'冷却グッズ','2,980'],[3,'店頭特価','500']]){
  texture('rareTag'+i,256,176,(g,w,h)=>{
   g.fillStyle='#fff7de';g.fillRect(0,0,w,h);g.fillStyle=['#e43119','#1a649c','#17355a','#d91a34'][i];g.fillRect(0,0,w,69)
   text(g,label,128,33,238,45,'#fff')
   text(g,'¥'+price,128,118,230,73,'#d91b19')
   g.strokeStyle='#f99f11';g.lineWidth=6;g.strokeRect(1,1,254,174)
  })
 }
 function shelf(x,z,w,n,rows,seed){
  B(x,.13,z-.21,w,.44*rows,.07,black)
  for(let u of [-1,1])B(x+u*(w/2-.03),.08,z+.18,.045,.44*rows+.12,.06,al)
  for(let j=0;j<rows;j++){
   const y=.15+j*.44
   B(x,y,z,w,.045,.51,al)
   for(let k=0;k<n;k++){
    const a=x+w*((k+.5)/n-.5),h=.24+.06*((j*5+seed)%3),id=(j*3+seed+Math.floor(k/3))%7
    B(a,y+.05,z,w/n-.025,h,.34,colors[id])
    if(id===0||id===6)panel('rarePack',a,y+.052,z+.173,w/n-.027,h-.004)
    else B(a,y+.09,z+.18,w/n-.07,.06,.022,id===3?light:iron)
   }
   panel('rareTag'+((j+seed)%4),x+(j%2?.24:-.24)*w,y-.071,z+.262,.22,.14)
  }
 }
 for(let j=0;j<4;j++)shelf(-2.62+j*1.52,-4.18,1.49,5,6,j)
 for(let x of [-2.98,2.32])for(let k=0;k<3;k++)shelf(x,-.56-k*1.23,1.03,3,5,k+1)
 shelf(-4.52,.21,1.57,4,5,3);shelf(4.23,.19,2.05,5,6,5)
 // Casters, perforated backs, demo ovens and boxed accessories. Separate carts
 // leave the middle of the entrance open. Heights also drive the rain covers.
 const carts=[[-2.82,.98,1.79,1.66,.32],[-1.68,1.07,1.6,1.48,.24],
              [1.06,1.18,1.48,1.66,.42],[2.39,1.19,1.92,1.77,.29]]
 texture('rareDemo',384,320,(g,w,h)=>{
  const c=g.createLinearGradient(0,0,w,h)
  for(const [t,col] of [[0,'#192831'],[.38,'#375765'],[.39,'#193347'],[1,'#071327']])c.addColorStop(t,col)
  g.fillStyle=c;g.fillRect(0,0,w,h)
  for(let j=0;j<6;j++){g.fillStyle='#a1daff83';g.fillRect(18,194+j*13,348,3)}
  for(let i=0;i<4;i++){
   g.fillStyle='#bce7eb90';g.fillRect(47+i*80,118,52,72)
   g.fillStyle='#264770';g.fillRect(51+i*80,128,44,51)
  }
  g.shadowColor='#52aeff';g.shadowBlur=19;g.fillStyle='#7feaff';g.fillRect(20,284,344,7)
 })
 texture('rarePeg',256,256,(g,w,h)=>{
  g.fillStyle='#ac8257';g.fillRect(0,0,w,h);g.fillStyle='#4a3526'
  for(let i=0;i<16;i++)for(let j=0;j<16;j++)g.fillRect(6+i*16,6+j*16,3,3)
 })
 texture('rareLamp',512,140,(g,w,h)=>{
  g.fillStyle='#fdf3dc';g.fillRect(0,0,w,h)
  text(g,'店頭実演中',256,65,466,86,'#ba300e')
 })
 for(let i=0;i<4;i++)texture('rareLabel'+i,320,144,(g,w,h)=>{
  g.fillStyle='#fff9e5';g.fillRect(0,0,w,h)
  g.fillStyle=['#2c435b','#227083','#ac4418','#af2520'][i];g.fillRect(0,0,w,53)
  text(g,'回路小町 秋葉原本店',160,24,304,28,'#fff8ec')
  text(g,['小型家電','ミニ食洗機','卓上ファン','冷却グッズ'][i],160,94,300,58,'#352a20')
 })
 for(let [i,[x,w,l,r]] of carts.entries()){
  const metal=i===1?0x625443:0x242629
  for(let u of [-1,1])for(let z of [.39,1.19]){
   const a=x+u*(w*.5-.054)
   B(a,.16,z,.038,.82,.045,metal)
   B(a,.121,z,.063,.055,.072,al);B(a,.085,z,.095,.085,.071,black)
  }
  for(let y of [.19,.91])B(x,y,.8,w,.04,.92,0xad8052)
  panel('rarePeg',x,.23,.38,w-.1,.66)
  for(let k of [-1,1]){
   const a=x+k*w*.228,h=k<0?l:r,caseCol=i===0?0x303037:i===1?0xe0e0dc:i===2?0x795642:0x586074
   B(a,.234,.88,w*.414,.42,.53,k===1?0xd7d7cc:0x323039)
   B(a,.643,.88,w*.42,.055,.535,caseCol)
   panel(k===-1?'rarePack':'rareTag'+i,a,.255,1.15,.29,.29)
   const high=i<2?1.39:1.22
   B(a,.95,.84,w*.436,high-.95,.63,caseCol)
   if(i<2){
    B(a,1.005,1.164,w*.38,.31,.025,black)
    panel('rareDemo',a,1.022,1.18,w*.34,.268)
    B(a,1.34,1.2,w*.32,.027,.056,al)
    B(a+.12,.965,1.166,.06,.018,.02,0x6feaff)
   }else panel('rarePack',a,.96,1.163,w*.32,.24)
   B(a,high,.83,w*.37,h-high-.04,.44,colors[(i+3+k)%7])
   panel(i>=2?'rarePack':'rareLabel'+i,a,high+.012,1.056,w*.34,Math.min(.25,h-high-.058))
  }
  panel('rareLabel'+i,x,.805,1.28,.39,.17)
  B(x,.23,.33,.021,Math.max(l,r)+.08,.025,iron)
  panel(i%2?'rareLamp':'rareLabel'+i,x,Math.max(l,r)+.17,.35,.72,.19)
  G(x,Math.max(l,r)+.18,.47,0xffcd86,.85)
 }
 for(let j=0;j<5;j++)panel('rareTag'+(j%4),-.94+j*.4,2.23-(j%2)*.28,-1.39,.375,.25)
 for(let u of [-2.92,-1.48,1.23,2.6]){
  B(u,2.45,.63,.017,.39,.017,iron)
  B(u,2.36,.63,.126,.1,.126,light)
  G(u,2.37,.67,0xffc982,1.14)
 }
 for(let j=0;j<3;j++){
  let x=-1.85+j*.46
  B(x,.11,-2.89,.45,1.06,.53,0x966442)
  B(x,.8,-2.6,.43,.24,.055,0xeee6d9)
 }
 // Wire bin and folded umbrellas with hooked ends.
 B(3.63,.11,1.05,1.04,.08,.58,iron)
 for(let j=0;j<10;j++){
  let x=3.16+j*.104,h=.48+(j%3)*.095
  B(x,.18,1.01,.089,h,.15,colors[(3*j+1)%7])
  B(x,.18+h,1.01,.029,.13,.035,al);B(x+.025,.3+h,1.01,.08,.026,.038,black);B(x+.054,.26+h,1.01,.022,.05,.036,black)
  B(x,.18,1.34,.016,.52,.017,al)
 }
 for(let y of [.22,.45,.69])B(3.63,y,1.34,1.05,.018,.02,al)
 // Folded clear vinyl. Reuse the transparent pane pass in both renderers.
 texture('rarePVC',512,512,(g,w,h)=>{
  const c=g.createLinearGradient(0,0,w,34)
  for(let [t,s] of [[0,'#f0fffee0'],[.04,'#cceaff54'],[.21,'#add5eb25'],[.28,'#fffbe96d'],[.31,'#8096a03a'],[.62,'#93b4cd26'],[.87,'#e9ffff68'],[1,'#88a2bb37']])c.addColorStop(t,s)
  g.fillStyle=c;g.fillRect(0,0,w,h)
  let seed=7;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<580;i++){
   const x=rnd()*w,y=rnd()*h,r=.65+2.1*rnd()
   g.fillStyle='#1a405958';g.beginPath();g.ellipse(x,y,r,1.5*r,0,0,7);g.fill()
   g.fillStyle='#ffffffcf';g.fillRect(x-r,y-r,1+r,r)
   if(i%37===0)g.fillRect(x,y,.85,34*rnd())
  }
  // Broad bands of reflected lighting, then sharp creases radiating from
  // the corners of the cartons. Keep clear windows in front of the tags.
  for(let i=0;i<32;i++){
   const x=rnd()*w,y=65+90*rnd(),sgn=x<256?1:-1
   const dx=sgn*(16+80*rnd()),dy=90+310*rnd()
   const L=g.createLinearGradient(x,y,x+dx,y+dy)
   L.addColorStop(0,'#ffedc500');L.addColorStop(.22,i%3?'#fff5d982':'#c6eaffaf');L.addColorStop(1,'#cee8ff00')
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.77,y+dy*.45,x+dx,y+dy)
   g.lineWidth=i%4?1.6:5.4;g.strokeStyle=L;g.stroke()
  }
  for(let y of [64,101,469,493]){
   g.beginPath()
   for(let x=0;x<=512;x+=3)g.lineTo(x,y+6*Math.cos(x*.039+y)+1.4*Math.sin(x*.13))
   g.strokeStyle='#fff7de69';g.lineWidth=3.7;g.stroke()
  }
  g.fillStyle='#fffade99';g.fillRect(0,500,w,5)
 })
 // This texture moves independently of the fixed folds and small beads.
 texture('rareRunoff',256,512,(g,w,h)=>{
  for(let i=0;i<19;i++){
   const x=9+(i*97)%232,y=54+(i*157)%445
   const trail=g.createLinearGradient(0,y-48,0,y)
   trail.addColorStop(0,'#e5fdff00');trail.addColorStop(1,'#f4ffffb0')
   g.beginPath();g.moveTo(x+1,y-48);g.quadraticCurveTo(x-2,y-15,x,y)
   g.strokeStyle=trail;g.lineWidth=1.15;g.stroke()
   g.fillStyle='#ecfcffd4';g.beginPath();g.ellipse(x,y,1.5,3,0,0,7);g.fill()
  }
 })
 // One continuous top, two side returns and a crimped front per cart.
 // A higher box supports each half. The middle bridges the boxes.
 function cover(x,w,left,right,hem,seed){
  const n=14,rows=[0,.13,.212,.27,.42,.68,.9,.98,1]
  const grid=[]
  for(let i=0;i<=n;i++){
   const u=i/n,t=Math.max(0,Math.min(1,(u-.4)*5)),edge=Math.abs(2*u-1)**6
   const h=left+(right-left)*t*t*(3-2*t)-.048*Math.sin(Math.PI*t)-.052*edge
   const wave=Math.sin(i*2.29+seed),fold=.038*wave+.023*Math.cos(i*.93+seed)
   const end=hem+.038*wave+.082*edge+.033*Math.sin(u*6+seed)
   const z=1.38+fold
   grid.push(rows.map((v,j)=>[
    x+(u-.5)*(w+[.01,.02,.06,.1,.106,.12,.124,.13,.134][j])+.012*Math.sin(i+v*6+seed),
    [h-.02,h,h-.049,h-.147,h-.32,Math.min(h-.45,.89),end+.19,end+.028,end][j],
    [.39,1.053,1.19,1.25+fold*.34,z-.02,z,z+.04,z+.067,z+.07][j]
   ]))
  }
  for(let i=0;i<n;i++)for(let j=0;j<rows.length-1;j++){
   const a=grid[i],b=grid[i+1],u=i/n,v=(i+1)/n
   const uv=[[u,rows[j]],[v,rows[j]],[v,rows[j+1]],[u,rows[j+1]]]
   Q(a[j],b[j],b[j+1],a[j+1],0xffffff,'rarePVC',uv)
   if(j>=3&&j<7){
    const front=p=>[p[0],p[1],p[2]+.006]
    Q(front(a[j]),front(b[j]),front(b[j+1]),front(a[j+1]),0xffffff,'rareRunoff',
      uv.map(([x,y])=>[x,y+seed*.317]))
   }
  }
  for(let i of [0,n]){
   const a=grid[i],s=i?1:-1
   for(let j=0;j<2;j++){
    let p=a[j],q=a[j+1],bottom=(v,k)=>[v[0]+s*.064,hem+.14+.05*Math.sin(k),v[2]]
    Q(p,q,bottom(q,j+1),bottom(p,j),0xf2ecdb,'rarePVC',[[j*.49,0],[(j+1)*.49,0],[(j+1)*.49,.996],[j*.49,.996]])
   }
   for(let j=2;j<8;j++){
    const rear=k=>[a[2][0]+s*.064*(a[2][1]-a[k][1])/(a[2][1]-hem-.14-.05*Math.sin(2)),a[k][1],a[2][2]]
    Q(rear(j),a[j],a[j+1],rear(j+1),0xffffff,'rarePVC',[[.06,rows[j]],[.26,rows[j]],[.26,rows[j+1]],[.06,rows[j+1]]])
   }
  }
 }
 carts.forEach((c,i)=>cover(...c,i+1))
 // Tiles sloping down to the pavement with broken warm reflections.
 B(0,-.46,.93,10.96,.49,1.53,0x292834)
 for(let j=0;j<5;j++)for(let i=0;i<19;i++){
  const u=(i-9)*.574,v=.84+j*.49,h=.102-.043*j
  const tile=(x,y,z,w,dep,c)=>Q([x-w,y,z],[x+w,y,z],[x+w,y-.043*dep/.49,z+dep],[x-w,y-.043*dep/.49,z+dep],c)
  tile(u,h,v,.284,.482,[0x433d42,0x393944,0x413d42][(i*7+j)%3])
  let t=Math.sin(i*24+j*7)
  if(Math.abs(u)<3.2&&t>-.55)tile(u,h+.004,v+.014,.19+t*.084,.047+t*.025,j<2?0xaf7756:0x715454)
 }
 for(let x of [-3.37,2.86]){
  B(x,3.03,.29,.052,1.12,.1,black)
  Q([x,3.05,.28],[x+.043,3.05,.28],[x+.043,3.85,1.86],[x,3.85,1.86],al)
 }
 for(let j=0;j<29;j++){
  let x=-3.4+j*.22
  B(x,3.69-.02*Math.cos(j*4),1.915,.012,.032+.013*Math.sin(j),.016,0xc2d9fa)
 }
}
