// Tokyo Tower. Coordinates in metres. The 80 m dimension is between
// bearing centres. The chords widen above the bearings before converging.
// Local +Z faces the drop-off road, +X runs towards Tokyo Tower-dori.
const {cos,sin,PI,hypot,max}=Math, C=cos(.56), S=sin(.56)
export const shiba={x:4247,z:113,y:21.16}
export const turn=([x,y,z])=>[x*S+z*C,y,z*S-x*C]
export const atTower=p=>{const [x,y,z]=turn(p);return [shiba.x+x,shiba.y+y,shiba.z+z]}
export const forecourt=(x,z)=>{
 const X=x-shiba.x,Z=z-shiba.z
 return Math.abs(X*S-Z*C)<56&&Math.abs(X*C+Z*S)<68
}
export function corner(i,[x,y,z]){
 return [[x,y,z],[z,y,-x],[-x,y,-z],[-z,y,x]][i]
}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const bright=0xffd579,amber=0xff872b,red=0xf34b16;
// Shared three-dimensional silhouette, including a square main deck at
// 150 m and the faceted top observatory at 250 m. Local units are metres.
export function lattice(bar,face,near=false){
  const ring=(y,w,n=4)=>Array.from({length:n},(_,i)=>{
    const a=(i+.5)*2*PI/n+.56,r=w/cos(PI/n);
    return [r*cos(a),y,r*sin(a)];
  });
  function band(y,Y,w,W,tint,n=4){
    const lo=ring(y,w,n),hi=ring(Y,W,n);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(lo[i],lo[j],hi[j],hi[i],tint);
    }
  }
  // Chamfered footprint inside the four leg wells. Street details
  // and the independent porch are streamed in by the district renderer.
  for(let i=0;i<4;i++){
    const p=(x,y,z)=>turn(corner(i,[x,y,z]))
    const beam=(a,b,w,t)=>bar(p(...a),p(...b),w,t)
    function wall(b,r,y,h,c){
      face(p(-b,y,r),p(b,y,r),p(b,h,r),p(-b,h,r),c)
      face(p(b,y,r),p(r,y,b),p(r,h,b),p(b,h,r),0x4d3835)
    }
    wall(21,29.65,-7,19.5,0x4f3833)
    for(const y of [3.9,7.95,11.78,15.62,19.34])wall(21.03,29.68,y,y+.19,0x805c4a)
    const top=(x,z)=>p(x,19.5,z)
    face(top(-21,29.65),top(21,29.65),top(29.65,21),top(0,0),0x625257)
    face(top(-21,29.65),top(0,0),top(-29.65,21),top(-21,29.65),0x625257)
    // The four bearings touch the ground outside the building.
    for(const [r,y,h,col] of [[4.2,-9,1.32,0x736568],[4.34,1.32,1.51,0xc3aa85],[3.45,1.51,1.86,0x912c18]]){
      const pad=(j,y)=>{const [x,_,z]=corner(j,[r,0,r]);return p(x+40,y,z+40)}
      for(let j=0;j<4;j++)face(pad(j,y),pad((j+1)%4,y),pad((j+1)%4,h),pad(j,h),j%2?col:col-0x151311)
      face(pad(0,h),pad(1,h),pad(2,h),pad(3,h),col)
    }
    // Lower truss is made of four separate tapered legs. No diagonal
    // crosses the entrance. Top chord continues into the upper tower.
    const foot=[[1.6,42.65,37.35],[8,40.56,33.9],[16,37.9,30.4],[24,35.4,26.75],[32,33,23.55],[40,30.9,21.25],[48,28.9,19.5]]
    for(let j=1;j<foot.length;j++){
      const [y,o,r]=foot[j-1],[Y,O,R]=foot[j]
      const a=[o,y,o],b=[r,y,o],d=[O,Y,O],c=[R,Y,O]
      const flip=([x,h,z])=>[z,h,x]
      beam(a,d,1.31,amber);beam([r,y,r],[R,Y,R],.86,red)
      for(const sw of [false,true]){
        const [A,B,D,E]=sw?[a,b,d,c].map(flip):[a,b,d,c]
        beam(B,E,1.06,sw?red:amber)
        beam(A,B,.70,amber);beam(A,E,.54,sw?amber:bright)
        beam(B,D,.56,sw?red:amber)
        if(near){
          const inside=[r,y,r],high=[R,Y,R]
          beam(B,high,.36,0xcf361a);beam(inside,E,.4,0xf86920)
          beam(B,inside,.56,0xbe3a1e)
        }
      }
    }
    // Three chords of the arch and its alternating web members.
    const arc=(n,h=0,depth=0)=>{
      const a=PI*n/24,y=7.85+21.5*sin(a)
      return [-33.98*cos(a),y+h,40.56-(y-7.85)*.306-depth]
    }
    for(let j=0;j<24;j++){
      const a=arc(j),b=arc(j+1),A=arc(j,1.83),B=arc(j+1,1.83)
      beam(a,b,.82,0xffa233);beam(A,B,.56,red)
      beam(j%2?a:A,j%2?B:b,.23,bright)
      if(near){
        beam(arc(j,0,2.1),arc(j+1,0,2.1),.51,0xb3321b)
        beam(a,arc(j+1,0,2.1),.25,red)
      }
    }
    for(let j=0;j<8;j++){
      const a=[-33+j*8.25,32,33],b=[a[0]+8.25,32,33]
      beam(a,b,.95,amber)
      if(j>=1&&j<7){
        const u=Math.acos(-a[0]/33.98)*24/PI,v=Math.acos(-b[0]/33.98)*24/PI
        beam(a,arc(u,1.83),.55,red);beam(a,arc(v,1.83),.46,amber)
        beam(b,arc(u,1.83),.38,red)
      }
    }
    beam([24.75,32,33],arc(24/PI*Math.acos(-24.75/33.98),1.83),.6,amber)
    for(let j=-2;j<2;j++){
      const lo=n=>[n*11.775,32,33],hi=n=>[n*9.75,48,28.9]
      beam(lo(j),hi(j+1),.78,amber);beam(lo(j+1),hi(j),.57,red)
      if(j)beam(lo(j),hi(j),.38,bright)
    }
  }
  const levels=[[48,28.9],[66,24.6],[87,20.2],[112,16.1],[137,12.9],[155,11.4],[178,9.1],[202,7.8],[226,6.7],[246,6.3]]
  for(let i=1;i<levels.length;i++){
    const [y,w]=levels[i-1],[H,W]=levels[i],lo=ring(y,w),hi=ring(H,W);
    const leg=y<138?1.58:1.19,light=y>150?0xffaf4c:amber;
    for(let k=0;k<4;k++){
      const j=(k+1)%4,a=lo[k],b=lo[j],c=hi[j],d=hi[k];
      bar(a,d,leg,k%2?bright:light);
      const inset=(a,b,y)=>lerp(a,b,(y===48?9.4/57.8:.135*max(0,1-y/170)));
      const m=inset(a,b,y),n=inset(b,a,y),u=inset(d,c,H),v=inset(c,d,H);
      if(y<138){
        bar(m,u,1.32,red);bar(n,v,1.32,amber);
        for(let t=0;t<4;t++){
          bar(lerp(a,d,t/4),lerp(m,u,(t+1)/4),.75,bright);
          bar(lerp(b,c,t/4),lerp(n,v,(t+1)/4),.75,amber);
        }
      }
      const mid=lerp(m,n,.5),cross=lerp(u,v,.5),warm=y>175?bright:amber;
      bar(m,n,1.33,bright);
      if(y<138)bar(mid,cross,1.1,red);
      const split=y<138?2:1;
      for(let q=0;q<split;q++){
        const t=q/split,v1=(q+1)/split;
        bar(lerp(m,n,t),lerp(u,v,v1),1.08,warm);
        bar(lerp(m,n,v1),lerp(u,v,t),1.1,k%2?amber:red);
      }
    }
  }
  // Elevator core, two bands of glazing, lit eaves and the upper balconies.
  band(19.35,240,3.45,2.7,0x922f1a);
  for(const [y,w,n] of [[150,20.2,4],[250,9.1,8]]){
    const h=n===4?1:.74;
    band(y-12*h,y-6*h,w*.68,w,red,n);
    band(y-6*h,y+5*h,w,w,0x251d30,n);
    for(const t of [-6,-.45,4.7])band(y+t*h,y+(t+1)*h,w+.47,w+.47,t<0?amber:bright,n);
    const edge=ring(y,w+.12,n);
    for(let i=0;i<n;i++){
      const a=edge[i],b=edge[(i+1)%n],count=n===4?16:4;
      for(let j=0;j<count;j++){
        const p=lerp(a,b,j/count),q=lerp(a,b,(j+.7)/count);
        for(const v of [-4,1]){
          const f=(p,r)=>[p[0],y+(v+r)*h,p[2]];
          if((i*14+j*3+v)%7)face(f(p,0),f(q,0),f(q,2.7),f(p,2.7),j%4?0xffb15d:0xffeee4);
        }
      }
    }
    band(y+5.7*h,y+8*h,w,w*.67,0xff6526,n);
  }
  band(255,267,5.8,4.4,amber,8);
  for(let y=258;y<268;y+=3)band(y,y+1.1,5.9,5.9,0xffedaf,8);
  for(let j=0;j<8;j++)band(267+7*j,274+7*j,4.2-j*.33,3.92-j*.33,j%2?bright:0xf53f21,8);
  bar([0,323,0],[0,333,0],1.9,0xff5731);
}

