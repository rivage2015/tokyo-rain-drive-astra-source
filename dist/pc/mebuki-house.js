// Fukutoku Garden. Storehouse elevation after the 2016 opening photographs.
// Distances in metres, in the same local frame as the stone square.
export function mebukiHouse({p,quad,box,wall,col,lamp,texture}){
 const ink=0x252328,slate=0x3f4247,cedar=0x71452b,trim=0xba8350,cream=0xf2d8b1;
 texture('mebukiTiles',768,384,(g,w,h)=>{
   const tile=g.createLinearGradient(0,0,0,32);
   for(const [a,c] of [[0,'#232329'],[.19,'#494950'],[.76,'#2e2e36'],[.91,'#656366'],[1,'#202024']])tile.addColorStop(a,c);
   const roll=g.createLinearGradient(0,0,10,0);
   for(const [a,c] of [[0,'#14161d'],[.35,'#4e5058'],[.61,'#878588'],[.87,'#303038'],[1,'#13151e']])roll.addColorStop(a,c);
   for(let y=0;y<h;y+=32){
     g.save();g.translate(0,y);g.fillStyle=tile;g.fillRect(0,0,w,32);g.restore()
   }
   for(let x=0;x<w;x+=32){
     g.save();g.translate(x,0);g.fillStyle=roll;g.fillRect(0,0,10,h);g.restore();
     g.fillStyle='#11131b';for(let y=30;y<h;y+=32)g.fillRect(x,y,10,2)
   }
 });
 texture('mebukiGlass',256,384,(g,w,h)=>{
   const glow=g.createRadialGradient(128,136,0,128,136,273);
   ['#fff6c6','#ffc878','#bb5e2c','#432a24'].forEach((c,i)=>glow.addColorStop(i/3,c));
   g.fillStyle=glow;g.fillRect(0,0,w,h);
   for(let j=0;j<h;j+=35){
     g.fillStyle='#74472d';g.fillRect(0,j,w,3)
   }
   for(let j=0;j<w;j+=16){
     g.fillStyle='#32211b';g.fillRect(j,0,6,h);g.fillStyle='#935838';g.fillRect(j+5,0,2,h)
   }
   for(let j of [0,70,308,374]){g.fillStyle='#352523';g.fillRect(0,j,w,10)}
 });
 texture('mebukiSign',512,128,(g,w,h)=>{
   g.fillStyle='#302021';g.fillRect(0,0,w,h);g.strokeStyle='#c09a5e';g.lineWidth=3;g.strokeRect(6,6,500,116);
   g.font='bold 80px "Yu Mincho","Noto Serif CJK JP",serif';g.fillStyle='#ffe8b8';g.textAlign='center';g.textBaseline='middle';
   for(let i=0;i<4;i++)g.fillText('芽吹茶屋'[i],102+i*103,67)
 });
 texture('mebukiBoard',512,256,(g,w,h)=>{
   for(let i=0;i<64;i++){
     g.fillStyle=['#302b29','#3c322e','#292525','#47392f','#372d2b'][i%5];g.fillRect(i*8,0,8,h);
     g.fillStyle='#19191e';g.fillRect(i*8,0,1,h)
   }
   for(let j of [0,57,210,249]){g.fillStyle='#19181c';g.fillRect(0,j,w,7)}
 });
 // 45 square metres. The ridge runs north to south above the shop.
 box(49.5,.14,.31,6.4,7.94,11.42,0x686364);
 box(49.5,.31,3.18,6,7.5,11.2,0xffffff,'mebukiBoard','mebukiBoard');
 box(49.5,3.18,5.65,5.66,7.13,11,cream);
 // South and west façades have their own depth so the canopy lines and
 // entrance curtains separate against the windows as the taxi turns.
 for(const west of [true,false]){
   const n=west?5:4,half=n*.75;
   const P=(u,y,v)=>west?p(46.5-v,y,7.45+u):p(49.5+u,y,11.2+v);
   const face=(l,r,a,b,v,c,t)=>quad(P(l,a,v),P(r,a,v),P(r,b,v),P(l,b,v),c,t);
   const bar=(u,a,b,w,d,v,c)=>west?box(46.5-v+d/2,a,b,d,w,7.45+u+w/2,c):box(49.5+u,a,b,w,d,11.2+v,c);
   const light=(u,y,v,r)=>west?lamp(46.5-v,y,7.45+u,0xffb258,r):lamp(49.5+u,y,11.2+v,0xffb258,r);
   for(let j=0;j<n;j++){
     const u=-half+.75+j*1.5;
     const door=west&&j===2;
     face(u-.69,u+.69,door?.34:.66,2.91,.023,door?0xffeed0:0xffdfbe,'mebukiGlass');
     bar(u,.33,door?.37:.67,1.42,.08,.08,cedar);
     if(j%2===0)light(u,1.96,.18,1.23);
     if(door){
       bar(u,.15,.24,1.74,.62,.62,0x92806c);
       bar(u,2.80,2.85,1.69,.065,.39,trim);
       for(let i=0;i<4;i++){
         const a=u-.73+i*.37,z=1.95+Math.cos(i*2.3)*.036;
         quad(P(a,z,.425),P(a+.354,z,.40),P(a+.354,2.81,.362),P(a,2.81,.362),i%2?0xa73628:0xc34a33);
         face(a,a+.354,2.04,2.065,.43,0xe5bd89)
       }
     }
   }
   for(let j=0;j<=n;j++)bar(-half+j*1.5,.29,3.02,.135,.19,.165,j===0||j===n?0x452f25:0x67402b);
   bar(0,2.63,2.72,half*2,.135,.125,cedar);
   bar(0,2.88,3.1,half*2+.18,.24,.23,ink);
   // Tiled hood, deep soffit, supporting rafters and a slim lit edge.
   const e=half+.6;
   quad(P(-e,2.99,.99),P(e,2.99,.99),P(e,3.44,-.18),P(-e,3.44,-.18),0xffffff,'mebukiTiles',[[0,1],[1,1],[1,.69],[0,.69]]);
   quad(P(-e,2.88,.98),P(e,2.88,.98),P(e,2.97,0),P(-e,2.97,0),0x70482d);
   bar(0,2.87,3.02,e*2,.13,1,ink);
   bar(0,2.85,2.88,e*2,.045,.98,0xe9b56e);
   for(let j=-n*2;j<=n*2;j++)bar(j*.365,2.795,2.87,.087,.83,.92,0x855338);
   for(const h of [3.5,5.43])bar(0,h,h+.11,2*half-.22,.16,-.08,ink);
   if(west){
     for(const x of [-2.61,2.61]){
       bar(x,3.82,5.12,1.22,.09,-.11,ink);
       face(x-.54,x+.54,3.94,5.01,-.095,0x997862,'mebukiGlass');
       for(let i=-3;i<=3;i++)bar(x+i*.154,3.91,5.03,.074,.16,-.01,0x332c29)
     }
     face(-1.12,1.12,4.13,4.69,-.12,0xffffff,'mebukiSign')
   }
 }
 for(const d of [3.76,11.14]){
   quad(p(46.65,5.56,d),p(52.35,5.56,d),p(49.5,7.24,d),p(49.5,7.24,d),cream);
   for(let i=-2;i<=2;i++)box(49.5+i,5.62,7.24-.57*Math.abs(i),.095,.13,d+.075,slate)
 }
 for(const sign of [-1,1]){
   const e=49.5+3.6*sign;
   const roof=(x,h,z)=>p(x,h,z);
   quad(roof(e,5.43,11.86),roof(e,5.43,3.04),roof(49.5,7.34,3.04),roof(49.5,7.34,11.86),sign<0?0xffffff:0xaca4a0,'mebukiTiles');
   for(let d of [3.04,11.86]){
     quad(p(e,5.21,d),p(e,5.43,d),p(49.5,7.34,d),p(49.5,7.12,d),ink)
   }
   box(e,5.25,5.46,.16,8.91,11.9,slate);
   for(let j=0;j<24;j++)box(e,5.38,5.48,.21,.12,11.78-j*.37,0x656265)
 }
 box(49.5,7.22,7.49,.43,9.06,11.98,ink);
 box(49.5,7.49,7.56,.48,9.15,12.02,0x646061);
 // The service building recedes behind a timber screen at the back of the garden.
 box(54.95,.14,3.88,10.86,13.08,-.76,0xffffff,'mebukiBoard','mebukiBoard');
 box(54.95,3.88,4.12,11.07,13.28,-.66,0x353236);
 box(55.53,4.1,4.4,8.85,10.46,-1.88,0x525155);
 for(let i=0;i<=9;i++)box(49.47+i*1.2,.15,3.85,.12,.14,-.65,ink);
 for(let i=0;i<=10;i++)box(49.47,.15,3.85,.14,.12,-.84-i*1.27,ink);
 box(54.11,.15,2.03,3.18,.19,3.87,0xffffff,'mebukiBoard');
 box(54.11,2.03,2.18,3.23,.34,3.95,ink);
 for(let d of [3.92,10.96]){
   col(45.97,d,.32,.97,.168,.168,[0x563827,0x67432c],8);
   col(45.97,d,.97,1.54,.14,.14,[0xffebc3,0xffd78c],8);
   box(45.97,1.54,1.62,.39,.39,d+.195,ink);
   lamp(45.93,1.24,d,0xffb35f,.92)
 }
}
