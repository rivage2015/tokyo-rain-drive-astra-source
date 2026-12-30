// Marunouchi station: independent, shared 3D masonry geometry for WebGL and
// the CPU renderer. Reference: Tokyo Station City, Marunouchi restoration
// guide (exterior elevations/materials), Kajima completion photographs.
// The footprint follows the game's georeferenced road layout, not a CAD survey.
export const stationPoint=(u,h,d)=>[6109-.258*u+.966*d,h,-2415+.966*u+.258*d];
export function marunouchiClear(x,z){
 const u=-(x-6109)*.258+(z+2415)*.966,d=(x-6109)*.966+(z+2415)*.258;
 return Math.abs(u)<151&&d>-141&&d<20 || Math.abs(u+3)<24&&d>-245&&d<-140;
}
export function marunouchiStation({quad:emit,texture,glow,ground},addPoly){
 const {PI,cos,sin,max,min}=Math,base=ground(6109,-2415)-.04;
 const pt=(u,y,d)=>stationPoint(u,base+y,d);
 // Bake the night balance into face colours once. Leave glazing and
 // entrance lighting independent of the darker masonry and slate.
 function quad(a,b,c,d,col=0xffffff,tex,uv){
   if(tex==='maruWindow')return emit(a,b,c,d,col,tex,uv);
   const h=(a[1]+b[1]+c[1]+d[1])*.25-base;
   const u=Math.abs(((a[2]+b[2]+c[2]+d[2])*.25+2415)*.966-((a[0]+b[0]+c[0]+d[0])*.25-6109)*.258);
   const front=u<7.25&&h<21.7;
   const foot=h<5.2;
   let gain=front?1:foot?.85:.69,green=1,blue=1;
   if(tex==='maruSlate'){gain=.60}
   else if(tex==='maruBrick'){
     gain=front?1:foot?.78:h<11?.69:.63;
     green=front?1:.96;blue=front?.86:.93;
   }else if(col===0xffdea0||col===0xffe7bf||col===0xf0d3ad||col===0xd1b890){
     gain=1;green=.95;blue=.86;
   }else if(h>17.5&&!front)gain=.59;
   else if(foot||front){green=.95;blue=.87}
   const tint=(Math.round((col>>16)*gain)<<16)|(Math.round((col>>8&255)*gain*green)<<8)|Math.round((col&255)*gain*blue);
   emit(a,b,c,d,tint,tex,uv);
 }
 let seed=1130;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function paintBrick(g,w,h){
   const grad=g.createLinearGradient(0,0,0,h);
   grad.addColorStop(0,'#64332f');grad.addColorStop(.2,'#8b4233');grad.addColorStop(.68,'#b36546');grad.addColorStop(1,'#96503a');
   g.fillStyle=grad;g.fillRect(0,0,w,h);
   const bh=h/48,bw=w/17;
   for(let j=0;j<48;j++)for(let i=-1;i<18;i++){
     const x=bw*(i+(j%2)*.5),y=bh*j;
     g.fillStyle='rgba('+ (rand()<.5?'24,13,20,':'242,159,111,')+(rand()*.16)+')';g.fillRect(x+1,y+1,bw-1.6,bh-1.25);
     g.fillStyle='#3a292b55';g.fillRect(x,y,bw,.7);g.fillRect(x,y,1,bh);
     g.fillStyle='#e0a88365';g.fillRect(x+1,y+bh-1,bw-1,0.65);
   }
   for(let i=0;i<18000;i++){
    g.fillStyle=i%2?'#fff0bd12':'#1a192621';g.fillRect(rand()*w,rand()*h,.5+rand()*1.8,.6+rand()*2);
   }
 }
 texture('maruBrick',512,576,paintBrick);
 texture('maruStone',256,512,(g,w,h)=>{
   const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#bbb1a0');l.addColorStop(.45,'#e3ceaa');l.addColorStop(1,'#b6a08b');
   g.fillStyle=l;g.fillRect(0,0,w,h);
   for(let i=0;i<17000;i++){g.fillStyle=i%3?'#fff6d820':'#31272c20';g.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*2)}
   for(let y=0;y<h;y+=64){g.fillStyle='#56505b55';g.fillRect(0,y,w,1);g.fillStyle='#fff4d470';g.fillRect(0,y+1,w,.8)}
 });
 texture('maruSlate',384,384,(g,w,h)=>{
   g.fillStyle='#27374b';g.fillRect(0,0,w,h);
   for(let j=0;j<20;j++)for(let i=-1;i<17;i++){const x=(i+j%2*.5)*24,y=j*19;let v=66+Math.floor(rand()*11);
    g.fillStyle='rgb('+v+','+(v+11)+','+(v+22)+')';g.fillRect(x+1,y+1,23,18);g.fillStyle='#97a5b03d';g.fillRect(x+1,y+16,23,1)}
 });
 texture('maruWindow',192,320,(g,w,h)=>{
   const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4d3933');gr.addColorStop(.12,'#c4a477');gr.addColorStop(.4,'#ecd29e');gr.addColorStop(.7,'#bb9866');gr.addColorStop(1,'#665547');
   g.fillStyle=gr;g.fillRect(0,0,w,h);
   for(let i=0;i<8;i++){g.fillStyle=i%3?'#eadbb733':'#4d383655';g.fillRect(i*26,0,17,h)}
   g.fillStyle='#fff0ce80';g.fillRect(5,8,w-10,3);g.fillStyle='#6a5b5399';g.fillRect(0,h*.37,w,2);
 });
 const stone=0xc6b49f,faceStone=0xe2c9ab,shade=0x74645b,brick=0xe9d3c3,roof=0xffffff;
 const fac=(a,b,h,H,d,c=stone,t=null,uv)=>{
   if(t==='maruBrick')uv=[[a/4.25,-h/3.15],[b/4.25,-h/3.15],[b/4.25,-H/3.15],[a/4.25,-H/3.15]];
   quad(pt(a,h,d),pt(b,h,d),pt(b,H,d),pt(a,H,d),c,t,uv)
 };
 const flat=(a,b,d,D,y,c,t)=>quad(pt(a,y,d),pt(b,y,d),pt(b,y,D),pt(a,y,D),c,t);
 function box(a,b,d,D,h,H,c=stone,t=null,side=shade,cap=0x888080){
  fac(a,b,h,H,d,c,t);
  for(const x of [a,b])quad(pt(x,h,d),pt(x,h,D),pt(x,H,D),pt(x,H,d),side,t);
  flat(a,b,d,D,H,cap);
 }
 function ledge(a,b,y,d,D,depth=.2,c=faceStone){
   // Three stepped mouldings, visible from the street and at low angles.
   box(a,b,d-depth*.48,D,y,y+.09,c,null,shade,0xc9b799);
   box(a,b,d-depth,D,y+.09,y+.24,0xe1c6a2,null,0x9b8270,0xad9a88);
   box(a,b,d-depth*.72,D,y+.24,y+.32,c,null,shade,0xd8c4ae);
 }
 function column(u,d,y,H,r){
   const rings=[[y,r*1.55],[y+.12,r*1.55],[y+.2,r*1.27],[y+.36,r],[H-.36,r*.86],[H-.23,r*1.18],[H-.08,r*1.5],[H,r*1.5]];
   for(let k=0;k<6;k++)for(let j=1;j<rings.length;j++){
     const [l,a]=rings[j-1],[h,b]=rings[j];const q=(n,r,h)=>pt(u+r*cos(n*PI/6),h,d-r*sin(n*PI/6));
     quad(q(k,a,l),q(k+1,a,l),q(k+1,b,h),q(k,b,h),[0xb4a196,0xe3caa7,0xffe7bf,0xf0d3ad,0xc09c7f,0x8a7066][k]);
   }
   // Ionic volutes and square abacus projecting below the entablature.
   box(u-r*1.55,u+r*1.55,d-r*1.55,d+.025,H-.06,H+.055,faceStone);
   for(const s of [-1,1]){
     const x=u+s*r*.97,Y=H-.17,depth=d-r*1.55;
     for(let j=0;j<8;j++){const a=j*PI/4,b=(j+1)*PI/4,q=(t,R)=>pt(x+R*cos(t),Y+R*sin(t),depth);quad(q(a,r*.48),q(b,r*.48),q(b,r*.18),q(a,r*.18),j<4?0xf1d6b2:0xa88b76)}
   }
 }
 function glazed(u,y,H,r,d,lit,arch=false){
   const top=arch?H-r:H;
   const back=d+.30,frame=d+.16;
   // Empty opening surrounded by masonry, with actual reveal and inner glazing.
   fac(u-r,u+r,y,top,back,lit?0xffffff:0x343d51,lit?'maruWindow':null);
   for(const s of [-1,1]){
     const x=u+s*r;
     quad(pt(x,y,d),pt(x,y,back),pt(x,top,back),pt(x,top,d),s<0?0xb8997c:0x67534e)
     box(x-.075,x+.075,d-.095,back,y,top,faceStone,null,shade,0xd8c9ad);
     fac(x-s*.12-.032,x-s*.12+.032,y,top,frame,0x453834);
   }
   fac(u-.037,u+.037,y,top,d+.13,0x523d35);
   fac(u-r,u+r,y+(top-y)*.64,y+(top-y)*.64+.06,d+.15,0x43373a);
   ledge(u-r-.19,u+r+.19,y-.21,d,d+.33,.15);
   if(!arch){ledge(u-r-.15,u+r+.15,H,d,d+.28,.11,stone);return}
   for(let j=0;j<12;j++){
     const a=j*PI/12,b=(j+1)*PI/12,at=(t,R,z)=>pt(u+R*cos(t),top+R*sin(t),z);
     quad(at(a,r,back),at(b,r,back),pt(u,top,back),pt(u,top,back),lit?(j<6?0xcdb88e:0xb7a587):0x3f454e);
     quad(at(a,r,d),at(b,r,d),at(b,r,back),at(a,r,back),0x957967);
     const R=r+(j===5||j===6?.24:.17);
     quad(at(a,r,d-.12),at(b,r,d-.12),at(b,R,d-.12),at(a,R,d-.12),j%2?0xf3dabc:0xdac2a5);
     quad(at(a,R,d-.12),at(b,R,d-.12),at(b,R,d),at(a,R,d),shade);
   }
   fac(u-r,u+r,top-.045,top+.025,frame,0x4e3c36);
 }
 function bay(u,w,d,h,idx){
   const a=u-w/2,b=u+w/2;
   const rows=[[.85,4.75,.77,true],[6.05,10.25,.72,false],[11.37,15.25,.74,false]];
   let low=0;
   for(let j=0;j<3;j++){
     const [lo,hi,r,arch]=rows[j],R=r+.17;
     fac(a,b,low,lo,d,brick,'maruBrick');
     fac(a,u-R,lo,hi,d,brick,'maruBrick');fac(u+R,b,lo,hi,d,brick,'maruBrick');
     // Actual shell around the top arch; brick triangles fill the shoulders.
     if(arch){
       for(let k=0;k<12;k++){const t=k*PI/12,T=(k+1)*PI/12;const p=n=>[u+R*cos(n),hi-r+R*sin(n)];
        const A=p(t),B=p(T);
        quad(pt(A[0],A[1],d),pt(B[0],B[1],d),pt(B[0],hi+.18,d),pt(A[0],hi+.18,d),brick,'maruBrick');
       }
       if(hi+.18<16)fac(u-R,u+R,hi+.18,j===2?h:hi+.45,d,brick,'maruBrick');
     }else{
       fac(u-R,u-r,lo,hi,d,brick,'maruBrick');fac(u+r,u+R,lo,hi,d,brick,'maruBrick');
     }
     // North wing indices are negative. Keep the arcade warm on both sides.
     const phase=((idx*13+j*5)%9+9)%9;
     glazed(u,lo,hi,r,d,Math.abs(u)<7||phase<(arch?7:5),arch);
     low=hi+(arch?.38:0);
   }
   fac(a,b,low,h,d,brick,'maruBrick');
   // Flat granite stringcourses, tall pilasters, and masonry quoins.
   // Continuous relief courses are built once across each wing, below.
   for(const y of [1.2,2.12,3.04,3.96])box(a-.2,a+.22,d-.20,d+.04,y,y+.17,stone,null,shade);
   // Second-story engaged pilaster; the restored Ionic capitals are on the third story.
   box(a-.20,a+.20,d-.19,d+.02,6.05,10.52,0xbbaa97,null,shade);
   column(a,d-.015,11.33,15.8,.22);
   // Bronze railing set out from the third-floor window sill.
   for(const y of [11.42,12.08])box(u-.66,u+.66,d-.24,d-.20,y,y+.041,0x7e745e,null,0x4e4b42);
   for(let k=0;k<8;k++){const x=u-.58+k*.165;fac(x-.017,x+.017,11.45,12.1,d-.25,0x746958)}

   // Uplight mounted just below the stonework, warm but not oversaturated.
   if(idx%2===0){
     box(a-.24,a+.24,d-.53,d-.26,.18,.37,0x686365,null,0x4c4442,0xffdea0);
     glow(...pt(a,.46,d-.48),0xffd19a,1.5);
   }
 }
 function wing(a,b,d,n){
   const h=16.72,back=14.5,step=(b-a)/n;
   // A solid elevated footprint, roof and rear wall. The front is the
   // window/brick construction above (no image rectangle across openings).
   for(const u of [a,b])quad(pt(u,-.28,d),pt(u,-.28,back),pt(u,h,back),pt(u,h,d),0x9a6550,'maruBrick');
   fac(a,b,-.28,h,back,0x9e8271,'maruBrick');
   flat(a,b,d,back,h,0x464754);
   const ridge=(d+back)*.5;
   quad(pt(a,h,d-.25),pt(b,h,d-.25),pt(b,21.3,ridge),pt(a,21.3,ridge),roof,'maruSlate');
   quad(pt(a,21.3,ridge),pt(b,21.3,ridge),pt(b,h,back+.3),pt(a,h,back+.3),0xbbc5ce,'maruSlate');
   for(const u of [a,b])quad(pt(u,h,d-.25),pt(u,21.3,ridge),pt(u,h,back+.3),pt(u,h,back+.3),0x9e725b,'maruBrick');
   for(let i=0;i<n;i++)bay(a+(i+.5)*step,step,d,h,i+Math.floor(a));
   for(const y of [.38,5.07,5.57,10.61,11.02,15.92])ledge(a,b,y,d,d+.42,y===15.92?.35:.12,stone);
   ledge(a,b,h-.4,d,d+.6,.43);
   for(let i=1;i<n;i+=3){const x=a+i*step,dd=d+2.3;
     box(x-.85,x+.85,dd,dd+1.5,h+.5,h+2.2,0xd0bc9d,null,shade,0x566071);
     glazed(x,h+.72,h+1.95,.47,dd,true,false);
     quad(pt(x-1.12,h+2.13,dd-.15),pt(x+1.12,h+2.13,dd-.15),pt(x,h+3.03,dd-.15),pt(x,h+3.03,dd-.15),0x536179,'maruSlate');
   }
 }
 function gable(u,w,d){
   // The projecting cut-gable pavilion between the hotel galleries.
   wing(u-w,u+w,d,3);
   const l=u-w,r=u+w,h=16.7,H=23.5;
   quad(pt(l,h,d),pt(r,h,d),pt(u,H,d),pt(u,H,d),0xffffff,'maruBrick');
   for(const s of [-1,1]){
     const a=u+s*w;quad(pt(a,h,d-.31),pt(u,H+.26,d-.31),pt(u,H-.2,d-.31),pt(a,h-.45,d-.31),faceStone);
     for(let k=0;k<7;k++){const y=1+k*2.1;box(a-.24,a+.24,d-.21,d+.06,y,y+.22,faceStone)}
   }
   glazed(u,17.1,20.27,.68,d,true,true);ledge(l,r,16.65,d,d+.55,.34);
   const ridge=[u,23.54,d+7.5];
   for(const s of [-1,1])quad(pt(u+s*w,16.8,d),pt(u,23.54,d),pt(...[ridge[0],ridge[1],ridge[2]]),pt(u+s*w,16.8,d+14),0xffffff,'maruSlate');
 }
 function dome(u){
   const sides=8,c=0,rad=15.3,at=(j,r,h)=>pt(u+r*cos((j+.5)*PI/4),h,c+r*sin((j+.5)*PI/4));
   // Eight-faced masonry drum, with five visible sides from the plaza.
   for(let j=0;j<sides;j++){
     const A=at(j,rad,0),B=at(j+1,rad,0),L=rad*2*sin(PI/8),mid=[(A[0]+B[0])/2,(A[2]+B[2])/2],nx=(mid[0]-(6109-.258*u)),nz=mid[1]-(-2415+.966*u),len=Math.hypot(nx,nz);
     // Generate this face in the same builder's coordinate frame using an
     // affine mapping from its horizontal chord; all windows have side returns.
     const q=(x,h,e=0)=>[mid[0]+(B[0]-A[0])*x/L+nx/len*e,base+h,mid[1]+(B[2]-A[2])*x/L+nz/len*e];
     const face=(a,b,y,Y,e,col,tex)=>quad(q(a,y,e),q(b,y,e),q(b,Y,e),q(a,Y,e),col,tex);
     const slab=(a,b,h,e,E,col)=>quad(q(a,h,e),q(b,h,e),q(b,h,E),q(a,h,E),col);
     for(let i=0;i<3;i++){
       const x=(i-1)*L/3,w=L/3,r=1.08;
       for(const [y,H] of [[0,1],[5,6.3],[10.4,11.5],[15.35,17.35]])face(x-w/2,x+w/2,y,H,0,0xffffff,'maruBrick');
       for(const [y,H]of [[1,5],[6.3,10.4],[11.5,15.35]]){
         face(x-w/2,x-r-.16,y,H,0,0xffffff,'maruBrick');face(x+r+.16,x+w/2,y,H,0,0xffffff,'maruBrick');
         const lit=(j+i+Math.floor(y))%4!==0, spring=H-r;
         face(x-r,x+r,y,spring,-.33,lit?0xffffff:0x303846,lit?'maruWindow':null);
         face(x-.045,x+.045,y,spring,-.12,0x443936);
         for(const s of [-1,1]){
           const a=x+s*r;
           quad(q(a,y,0),q(a,y,-.33),q(a,spring,-.33),q(a,spring,0),shade);
           face(a-.095,a+.095,y,spring,.12,stone);
         }
         for(let k=0;k<10;k++){
           const p=(i,r,e)=>q(x+r*cos(i*PI/10),spring+r*sin(i*PI/10),e);
           quad(p(k,r,-.33),p(k+1,r,-.33),q(x,spring,-.33),q(x,spring,-.33),lit?0xc4a87e:0x303846);
           quad(p(k,r,.12),p(k+1,r,.12),p(k+1,r+.16,.12),p(k,r+.16,.12),stone);
           quad(p(k,r+.16,0),p(k+1,r+.16,0),q(x+(r+.16)*cos((k+1)*PI/10),H+.15,0),q(x+(r+.16)*cos(k*PI/10),H+.15,0),0xffffff,'maruBrick');
         }
         face(x-r-.18,x+r+.18,y-.15,y,.24,stone);slab(x-r-.18,x+r+.18,y,0,.24,stone);
       }
       const a=x-w/2;
       face(a-.19,a+.19,0,16.7,.22,0xe5c9a8);
       for(let k=0;k<10;k++)face(a-.31,a+.31,.6+k*1.52,.78+k*1.52,.26,faceStone);
     }
     for(const h of [.42,5.4,10.8,15.65,16.85,17.29]){
       face(-L/2-.1,L/2+.1,h,h+.18,.38,stone);slab(-L/2-.1,L/2+.1,h+.18,0,.38,0xc1aa99)
     }
     if(j>=4)for(const x of [-L/3,0,L/3]){
       const a=q(x,.6,.52);glow(...a,0xffd19b,1.9);
     }
   }
   // Rounded profile with restrained blue-grey and green copper seams.
   const rings=[[17.45,15.45],[18.07,15.3],[18.51,14.8],[20.2,14.52],[22.43,14.03],[24.61,12.91],[26.72,11.36],[28.55,9.2],[30,6.5],[30.8,3.25],[31.25,2.25]];
   const N=32,p=(i,r,h)=>pt(u+r*cos((i+2)*2*PI/N),h,c+r*sin((i+2)*2*PI/N));
   for(let i=0;i<N;i++)for(let j=1;j<rings.length;j++){
     const [h,r]=rings[j-1],[H,R]=rings[j];
     const tint=[0xc4c7d3,0xd2d4dd,0xf7eddb,0xe5d7c9,0xc9c5c4,0xb4bdc9,0xa3b0bf,0xa8b4c1][Math.floor(i/4)];
     quad(p(i,r,h),p(i+1,r,h),p(i+1,R,H),p(i,R,H),j<3?stone:tint,j<3?null:'maruSlate');
     if(i%4===0&&j>2)quad(p(i-.025,r+.055,h),p(i+.12,r+.055,h),p(i+.12,R+.055,H),p(i-.025,R+.055,H),0xa6b6b6);
   }
   // Copper lip at the eaves with a muted warm up-light on the drum, and
   // a seam in the lower roof following the dome's true curvature.
   for(let i=0;i<N;i++){
      quad(p(i,15.44,17.55),p(i+1,15.44,17.55),p(i+1,15.36,17.85),p(i,15.36,17.85),i%4?0xc4af98:0xf0cea1);
      if(i%4===0&&i>=16)glow(...p(i,15.56,17.7),0xffd6a0,.97);
   }
   // Lantern columns, small metal roof and tapered finial.
   for(let i=0;i<16;i++){
     for(const [y,H,r,R,col] of [[30.9,31.34,2.8,2.6,stone],[31.34,33.42,2.1,2.1,0xdcc49d],[33.42,33.75,2.56,2.56,stone],[33.75,34.55,2.55,.55,0x52616d],[34.55,35.2,.55,.18,0x99a3ab],[35.2,37.7,.08,.025,0xb7aaaa]]){
       const P=(k,r,h)=>pt(u+r*cos(k*PI/8),h,c+r*sin(k*PI/8));
       quad(P(i,r,y),P(i+1,r,y),P(i+1,R,H),P(i,R,H),col)
       if(y===31.34&&i%2===0)quad(P(i+.12,r+.018,y+.2),P(i+.88,r+.018,y+.2),P(i+.88,R+.018,H-.22),P(i+.12,R+.018,H-.22),0x5c6877)
     }
   }
   // Front entrance canopy and four actual support columns.
   box(u-7.6,u+7.6,-18.2,-13.8,4.7,4.96,0x57616a,null,0x353e4c,0x55575c);
   for(const x of [-6.4,-2.1,2.1,6.4])column(u+x,-17.4,.03,4.7,.16);
   for(const x of [-5,0,5])glow(...pt(u+x,4.58,-17.5),0xffdfb5,1.7);
 }
 // Gallery widths are fitted to the mapped footprint and station forecourt.
 for(const s of [-1,1]){
   const wingRange=(a,b,d,n)=>wing(Math.min(s*a,s*b),Math.max(s*a,s*b),d,n);
   wingRange(7,30,-9.5,6);gable(s*35,5.0,-12.5);wingRange(40,59,-7.5,5);
   gable(s*64,5,-10.2);wingRange(69,89,-9,5);dome(s*104);wingRange(118,133,-7.5,4);
 }
 // North return, exposed as the taxi turns past the forecourt. Keep the
 // far wing's envelope. The corner projects into the paving, clear of traffic.
 {
   const end=(z,y,t)=>pt(-133-t,y,z);
   const wall=(a,b,h,H,t,c,tex)=>quad(end(a,h,t),end(b,h,t),end(b,H,t),end(a,H,t),c,tex);
   wall(-7.5,14.5,0,16.72,.025,0xfce0ce,'maruBrick');
   for(const y of [.4,5.44,10.72,15.95,16.4])wall(-7.5,14.5,y,y+.25,.17,faceStone);
   for(let i=0;i<5;i++){
     const z=-3.35+i*3.81;
     for(const [y,h] of [[.58,4.64],[6.39,10.05],[11.71,15.42]]){
       const lit=(i+Math.floor(y))%3!==0;
       wall(z-1,z+1,y-.15,h+.2,.10,stone);
       wall(z-.82,z+.82,y,h,.13,0x352e30);
       wall(z-.73,z+.73,y+.08,h-.13,.15,lit?0xdccab9:0x424f62,lit?'maruWindow':null);
       wall(z-.044,z+.044,y,h,.19,0x443a36);
       wall(z-.84,z+.84,h-1.03,h-.94,.19,0x443a36);
     }
     wall(z+1.73,z+2.06,.31,16.12,.20,stone);
   }
   // Octagonal lookout with a slate cap, seams, oculi and a brass finial.
   const ring=(k,h,r)=>pt(-132.94+r*cos((k+.5)*PI/4),h,-7.34+r*sin((k+.5)*PI/4));
   const sections=[[.06,2.59],[5.4,2.59],[5.61,2.71],[16.39,2.56],[16.75,2.72],
     [19.72,2.61],[19.99,2.91],[22.92,.81],[23.51,.38],[23.73,.11],[25.01,.046]];
   const colors=[0x998d82,faceStone,0xffeddc,faceStone,0xe9d6c7,stone,0xffffff,0x85939a,0xe3b77e,0xeed3ad];
   for(let i=0;i<8;i++){
     for(let j=i<2?4:0;j<colors.length;j++){
       const [y,r]=sections[j],[h,R]=sections[j+1];
       quad(ring(i,y,r),ring(i+1,y,r),ring(i+1,h,R),ring(i,h,R),colors[j],j===2||j===4?'maruBrick':j===6?'maruSlate':null);
     }
     quad(ring(i-.04,19.99,2.93),ring(i+.04,19.99,2.93),ring(i+.08,22.96,.83),ring(i-.08,22.96,.83),0x8fa4ac);
     if(i<2||i>6)continue;
     quad(ring(i-.08,5.6,2.74),ring(i+.08,5.6,2.74),ring(i+.08,19.78,2.72),ring(i-.08,19.78,2.72),faceStone);
     // Recessed doors and tall pairs of narrow lights in the corner.
     const panel=(a,b,y,h,l,c,tex)=>{
       const p=(t,y)=>{const A=ring(i,y,l),B=ring(i+1,y,l);return [A[0]+(B[0]-A[0])*t,A[1],A[2]+(B[2]-A[2])*t]};
       quad(p(a,y),p(b,y),p(b,h),p(a,h),c,tex);
     };
     panel(.10,.90,.08,4.03,2.65,0x2d3744);
     panel(.17,.83,.44,3.62,2.68,0x56616b);
     panel(.47,.53,.14,3.73,2.71,0x282632);
     panel(.15,.85,3.18,3.32,2.72,0xd9bc83);
     for(const y of [6.48,11.63]){
       panel(.16,.84,y-.17,y+3.40,2.71,faceStone);
       panel(.25,.75,y,y+3.22,2.73,0x3b3d49);
       const on=i%2===0;
       panel(.31,.69,y+.09,y+3.1,2.75,on?0xd4b99a:0x57647b,on?'maruWindow':null);
       panel(.22,.78,y+2.19,y+2.29,2.77,0x4c3f37);
       panel(.12,.88,y-.24,y-.12,2.79,0xdfc7ae);
     }
     const t=(i+1)*PI/4;
     const eye=(k,r,l)=>{const u=r*cos(k*PI/4),h=18.23+r*sin(k*PI/4);return pt(-132.94+l*cos(t)-u*sin(t),h,-7.34+l*sin(t)+u*cos(t))};
     for(let k=0;k<8;k++){
       quad(eye(k,.55,2.56),eye(k+1,.55,2.56),eye(k+1,.76,2.56),eye(k,.76,2.56),k<4?0xffe7bf:stone);
       if(k<4)quad(eye(k,.56,2.53),eye(k+1,.56,2.53),eye(-k-1,.56,2.53),eye(-k,.56,2.53),0x24324a);
     }
   }
   // Thin metal fascia with a warmer soffit above the north-side doors.
   box(-136.82,-119,-11.66,-7.46,4.42,4.79,0x364957,null,0x384958,0x49606b);
   box(-136.82,-133,-7.5,11.65,4.42,4.79,0x364957,null,0x384958,0x49606b);
   flat(-136.82,-119,-11.66,-7.46,4.42,0x8c8075);
   flat(-136.82,-133,-7.46,11.65,4.42,0x786f66);
   fac(-136.82,-119,4.36,4.45,-11.67,0xa39076);
   fac(-136.82,-119,4.26,4.36,-11.66,0x192734);
   wall(-11.66,11.65,4.36,4.45,3.83,0xa39076);
   for(const [x,z] of [[-135.9,-10.7],[-135.9,-1],[-135.9,9.3],[-127.3,-10.7],[-119.6,-10.7]])
     box(x-.17,x+.17,z-.17,z+.17,0,4.42,0xaca69c,null,0x736e6a);
 }
 // Imperial entrance: central pavilion, arched pediment and carriage porch.
 wing(-7,7,-12.5,3);
 const d=-12.9;
 // The elevated central roof reaches about 28m (restored elevation).
 // Sloped slate surfaces and the two flanking spires mark the axial entry.
 for(const sign of [-1,1]){
   if(sign===1)quad(pt(-7.2,16.8,-12.4),pt(7.2,16.8,-12.4),pt(2.7,24.55,-6.9),pt(-2.7,24.55,-6.9),0xffffff,'maruSlate');
   quad(pt(sign*7.2,16.8,12.1),pt(sign*2.7,24.55,7.3),pt(sign*2.7,24.55,-6.9),pt(sign*7.2,16.8,-12.4),0xffffff,'maruSlate');
 }
 quad(pt(-2.7,24.55,-6.9),pt(2.7,24.55,-6.9),pt(2.7,24.55,7.3),pt(-2.7,24.55,7.3),0x647180,'maruSlate');
 quad(pt(-7.2,16.8,12.1),pt(7.2,16.8,12.1),pt(2.7,24.55,7.3),pt(-2.7,24.55,7.3),0xffffff,'maruSlate');
 for(const x of [-5.25,5.25]){
   box(x-.61,x+.61,-13.04,-11.8,16.75,21.7,0xc0a68b,null,shade,0x536170);
   glazed(x,17.1,19.9,.39,-13.04,false,true);
   ledge(x-.68,x+.68,21.49,-13.1,-11.72,.22);
   for(let j=0;j<8;j++){
     const P=(k,r,h)=>pt(x+r*cos(k*PI/4),h,-12.42+r*sin(k*PI/4));
     for(const [h,H,r,R] of [[21.8,23.13,.83,.48],[23.13,25.1,.48,.12],[25.1,28,.07,.022]])quad(P(j,r,h),P(j+1,r,h),P(j+1,R,H),P(j,R,H),0x83909a);
   }
 }

 for(const s of [-1,1])column(s*5.3,d,5.85,15.95,.51);
 for(const y of [5.31,10.8,15.98,16.65])ledge(-7.2,7.2,y,d,d+.7,.44);
 for(let i=0;i<20;i++){
   const a=i*PI/20,b=(i+1)*PI/20,P=(t,r,e)=>pt(r*cos(t),17.05+r*sin(t),e);
   quad(P(a,0,d),P(a,4.15,d),P(b,4.15,d),P(b,0,d),0xffffff,'maruBrick');
   quad(P(a,4.15,d-.17),P(b,4.15,d-.17),P(b,4.48,d-.17),P(a,4.48,d-.17),stone);
 }
 for(let i=0;i<32;i++){
   const P=(k,r,e)=>pt(r*cos(k*PI/16),18.3+r*sin(k*PI/16),e);
   quad(P(i,0,d-.08),P(i,.92,d-.08),P(i+1,.92,d-.08),P(i+1,0,d-.08),0xd1b890);
   quad(P(i,.91,d-.13),P(i+1,.91,d-.13),P(i+1,1.18,d-.13),P(i,1.18,d-.13),stone);
 }
 fac(-.035,.035,18.3,19.03,d-.19,0x463939);fac(-.5,0,18.27,18.34,d-.19,0x463939);
 for(const s of [-1,1])box(s*5-.06,s*5+.06,-10.8,-10.68,21,24.1,0xbca78d);
 for(const [h,H,w,col] of [[4.6,4.81,4.9,stone],[4.81,5.06,5.13,0x52555d],[5.06,5.3,5.0,0x646d76]])box(-w,w,-19.5,-12.4,h,H,col);
 for(const x of [-3.7,3.7])for(const z of [-18.8,-14.1])column(x,z,0,4.61,.41);
 for(const x of [-2.4,0,2.4])glow(...pt(x,4.45,-18.75),0xffe1b5,1.45);
 // Granite plinth & broad, shallow steps (where the station meets the plaza).
 for(const u of [-104,0,104]){
   const w=u===0?5.2:8.2,d=u===0?-19.85:-18.36;
   for(let j=0;j<3;j++)box(u-w,u+w,d-j*.32,d+.7,.04,.12+.11*(2-j),0xa9a19b,null,0x756d6b,0xc7bbab);
 }
 // A single conservative building envelope for pedestrian/traffic clearance.
 addPoly([[-133,-8],[-119,-8],[-119,-15],[-89,-15],[-89,-9],[-7,-9],[-7,-13],[7,-13],[7,-9],[89,-9],[89,-15],[119,-15],[119,-8],[133,-8],[133,15],[-133,15]].map(([u,d])=>{const p=pt(u,0,d);return [p[0],p[2]]}),base+17);
}
