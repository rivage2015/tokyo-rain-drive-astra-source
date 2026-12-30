// Marunouchi north gate. Coordinates are metres along/across the outbound
// road, relative to node 1298. The service road diagonals are graph links,
// not curb tangents. Use a single continuous marking plan for both views.
export const northLinks = new Set([5207,5206,9965,2865,1205,1206,1207,8477,8478,8479,8480,8486,6336,9774,9775,9776,9777])
const c=.96314,s=.269
export const northWorld=(u,v)=>[6025.9+c*u-s*v,-2591.5+s*u+c*v]
const N=1024,S=8
let plate
export function northMask(){
 if(plate)return plate
 const data=plate=new Uint8Array(N*N)
 // Bake antialiased strokes once. No scene pass or per-frame vector work.
 function line(a,b,r=.16){
  const x0=(a[0]+18)*S-.5,y0=(a[1]+18)*S-.5,x1=(b[0]+18)*S-.5,y1=(b[1]+18)*S-.5
  const x=x1-x0,y=y1-y0,len=x*x+y*y,rad=r*S*.5+.5
  const l=Math.max(0,Math.ceil(Math.min(x0,x1)-rad)),h=Math.min(N-1,Math.floor(Math.max(x0,x1)+rad))
  const lo=Math.max(0,Math.ceil(Math.min(y0,y1)-rad)),hi=Math.min(N-1,Math.floor(Math.max(y0,y1)+rad))
  for(let j=lo;j<=hi;j++)for(let i=l;i<=h;i++){
   const u=i-x0,v=j-y0,t=Math.max(0,Math.min(1,(u*x+v*y)/len))
   const dx=u-x*t,dy=v-y*t,k=i+N*j
   data[k]=Math.max(data[k],Math.min(255,Math.round(255*(rad-Math.sqrt(dx*dx+dy*dy)))))
  }
 }
 function chain(p,w){for(let i=1;i<p.length;i++)line(p[i-1],p[i],w)}
 function dash(p,d,g,w=.16){
  let phase=0
  for(let j=1;j<p.length;j++){
   const [u,v]=p[j-1],dx=p[j][0]-u,dy=p[j][1]-v,len=Math.hypot(dx,dy)
   const at=l=>[u+dx*l/len,v+dy*l/len]
   for(let a=0;a<len;){
    const draw=phase<d,step=Math.min(len-a,(draw?d:d+g)-phase)
    if(draw)line(at(a),at(a+step),w)
    a+=step;phase+=step
    if(phase>=d+g-1e-7)phase=0
   }
  }
 }
 function arrow(u,v,ang,turn=0,straight=true){
  const p=(a,b)=>[u+a*Math.cos(ang)-b*Math.sin(ang),v+a*Math.sin(ang)+b*Math.cos(ang)]
  const head=(x,y,a,b)=>{
   for(let k=-2;k<=2;k++)line(p(x,y),p(x-.92*a-.17*k*b,y-.92*b+.17*k*a),.155)
  }
  line(p(-2.1,0),p(.15,0),.21)
  if(straight){line(p(0,0),p(1.96,0),.21);head(2.1,0,1,0)}
  if(turn){
   chain([p(-.32,0),p(.22,.06*turn),p(.49,.25*turn),p(.56,.45*turn),p(.56,.95*turn)],.2)
   head(.56,1.09*turn,0,turn)
  }
 }
 // Daimyo-koji. A dashed merge into the right-turn pocket becomes a
 // continuous line upstream of the arrows. Keep the pedestrian band clear.
 const north=(v,o=0)=>[(v<29.12?.0192*v:.56+.0089*(v-29.12))+o,v]
 for(const o of [-5,0,5])chain([north(107.82,o),north(29.12,o),north(16.48,o)])
 dash([north(102,-2.68),north(39,-2.68)],4.2,5.1)
 chain([north(39,-2.68),north(29,-2.68),north(16.48,-2.68)])
 for(const v of [22.4,35]){
  arrow(...north(v,-3.84),-Math.PI/2,-1)
  arrow(...north(v,-1.36),-Math.PI/2,1,false)
 }
 line(north(15.88,-4.91),north(15.88,-.16),.44)
 for(const sign of [-1,1]){
  for(let k=-5;k<=5;k++)line(north(sign*12.28,k*.92),north(sign*14.77,k*.92),.45)
 }
 line([.24,-15.88],[4.93,-15.88],.44)
 for(const o of [-5,0,5])line([o,-16.4],[o,-17.65])
 // Two short broken guide lines, with a break before each crossing.
 dash([[-4.78,11.2],[-5,-10.75]],1.02,1.85)
 dash([[-.12,11.2],[-.12,6.4],[.58,2.8],[2.05,.14],[4.6,-.34],[7.7,.98],[10.36,2.46]],.95,1.48,.19)
 for(let k=-3;k<=3;k++)line([-12.18-k*.39,-6+k*.785],[-10.01-k*.39,-4.92+k*.785],.45)
 line([-14.09,-7.33],[-12.97,-9.58],.44)
 // East exit: one crossing, then two through lanes and a separate pocket
 // to the rotary. The next stop bar is not followed by another zebra.
 const angle=.516,cs=Math.cos(angle),sn=Math.sin(angle)
 const east=(u,v)=>[16.18+cs*u-sn*v,9.22+sn*u+cs*v]
 for(let k=-11;k<=10;k++)line(east(-1.15,k*.935),east(1.36,k*.935),.45)
 line(east(2.8,.32),east(2.21,9.68),.44)
 const paths=[
  [east(2.02,-10.44),[25,1.33],[33,1.49],[45,1.65],[52,.92],[64,-.53],[72,-1.57],[78,-1.55],[85,-1.6],[89,-1.96],[93,-3.16],[96.5,-5.1],[100.35,-9.28]],
  [east(2.02,-6.66),[24.85,5.64],[28,5.91],[38,5.92],[47,5.87],[56,5.49],[68,4.33],[79,3.22],[85,2.69],[90.5,1.72],[94.73,-.2],[98.77,-3.19],[102.72,-6.89]],
  [east(2.02,-3.25),[24,8.88],[28.5,9.18],[38,9.2],[47,9.14],[56,9.06],[65,9.82],[70,11.6],[73.2,15.55],[74.25,20.54]],
  [east(2.91,.05),[23.5,12.22],[29,12.52],[46.9,12.55]]
 ]
 for(const [i,p] of paths.entries()){
  if(!i){chain(p);continue}
  if(i===3){chain(p,.2);continue}
  dash(p.slice(0,3),1.96,2.35)
  chain(p.slice(2,5))
  dash(p.slice(4),1.16,2.25)
 }
 for(const v of [4,7.54,10.85])arrow(39.75,v,0,v>10?1:0,v<10)
 line([46.58,1.89],[46.79,12.47],.46)
 // Westbound return lanes, chevron nose and curve beyond the entrance.
 chain([east(2.96,9.71),[19.7,21.73],[24.8,23.1],[32,23.42],[58,23.37],[67.2,22.54]])
 dash([[19.8,16.96],[25,17.64],[50,17.72],[65,17.78]],3.1,4.7)
 chain([[64,10.34],[69.7,11.82],[67.28,12.45],[64,10.34]])
 line([66.28,11.26],[66.16,11.51])
 line([67.58,11.62],[67.42,12.04])
 line([79.03,14.15],[76.17,21.7],.44)
 chain([[71.34,23.25],[71.34,32.32]])
 chain([[78.08,23.25],[78.08,32.32]])
 chain([[93.2,4.12],[96.28,2.78],[101.14,-.68],[105.13,-4.56]])
 for(let k=0;k<8;k++){
  const a=.93+k*.88
  line([88.97+a*.395,-2.95+a*.919],[91.21+a*.395,-3.91+a*.919],.45)
 }
 return data
}
export function northInk(x,z){
 const a=x-6025.9,b=z+2591.5,u=(a*c+b*s+18)*S-.5,v=(b*c-a*s+18)*S-.5
 if(u<0||v<0||u>=N-1||v>=N-1)return 0
 const i=u|0,j=v|0,k=i+N*j,dx=u-i,dy=v-j,t=plate||northMask()
 return ((t[k]*(1-dx)+t[k+1]*dx)*(1-dy)+(t[k+N]*(1-dx)+t[k+N+1]*dx)*dy)/255
}