// Use a square section with lit edges at street level. The paired ribbons
// above it and the long-distance version keep the vertex count low.
export function towerMesh(quad,near=true){
 const shift=([x,y,z])=>[x+shiba.x,y+shiba.y,z+shiba.z]
 const face=(a,b,c,d,t)=>quad(shift(a),shift(b),shift(c),shift(d),t)
 const cross=([a,b,c],[u,v,w])=>[b*w-c*v,c*u-a*w,a*v-b*u]
 const unit=p=>{const l=hypot(...p)||1;return p.map(v=>v/l)}
 lattice((a,b,w,t)=>{
   const e=unit(a.map((v,i)=>v-b[i]))
   const u=unit(cross(e,Math.abs(e[1])>.91?[1,0,0]:[0,1,0])),v=cross(e,u)
   const at=(p,x,z)=>p.map((q,i)=>q+.5*w*(x*u[i]+z*v[i]))
   if(near&&a[1]<49&&w>=.5){
    const ring=[[1,1],[1,-1],[-1,-1],[-1,1]]
    for(let i=0;i<4;i++){
     const A=ring[i],B=ring[(i+1)%4]
     face(at(a,...A),at(b,...A),at(b,...B),at(a,...B),[t,0xc33416,t===bright?amber:0xff6817,0x972717][i])
    }
   }else{
    face(at(a,1,0),at(b,1,0),at(b,-1,0),at(a,-1,0),t)
    face(at(a,0,1),at(b,0,1),at(b,0,-1),at(a,0,-1),t)
   }
 },face,near)
}
