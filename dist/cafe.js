import {listeningDecor} from './listening-decor.js?v=club2'
import {listeningFront} from './listening-front.js?v=club2'
import {cafeCast} from './cafe-cast.js?v=club2'
import {cafeVinyl} from './cafe-vinyl.js'
import {cafeArt} from './cafe-art.js?v=club2'
import {room,till,menuStand,approachHeight} from './cafe-layout.js'

// The same solid model, hinged leaves, and painted surfaces serve both renderers.
export function rainyCafe({texture,quad:emit,glow}){
 cafeArt(texture)
 const white=0xffffff,brass=0xd59a55,edge=0xffcf80,bronze=0x81543c
 const black=0x151927,teal=0x154345,frame=0x0b282d,wood=0x643823
 const {left:L,right:R,back:B,height:H,lift}=room
 const liftPoint=([x,y,z])=>[x,y+lift,z]
 let leaf=0
 const face=(a,b,c,d,col,id,uv)=>emit(liftPoint(a),liftPoint(b),liftPoint(c),liftPoint(d),col,id,uv,leaf,true)
 const wall=(x,z,X,Z,y,Y,c,id)=>face([x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z],c,id)
 const panel=(x,X,y,Y,z,c,id)=>wall(x,z,X,z,y,Y,c,id)
 const flat=(x,X,z,Z,y,c,id)=>face([x,y,Z],[X,y,Z],[X,y,z],[x,y,z],c,id)
 const shade=(c,t)=>((c>>16)*t<<16)|(((c>>8)&255)*t<<8)|((c&255)*t|0)
 function box(x,X,y,Y,z,Z,c,top=c){
  panel(x,X,y,Y,Z,c);panel(X,x,y,Y,z,shade(c,.64))
  for(const u of [x,X])wall(u,z,u,Z,y,Y,shade(c,.76))
  flat(x,X,z,Z,Y,top);flat(x,X,z,Z,y,shade(c,.48))
 }
 // Profiles in height/radius pairs. Closed ends use a single fan each.
 function turn(x,z,profile,n=12){
  const at=(j,y,r)=>[x+r*Math.cos(j*2*Math.PI/n),y,z+r*Math.sin(j*2*Math.PI/n)]
  for(let k=1;k<profile.length;k++){
   const [y,r]=profile[k-1],[Y,R,c]=profile[k]
   for(let i=0;i<n;i++){
    const l=.75+.19*Math.cos((i+.5)*2*Math.PI/n-1.25)+.06*Math.sin(i*4*Math.PI/n)
    face(at(i,y,r),at(i+1,y,r),at(i+1,Y,R),at(i,Y,R),shade(c,y===Y||c===0xffedb6?1:l))
   }
  }
 }
 function lamp(x,z,y,r){
  const t=r*1.55
  turn(x,z,[[z>0?3.56:H,.009],[y+t,.009,black],[y+t,.055,brass],[y+t*.83,.055,brass],
   [y+t*.65,r*.67,0xf6b857],[y+t*.2,r,0xffedb6],[y+.02,r,0xffcd75],
   [y,r,brass],[y,0,0xffedb6]],16)
  glow(x,y+lift+.055,z,0xffb057,r*5.1)
 }
 function cup(x,z,y,c=0xffe4bb){
  turn(x,z,[[y,.075],[y+.02,.108,c],[y+.02,.045,c],[y+.115,.072,c],
   [y+.115,.066,0xfff2da],[y+.108,.066,c],[y+.108,0,0x392022]],y>1?32:12)
  if(y>1){
   turn(x,z,[[y+.105,.069],[y+.11,.071,0xe0b871],[y+.113,.072,0xffe5b2]],24)
   turn(x,z,[[y+.11,.063],[y+.11,.056,0x976745],[y+.11,.05,0x664037],[y+.11,0,0x251619]],32)
   turn(x-.028,z+.026,[[y+.111,.008],[y+.111,0,0xffce92]],10)
  }
  for(const h of [.048,.091])box(x+.058,x+.096,y+h,y+h+.012,z-.008,z+.008,c)
  box(x+.09,x+.105,y+.05,y+.1,z-.008,z+.008,c)
 }
 function bouquet(x,z,y,scale){
  turn(x,z,[[y,.13*scale],[y+.26*scale,.16*scale,0x357b78],[y+.4*scale,.075*scale,teal],[y+.42*scale,.08*scale,brass]])
  for(let j=0;j<17;j++){
   const a=j*2.4,d=(.12+.09*(j%4))*scale,b=y+(.94-(j%4)*.097)*scale
   const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d
   face([x-.014,y+.4*scale,z],[x+.014,y+.4*scale,z],[u+.05*scale,b-.068*scale,v],[u,b,v],j%2?0x59734a:0x7e935a)
   if(j%3===0)turn(u,v,[[b-.06*scale,.01],[b,.059*scale,0xe08448],[b+.046*scale,0,0xffcf73]],6)
  }
 }

 // Wet pavers follow the existing street crossfall. The storefront is set
 // back from both carriageways, and its neighbouring walls have no signage.
 const paving=(u,v)=>{
  const x=-8.2+14.16*u,z=v*Math.min(9.4,10.54-x*.706,13+x*.69)
  return [x,approachHeight(x,z),z]
 }
 for(let i=0;i<16;i++)for(let j=0;j<6;j++){
  const u=i/16,U=(i+1)/16,v=j/6,V=(j+1)/6
  emit(paving(u,V),paving(U,V),paving(U,v),paving(u,v),white,'cafePaving',[[u,V],[U,V],[U,v],[u,v]])
 }
 const block=[[-8.2,0],[6,0],[11.2,-2],[11.2,-14],[-8.2,-14],[-8.2,0]]
 for(let i=1;i<block.length;i++){
  const [x,z]=block[i-1],[u,v]=block[i]
  wall(x,z,u,v,4.18,20.18,white,'cafeUpstairs')
  if(i>1)wall(x,z,u,v,-.55,4.18,0x26333d)
 }
 flat(-8.2,11.2,-14,0,20.19,black)
 panel(-8.2,L,-.55,4.18,0,0x28323b);panel(R,6,-.55,4.18,0,0x28323b)
 for(const x of [-7.94,-7.38,-6.82,-6.26])box(x,x+.18,-.5,4.19,-.08,.075,0x414651)
 listeningFront({texture,face,wall,flat,panel,box,turn,lamp,glow,animate,L,R,H,lift,pc:false})
 const [l,b,r,f]=menuStand
 for(const x of [l,r-.052])for(const z of [b,f-.052])box(x,x+.052,-.04,1.24,z,z+.052,wood)
 box(l,r,.084,1.24,f-.09,f,wood,brass)
 panel(l+.04,r-.04,.116,1.195,f+.002,white,'cafeMenu')

 listeningDecor({texture,face,wall,flat,panel,box,turn,lamp,glow,L,R,B,H,lift,pc:false})
 for(const side of [-1,1]){
  for(const u of [1.17,3.22,5.11])lamp(u*side,-5.91,2.22,.215)
  lamp(3.53*side,-2.41,2.14,.253)
  // Forest-green benches and paired tables on either side of the aisle.
  const seat=side*5.05
  box(seat-.58,seat+.58,.05,.47,-4.77,-.61,0x563220,0x336460)
  box(seat*1.09-.16,seat*1.09+.16,.46,1.23,-4.77,-.61,teal,brass)
  for(const z of [-3.68,-1.54]){
   const u=side*3.94
   turn(u,z,[[0,.32],[.05,.3,bronze],[.05,.076,bronze],[.73,.076,brass],
    [.73,.579,wood],[.8,.579,bronze],[.8,0,0xa36a3e]],16)
   if(z===-3.68)bouquet(u,z,.8,.35)
   else if(side<0)bouquet(u,z,.8,.43)
   cup(u-side*.39,z,.8)
   const stool=side*2.87
   turn(stool,z,[[0,.27],[.048,.27,black],[.048,.064,bronze],[.53,.064,brass],[.53,.31,wood],
    [.64,.31,0x995630],[.64,0,0xc1844e]])
  }
 }
 // The front edge is the visitor boundary. No path runs behind the bar.
 const z=till.front
 box(-5.78,5.78,0,1.02,z-.89,z-.03,wood)
 for(let j=-2;j<=2;j++)panel(j*2.3-1.15,j*2.3+1.15,.07,1.02,z-.019,white,'cafeFlutes')
 box(-5.78,5.78,1.02,1.12,z-.95,z,bronze)
 flat(-5.78,5.78,z-.96,z,1.122,white,'cafeWalnut')
 panel(-5.78,5.78,.98,1.016,z-.01,0xffce79)
 panel(-5.78,5.78,.092,.122,z-.01,brass)
 // Brass foot rings clear the aisle. The central seat belongs to the visitor.
 function seat(x,z){
  turn(x,z,[[.004,.318],[.023,.312,black],[.041,.268,bronze],[.066,.085,brass],
   [.12,.059,black],[.66,.046,bronze],[.69,.226,brass],[.714,.294,bronze],
   [.773,.295,0x722e22],[.79,.269,0xb86842],[.79,0,0x85412e]],20)
  turn(x,z,[[.27,.251],[.27,.277,bronze],[.296,.277,brass],[.299,.251,edge],[.27,.251,bronze]],20)
  box(x-.26,x+.26,.27,.29,z-.012,z+.012,bronze,brass)
 }
 for(const x of [-3.95,-2.35,-1.19,0,1.19,2.35,3.95])seat(x,x===0?-4.59:-4.78)
 // Cup and saucer travel together. Start in the hand even before entry.
 animate('saucer',()=>{
  cup(.451,-6.194,1.249,0xc6e2d7)
  turn(.451,-6.194,[[1.249,0],[1.249,.075,0x819e94]],20)
 })
 // Short ribbed return at the service end conceals the departing host.
 box(3.69,5.78,.89,1.947,-6.524,-6.46,teal,brass)
 panel(3.723,5.74,1.083,1.922,-6.451,white,'cafeFlutes')
 panel(3.69,5.78,1.923,1.934,-6.45,brass)
 bouquet(3.83,z-.49,1.124,.93)
 for(const u of [-2.95,-3.24,-3.53]){
  turn(u,z-.54,[[1.122,.083],[1.235,.103,0x5c3226],[1.32,.065,0xc48653],
   [1.35,.066,brass],[1.37,.033,black],[1.52,.117,0xffe8c5],[1.52,0,0x72412c]])
 }
 function animate(id,draw){
  const saved=leaf
  leaf=id
  try{draw()}finally{leaf=saved}
 }
 const stage={face,box,turn,shade,glow:(x,y,z,...rest)=>glow(x,y+lift,z,...rest),texture,animate,pc:false}
 cafeVinyl(stage)
 cafeCast(stage)
}
