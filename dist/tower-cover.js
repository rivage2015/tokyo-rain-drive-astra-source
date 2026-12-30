// Only the existing Foot Town entrance canopy. The taxi drop-off is outdoors.
const C=Math.cos(.56),S=Math.sin(.56)
export function underTower(x,z){
 x-=4247;z-=113
 const u=x*S-z*C,d=x*C+z*S
 return d>=29.74&&d<=37.35&&Math.abs(u)<=22.25
}
