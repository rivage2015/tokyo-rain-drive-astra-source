// Ginza 4. Keep the railings, stairs and their surveyed voids. The walking
// surface is clipped in x/z against the kerb lines and the two stair voids.
import {wells} from './ginza-openings.js'
import {slicedPaint} from './facade-jobs.js'
const entries=wells.filter(e=>e.id===234847610||e.id===552375389)
const x0=5992,z0=-1340,W=60,H=40
const uv=([x,z])=>[(x-x0)/W,(z-z0)/H]
const kerbs=[[.68,-.733,5.52],[-.757,-.654,4.22]]
const lines=kerbs.map(([u,v,s])=>(x,z)=>(x-6023.4)*u+(z+1296.7)*v-s)
const borders=[...lines,...[.22,.5,.78].map(f=>(x,z)=>f*lines[0](x,z)+(1-f)*lines[1](x,z)-2.46*f*(1-f)*4)]
function clip(poly,dist,dir=1){
 const result=[]
 if(poly.length<3)return result
 let a=poly.at(-1),da=dist(...a)*dir
 for(const b of poly){
  const db=dist(...b)*dir
  if((da<0)!==(db<0)){
    const t=da/(da-db)
    result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
  }
  if(db>=0)result.push(b)
  a=b;da=db
 }
 return result
}
function punch(poly,{x,z,u,v,h}){
 const out=[]
 const sides=[(a,b)=>(a-x)*u+(b-z)*v,(a,b)=>(b-z)*u-(a-x)*v]
 for(const i of [0,1])for(const s of [-1,1]){
  const bound=(a,b)=>(i?.838:h-.01)+s*sides[i](a,b)
  const piece=clip(poly,bound,-1)
  if(piece.length>2)out.push(piece)
  poly=clip(poly,bound)
  if(poly.length<3)return out
 }
 return out
}
function* paving(g,edge){
 // Map one metre to 32 texels. Joint spacing, slot drains and falloff all
 // live in world coordinates so adjacent triangles share the same lighting.
 let seed=3912
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const fill=(x,z,w,h,c)=>{g.fillStyle=c;g.fillRect(x,z,w,h)}
 g.save();g.scale(32,32);g.translate(-x0,-z0)
 fill(x0,z0,W,H,'#252737')
 g.save();g.translate(6021,-1316);g.rotate(.739)
 for(let j=-49;j<51;j++){
  if((j&3)===0)yield
  for(let i=-48;i<48;i++){
   const x=i*.916+(j&1)*.458,z=j*.459
   fill(x,z,.889,.436,['#525063','#494752','#454659','#565766','#41485b','#414256'][Math.floor(rand()*6)])
   fill(x,z,.887,.019,'#becde04a')
   fill(x,z,.02,.421,'#e1eff728')
  }
 }
 g.restore()
 function wash(x,z,w,h,angle,col){
  g.save();g.translate(x,z);g.rotate(angle);g.scale(w,h)
  const p=g.createRadialGradient(0,0,.02,0,0,1)
  p.addColorStop(0,col);p.addColorStop(1,col.slice(0,7)+'00')
  fill(-1,-1,2,2,p);g.restore()
 }
 for(let i=0;i<55;i+=.5){
  const [x,,z]=edge(i,3.35,.45)
  wash(x,z,.85,.86,0,'#05091473')
 }
 for(const u of [3.35,10.6,17.7,25.5,33.48,41.9,50.4]){
  const [x,,z]=edge(u,3.35,.75),[X,,Z]=edge(u,3.35,1.75),a=Math.atan2(Z-z,X-x)
  wash(x,z,6.3,3.9,a,'#ffad5f68')
  wash(x,z,4.85,1.4,a,'#ffd58b53')
  for(let j=-1;j<=1;j++){
   const [l,,m]=edge(u+j*1.33,3.35,1.03)
   wash(l,m,4.32,.35,a,'#ffe6c052')
  }
 }
 for(const {x,z,h,u,v} of entries){
  const a=Math.atan2(v,u)
  wash(x,z,h+1.3,1.86,a,'#050916ce')
  wash(x+h*u,z+h*v,1.2,1.47,a,'#41cce284')
  g.save();g.translate(x,z);g.rotate(a)
  for(const s of [-1,1]){
   fill(-h,s*.909-.069,h*2,.138,'#171923')
   fill(-h,s*.916-.012,h*2,.024,'#b1b4bc')
  }
  fill(-h-.64,-.92,.6,1.82,'#ad8848')
  for(let i=0;i<4;i++)for(let j=0;j<15;j++)fill(-h-.56+.124*i,-.886+.119*j,.066,.07,'#dfbf75')
  g.restore()
 }
 wash(6003.3,-1325,2.2,1.32,.74,'#07091af4')
 for(let k=0;k<17000;k++){
  if(k%512===0)yield
  fill(x0+W*rand(),z0+H*rand(),.018+rand()*.08,.033,rand()<.5?'#0c0a1638':'#f3e3ce33')
 }
 g.restore()
}
function subway(g){
 g.fillStyle='#0d1d29';g.fillRect(0,0,512,256)
 const grad=g.createRadialGradient(130,110,8,128,128,122)
 grad.addColorStop(0,'#80feff');grad.addColorStop(.89,'#04acc6');grad.addColorStop(1,'#028ca8')
 g.fillStyle=grad;g.fillRect(0,0,256,256)
 g.lineWidth=15;g.strokeStyle='#e1ffff';g.lineJoin='round';g.lineCap='round'
 g.beginPath();g.moveTo(45,171);g.lineTo(88,171);g.lineTo(88,136);g.lineTo(126,136)
 g.lineTo(126,99);g.lineTo(168,99);g.lineTo(168,62);g.lineTo(207,62);g.stroke()
 g.fillStyle='#ddf6f7';g.fillRect(256,0,256,256);g.fillStyle='#0e243a';g.textAlign='center'
 g.font='bold 75px sans-serif';g.fillText('銀座駅',384,119)
 g.font='bold 46px sans-serif';g.fillText('GINZA',384,194)
}
function wayfinding(api,{x,z,u,v,h}){
 const a=h-.11,r=x+a*u-v*.85,s=z+a*v+u*.85
 const {quad:q,glow}=api.local(r,api.ground(x,z),s,u,v)
 for(let i=0;i<8;i++){
  const p=(j,y)=>[.064*Math.cos(j*Math.PI/4),y,.064*Math.sin(j*Math.PI/4)]
  q(p(i,.23),p(i+1,.23),p(i+1,3.55),p(i,3.55),[0x495b64,0x293645,0x3f5764,0x77959b,0x99aeb3,0x404e59,0x273445,0x303540][i])
 }
 for(let i=0;i<24;i++){
  const p=(j,r,d)=>[r*Math.cos(j*Math.PI/12),3.97+r*Math.sin(j*Math.PI/12),d]
  const t=j=>[.25+.246*Math.cos(j*Math.PI/12),.5-.492*Math.sin(j*Math.PI/12)]
  q(p(i,.465,-.12),p(i+1,.465,-.12),p(i+1,.465,.12),p(i,.465,.12),0x496671)
  for(const d of [-.12,.12]){
   q(p(i,.428,d),p(i+1,.428,d),p(i+1,.465,d),p(i,.465,d),0xa8d8e9)
   q(p(i,.428,d),p(i+1,.428,d),p(0,0,d),p(0,0,d),0xffffff,'pcMetro',[t(i),t(i+1),[.25,.5],[.25,.5]])
  }
 }
 for(const k of [-1,1]){
  const d=k*.102
  q([-.48*k,2.743,d],[.48*k,2.743,d],[.48*k,3.31,d],[-.48*k,3.31,d],0xffffff,'pcMetro',[[.503,.99],[.998,.99],[.998,.01],[.503,.01]])
  q([k*.48,2.743,-.102],[k*.48,2.743,.102],[k*.48,3.31,.102],[k*.48,3.31,-.102],0x384659)
 }
 for(const h of [2.743,3.31])q([-.48,h,-.102],[.48,h,-.102],[.48,h,.102],[-.48,h,.102],0x425970)
 glow(0,3.97,0,0x52edff,1.64)
}
export function apron(api,edge){
 const {texture,ground,quad}=api
 texture('pcPaving',W*32,H*32,slicedPaint(function*(g){yield* paving(g,edge)}))
 texture('pcMetro',512,256,subway)
 function top([x,z]){return [x,ground(x,z)+.14,z]}
 function point(u,d){const [x,,z]=edge(u,3.35,d);return [x,z]}
 for(let i=0;i<55;i++){
  const poly=borders.reduce((p,fn)=>clip(p,fn),[point(i,-.22),point(i+1,-.22),point(i+1,13.4),point(i,13.4)])
  for(const part of entries.reduce((all,e)=>all.flatMap(p=>punch(p,e)),[poly])){
   for(let j=2;j<part.length;j++){
    const v=[part[0],part[j-1],part[j],part[j]]
    quad(...v.map(top),0xffffff,'pcPaving',v.map(uv))
   }
  }
  for(let j=0;j<poly.length;j++){
   const p=poly[j],q=poly[(j+1)%poly.length]
   if(!borders.some(test=>Math.abs(test(...p))+Math.abs(test(...q))<.0001))continue
   const a=top(p),b=top(q)
   const drop=([x,y,z],d)=>[x,y-d,z]
   quad(a,b,drop(b,.036),drop(a,.036),0xbaac97)
   quad(drop(a,.036),drop(b,.036),drop(b,.43),drop(a,.43),0x464251)
  }
 }
 for(const e of entries)wayfinding(api,e)
}
