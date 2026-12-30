// Original architectural geometry, using the facade's existing coordinate frame.
// Dimensions in metres: +z is into the building. The atrium is a photo-informed
// interpretation, not measured CAD. No photographs are used as interior walls.
export function sixInterior({quad,glow,texture,p}){
 const P=(x,y,z)=>p(499+x*1150/116.1,y,-z);
 const q=(a,b,c,d,color,id,uv)=>quad(P(...a),P(...b),P(...c),P(...d),color,id,uv);
 const xy=(a,b,l,h,z,c,id)=>q([a,l,z],[b,l,z],[b,h,z],[a,h,z],c,id);
 const yz=(x,a,b,l,h,c,id)=>q([x,l,a],[x,l,b],[x,h,b],[x,h,a],c,id);
 const xz=(a,b,z,w,y,c,id)=>q([a,y,z],[b,y,z],[b,y,w],[a,y,w],c,id);
 const light=(x,y,z,c=0xffe4bc,s=.8)=>glow(...P(x,y,z),c,s);
 const stone=0xd6cbb9,soffit=0x8d8071,edge=0xcbb297,metal=0x69666a,lightColor=0xffecd2;
 function box(a,b,l,h,z,w,c,t=c,f=c){
  xy(a,b,l,h,z,f);xy(a,b,l,h,w,c);yz(a,z,w,l,h,c);yz(b,z,w,l,h,c);xz(a,b,z,w,h,t);xz(a,b,z,w,l,c);
 }
 texture('sixStone',256,256,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#ddd5c9');grad.addColorStop(.5,'#c6bfb3');grad.addColorStop(1,'#d6cec0');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  let s=662;const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<900;i++){g.fillStyle=rnd()>.5?'#ffffff11':'#766f6412';g.fillRect(rnd()*w,rnd()*h,1+rnd()*4,1+rnd()*2)}
  g.strokeStyle='#918d852e';g.lineWidth=1;g.strokeRect(.5,.5,w-1,h-1);
 });
 texture('sixTread',128,64,(g,w,h)=>{
  g.fillStyle='#777a7c';g.fillRect(0,0,w,h);g.fillStyle='#373a3c';
  for(let i=3;i<w;i+=5)g.fillRect(i,0,2,h);
  g.fillStyle='#aca8a1';g.fillRect(0,0,w,3);
  g.fillStyle='#b6a36c';g.fillRect(0,0,4,h);g.fillRect(w-4,0,4,h);
 });
 texture('sixWall',256,128,(g,w,h)=>{
  let x=g.createLinearGradient(0,0,0,h);x.addColorStop(0,'#e8d9c4');x.addColorStop(.5,'#b3a38c');x.addColorStop(1,'#69615a');
  g.fillStyle=x;g.fillRect(0,0,w,h);g.fillStyle='#44392f29';g.fillRect(0,0,1,h);g.fillRect(w-1,0,1,h);
  let seed=325; const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<180;i++){g.fillStyle=rnd()>.5?'#f7e8d516':'#7059401b';g.fillRect(rnd()*w,0,.5+rnd()*1.2,h)}
  for(let i=0;i<w;i+=w/6){g.fillStyle='#715c4544';g.fillRect(i,0,1,h);g.fillStyle='#e8cfaf44';g.fillRect(i+1,0,1,h)}
  g.fillStyle='#fff0d3';g.fillRect(0,0,w,2)
 });
 // Floor with real joints; tile sizes stay constant along the entire passage.
 for(let z=0;z<53;z+=2.7)for(let x=-9.18;x<9.17;x+=2.04)
  xz(x,Math.min(x+2.02,9.18),z,Math.min(z+2.68,53),3.104,0xffffff,'sixStone');
 xz(-9.19,9.19,0,53,3.089,0x89847b);
 // Street-facing glass vestibule: three open lanes with recessed doors.
 for(const x of [-8.9,-4.45,4.45,8.9]){
  box(x-.085,x+.085,3.11,7.48,.45,.65,0x54545a,0x8c8c8f,0xaba59c);
  box(x-.055,x+.055,3.11,7.48,2.3,2.45,0x626267,0x9f9d97);
 }
 box(-9.18,9.18,7.38,7.52,0,2.6,0x7d7770,0x8f8980);
 for(let x=-8;x<=8;x+=2){xz(x-.48,x+.48,.7,2.2,7.37,lightColor);light(x,7.29,1.8,0xffe5c7,.54)}
 // Inset retail galleries physically extend from the front to the far wall.
 const levels=[3.11,7.86,12.64,17.42,22.20,26.98];
 for(const [k,y] of levels.entries()){
  const h=k===0?4.36:4.34;
  for(const side of [-1,1]){
   const X=t=>side*t;
   // Real side-wall stone panels, illuminated window recesses, cases and lintels.
   for(let z=3.2;z<50;z+=5.72){
    const Z=Math.min(z+5.5,50);
    yz(X(9.16),z,Z,y,y+h,0xffffff,'sixWall');
    // From Chuo-dori these bays are behind the first two flights or
    // above the entrance. Keep the wall and lighting, as a shallow panel.
    if(z>=18.4||k>=2){
     yz(X(8.58),z,Z,y+h-.11,y+h-.075,0xffe5bf);
     yz(X(8.58),z,z+.12,y,y+h,metal);
     if(k<2&&Z-z>=3.2)light(X(8.2),y+h-.35,z+2.5,0xffe2b9,.72);
     continue;
    }
    for(const d of [z,Z]){
     const a=Math.min(X(9.06),X(8.63)),b=Math.max(X(9.06),X(8.63));
     box(a,b,y,y+h,d-.09,d+.09,0x716961,0xa49b8f,0xb9aa95);
    }
    // Recessed display volume with coloured back panels and three shelves.
    if(Z-z<3.2)continue;
    const a=Math.min(X(8.94),X(8.28)),b=Math.max(X(8.94),X(8.28));
    const palette=[0xb1a089,0x8e7261,0x504b49,0x9b8f7b];
    yz(X(8.96),z+.34,Z-.34,y+.35,y+h-.26,palette[(Math.round(z/5.72)+k+(side+1))%4],'sixWall');
    // Subtle framing, recessed soffits and polished vertical light lines.
    yz(X(8.58),z+.18,z+.27,y+.19,y+h-.14,0xffe8cb);
    yz(X(8.58),Z-.27,Z-.18,y+.19,y+h-.14,0xffe8cb);
    yz(X(8.45),z+.25,Z-.25,y+h-.3,y+h-.12,0x9c8161);
    yz(X(8.42),z+.27,Z-.27,y+h-.11,y+h-.075,0xffe5bf);
    yz(X(8.42),z+.25,Z-.25,y+.14,y+.30,0xc5ad95);
    for(const H of (k<2?[.48,1.57,2.65]:[.48,2.65])){
     box(a,b,y+H,y+H+.075,z+.45,Z-.42,0x9c8b7a,0xddd4c6);
    }
    for(let j=0;j<(k<2?3:0);j++){
     const v=z+.9+j*1.12;
     // Small display objects/podiums rather than printed photographs.
     box(a+.08,b-.08,y+.55,y+.95+(j%2)*.12,v,v+.46,0x766d63,0xcac1b2,0xa79b8d);
    }
    xz(a,b,z+.35,Z-.32,y+h-.21,lightColor);
    if(k===0||k===1)light(X(8.2),y+h-.35,z+2.5,0xffe2b9,.72);
   }
  }
 }
 // Rear entrance, transom and an additional recessed corridor. Geometry ends at
 // 53 m, safely behind the lobby without extending through the back elevation.
 for(const [a,b] of [[-9.18,-3.6],[3.6,9.18]])xy(a,b,3.11,7.72,50.3,0xffffff,'sixWall');
 for(const x of [-3.6,-1.8,0,1.8,3.6])box(x-.064,x+.064,3.11,7.7,50.3,50.5,metal,0xaaa5a0);
 xy(-3.6,3.6,6.7,7.7,50.32,0xb1a596);
 xy(-3.6,3.6,3.1,7.7,53,0x544e48);
 for(const y of levels.slice(1)){
  xy(-9.18,9.18,y,y+4.45,50.32,0xffffff,'sixWall');
  for(let j=0;j<5;j++){
   const a=-8.7+j*3.55,b=a+3.2;
   xy(a,b,y+.27,y+3.95,50.23,0x6a6054);
   xy(a+.12,b-.12,y+.4,y+3.75,50.18,0xa3917a,'sixWall');
   for(const x of [a,b-.045])xy(x,x+.045,y+.25,y+3.95,50.15,lightColor);
   xy(a,b,y+3.88,y+3.96,50.12,lightColor);
  }
 }
 for(const y of [4.7,6.2])xy(-3.4,3.4,y,y+.045,52.98,0xd9c7ac);
 // Gallery slab edges and glass balustrades, with a genuine multi-storey void.
 function railing(a,b,z,w,y){
  const A=[a,y,z],B=[b,y,w],len=Math.hypot(b-a,w-z),N=Math.max(1,Math.ceil(len/2.5));
  q([a,y+.10,z],[b,y+.10,w],[b,y+1.05,w],[a,y+1.05,z],0xffffff,'sixPane');
  const dx=b-a,dz=w-z,nx=-dz/len*.035,nz=dx/len*.035;
  q([a+nx,y+1.05,z+nz],[b+nx,y+1.05,w+nz],[b-nx,y+1.05,w-nz],[a-nx,y+1.05,z-nz],0xaaa39a);
  q([a,y+1.04,z],[b,y+1.04,w],[b,y+1.105,w],[a,y+1.105,z],0x655f59);
  for(let i=0;i<=N;i++){
   const x=a+dx*i/N,Z=z+dz*i/N;
   xy(x-.024,x+.024,y+.06,y+1.05,Z,0xb7b3ac);yz(x,Z-.024,Z+.024,y+.06,y+1.05,0xb7b3ac);
  }
 }
 function slab(a,b,z,w,y){
  xz(a,b,z,w,y,stone);xz(a,b,z,w,y-.3,soffit);
  xy(a,b,y-.30,y,z,edge);xy(a,b,y-.30,y,w,edge);yz(a,z,w,y-.30,y,edge);yz(b,z,w,y-.30,y,edge);
 }
 function rimX(x,z,w,y){yz(x,z,w,y-.12,y-.055,lightColor);railing(x,x,z,w,y)}
 function rimZ(a,b,z,y){xy(a,b,y-.12,y-.055,z,lightColor);railing(a,b,z,z,y)}
 // First upper landing begins behind the entrance. The street can see the
 // ascent, the side galleries and the passage continuing beneath the landing.
 for(let k=1;k<levels.length;k++){
  const y=levels[k],z0=k===1?14.6:17.1,z1=46.7;
  const L=-5.65,R=5.65;
  // The open central hall is seen behind the glazed gallery edge.
  slab(-9.18,L,k===1?2.8:8.4,50.3,y);slab(R,9.18,k===1?2.8:8.4,50.3,y);
  slab(L,R,z1,50.3,y);
  rimX(L,z0,z1,y);rimX(R,z0,z1,y);rimZ(L,R,z1,y);
  if(k===1){
   slab(L,R,14.6,19.0,y);rimZ(L,R,19.0,y);
   // Open floor on 2F, deeper atrium begins here; the underside is real.
   slab(L,R,35.8,46.7,y);
  }else{
   slab(L,R,z0,z0+3.2,y);rimZ(L,R,z0+3.2,y);rimZ(L,R,z0,y);
  }
  for(const x of [-7.75,7.75])for(let z=5.7;z<49;z+=5.7){
   xz(x-.60,x+.60,z,z+.12,y-.32,lightColor);
  }
 }
 // Escalators use independent ribbed treads, metal trusses, glass sides and
 // rubber handrails. Direction and slope are derived from the two landings.
 function escalator(x,z,X,Z,y,Y,width=1.42){
  const D=Math.hypot(X-x,Z-z),dx=(X-x)/D,dz=(Z-z)/D,nx=dz,nz=-dx;
  const at=(d,l,h)=>[x+dx*d+nx*l,h,z+dz*d+nz*l];
  const A=(d,l,h)=>at(d,l,h),half=width/2,stepN=Math.ceil(D/.38);
  for(let j=0;j<stepN;j++){
   const s=D*j/stepN,t=D*(j+1)/stepN,h=y+(Y-y)*j/stepN,H=y+(Y-y)*(j+1)/stepN;
   q(A(s,-half,h),A(s,half,h),A(s,half,H),A(s,-half,H),0x494745);
   q(A(s,-half,H),A(t,-half,H),A(t,half,H),A(s,half,H),0xffffff,'sixTread');
   q(A(s,-half,H+.008),A(s+.035,-half,H+.008),A(s+.035,half,H+.008),A(s,half,H+.008),0xb7b0a1);
  }
  q(A(0,-half-.10,y-.40),A(D,-half-.10,Y-.40),A(D,half+.10,Y-.40),A(0,half+.10,y-.40),0x625e58);
  for(const s of [-1,1]){
   const l=s*(half+.10);
   for(const [lo,hi,c,id] of [[-.4,.22,0x898783],[.22,.99,0xffffff,'sixPane'],[.99,1.10,0x343438]])
    q(A(0,l,y+lo),A(D,l,Y+lo),A(D,l,Y+hi),A(0,l,y+hi),c,id);
   q(A(0,l-.045,y+1.10),A(D,l-.045,Y+1.10),A(D,l+.045,Y+1.10),A(0,l+.045,y+1.10),0x48484a);
   q(A(0,l,y+.19),A(D,l,Y+.19),A(D,l,Y+.235),A(0,l,y+.235),0xd6c7b2);
  }
 }
 // Two independent flights leave the middle of the ground-floor passage clear.
 escalator(-3.72,4.3,-3.72,14.6,3.12,7.86,1.50);
 escalator(3.72,4.3,3.72,14.6,3.12,7.86,1.50);
 for(let k=1;k<levels.length-1;k++){
  const s=k%2?1:-1;
  escalator(s*5.9,25.2,-s*5.9,30.3,levels[k],levels[k+1],1.35);
 }
 // Elevator bank on the side, set back behind the escalator hall.
 for(const side of [-1,1]){
  const a=side<0?-8.92:6.22,b=side<0?-6.22:8.92;
  xy(a,b,3.12,7.48,20.5,0xb5a08a,'sixWall');
  for(let j=0;j<2;j++){
   const x=a+.2+j*1.24;
   xy(x,x+1.08,3.15,5.76,20.45,0x4d5156);
   xy(x+.06,x+1.02,3.19,5.69,20.42,0xa8a7a3);
   xy(x+.52,x+.55,3.19,5.69,20.40,0x56575b);
   xy(x+.37,x+.71,5.88,6.02,20.42,0xc6e0d8);
   xy(x-.03,x+.025,3.19,6.24,20.39,lightColor);
   xy(x+1.045,x+1.10,3.19,6.24,20.39,lightColor);
   q([x,5.76,20.40],[x+1.08,5.76,20.40],[x+1.08,6.14,20.23],[x,6.14,20.23],0xac947b);
   xy(x+1.12,x+1.16,4.28,4.54,20.39,0x47484a);
  }
 }
 for(const x of [-8.4,8.4])for(let z=4;z<50;z+=9.6){
  box(x-.24,x+.24,3.11,31.72,z-.25,z+.25,0x8b7e70,0xaaa59d,0xb6a48c);
  for(const y of levels.slice(0,3))xy(x-.12,x+.12,y+.15,y+4.1,z-.26,0xffffff,'sixWall');
 }
 // Warm, translucent-looking geometric washi ceiling, not a reproduction
 // of a particular commissioned installation. Panels have structural depth.
 xz(-9.18,9.18,0,53,32.0,0x504a46);
 for(let z=17.6;z<47;z+=2.48)for(let x=-5.52;x<5.5;x+=2.22){
  const b=x+2.14,w=z+2.39,cx=(x+b)/2,cz=(z+w)/2;
  const A=[x,31.78,z],B=[b,31.78,z],C=[b,31.78,w],D=[x,31.78,w],M=[cx,31.55,cz];
  for(const [a,b,c] of [[A,B,0xf6ecd8],[B,C,0xdaceb7],[C,D,0xf3e7d0],[D,A,0xe2d7c2]])q(a,b,M,M,c);
 }
 for(const z of [18,25,32,39,46])light(0,31.2,z,0xffe8ca,1.16);
 // Short glazed niche beyond the front wall, not a fake picture of the lobby.
 for(const side of [-1,1]){
  const a=side<0?-8.9:6.8,b=side<0?-6.8:8.9;
  box(a,b,3.11,3.85,9,10.7,0x93897a,0xddd0bd);
 }
}
