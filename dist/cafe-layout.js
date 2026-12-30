// Shared physical dimensions in metres, in the doorway's frame. +z is out.
export const walkRadius=.22
export const till=Object.freeze({left:-1.765,right:1.885,front:-5.41})
export const room=Object.freeze({left:-5.8,right:5.8,back:-8.25,lift:.134,height:3.65})
export const planters=[[-3.06,.11,-1.88,.65],[1.88,.11,3.06,.65]]
export const menuStand=[1.31,.49,2.156,1.025]
export function approachHeight(x,z){
 const t=Math.max(0,Math.min(1,z/4.72))
 return room.lift*(1-t)+(.034-.0078*x)*t+.0026*Math.max(0,z-4.72)
}
