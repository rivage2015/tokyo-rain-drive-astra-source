// Marunouchi north gate. Coordinates are metres along/across the outbound
// road, relative to node 1298. The service road diagonals are graph links,
// not curb tangents. Use a single continuous marking plan for both views.
export const northLinks = new Set([5207,5206,9965,2865,1205,1206,1207,8477,8478,8479,8480,8486,6336,9774,9775,9776,9777])
const c=.96314,s=.269
export const northWorld=(u,v)=>[6025.9+c*u-s*v,-2591.5+s*u+c*v]
// Distance-weighted cubic tangents keep the stroke direction continuous
// through knots with unequal spacing. Breaks in a dash never reset the spline.
function smooth(p){
 const m=p.map((a,i)=>{
  const b=p[Math.max(0,i-1)],c=p[Math.min(i+1,p.length-1)]
  const len=Math.hypot(c[0]-b[0],c[1]-b[1])
  return [(c[0]-b[0])/len,(c[1]-b[1])/len]
 })
 const out=[p[0]]
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],len=Math.hypot(b[0]-a[0],b[1]-a[1])/3
  out.push(...bezier([a,a.map((x,j)=>x+m[i-1][j]*len),b.map((x,j)=>x-m[i][j]*len),b]).slice(1))
 }
 return out
}
function bezier(p){
 const out=[p[0]]
 for(let i=0;i+3<p.length;i+=3){
  const [a,b,c,d]=p.slice(i,i+4)
  const n=Math.max(24,Math.ceil(8*Math.hypot(d[0]-a[0],d[1]-a[1])))
  for(let j=1;j<=n;j++){
   const t=j/n,s=1-t
   out.push(j===n?d:a.map((x,k)=>s*s*s*x+3*t*s*s*b[k]+3*s*t*t*c[k]+t*t*t*d[k]))
  }
 }
 return out
}
// One cached mask per active layout and sampling density. Medium remains 1024².
const masks=new WeakMap(),fallback={}
export function northMask(plan,detail=!!plan){
 const key=plan||fallback
 let pair=masks.get(key)
 if(!pair){pair=[];masks.set(key,pair)}
 const S=detail&&plan?16:8
 if(pair[S])return pair[S]
 const N=128*S,data=new Uint8Array(N*N),intervals=plan?.intervals
 // Bake antialiased strokes once. No scene pass or per-frame vector work.
 function line(a,b,r=.16){
  const x0=(a[0]+18)*S-.5,y0=(a[1]+18)*S-.5,x1=(b[0]+18)*S-.5,y1=(b[1]+18)*S-.5
  const x=x1-x0,y=y1-y0,len=x*x+y*y,rad=r*S*.5+.5
  if(!len)return
  const l=Math.max(0,Math.ceil(Math.min(x0,x1)-rad)),h=Math.min(N-1,Math.floor(Math.max(x0,x1)+rad))
  const lo=Math.max(0,Math.ceil(Math.min(y0,y1)-rad)),hi=Math.min(N-1,Math.floor(Math.max(y0,y1)+rad))
  for(let j=lo;j<=hi;j++)for(let i=l;i<=h;i++){
   const u=i-x0,v=j-y0,t=Math.max(0,Math.min(1,(u*x+v*y)/len))
   const dx=u-x*t,dy=v-y*t,k=i+N*j
   data[k]=Math.max(data[k],Math.min(255,Math.round(255*(rad-Math.sqrt(dx*dx+dy*dy)))))
  }
 }
 function chain(p,w){for(let i=1;i<p.length;i++)line(p[i-1],p[i],w)}
 function dash(p,d,g,w=.16,phase=0){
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
 dash([north(102,-2.68),north(39,-2.68)],...(intervals?.approach??[4.2,5.1]))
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
 dash([[-4.78,11.2],[-5,-10.75]],...(intervals?.straight??[1.02,1.85]))
 if(plan)dash(bezier(plan.turn.cubic),...plan.turn.dash)
 else dash([[-.12,11.2],[-.12,6.4],[.58,2.8],[2.05,.14],[4.6,-.34],[7.7,.98],[10.36,2.46]],.95,1.48,.19)
 for(let k=-3;k<=3;k++)line([-12.18-k*.39,-6+k*.785],[-10.01-k*.39,-4.92+k*.785],.45)
 line([-14.09,-7.33],[-12.97,-9.58],.44)
 // East exit: one crossing, then the through lanes and a separate pocket
 // to the rotary. The next stop bar is not followed by another zebra.
 const angle=.516,cs=Math.cos(angle),sn=Math.sin(angle)
 const east=(u,v)=>[16.18+cs*u-sn*v,9.22+sn*u+cs*v]
 for(let k=-11;k<=10;k++)line(east(-1.15,k*.935),east(1.36,k*.935),.45)
 line(east(2.8,plan?1.08:.32),east(2.21,9.68),.44)
 const paths=plan?.outbound??[
  [east(2.02,-10.44),[25,1.33],[33,1.49],[45,1.65],[52,.92],[64,-.53],[72,-1.57],[78,-1.55],[85,-1.6],[89,-1.96],[93,-3.16],[96.5,-5.1],[100.35,-9.28]],
  [east(2.02,-6.66),[24.85,5.64],[28,5.91],[38,5.92],[47,5.87],[56,5.49],[68,4.33],[79,3.22],[85,2.69],[90.5,1.72],[94.73,-.2],[98.77,-3.19],[102.72,-6.89]],
  [east(2.02,-3.25),[24,8.88],[28.5,9.18],[38,9.2],[47,9.14],[56,9.06],[65,9.82],[70,11.6],[73.2,15.55],[74.25,20.54]],
  [east(2.91,.05),[23.5,12.22],[29,12.52],[46.9,12.55]]
 ]
 for(const [i,p] of paths.entries()){
  if(plan){
   const curve=smooth(p)
   if(!i||i===4){chain(curve,i===4?.2:.17);continue}
   const a=curve.indexOf(p[2]),b=curve.indexOf(p[4])
   dash(curve.slice(0,a+1),...(intervals?.merge??[1.96,2.35]),.17)
   chain(curve.slice(a,b+1),.17)
   // End at the pedestrian band. Restart beyond it, with a clear gap
   // before the first 10 m dash on the next straight.
   if(i<3){
    dash(curve.slice(b).filter(([u])=>u<(i===1?88.43:89.68)),...(intervals?.through??[1.32,1.95]),.18)
    const tail=curve.filter(([u])=>u>(i===1?92.58:94.0))
    const len=tail.slice(1).reduce((a,[u,v],k)=>a+Math.hypot(u-tail[k][0],v-tail[k][1]),0)
    const marks=plan.dash??[4.2,5.8],period=marks[0]+marks[1]
    dash(tail,...marks,.16,((plan.exitPhase-len)%period+period)%period)
   }else dash(curve.slice(b),...(intervals?.pocket??[1.16,2.25]),.17)
   continue
  }
  if(!i){chain(p);continue}
  if(i===3){chain(p,.2);continue}
  dash(p.slice(0,3),1.96,2.35)
  chain(p.slice(2,5))
  dash(p.slice(4),1.16,2.25)
 }
 if(plan){
  plan.outboundArrows.forEach((v,i)=>arrow(39.75,v,0,i===3?1:0,i!==3))
  line([46.61,1.90],[46.86,13.30],.46)
 }else{
 for(const v of [4,7.54,10.85])arrow(39.75,v,0,v>10?1:0,v<10)
 line([46.58,1.89],[46.79,12.47],.46)
 }
 // Westbound return lanes, chevron nose and curve beyond the entrance.
 chain(plan?smooth(plan.returnMargin):[east(2.96,9.71),[19.7,21.73],[24.8,23.1],[32,23.42],[58,23.37],[67.2,22.54]])
 if(plan){
   for(const path of plan.returnDividers){
     const curve=smooth(path)
     chain(curve.slice(0,curve.indexOf(path[2])+1))
     dash(curve.slice(curve.indexOf(path[2])),...(intervals?.return??[3.1,4.7]))
   }
   for(const v of [14.99,18.15,21.5])arrow(25.4,v,Math.PI+.056)
   chain(plan.wedge,.17)
   line([64.6,8.64],[64.26,9.50],.19)
   line([66.55,8.51],[65.88,10.05],.19)
 }else{
 dash([[19.8,16.96],[25,17.64],[50,17.72],[65,17.78]],3.1,4.7)
 chain([[64,10.34],[69.7,11.82],[67.28,12.45],[64,10.34]])
 line([66.28,11.26],[66.16,11.51])
 line([67.58,11.62],[67.42,12.04])
 }
 line([79.03,14.15],[76.17,21.7],.44)
 chain([[71.34,23.25],[71.34,32.32]])
 chain([[78.08,23.25],[78.08,32.32]])
 chain(plan?smooth(plan.medianMargin):[[93.2,4.12],[96.28,2.78],[101.14,-.68],[105.13,-4.56]])
 if(plan){
   const [x,y,X,Y,offset,count,spacing]=plan.crossing
   for(let k=0;k<count;k++){
     const a=offset+k*spacing
     line([x+a*.395,y+a*.919],[X+a*.395,Y+a*.919],.45)
   }
 }else for(let k=0;k<8;k++){
  const a=.93+k*.88
  line([88.97+a*.395,-2.95+a*.919],[91.21+a*.395,-3.91+a*.919],.45)
 }
 pair[S]=data
 return data
}
export function northInk(x,z,plan,detail=!!plan){
 const S=plan&&detail?16:8,N=128*S
 const a=x-6025.9,b=z+2591.5,u=(a*c+b*s+18)*S-.5,v=(b*c-a*s+18)*S-.5
 if(u<0||v<0||u>=N-1||v>=N-1)return 0
 const i=u|0,j=v|0,k=i+N*j,dx=u-i,dy=v-j,t=northMask(plan,detail)
 return ((t[k]*(1-dx)+t[k+1]*dx)*(1-dy)+(t[k+N]*(1-dx)+t[k+N+1]*dx)*dy)/255
}
