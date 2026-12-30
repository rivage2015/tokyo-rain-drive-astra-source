// JP Tower / KITTE Marunouchi. Metre-based custom mesh, shared by both
// renderers. Historic postal facade, contemporary podium and tower are
// intentionally modelled separately. All textures are locally painted.
export const kitteOutline=[[5960,-2297],[6016,-2282],[6031,-2270],[6046,-2241],[6032,-2181],[5944,-2203],[5964,-2271]];
export const kitteTower=[[5968,-2264],[6033,-2247],[6021,-2190],[5953,-2208]];
const floorY=[0,6.0,10.8,15.25,19.4,23.3];
const top=200;
function random(s){return ()=>((s=s*16807%2147483647)-1)/2147483646}
function tile(g,w,h){
 const rnd=random(4429);
 g.fillStyle='#d0cec8';g.fillRect(0,0,w,h);
 // Atlas covers 7.67 by 3.45 m: 227.5x61 mm glazed tiles plus joints.
 const sx=w/32,sy=h/50;
 for(let j=0;j<51;j++)for(let i=-1;i<33;i++){
  const x=(i+(j%2)*.5)*sx,y=j*sy,v=221+Math.floor(rnd()*7);
  g.fillStyle=`rgb(${v+3},${v+2},${v-2})`;g.fillRect(x+.43,y+.42,sx-.8,sy-.82);
  g.fillStyle='rgba(255,255,255,.15)';g.fillRect(x+.6,y+.6,sx-1.1,.45);
  g.fillStyle='rgba(80,82,87,.06)';g.fillRect(x+.6,y+sy-1.05,sx-1.1,.48);
 }
}
function pane(g,w,h,variant){
 const rnd=random(852+variant*127),lit=variant!==0,amber=variant===1||variant===3;
 const r=g.createLinearGradient(0,0,0,h);
 const colors=lit?(amber?['#725b48','#eddec0','#c6ac8f','#53463f']:['#394953','#aac3ca','#829a9d','#344653']):['#182635','#344958','#253846','#111b29'];
 colors.forEach((c,i)=>r.addColorStop(i/3,c));g.fillStyle=r;g.fillRect(0,0,w,h);
 if(lit){
  g.fillStyle=amber?'#f4e7c7':'#d9eeee';g.fillRect(w*.1,h*.12,w*.8,h*.043);
  g.fillStyle='#403d3b84';g.fillRect(0,h*.74,w,h*.26);
  for(let j=0;j<5;j++){const x=rnd()*w;g.fillStyle='#1926316a';g.fillRect(x,h*(.68+rnd()*.15),w*.1,h*.2)}
  if(variant===3){g.fillStyle='#a89b89b0';g.fillRect(w*.63,h*.18,w*.37,h*.57)}
 }else{g.fillStyle='#71929e33';g.fillRect(0,h*.08,w,h*.3)}
 g.fillStyle='#bccdd329';g.fillRect(w*.11,0,w*.05,h);
 g.fillStyle='#10191f';g.fillRect(0,0,2,h);g.fillRect(0,h-2,w,2);
}
function curtain(g,w,h,bays,levels,seed){
 const rnd=random(seed),dx=w/bays,dy=h/levels;
 const offices=Array.from({length:levels},()=>Array.from({length:Math.ceil(bays/3)},()=>rnd()));
 g.fillStyle='#1a2a3d';g.fillRect(0,0,w,h);
 for(let j=0;j<levels;j++)for(let i=0;i<bays;i++){
  const x=i*dx,y=j*dy,lit=offices[j][Math.floor(i/3)]*.82+rnd()*.18,hue=rnd();
  const a=g.createLinearGradient(x,y,x+dx,y+dy);
  if(j<2){a.addColorStop(0,'#303d49');a.addColorStop(1,'#1c2631')}
  else if(lit<.32){a.addColorStop(0,hue<.24?'#9a876d':'#7d99a6');a.addColorStop(.32,hue<.24?'#d7c4a9':'#a2b9c3');a.addColorStop(1,'#455361')}
  else {a.addColorStop(0,'#303f52');a.addColorStop(1,'#102132')}
  g.fillStyle=a;g.fillRect(x+1,y+1,dx-2,dy-2);
  if(lit<.32&&j>=2){g.fillStyle='#25354180';g.fillRect(x+dx*.12,y+dy*.58,dx*.76,dy*.28);if(rnd()<.35){g.fillStyle='#a4acac9c';g.fillRect(x+dx*.58,y+2,dx*.36,dy*.54)}}
  g.fillStyle='#0c1622';g.fillRect(x,y+dy*.84,dx,dy*.16);
  g.fillStyle='#61727e';g.fillRect(x+.65,y,.7,dy);
 }
}
// One original letterpress motif for the gallery and the letter shop.
function label(g,w,h,letters=false){
 const ink='#153a43',paper='#f7e5bb'
 g.fillStyle=letters?ink:paper;g.fillRect(0,0,w,h)
 g.fillStyle='#bc8c50';g.fillRect(5,4,w-10,2);g.fillRect(5,h-6,w-10,2)
 g.textAlign='center';g.textBaseline='middle'
 if(letters){
  g.fillStyle=paper;g.fillRect(14,16,37,24)
  g.beginPath();g.moveTo(14,17);g.lineTo(32.5,30);g.lineTo(51,17)
  g.strokeStyle=ink;g.lineWidth=2.5;g.stroke()
  g.font='bold 25px serif';g.fillText('丸の内　書簡室',174,29,213)
 }else{
  g.fillStyle=ink;g.font='bold 36px Georgia,serif';g.fillText('FUMIORI',w/2,h/2+2,w-18)
 }
}
export function kitte({quad,texture,glow,ground},addPoly){
 const y0=ground(5997,-2284),white=0xe1dfd7,shadow=0x9b9c98,cap=0xb6b7b2;
 texture('kitte-tile',1024,512,tile);
 for(let k=0;k<4;k++)texture('kitte-pane'+k,96,128,(g,w,h)=>pane(g,w,h,k));
 texture('gallerySign',192,64,(g,w,h)=>label(g,w,h));
 texture('letterShopSign',300,56,(g,w,h)=>label(g,w,h,true));
 const point=(x,y,z)=>[x,y0+y,z];
 function roof(poly,y,col){
  // Fan triangulation only for the convex parts (rear roof is partitioned).
  for(let i=1;i<poly.length-1;i++)quad(point(poly[0][0],y,poly[0][1]),point(poly[i][0],y,poly[i][1]),point(poly[i+1][0],y,poly[i+1][1]),point(poly[i+1][0],y,poly[i+1][1]),col)
 }
 function side(poly,i){
  const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length],L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
  // Clockwise in map coords: outward = (dz,-dx).
  const P=(a,y,v=0)=>point(x+dx*a+dz*v,y,z+dz*a-dx*v);
  function face(a,b,l,h,v,c=white,tex=null,uv=undefined){if(b-a>.001&&h-l>.001)quad(P(a,l,v),P(b,l,v),P(b,h,v),P(a,h,v),c,tex,uv)}
  function wall(a,b,l,h,v=0,c=white){
   // Tile UV follows physical size rather than stretching one texture across an elevation.
   for(let u=a;u<b-.001;u+=7.67)for(let y=l;y<h-.001;y+=3.45){
    const U=Math.min(b,u+7.67),Y=Math.min(h,y+3.45),S=(U-u)/7.67,T=(Y-y)/3.45;
    face(u,U,y,Y,v,c,'kitte-tile',[[.0002,T],[S,T],[S,.0002],[.0002,.0002]]);
   }
  }
  function solid(a,b,l,h,v,back=0,c=white,tex=false){
   if(tex)wall(a,b,l,h,v,c);else face(a,b,l,h,v,c);
   quad(P(a,l,back),P(a,l,v),P(a,h,v),P(a,h,back),shadow);
   quad(P(b,l,v),P(b,l,back),P(b,h,back),P(b,h,v),0x777c7f);
   quad(P(a,h,back),P(a,h,v),P(b,h,v),P(b,h,back),cap);
   quad(P(a,l,v),P(a,l,back),P(b,l,back),P(b,l,v),0x666968);
  }
  return {P,L,face,wall,solid}
 }
 addPoly(kitteOutline,y0+floorY[5]);addPoly(kitteTower,y0+top);
 // Split the preserved-looking frontage into coherent, symmetric groups,
 // with single narrow vertical windows breaking up the long elevation.
 const sections=[ [3,5,5,3],[4],[3,4],[4,5,5],[5,5,5,5],[4,5,5,4],[5] ];
 for(let e=0;e<kitteOutline.length;e++){
  const {P,L,face,wall,solid}=side(kitteOutline,e);
  const rear=e===4;
  if(rear){
   const cols=Math.round(L/3.15),tex='kitte-podium-rear';
   texture(tex,1024,384,(g,w,h)=>curtain(g,w,h,cols,5,821));
   face(0,L,-.45,floorY[5],0,0xffffff,tex);
   for(let i=0;i<=cols;i++)solid(i*L/cols-.055,i*L/cols+.055,0,floorY[5],.20,0,0x8c9da6);
   for(const h of floorY.slice(1))solid(0,L,h-.14,h+.04,.27,0,0xa7aeb1);
   solid(0,L,22.9,23.65,.32,0,0xa7abb0);
   continue
  }
  let bays=sections[e].reduce((a,b)=>a+b,0),pitch=L/bays;
  // Slightly projecting plinth and fourth-floor cornice. Not a classical
  // ornamented facade: restrained glazed terracotta, flat roof/squared piers.
  solid(0,L,-.6,.52,.10,0,0x888b89);
  solid(0,L,19.17,19.57,.40,0,0xd3d0c7,true);
  solid(0,L,23.05,23.52,.37,0,0xd3d1c9,true);
  solid(0,L,23.52,23.88,.11,0,0x787d7e);
  const boundaries=new Set();let n=0;for(const group of sections[e]){boundaries.add(n);n+=group;boundaries.add(n-1)}
  for(let j=0;j<bays;j++){
   const a=j*pitch,b=(j+1)*pitch,m=(a+b)*.5;
   const narrow=boundaries.has(j)&&bays>6&&(j===0||j===bays-1||j===Math.floor(bays/2)-1||j===Math.floor(bays/2));
   const entrance=(e===1&&(j===1||j===2))||(e===0&&(j===8||j===9))||(e===2&&j===3);
   const pw=pitch*(narrow?.48:.77),A=m-pw*.5,B=m+pw*.5;
   for(let f=0;f<5;f++){
    const low=floorY[f],high=floorY[f+1],windowLow=low+(f===0?(entrance?.30:.65):.48),windowHigh=high-[.60,.72,.74,.75,.68][f];
    const left=f===0&&entrance?a+.32:A,right=f===0&&entrance?b-.32:B;
    const depth=.30;
    const tone=f===0?0xf1e6d3:f===1?0xf4ead9:f===2?0xf1ebdf:0xeeeae2;
    wall(a,left,low,high,0,tone);wall(right,b,low,high,0,tone);
    wall(left,right,low,windowLow,0,tone);wall(left,right,windowHigh,high,0,tone);
    // Recessed glazing with six-sided reveal, shadow, bronze/charcoal frame.
    face(left,right,windowLow,windowHigh,-depth,0x3b4448);
    quad(P(left,windowLow,0),P(left,windowLow,-depth),P(left,windowHigh,-depth),P(left,windowHigh,0),0xb0b0ac);
    quad(P(right,windowLow,-depth),P(right,windowLow,0),P(right,windowHigh,0),P(right,windowHigh,-depth),0x868b89);
    quad(P(left,windowHigh,0),P(right,windowHigh,0),P(right,windowHigh,-depth),P(left,windowHigh,-depth),0x85877f);
    quad(P(left,windowLow,-depth),P(right,windowLow,-depth),P(right,windowLow,.12),P(left,windowLow,.12),0xbfc0b9);
    const panes=narrow?2:f===0?3:3;
    const frame=.085,innerL=left+.075,innerR=right-.075,cell=(innerR-innerL)/panes;
    for(let k=0;k<panes;k++){
     const lit=((e*19+j*17+f*7+k*3)%19),variant=lit<5?0:lit<13?1:lit<15?2:3;
     face(innerL+k*cell+frame*.5,innerL+(k+1)*cell-frame*.5,windowLow+.085,windowHigh-.085,-depth+.015,0xffffff,'kitte-pane'+variant);
     if(k)solid(innerL+k*cell-frame*.5,innerL+k*cell+frame*.5,windowLow,windowHigh,-.16,-depth,0x343d42)
    }
    if(f===0||!narrow){
     const h=windowLow+(windowHigh-windowLow)*(f===0?.64:.70);
     solid(left,right,h-.038,h+.038,-.15,-depth,0x444c50);
    }
    solid(left-.035,right+.035,windowLow-.055,windowLow+.02,.10,-depth,0xb3b4ab);
   }
   // The original columns are deep and faceted, especially floors 1–4.
   if(j>0){
    const width=narrow?.19:.26,depth=narrow?.08:.30,u=a;
    solid(u-width*.5,u+width*.5,.55,19.18,depth,0,0xe7e3da,true);
    solid(u-width*.49,u+width*.49,19.57,23.05,.12,0,0xdad8d1,true);
   }
   if((e===0||e===1||e===2||e===6)&&j%3===0)
    glow(...P(m,1.1,.42),0xffe6bc,1.18);
  }
  // Discreet signs and shallow entry canopies; no oversized billboard.
  if(e===0||e===1){
   const m=e===0?L*9/16:L*.5,w=e===0?6.8:6.2;
   solid(m-w*.5,m+w*.5,4.95,5.15,1.12,0,0x555a5b);
   face(m-w*.48,m+w*.48,5.18,6.37,.34,0xffffff,e===0?'gallerySign':'letterShopSign',[[.9998,.9998],[.0002,.9998],[.0002,.0002],[.9998,.0002]]);
   face(m-w*.46,m+w*.46,4.99,5.05,1.14,0xf2e4c4);
  }
 }
 // Cover slab, green sixth-floor terrace on the station-facing setback.
 roof([kitteOutline[0],kitteOutline[1],kitteOutline[2],kitteOutline[3],kitteOutline[5],kitteOutline[6]],23.28,0x666965);
 roof([kitteOutline[3],kitteOutline[4],kitteOutline[5]],23.28,0x666965);
 const {P,L,face,solid}=side(kitteOutline,0);
 const deck=(a,b,v,V,y,c)=>quad(P(a,y,v),P(b,y,v),P(b,y,V),P(a,y,V),c);
 deck(1,L-1,-.45,-9.5,23.36,0x988c7b);
 for(let x=1;x<L-1;x+=.20)deck(x,Math.min(x+.018,L-1),-.45,-9.5,23.375,0x736c62);
 for(const [a,b] of [[4,23],[30,L-4]]){
  deck(a,b,-3.5,-8.4,23.45,0x434f31);
  for(let j=0;j<7;j++){let x=a+(b-a)*(j+.5)/7;deck(x-.7,x+.7,-4.4,-7.5,23.55,0x55613d)}
 }
 for(let i=0;i<L;i+=2.05)solid(i,i+.055,23.44,24.47,-.55,-.61,0x848f91);
 face(0,L,24.39,24.45,-.54,0xa9b4b2);
 // Slim metal mullions and intermittent lighted office rooms create
 // real shadows and parallax atop the historic street frontage.
 for(let e=0;e<kitteTower.length;e++){
  const {L,face,solid,P}=side(kitteTower,e);
  const lo=23.3,hi=197.7,levels=33,bays=Math.round(L/1.85),dx=L/bays;
  const tex='kitte-curtain-'+e;
  texture(tex,1024,1152,(g,w,h)=>curtain(g,w,h,bays,levels,5234+e*97));
  face(0,L,lo,hi,0,0xffffff,tex);
  for(let j=0;j<=bays;j++){
   const u=j*dx,heavy=j===0||j===bays||j%6===0;
   solid(u-(heavy?.12:.038),u+(heavy?.12:.038),lo,hi,heavy?.48:.18,0,heavy?0x899ca8:0x5c7789);
  }
  for(let k=1;k<levels;k++){
   const y=lo+(hi-lo)*k/levels;
   solid(0,L,y-.09,y+.065,.11,0,0x6f8796);
  }
  for(const [a,b] of [[0,.23],[L-.23,L]])solid(a,b,lo,hi,.68,0,0xa4b1ba);
  solid(0,L,hi-.23,hi+.14,.42,0,0x9caab3);
  solid(0,L,hi+.14,200,.03,0,0x34434f);
  glow(...P(.35,199.85,.12),0xff3b37,1.15);
 }
 roof(kitteTower,200,0x35434d);
}
