// Hibiya-dori, west curb. u runs north from the Daimon-dori junction,
// d runs west into the temple. The two surveyed masses give the extents;
// roof profiles, enclosure lengths and vegetation are approximations.
// Ordinary appearance before temporary scaffolding: zojoji.or.jp/treasure/
const sx=.155,sz=Math.sqrt(1-sx*sx)
const site=(u,d)=>[4679.3+sx*u-sz*d,262.1-sz*u-sx*d]
export function zojoLot(id,row){
 return id===129&&row[4]===46516&&row[5]===2856||id===126&&row[4]===46508&&row[5]===2188
}
export function zojoClear(x,z){
 if(x<4520||x>4695||z<165||z>330)return false
 x-=4679.3;z-=262.1
 const u=sx*x-sz*z,d=-sz*x-sx*z
 return d>3.3&&d<151&&u> -57&&u<63
}
export function zojoFront({quad,glow,texture,ground},addPoly,plantTree){
 const base=4.68,red=0xb83a24,shadow=0x682322,wood=0x482427,slate=0x384051,cream=0xe2ceac
 const p=(x,y,d)=>{const [X,Z]=site(x,d);return [X,base+y,Z]}
 const line=(a,b,y,Y,d,c,id)=>quad(p(a,y,d),p(b,y,d),p(b,Y,d),p(a,Y,d),c,id)
 const side=(x,d,D,y,Y,c)=>quad(p(x,y,d),p(x,y,D),p(x,Y,D),p(x,Y,d),c)
 const solid=(a,b,d,D,h)=>addPoly([site(a,d),site(b,d),site(b,D),site(a,D)],base+h)
 function box(a,b,y,Y,d,D,c,k=shadow){
  line(a,b,y,Y,d,c);line(b,a,y,Y,D,k)
  side(a,d,D,y,Y,k);side(b,D,d,y,Y,k)
  quad(p(a,Y,d),p(b,Y,d),p(b,Y,D),p(a,Y,D),k)
 }
 // Hipped tile slopes with slightly lifted corner tiles, layered fascia
 // and a shorter ridge. Reuse the district's existing slate and rafter art.
 function roof(x,d,y,w,l,h){
  const r=w-l*.72
  for(const s of [-1,1]){
   const q=(a,b,t)=>p(x+a,y+b,d+s*t)
   const point=(u,v)=>q(u*(w+(r-w)*v),v*h+(1-v)*.47*u**6,l*(1-v))
   for(let j=0;j<8;j++){
    const a=j/4-1,b=a+.25,A=point(a,0),B=point(b,0)
    const lower=([x,y,z],h)=>[x,y-h,z]
    quad(A,B,point(b,1),point(a,1),0xb8c0ca,'kabuRoof',[[j/8,1],[(j+1)/8,1],[(j+1)/8,0],[j/8,0]])
    quad(lower(A,.27),lower(B,.27),B,A,slate)
    quad(lower(A,.39),lower(B,.39),lower(B,.27),lower(A,.27),0x9d6242)
    quad(lower(A,.39),lower(B,.39),q(b*w,-.57,l-2.2),q(a*w,-.57,l-2.2),wood)
   }
   quad(p(x+s*w,y+.47,d-l),p(x+s*w,y+.47,d+l),p(x+s*r,y+h,d+.03),p(x+s*r,y+h,d-.03),0x9198a4,'kabuRoof')
   side(x+s*w,d-l,d+l,y+.12,y+.47,slate)
  }
  box(x-r-.41,x+r+.41,y+h-.15,y+h+.26,d-.27,d+.27,slate,0x576172)
 }
 texture('zojoTiles',512,144,(g,w,h)=>{
  const f=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
  const grad=g.createLinearGradient(0,0,0,h)
  for(const [t,c] of [[0,'#3b292a'],[.18,'#a7957d'],[.57,'#d5bc91'],[1,'#6a554e']])grad.addColorStop(t,c)
  f(0,0,w,h,grad)
  for(let j=0;j<3;j++){
   const b=42+7*j
   for(let i=-1;i<14;i++){
    const x=b*i-13*(j%2),y=91+j*18
    f(x,y,b,18,'#352e32');f(x+1,y+1,b-2,16,['#585055','#6d605c','#665758','#74675f'][(i+j+5)%4])
   }
  }
  for(let j=0;j<4;j++){
   const x=j*128;f(x,0,5,91,'#735142');f(x+5,0,1,91,'#ffdaa4')
   for(let i=0;i<14;i++)f(x+i*9,2,6,6,'#42292a')
  }
 })
 function wall(a,b){
  const n=Math.ceil((b-a)/8)
  for(let j=0;j<n;j++){
   const l=a+j*(b-a)/n,r=a+(j+1)*(b-a)/n
   line(l,r,-.18,2.18,10.5,0xffffff,'zojoTiles')
   line(r,l,-.18,2.18,11.14,0x9c896e)
   line(l,r,2.11,2.24,10,slate)
   for(const d of [10,11.64])quad(p(l,2.24,d),p(r,2.24,d),p(r,2.72,10.82),p(l,2.72,10.82),0xffffff,'kabuRoof')
   line(l,r,2.66,2.81,10.77,slate)
   box(l-.13,l+.13,-.24,2.21,10.35,10.53,0xa99883,0x887966)
  }
  for(const u of [a,b])side(u,10.5,11.14,-.2,2.23,0x9e8a71)
  solid(a,b,10.42,11.14,2.8)
 }
 wall(-46,-36);wall(-29,-13.5);wall(11.6,56)
 function post(x,d,w,h,c){
  box(x-w,x+w,-.32,.46,d-w,d+w,0x716665,0x574e50)
  box(x-w*.75,x+w*.75,.46,h,d-w*.75,d+w*.75,c,c===red?shadow:wood)
  solid(x-w,x+w,d-w,d+w,h)
 }
 // Five bays, three open central passages and two recessed side galleries.
 const cx=-.94
 for(const s of [-1,1]){
  const x=cx+s*10
  box(x-2.46,x+2.46,.03,6,14,24,shadow,wood);solid(x-2.46,x+2.46,14,24,6)
  for(let j=-5;j<=5;j++)line(x+j*.39-.09,x+j*.39+.09,.26,5.86,13.95,red)
  const u=cx+s*20
  box(u-6.9,u+6.9,-.28,5.7,17.1,24,shadow,wood);solid(u-6.9,u+6.9,17.1,24,6)
  for(let n=-2;n<=2;n++)line(u+2.62*n-.14,u+2.62*n+.14,0,5.9,17.06,red)
  roof(u,20.5,6.3,7.5,4.74,2.94)
 }
 for(const d of [13,24.8]){
  for(let j=0;j<6;j++){
   const x=cx+(j-2.5)*5
   post(x,d,.61,7,red)
   for(let k=0;k<3;k++){
    const w=.76+k*.4
    box(x-w,x+w,5.51+k*.44,5.84+k*.44,d-.62-k*.24,d+.62+k*.24,k===1?cream:red)
   }
  }
  for(const y of [5.23,6.44])box(cx-14,cx+14,y,y+.39,d-.56,d+.56,red)
 }
 for(let j=0;j<5;j++){
  const a=cx+j*5-12.5
  line(a,a+5,6.76,7.65,10.94,0xffffff,'kabuRafters')
  line(a,a+5,12.98,13.87,11,0xffffff,'kabuRafters')
 }
 roof(cx,19,7.84,15,8.74,2.43)
 box(cx-12.45,cx+12.45,8.47,14.15,12.85,25.15,0x591c1b,shadow)
 for(let j=-2;j<=2;j++){
  const x=cx+j*5
  line(x-2.24,x+2.24,9.35,13.05,12.8,0x392226)
  for(let k=-6;k<=6;k++)line(x+k*.332-.075,x+k*.332+.075,9.36,13.06,12.72,red)
  box(x-2.65,x-2.23,8.85,13.5,12.35,12.93,red)
  glow(...p(x,5.07,12.55),0xffbe74,1.1)
 }
 for(const y of [9.45,10.03,10.68,12.96])box(cx-13.7,cx+13.7,y,y+.16,11.4,11.68,red)
 for(let j=-21;j<=21;j++)line(cx+j*.635-.08,cx+j*.635+.08,9.12,10.8,11.34,red)
 roof(cx,19,14.1,15.2,8.83,4.93)
 // Dark secondary entrance on the south side, bell pavilion to the north.
 for(const x of [-35.46,-29.56])post(x,11.75,.45,5.4,wood)
 box(-36.5,-28.5,4.75,5.34,10.47,13.03,wood)
 roof(-32.5,11.75,5.66,4.57,3.27,2.08)
 for(const x of [38.3,42.64])for(const d of [20,26,32])post(x,d,.44,6.11,red)
 for(const y of [4.91,5.75])box(37.75,43.19,y,y+.39,19.47,32.54,red)
 for(const d of [21.6,30.5])roof(40.47,d,6.35,3.37,4.45,2.97)
 for(let j=0;j<10;j++){
  const b=(i,r,h)=>p(40.47+Math.cos(i*.2*Math.PI)*r,h,22.6+Math.sin(i*.2*Math.PI)*r)
  quad(b(j,.92,1.68),b(j+1,.92,1.68),b(j+1,.7,4.97),b(j,.7,4.97),j<5?0x5a6251:0x434d42)
 }
 for(const [u,d,h] of [[-57,14,11],[-45,19,13],[-40,14,8],[-25,34,11],[26,14,8],[29,27,11],[32,16,12],[34,39,13],[46,17,9],[48,26,10],[52,15,8],[52,40,12],[47,60,14],[30,69,10],[-33,66,13],[-15,48,8],[14,54,9]])
  plantTree(...site(u,d),h)
}
