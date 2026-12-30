// Showa-dori across Edo-dori. Approximate deck section, in local metres.
// Keep the supports on islands between carriageways. No new driveable road.
const dx=.328,dz=Math.sqrt(1-dx*dx)
export const supports=[[-94,-8.5],[-58,-8.5],[-25,-8.5],[26,8.25],[62,8],[96,8.5],[125,8],[154,-1]]
export function coverDepth(x,z){
 x-=6985.7;z+=3315
 const t=x*dx+z*dz
 return Math.min(t+120,180-t,9.5-Math.abs(x*dz-z*dx))
}
export function showaDeck({local}){
 const {quad,glow}=local(6985.7,4.2,-3315,dx,dz)
 function box(l,r,b,h,a,c,face,under=0x222734,edge=0x353946){
  const A=[l,b,a],B=[r,b,a],C=[r,h,a],D=[l,h,a]
  const E=[l,b,c],F=[r,b,c],G=[r,h,c],H=[l,h,c]
  quad(A,D,C,B,edge);quad(E,F,G,H,edge)
  quad(A,E,H,D,face);quad(B,C,G,F,face)
  quad(A,B,F,E,under);quad(D,H,G,C,face)
 }
 for(let t=-120;t<180;t+=20){
  box(-9.5,9.5,9.6,10,t,t+20,0x686e78,0x383741)
  for(const sign of [-1,1]){
   const r=sign*9.32
   box(r-.16,r+.16,10,11.25,t,t+20,0x454d5a)
   box(r-.2,r+.2,11.25,11.36,t,t+20,0x949da6)
   box(r-.2,r+.2,9.52,9.65,t,t+20,0x8b8f94)
   for(const u of [2.3,7]){
    const x=sign*u
    box(x-1.51,x+1.51,8.04,9.6,t,t+20,0x394753,0x1a222c)
    box(x-1.65,x+1.65,7.94,8.06,t,t+20,0x586066)
   }
   for(let i=0;i<20;i+=4){
    const x=sign*8.58
    box(x-.085,x+.085,8.04,9.59,t+i,t+i+.15,0x59636b)
   }
   const x=sign*8.98
   box(x-.17,x+.17,9.38,9.57,t+8,t+10,0xffdda2,0xffdfa2)
   glow(x,9.27,t+9,0xffcc85,1.35)
  }
 }
 for(const [t,x] of supports){
  box(x-.55,x+.55,-.55,6.75,t-1,t+1,0x535259,0x353537,0x646064)
  box(x-.65,x+.65,5.93,6.78,t-1.12,t+1.12,0x6b6969)
  box(-8.95,8.95,6.7,7.94,t-.9,t+.9,0x596270,0x2a303b,0x495563)
  box(-9,9,7.8,7.98,t-1,t+1,0x687584)
 }
}
export const showaCover=(x,z)=>coverDepth(x,z)>0
