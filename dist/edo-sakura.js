// Edo Sakura-dori, east of Chuo-dori. Street elevations are independent
// of the main entrances. Low eaves and latticework after Shimizu's
// Nihonbashi Muromachi East District study (2014). Depths are estimates.
// Glass reuses the shop-interior portion of the existing street atlas.
export function sideShops(quad,glow,p,width,depth,n){
 const north=n===1,side=north?1:-1;
 const at=(x,y,d)=>p(side*(width*.5+d),y,-.14-depth*.5-side*x);
 const wall=(a,b,h,H,d,color)=>quad(at(a,h,d),at(b,h,d),at(b,H,d),at(a,H,d),color);
 // Only the visible front, returns and soffit or sill are needed.
 function reveal(a,b,h,H,d,D,c,s,t,top=false){
  wall(a,b,h,H,D,c);
  for(const x of [a,b])quad(at(x,h,d),at(x,h,D),at(x,H,D),at(x,H,d),s);
  if(t){
   const y=top?H:h;
   quad(at(a,y,d),at(b,y,d),at(b,y,D),at(a,y,D),t);
  }
 }
 const bays=north?[0,.173,.32,.48,.70,.84,1]:[0,.23,.36,.62,.8,1];
 const L=.39-depth/2,R=depth/2-.39;
 const shade=north?0x31272a:0x343437,trim=north?0xad8158:0xc9b598;
 const material=north?0x57443a:0xa69a87;
 const eave=north?4.13:4.86,lip=north?2.05:1.65;
 // Wide timber transoms on the north, light stone and bronze fins south.
 wall(L,R,-.07,7.18,.04,shade);
 reveal(L,R,eave,eave+.26,.03,lip,shade,0x44352b,0x705342);
 wall(L,R,eave+.03,eave+.088,lip+.016,0xffdb96);
 reveal(L,R,6.94,7.18,0,1.24,material,shade,shade);
 for(let i=0;i<bays.length-1;i++){
  const left=L+(R-L)*bays[i],right=L+(R-L)*bays[i+1],w=right-left,
    x=(right+left)/2,entrance=north?i===1||i===4:i===2;
  const d=entrance?.094:(i%2?.43:.51),a=left+.19,b=right-.19;
  const slot=(north?[3,1,5,13,0,2]:[7,0,1,2,13])[i];
  const X=slot%4*512,Y=1024+Math.floor(slot/4)*256;
  const uv=[[32,236],[480,236],[480,53],[32,53]].map(([u,v])=>[(u+X)/2048,(v+Y)/2048]);
  quad(at(a,.15,d),at(b,.15,d),at(b,eave,d),at(a,eave,d),
   (north?[0xffd8a0,0xc2b7a8,0xe7ab83,0xffeac9,0xe99f7f,0xffe3b3]:[0xfff9dd,0xbabecd,0xe3f0ff,0xc1bbac,0xffdab7])[i],'routeGlass',uv);
  reveal(a,b,eave+.28,6.96,.045,.33,north?0x5e382c:0x4a4948,shade);
  const count=Math.round(w/(north?.26:.42));
  for(let j=0;j<count;j++){
   const u=a+(b-a)*(j+.5)/count;
   wall(u-.054,u+.054,eave+.29,6.95,.39,j%4?trim:material)
  }
  if(entrance){
   // Deep door reveals, handrails in the glass, paired warm lanterns.
   reveal(a,b,eave-.31,eave,.08,1.15,shade,material,trim);
   for(const s of [-1,1]){
    const u=x+s*(w*.5-.51);
    reveal(u-.108,u+.108,1.93,2.94,d,.65,0xffe1a8,0xaf7540,shade);
    for(const y of [1.93,2.89])wall(u-.11,u+.11,y,y+.05,.66,shade);
    glow(...at(u,2.44,.68),0xffc179,.82);
   }
  }else{
   reveal(a,b,.06,.55,d-.02,.71,shade,material,trim,true);
   if(north&&i!==3){
    // A wooden screen partway across a shop window.
    for(let k=0;k<11;k++){
     const u=a+.16*k;
     reveal(u,u+.071,.54,eave,d,.74,0x80563b,0x4d3123);
    }
   }else for(let j=1;j<4;j++){
    const u=a+(b-a)*j/4;
    wall(u-.045,u+.045,.55,eave,d+.046,shade);
   }
  }
  if(!north&&i%2===0&&!entrance){
    const l=a+.42,r=b-.42;
    quad(at(l,3.31,.52),at(r,3.31,.52),at(r,2.85,1.43),at(l,2.85,1.43),0x843932);
    wall(l,r,2.71,2.85,1.43,0x983b2b);
  }
  wall(a+.5,b-.5,eave-.082,eave-.031,d+.04,0xffe1a7);
 }
 for(const u of bays){
   const x=L+u*(R-L),w=north?.205:.335;
   reveal(x-w,x+w,-.04,6.96,.035,.87,material,shade);
   wall(x-w+.05,x-w+.096,.42,eave,.88,trim);
   reveal(x-w-.04,x+w+.04,.04,.46,.04,.96,0x565358,0x39393f,trim,true);
   if(!north)for(let y=.7;y<6.9;y+=.65)wall(x-w,x+w,y,y+.019,.891,0x6b6259);
 }
}

