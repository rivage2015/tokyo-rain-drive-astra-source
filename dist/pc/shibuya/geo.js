// Local equirectangular coordinates, metres. East +x, south +z.
// Origin 35.6596 N, 139.6985 E. PLATEAU Shibuya 2025 / GSI DEM, adapted.
import {runs,levels,buildings,roads} from './shibuya.js';
export {buildings,roads};
export const width=4096,height=4096,cells=new Uint8Array(width*height);
let count=0;
for(const run of runs){const end=count+(run>>3);cells.fill(run&7,count,end);count=end}
export function cell(x,z){
 const i=Math.floor((x+1024)*2),j=Math.floor((z+1024)*2);
 return i<0||j<0||i>=width||j>=height?0:cells[j*width+i]
}
export function isRoad(x,z){return cell(x,z)===1}
export function isWalk(x,z){return cell(x,z)===2}
export function isBuilding(x,z){return cell(x,z)===4}
export function ground(x,z){
 const u=Math.max(0,Math.min(1087.99999,(x+1088)*.5)),v=Math.max(0,Math.min(1087.99999,(z+1088)*.5)),
 i=u|0,j=v|0,dx=u-i,dz=v-j,k=j*1089+i;
 return (dx+dz<=1?levels[k]*(1-dx-dz)+levels[k+1]*dx+levels[k+1089]*dz:
 levels[k+1090]*(dx+dz-1)+levels[k+1]*(1-dz)+levels[k+1089]*(1-dx))*.01;
}
