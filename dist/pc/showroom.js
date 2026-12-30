// A continuous two-street gallery. Distances along the facade follow its
// surveyed mitres; all exhibits are rigid models in world metres.
const {cos,sin,PI}=Math;
const ice=0xe6fbff,ink=0x0c1320;
// Three tide lines on both the facade and the backlit gallery wall.
export function paintTide(g,x,y,width){
 g.save();g.translate(x,y);g.scale(width,width);g.lineWidth=.045;
 for(let i=-1;i<=1;i++){
  const v=i*.127;
  g.beginPath();g.moveTo(-.49,v+.09);
  g.bezierCurveTo(-.19,v-.29,.09,v+.3,.49,v-.09);
  g.strokeStyle=i===0?'#ffffff':'#6defdf';g.stroke()
 }
 g.restore()
}
export function showroom({quad,texture,at,N,s,glow=()=>{}}){
 texture('crossingGlass',512,256,(g,w,h)=>{
   g.fillStyle='#78bfff0c';g.fillRect(0,0,w,h);
   g.transform(1,0,-.34,1,0,0);
   for(const x of [18,96,203,214,417,510]){
     g.fillStyle='#dffaff0c';g.fillRect(x,0,28,h);
     g.fillStyle='#9edef624';g.fillRect(x,0,1,h);
   }
   g.resetTransform();
   const edge=g.createLinearGradient(0,0,0,h)
   for(const [t,c] of [[0,'#c6f4ff46'],[.19,'#8acfff05'],[.72,'#b7ecff04'],[1,'#78ccff29']])edge.addColorStop(t,c)
   g.fillStyle=edge;g.fillRect(0,0,w,h)
   for(let i=0;i<5;i++){
    const x=53+92*i
    g.fillStyle=i%2?'#ffe8af26':'#dffaff1e'
    g.fillRect(x,24,2,156);g.fillRect(x-4,66,10,4)
   }
   g.fillStyle='#aeedff88';g.fillRect(0,0,1,h);
 })
 for(const id of ['galleryWall','galleryLogo'])texture(id,1024,384,(g,w,h)=>{
   const bg=g.createLinearGradient(0,0,0,h);
   for(const [x,c] of [[0,'#111d32'],[.35,'#294864'],[1,'#0a101b']])bg.addColorStop(x,c);
   g.fillStyle=bg;g.fillRect(0,0,w,h);
   for(let i=0;i<w;i+=12){g.fillStyle='#05091655';g.fillRect(i,0,3,h)}
   for(const x of [108,916]){
     const a=g.createRadialGradient(x,8,0,x,8,228);
     a.addColorStop(0,'#e6ffffc9');a.addColorStop(1,'#238de600');
     g.fillStyle=a;g.fillRect(x-230,0,460,h)
   }
   if(id==='galleryWall'){
     // Fine light guides under the deep blue returns beyond the cylinder.
     for(let j=0;j<16;j++){
       g.beginPath();g.moveTo(0,246+6*j)
       g.bezierCurveTo(365,293+4*j,684,37+8*j,1024,95+6*j)
       g.lineWidth=j%5?1.6:3;g.strokeStyle=j%5?'#87dffaba':'#efffff';g.stroke()
     }
     for(let j=0;j<4;j++){
       g.fillStyle=j%2?'#759ac8':'#c6e9ff';g.fillRect(0,346+j*5,w,2)
     }
     return
   }
   g.fillStyle='#f3fdff';g.shadowColor='#91daff';g.shadowBlur=13;
   g.textAlign='center';g.font='600 56px sans-serif';g.fillText('A O S H I O    M O T O R S',512,145,865);
   paintTide(g,512,232,230)
 })
 // The light box and its reflected highlights are baked once per colour.
 texture('crossingRibbon',1536,512,(g,w,h)=>{
   const bg=g.createLinearGradient(0,0,0,h)
   ;['#203552','#7396b3','#e4f5ff','#ffffff','#c0deee','#7498b9','#20324b'].forEach((c,i)=>bg.addColorStop(i/6,c))
   g.fillStyle=bg;g.fillRect(0,0,w,h)
   for(let j=0;j<48;j++){
     const x=j*32
     g.fillStyle=j%4?'#32466831':'#10294663';g.fillRect(x,0,2,h)
     g.fillStyle='#ffffff66';g.fillRect(x+2,0,3,h)
   }
   for(let j=0;j<10;j++){
     g.beginPath();g.moveTo(-20,84+11*j)
     g.bezierCurveTo(520,540+5*j,998,-150+12*j,w+12,145+j*9)
     g.lineWidth=j===0?9:4;g.strokeStyle=j===0?'#ffffff':'#ffffff97';g.stroke()
   }
   for(const y of [16,27,464,483]){
    g.fillStyle='#eaffff';g.fillRect(0,y,w,6)
   }
 })
 texture('crossingStone',512,256,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,0,h)
   ;['#9bbbd0','#e0f6ff','#89a5c0','#b9cfdd','#536781'].forEach((c,i)=>grad.addColorStop(i/4,c))
   g.fillStyle=grad;g.fillRect(0,0,w,h)
   g.fillStyle='#42587157'
   for(let i=0;i<w;i+=64)g.fillRect(i,0,1,h)
   for(let j=0;j<h;j+=64)g.fillRect(0,j,w,1)
 })
 const floor=3.54,top=at(0,49.76,0)[1],deep=6.25;
 const P=(i,y,r)=>{const [x,,z]=at(i,55,-r);return [x,y,z]};
 for(let i=1;i<=N;i++){
   function strip(y,h,r,t,color,id,uv){
    quad(P(i-1,y,r),P(i,y,r),P(i,h,t),P(i-1,h,t),color,id,uv)
   }
   strip(2.93,floor,0,0,0x364963);
   const tiles=Math.ceil((s[i]-s[i-1])/10)
   for(let j=0;j<tiles;j++){
    const v=(k,r)=>P(i-1,floor,r).map((a,l)=>a+(P(i,floor,r)[l]-a)*k/tiles)
    quad(v(j,0),v(j+1,0),v(j+1,deep),v(j,deep),0xffffff,'crossingStone')
   }
   const a=(i-2)/3,b=(i-1)/3;
   if(i>1&&i<N)strip(floor,top,deep,deep,0xffffff,'galleryLogo',[[a,1],[b,1],[b,0],[a,0]]);
   else strip(floor,top,deep,deep,0xffffff,'galleryWall');
   strip(floor+.04,floor+.08,deep-.02,deep-.02,ice);
   for(let j=0;j<2;j++)strip(floor+.11+j*.035,floor+.125+j*.035,deep-.02,deep-.02,0x80adcf);
   strip(top,top,0,deep,0x263148);
   for(const r of [.2,.35,1.7,4.6,6]){
    strip(top-.02,top-.02,r,r+.065,ice);
    strip(floor+.008,floor+.008,r,r+.025,0x65778b)
   }
   for(const y of [floor,top-.1])strip(y,y+.1,0,0,0x27384a);
   const n=Math.ceil((s[i]-s[i-1])/2.7)
   function pane(k,y){
     const a=P(i-1,y,.025),b=P(i,y,.025);
     return a.map((v,j)=>v+(b[j]-v)*k/n)
   }
   for(let k=0;k<n;k++)quad(pane(k,floor),pane(k+1,floor),pane(k+1,top),pane(k,top),0xffffff,'crossingGlass')
 }
 for(const i of [0,N])quad(P(i,floor,0),P(i,top,0),P(i,top,deep),P(i,floor,deep),0x182233);
 // End partitions keep neighbouring storefronts outside the display bays.
 for(const [end,next] of [[0,1],[N,N-1]]){
   const f=(end===0?9.95:7.1)/Math.abs(s[end]-s[next]);
   function edge(y,r){
     const a=P(end,y,r),b=P(next,y,r);
     return a.map((v,j)=>v+f*(b[j]-v))
   }
   quad(edge(floor,.07),edge(floor,deep),edge(top,deep),edge(top,.07),0xffffff,'galleryWall');
   for(const r of [.08,.26,.44])quad(edge(floor,r),edge(floor,r+.035),edge(top,r+.035),edge(top,r),0xd8f3ff);
 }
 // Staggered turns reveal the noses as the taxi passes each side.
 const cars=[
  [6010.1,-1252.1,-.94,[0x081e41,0x163878,0x2865be,0x438fee,0xa9e8ff]],
  [6020.55,-1260.12,-.88,[0x480817,0x96122a,0xde142e,0xff3945,0xffb6a5]],
  [6031.4,-1252.35,-.02,[0x454c60,0x8393aa,0xc0cfe5,0xeff5ff,0xffffff]]
 ];
 for(const [x,z,a,paint] of cars){
   const point=([u,y,v])=>[x+u*cos(a)-v*sin(a),floor+y,z+u*sin(a)+v*cos(a)];
   const face=(p,q,r,s,c)=>quad(point(p),point(q),point(r),point(s),c);
   function ring(r1,r2,y1,y2,c,stretch=1){
     const v=(r,y,i)=>[r*cos(i*PI/16)*stretch,y,r*sin(i*PI/16)];
     for(let i=0;i<32;i++)face(v(r1,y1,i),v(r1,y1,i+1),v(r2,y2,i+1),v(r2,y2,i),c)
   }
   const ceiling=top-floor,idx=cars.findIndex(v=>v[0]===x)
   const az=[1.08,1.52,2.28][idx],base=idx===1?2.84:2.89
   // Fluted curved cyclorama. Keep the front open on the street side.
   const polar=(angle,r,y)=>[x+cos(angle)*r,floor+y,z+sin(angle)*r]
   const arc=(t,r,y)=>polar(az+(t-.5)*1.98,r,y)
   for(let j=0;j<24;j++){
    const u=j/24,v=(j+1)/24
    const height=t=>ceiling-.46-.42*sin(t*PI*2+.26)
    const band=(y,Y,r,c,id)=>quad(arc(u,r,y),arc(v,r,y),arc(v,r,Y),arc(u,r,Y),c,id,[[u,1],[v,1],[v,0],[u,0]])
    band(.01,.24,base,0x273445)
    band(.24,ceiling-.05,base,0xffffff,'crossingRibbon')
    band(.21,.25,base-.02,ice)
    const lip=(dy,dY,r,R,c)=>quad(arc(u,r,height(u)+dy),arc(v,r,height(v)+dy),arc(v,R,height(v)+dY),arc(u,R,height(u)+dY),c)
    lip(-.23,.015,base-.23,base-.23,0x394969)
    lip(-.24,-.18,base-.24,base-.24,ice)
    lip(-.24,-.24,base-.24,base,0x9de3ff)
   }
   const stage='crossingStage'+idx
   texture(stage,512,512,(g,w,h)=>{
    const pool=g.createRadialGradient(256,256,15,256,256,256)
    ;['#516179','#92aebe','#edfaff','#b5d5ea','#f4ffff'].forEach((c,i)=>pool.addColorStop(i/4,c))
    g.fillStyle=pool;g.fillRect(0,0,w,h)
    function ellipse(rx,ry,color,blur){
     g.save();g.translate(256,256);g.scale(rx,ry)
     const shadow=g.createRadialGradient(0,0,blur,0,0,1)
     shadow.addColorStop(0,color);shadow.addColorStop(1,color.slice(0,7)+'00')
     g.fillStyle=shadow;g.fillRect(-1,-1,2,2);g.restore()
    }
    ellipse(252,175,['#1774cdcc','#b01839b8','#8194aeaa'][idx],.54)
    ellipse(236,112,'#071528ee',.74)
    for(const k of [-1,1])for(const t of [-1,1]){
     g.fillStyle='#0d1929aa';g.beginPath();g.ellipse(256+k*146,256+t*91,32,10,0,0,2*PI);g.fill()
    }
   })
   ring(2.69,2.56,.009,.009,0x64768a)
   ring(2.57,2.57,.01,.13,0x243649);ring(2.57,2.57,.13,.18,ice)
   ring(2.57,2.55,.18,.205,0x92a9bb)
   for(let j=0;j<32;j++){
    const vec=i=>[cos(i*PI/16),sin(i*PI/16)]
    const vertex=i=>point([2.55*vec(i)[0],.205,2.55*vec(i)[1]])
    const uv=i=>vec(i).map(n=>.5+.499*n)
    quad(vertex(j),vertex(j+1),point([0,.205,0]),point([0,.205,0]),0xffffff,stage,[uv(j),uv(j+1),[.5,.5],[.5,.5]])
   }
   ring(2.47,2.44,.209,.209,0xf9ffff)
   ring(2.54,2.54,ceiling-.53,ceiling-.03,0x71849b)
   ring(2.55,2.55,ceiling-.52,ceiling-.43,ice)
   ring(2.54,1.85,ceiling-.53,ceiling-.53,0xe3f5ff)
   ring(1.85,1.85,ceiling-.53,ceiling-.04,0x95bfd9)
   for(let j=0;j<12;j++){
    const a=j*PI/6
    quad(...[[-.037,2.13],[.037,2.13],[.037,2.28],[-.037,2.28]].map(([d,r])=>polar(a+d,r,ceiling-.54)),0xffffff)
    if(j%3===0)glow(...polar(a,2.2,ceiling-.58),0xbbeaff,.68)
   }
   // A low angled specification stand beside the turntable.
   const sign=(u,y,v)=>polar(az+1.38+u,2.76+v,y)
   for(const [h,H,v,V,c] of [[.02,.78,0,.04,0x394553],[.78,1.03,.04,-.1,ice],[.81,.87,.057,.022,0x223246]]){
    quad(sign(-.078,h,v),sign(.078,h,v),sign(.078,H,V),sign(-.078,H,V),c)
   }
   coupe(face,paint)
 }
}
function coupe(face,c){
 // Longitudinal stations: width, bumper, shoulder, bonnet and roof heights.
 const stations=[
 [-2.28,.72,.55,1.01,1.05,1.05],[-2.14,.92,.42,1.13,1.15,1.15],
 [-1.55,1,.41,1.15,1.15,1.21],[-1.17,.98,.39,1.12,1.12,1.42],
 [-.74,.93,.38,1.09,1.1,1.56],[-.24,.91,.38,1.05,1.06,1.59],
 [.26,.91,.38,1.04,1.04,1.54],[.96,.96,.4,1.07,1.04,1.07],
 [1.48,1,.41,1.12,1.04,1.04],[1.99,.94,.43,.99,.92,.92],
 [2.28,.82,.47,.81,.84,.84],[2.37,.64,.49,.68,.73,.73]];
 for(const side of [-1,1]){
   const sections=stations.map(([x,w,b,h,m,t])=>[
    [x,b,w*.85],[x,b+.065,w],[x,h-.24,w*.95],[x,h-.08,w],[x,h,w*.97],
    [x,h+.017,w*.92],[x,m,w*.8],[x,t-.034,w*.66],[x,t,w*.58],[x,t+.022,0]
   ].map(([u,y,v])=>[u,y,side*v]));
   for(let i=1;i<sections.length;i++){
     const p=sections[i-1],q=sections[i],glass=i>=3&&i<=7;
     const colors=[ink,c[1],c[2],c[3],c[4],c[3],glass?0x142439:c[2],glass?0x466383:c[3],i===7||i===3?0x233955:c[3]];
     for(let k=0;k<9;k++)face(p[k],q[k],q[k+1],p[k+1],colors[k])
   }
   for(const j of [0,sections.length-1]){
     const p=sections[j],mid=v=>[v[0],v[1],0];
     for(let k=0;k<8;k++)face(p[k],p[k+1],mid(p[k+1]),mid(p[k]),k===1?ink:c[2])
   }
   const f=(p,q,r,t,col)=>face(...[p,q,r,t].map(([x,y,z])=>[x,y,z*side]),col);
   f([2.385,.47,0],[2.38,.47,.7],[2.34,.68,.5],[2.39,.69,0],ink);
   f([2.39,.69,.42],[2.25,.84,.84],[1.92,1,.97],[2.29,.86,.65],ice);
   f([-2.294,.89,0],[-2.294,.89,.75],[-2.294,.97,.75],[-2.294,.97,0],0xff2448);
   f([.61,1.15,.84],[.47,1.18,1.12],[.46,1.26,1.11],[.69,1.22,.85],c[3]);
   f([-.61,1.11,.78],[-.53,1.11,.78],[-.48,1.54,.65],[-.56,1.54,.65],ink);
   // Lower intake, splitter, side sill and separate daytime running lights.
   f([2.395,.475,0],[2.395,.475,.68],[2.395,.58,.59],[2.395,.58,0],0x040b14);
   f([2.4,.44,0],[2.4,.44,.72],[2.4,.477,.72],[2.4,.477,0],0x324355);
   f([2.388,.61,.32],[2.32,.65,.84],[2.23,.865,.879],[2.385,.739,.33],0x111b2b);
   f([2.39,.714,.35],[2.245,.846,.89],[2.23,.876,.889],[2.39,.748,.35],ice);
   f([2.24,.85,.889],[1.93,.96,.966],[1.87,.994,.967],[2.24,.878,.89],ice);
   f([-1.1,.38,.963],[1.09,.38,.963],[1.04,.465,.962],[-1.1,.51,.961],ink);
   f([-1.1,.51,.966],[.94,.445,.966],[.94,.465,.966],[-1.04,.54,.966],c[3]);
   f([-.98,.58,.97],[-.76,.55,.97],[-.92,.87,.974],[-1.09,.92,.977],c[0]);
   f([-.52,.948,.956],[-.31,.946,.954],[-.31,.977,.954],[-.52,.979,.956],ink);
   f([-.25,1.075,.761],[.11,1.065,.763],[.25,1.505,.67],[.08,1.519,.67],0x344b66);
   f([.26,1.519,0],[.26,1.49,.665],[.972,1.074,.805],[.972,1.105,0],0x304965);
   f([.73,1.24,0],[.73,1.207,.76],[.82,1.16,.78],[.82,1.19,0],0x54728b);
   for(const x of [-1.48,1.48]){
     const p=(i,r,z)=>[x+r*cos(i*PI/10),.607+r*sin(i*PI/10),z];
     for(let i=0;i<20;i++){
       const rim=(r,R,z,Z,col)=>f(p(i,r,z),p(i+1,r,z),p(i+1,R,Z),p(i,R,Z),col);
       if(i<10){
         rim(.44,.422,1.007,1.027,c[3]);
         rim(.422,.386,1.027,1.024,0x090e16);
       }
       rim(.386,.386,.74,1.018,0x12141b);rim(.386,.355,1.018,1.04,0x282937);
       rim(.355,.29,1.04,1.042,ink);rim(.29,.264,1.042,1.044,0xc8deef);
       rim(.264,0,1.044,1.044,0x283140);rim(.068,0,1.049,1.049,0xbacee4);
       f(p(i,.28,1.046),p(i+.39,.28,1.046),p(i+.9,.06,1.046),p(i,.06,1.046),i%2?0x728398:ice)
     }
   }
 }
}
