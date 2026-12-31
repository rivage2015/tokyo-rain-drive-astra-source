// Side is measured to the right of the outer carriageway, on the same
// distance axis. Both directions continue on the loop when the taxi exits.
import {cycle,loopAt} from './c1-path.js?v=ramp78';
export const OPPOSITE=9.6;
export {branchStart as OPPOSITE_PORTAL} from './c1-path.js?v=ramp78';
export const hasOpposite=d=>true;

// Takebashi, outer loop above inner loop. Approximate tie-ins: establish
// vertical clearance before crossing the edge of the upper deck. Mesh,
// steering targets and both renderers sample the same section, on every lap.
export const splitDeck=d=>d>=8540&&d<9392;
export const leftScreen=d=>d>=8780&&d<9096;
const level={dx:0,drop:0,slope:0,turn:0,light:1};
export function section(k){
  if(!splitDeck(k))return level;
  const down=k<8760,up=k>=9160;
  const u=down?(k-8540)/220:up?(9392-k)/232:1;
  const drop=8*u*u*(3-2*u),slope=48*u*(1-u)*(down?1/220:-1/232);
  const t=Math.min(1,(k-8760)/112,(9160-k)/112);
  const dx=t<=0?0:-OPPOSITE*t*t*t*(10-15*t+6*t*t);
  const turn=t<=0?0:-OPPOSITE*30*t*t*(1-t)*(1-t)*(k<8960?1:-1)/112;
  return {dx,drop,slope,turn,light:Math.min(1,Math.max(0,(3-drop)/2.5))};
}
export function opposingAt(d,side=OPPOSITE){
  const {dx,drop,slope,turn}=section(cycle(d));
  const p=loopAt(d,side+dx);
  p.y-=drop;p.grade-=slope;
  p.a+=Math.atan2(turn,1-(side+dx)*p.curve);
  return p;
}
