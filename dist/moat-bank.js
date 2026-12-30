import {levelAt} from './moat-level.js';
// A dry facade can still place the rest of a procedural building in the moat.
// Check the footprint against the 4 m water grid along the eastern and northern banks.
export function crossesMoat(x,z,u,v,w,l){
 // Restrict dry plots only on the park side. The water grid alone
 // misses the walk between Uchibori-dori (4455) and the stone bank.
 if(x>=5220&&x<=5415&&z> -3450&&z< -3370){
   const side=z+3442.6-(x-5249.7)*32.5/184.2;
   if(side>3&&side<39)return true;
 }
 // The fallback renderer also places shops on the two dry park
 // approaches at Kitanomaru and along the north curb at Sakuradamon.
 if(x>4820&&x<5025&&z> -3450&&z< -3280)return true;
 if(x>4720&&x<4900&&z> -2040&&z< -1940&&z+1993+(x-4899.2)*.36< -5)return true;
 if(x<4950||x>5780||z< -3510||z> -2590)return false;
 for(let i=-w;i<w+3;i+=3)for(let j=-l;j<l+3;j+=3){
   const a=Math.min(i,w),b=Math.min(j,l);
   if(levelAt(x+a*u-b*v,z+a*v+b*u))return true;
 }
 return false;
}