// Chainage measured from node 6839.6, -2963.4. Follow all three road
// segments and leave the two southbound cross-street mouths open.
export function edoWalk(quad,plantTree){
 const P=[[6839.6,-2963.4],[6886.6,-2981.5],[6909.1,-2990.2],[6959.4,-3009.7]];
 const edge=P.slice(1).map(([x,z],j)=>{
   const [a,b]=P[j],len=Math.hypot(x-a,z-b);
   return {a,b,u:(x-a)/len,v:(z-b)/len,len};
 });
 const point=(s,d,h)=>{
   let j=0;
   while(j<edge.length-1&&s>edge[j].len)s-=edge[j++].len;
   const {a,b,u,v}=edge[j];
   return [a+u*s-v*d,4+h,b+v*s+u*d]; // constant DEM height here
 };
 for(const [l,r,side] of [[4,46,-1],[4,46,1],[55,70,1],[80,113,1],[53,116,-1]]){
  const count=Math.ceil((r-l)/5.7);
  for(let i=0;i<count;i++){
   const a=l+i*(r-l)/count,b=l+(i+1)*(r-l)/count,
     p=(s,d,h)=>point(s,d*side,h);
   const strip=(u,U,y,Y,c,id=null)=>quad(p(a,u,y),p(b,u,y),p(b,U,Y),p(a,U,Y),c,id);
   strip(2.04,2.04,-.073,.128,0x827975);
   strip(2.04,2.27,.128,.128,0xb5ada2);
   strip(2.27,2.41,.127,.127,0x383339);
   strip(2.41,side>0&&l>=55?3.5:6.12,.118,.118,0xbec7dc,'nbCourt');
   for(const k of [.25,.5,.75,1]){
    const x=a+(b-a)*k;
    quad(p(x-.026,2.042,.134),p(x,2.042,.134),p(x,2.27,.134),p(x-.026,2.27,.134),0x5e5454)
   }
  }
 }
 for(const [s,d,h] of [[6,-4.3,6.5],[23,-4.48,6.6],[36.6,-4.44,7.2],[44.1,-4.3,5.8],
                        [13.8,4.79,6.8],[30.5,4.78,7.4],[41,4.82,6.4]]){
   const [x,,z]=point(s,d,0);
   plantTree(x,z,h);
   for(const [r,y,c] of [[.89,.139,0x8b8275],[.78,.151,0x34312e]]){
    quad(point(s-r,d-r,y),point(s+r,d-r,y),point(s+r,d+r,y),point(s-r,d+r,y),c);
   }
 }
}
