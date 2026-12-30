// Night studies from the Ministry of Environment's moat photographs and
// plans, aligned to the game's 4 m land mask. Profiles are illustrative.
import {masonry} from './garden-night.js'
import {plantTree} from './route-blocks.js'
export const moatViews=[
 ['nijubashi','皇居正門 ｜ 正門石橋',[5156,9.6,-2222],[5093,10,-2254],[36,69],[5486.4,-2144.2]],
 ['sakuradamon','皇居外苑 ｜ 桜田門',[4951,9.4,-2016],[4967,11,-2047],[35,56],[4832.5,-1968.1]],
 ['otemon','大手門と大手濠',[5602,12.1,-2897],[5558,14.2,-2914],[30,52],[5649,-2857]],
 ['hirakawa','平川橋と平川門',[5348,11.2,-3411],[5380,11,-3363],[40,65],[5395,-3417]],
 ['babasaki','馬場先濠と丸の内',[5659,6.8,-2400],[5726,21,-2270],[44,74],[5737,-2394]]
].map(([key,name,[x,y,z],[tx,ty,tz],angle,road])=>({key,name,x,y,z,tx,ty,tz,angle,road,area:'皇居周辺',span:62,detail:true}))
export function moats({texture,local,ground}){
 texture('moatStone',384,192,g=>masonry(g,0,0,384,192))
 const {sin,cos,PI,hypot,round,min,max}=Math
 const slate=0x243043,ivory=0xffefd6,night=0x132033,grey=0x788491,oak=0x593f34
 function build(x,y,z,nx,nz){
   const f=hypot(nx,nz),{quad:q,glow}=local(x,y,z,nx/f,nz/f)
   function box(l,r,b,t,B,F,c,tex){
     const face=(a,b,d,e,k)=>q(a,b,d,e,k,tex)
     face([l,b,F],[r,b,F],[r,t,F],[l,t,F],c)
     face([r,b,B],[l,b,B],[l,t,B],[r,t,B],c)
     for(const u of [l,r])face([u,b,B],[u,b,F],[u,t,F],[u,t,B],c===ivory?0xb5bfd2:tex?0x9daab9:c)
     q([l,t,F],[r,t,F],[r,t,B],[l,t,B],c)
   }
   function roof(w,y,d,h){
     for(const s of [-1,1]){
      const a=(x,v)=>[w*x*(1-.15*v),y+v*h+x**6*.42*(1-v),s*d*(1-v)]
      for(let i=-6;i<6;i++)for(const [b,t,c] of [[0,.12,0x536276],[.12,.46,slate],[.46,1,0x39465d]]){
        q(a(i/6,b),a((i+1)/6,b),a((i+1)/6,t),a(i/6,t),c)
        if(!b)q(a(i/6,0),a((i+1)/6,0),a((i+1)/6,0).map((u,k)=>k===1?u-.24:u),a(i/6,0).map((u,k)=>k===1?u-.24:u),night)
      }
      q(a(1,0),a(1,1),[w*.85,y,0],a(1,0),0x8991a2)
      q(a(-1,0),a(-1,1),[-w*.85,y,0],a(-1,0),0x8991a2)
     }
     box(-w*.89,w*.89,y+h-.07,y+h+.22,-.21,.21,grey)
   }
   return {q,box,roof,glow}
 }
 function gate(x,z,nx,nz,small=false,y=ground(x,z)){
   const {box,roof,glow}=build(x,y,z,nx,nz)
   const w=small?4.6:11
   if(small){
    const reach=x===4966?49:x===5561?8:9
    box(-4.3,4.3,-1,.05,-8,reach,0x998e82)
    for(const side of [-1,1]){
      box(side*4.3-.21,side*4.3+.21,-1,.22,-8,reach,grey)
      box(min(side*w,side*(w+15)),max(side*w,side*(w+15)),-5,3.28,-1.9,1.9,0xb8b2aa,'moatStone')
      box(min(side*w,side*(w+15)),max(side*w,side*(w+15)),3.28,3.58,-2,2,grey)
      for(let j=1;j<=6;j++){
       const u=side*(w+j*2.23)
       box(u-.045,u+.045,3.55,4.52,-.1,.1,night)
      }
      box(min(side*w,side*(w+15)),max(side*w,side*(w+15)),4.48,4.62,-.1,.1,night)
    }
    for(let i=-2;i<=2;i++)box(i*1.5-.04,i*1.5+.04,5.21,5.65,-2.26,2.26,oak)
   }
   for(const s of [-1,1]){
     const l=s<0?-w:3.05,r=s<0?-3.05:w
     box(l,r,-5,5.34,-3.8,3.8,0xf6eee0,'moatStone')
     box(s*3.08-.34,s*3.08+.34,-.2,5.66,-1.4,1.4,oak)
     box(s*3.08-.43,s*3.08+.43,0,.95,-1.54,1.54,night)
     box(l,r,5.2,5.42,-4,4,grey)
   }
   box(-3.05,3.05,-.3,4.99,-.33,.22,0x382627)
   for(let i=-7;i<=7;i++)box(i*.38-.14,i*.38+.14,0,4.7,.22,.26,oak)
   for(const v of [.6,2.6,4.32])box(-3,3,v,v+.18,.25,.33,night)
   for(const s of [-1,1]){
    for(const y of [.69,2.69,4.41])for(let k=0;k<4;k++){
      const u=s*(.26+k*.81)
      box(u-.048,u+.048,y-.05,y+.05,.33,.37,0xb39254)
    }
    box(s*.17-.105,s*.17+.105,1.87,2.33,.26,.38,0x16151a)
    box(s*.17-.041,s*.17+.041,1.93,2.24,.38,.43,0xab8250)
   }
   box(-4,4,4.72,5.44,-1.8,1.8,0x312631)
   if(!small){
    box(-w,w,5.42,9.44,-3.7,3.7,ivory)
    box(-w,w,5.42,6.16,-3.76,3.76,0x684d3e)
    for(let j=-4;j<=4;j++){
     box(j*2.22-.59,j*2.22+.59,6.78,8.46,-3.78,3.78,night)
     for(const s of [-.28,0,.28])box(j*2.22+s-.045,j*2.22+s+.045,6.78,8.46,3.78,3.83,grey)
    }
   }
   roof(w+1.37,small?5.54:9.39,small?2.4:4.83,small?1.77:3.18)
   for(const s of [-1,1])glow(s*3.26,4.21,1.86,0xffd595,.77)
 }
 function crossing(x,z,nx,nz,len,deck,width,kind){
   const {q,box,glow}=build(x,deck,z,nx,nz),w=len/2,b=width/2
   const stone=kind==='stone',iron=kind==='iron',arch=stone||iron,spans=stone?2:1
   const bottom=(arch?3.82:1.43)-deck-.16
   box(-w,w,-.81,0,-b,b,arch?grey:oak)
   for(const s of [-1,1]){
    const d=b*s,post=arch?.11:.082
    box(-w,w,.96,1.09,d-.12,d+.12,arch?grey:0x9b7050)
    box(-w,w,.29,.39,d-.09,d+.09,slate)
    for(let j=0,N=round(len/(arch?.74:1.4));j<=N;j++){
     const a=j*len/N-w
     q([a-post,0,d],[a+post,0,d],[a+post,1,d],[a-post,1,d],arch?night:oak)
    }
    if(arch){
     for(let k=0;k<spans;k++){
      const R=w/spans,mid=-w+R*(1+k*2)
      const at=(i,r,v=d)=>[mid+(R-1.33+r)*cos(PI*i/24),bottom+(-bottom-2+r)*sin(PI*i/24),v]
      for(let j=0;j<24;j++){
       const a=at(j,0),c=at(j+1,0)
       q(a,c,at(j+1,0,0),at(j,0,0),night)
       q(a,c,at(j+1,.75),at(j,.75),iron?0x486879:j%2?0xb2a694:0xd6c2a4)
       const X=at(j,.75),Y=at(j+1,.75)
       q(X,Y,[Y[0],-.7,d],[X[0],-.7,d],iron?0x1f394a:0xd9cebd,iron?null:'moatStone')
      }
     }
     for(let k=0;k<=spans;k++){
      const u=-w+k*len/spans
      box(u-1.27,u+1.27,bottom,.16,d-.61,d+.61,0xe0d9c7,'moatStone')
      box(u-.51,u+.51,0,1.45,d-.51,d+.51,grey)
      box(u-.092,u+.092,1.42,3.28,d-.092,d+.092,night)
      for(const a of [-.49,0,.49]){
       const y=a?2.82:3.45
       box(u+a-.16,u+a+.16,y,y+.4,d-.15,d+.15,0xffedc1)
       box(u+a-.21,u+a+.21,y+.4,y+.53,d-.2,d+.2,slate)
       glow(u+a,y+.14,d,0xffdfa0,.85)
      }
      box(u-.58,u+.58,2.65,2.84,d-.08,d+.08,night)
     }
    }else{
     for(let j=-w+1;j<w;j+=4.1)box(j-.19,j+.19,bottom,-.51,d*.77-.17,d*.77+.17,oak)
     box(-w,w,-.93,-.53,d-.22,d+.22,0xb09367)
    }
   }
 }
 crossing(5095,-2253,.92,.38,54,11.15,10,'stone')
 crossing(4987,-2283,.93,.36,40,15.1,8,'iron')
 gate(5066,-2219,.46,-.89,false,10.9)
 gate(4966,-2047,-.4,.91,true)
 gate(4980,-2086,-.91,-.4)
 gate(5561,-2913,.98,.21,true)
 gate(5535,-2933,.16,-.99)
 gate(5382,-3355,.12,-.99,true)
 gate(5368,-3337,.96,.22)
 crossing(5381,-3379,-.99,-.1,36,10.35,5.9,'wood')
 crossing(5738,-2650,-.26,.96,52,6.52,5.3,'wood')
 crossing(5474,-2683,-.28,.96,76,8.8,7,'wood')
 gate(5432,-2696,.96,.28)
 // The dry strip before Takebashi is a promenade, not a frontage.
 // Keep the paving clear; run a low stone edge and green beds behind
 // it, with open ends at the bridge and a gap to look across the moat.
 const bankZ=x=>-3442.6+(x-5249.7)*32.5/184.2+12.8
 for(const [a,b] of [[5230,5246],[5257,5265],[5265,5277],[5282,5294],[5294,5306]]){
   const x=(a+b)/2,z=bankZ(x),w=hypot(b-a,bankZ(b)-bankZ(a))*.5
   const {box}=build(x,ground(x,z),z,-32.5,184.2)
   box(-w,w,-.45,.43,-.32,.02,0xbdc7d7,'moatStone')
   box(-w,w,.43,.51,-.36,.05,0x89979d)
   box(-w,w,-.33,.35,.02,1.96,0x273e31)
   for(let i=0;i<5;i++){
    const u=w*((i+.5)*.4-1),h=.64+.19*sin(2*i+x)
    box(u-w*.2,u+w*.2,.34,h,.14,1.66,i%2?0x2c4b34:0x365539)
   }
 }
 for(const [x,d,h] of [[5235,2.5,6.6],[5261,2.1,7.4],[5274,3.6,5.8],[5296,4.1,8.3],[5304,2.7,6.7]])
   plantTree(x,bankZ(x)+d,h)
 // Dry approach over the narrow Otemon causeway.
 const o=build(5605,9.8, -2910,-.04,1)
 o.box(-40,40,-8,0,-5,5,0xc2bba9,'moatStone')
 o.box(-40,40,-.24,0,-5.1,5.1,grey)
 for(const s of [-1,1])o.box(-40,40,0,.45,s*4.9-.22,s*4.9+.22,grey)
 // White two-storey turret behind the bridge, on a battered stone plinth.
 const f=build(4938,13,-2330,.96,.28)
 f.box(-13,13,-10,5.4,-9,9,0xc6bdb6,'moatStone')
 for(const [w,d,y] of [[10,6,5.4],[6,4,11.3]]){
   f.box(-w,w,y,y+5.87,-d,d,ivory)
   for(let i=2-w;i<w;i+=3)f.box(i-.52,i+.52,y+2,y+3.63,-d-.12,d+.12,night)
   f.roof(w+1.5,y+5.1,d+1.2,3.45)
 }
}
