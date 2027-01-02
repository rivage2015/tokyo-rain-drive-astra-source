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

// Sugekari surface-road approach: DEM describes the underlying hill, not
// an engineered junction. A coarse DEM makes the western rise >28% and
// transversely banks the U-turn intersection. This local game-fit profile
// retains the hill and survey anchors beyond the junction (not a new survey).
// Correct only 2m DEM vertices, shared by all vehicle/camera/terrain consumers.
const sugekariOrigin=[-763,735.6],sugekariAxis=[.943,-.333];
const smoothGrade=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// x, grade elevation, derivative in x; continuous cubic vertical alignment.
const sugekariProfile=[[-915,21.1,.052],[-900,21.84,.044],[-880,22.66,.04],
 [-860,23.1,0],[-850,22.75,-.06],[-830,21.2,-.07],[-810,20.1,0],
 [-790,20.65,.065],[-770,22.34,.107],[-740,25.68,.111],
 [-710,29.03,.10],[-690,30.75,.04],[-680,31.10,.035]];
function sugekariRoad(x){
 let i=0;while(i<sugekariProfile.length-2&&x>sugekariProfile[i+1][0])i++;
 const [a,y,g]=sugekariProfile[i],[b,Y,G]=sugekariProfile[i+1],h=b-a;
 const t=Math.max(0,Math.min(1,(x-a)/h)),u=1-t;
 return y*u*u*(1+2*t)+Y*t*t*(3-2*t)+h*(g*t*u*u-G*t*t*u);
}
for(let z=650;z<=864;z+=2)for(let x=-936;x<=-664;x+=2){
 const dx=x-sugekariOrigin[0],dz=z-sugekariOrigin[1];
 const along=dx*sugekariAxis[0]+dz*sugekariAxis[1],across=-dx*sugekariAxis[1]+dz*sugekariAxis[0];
 const axisX=sugekariOrigin[0]+along*sugekariAxis[0];
 const w=smoothGrade((axisX+915)/28)*smoothGrade((-680-axisX)/35)*(1-smoothGrade((Math.abs(across)-17)/27));
 if(w<=0)continue;
 const k=((z+1088)>>1)*1089+((x+1088)>>1);
 const road=sugekariRoad(axisX)-.015*Math.abs(across);
 levels[k]=Math.round(levels[k]+(road*100-levels[k])*w);
}
