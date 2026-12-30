// Liora door mirror. A hollow, bevelled frame between the window rail
// and the black pivot. The bracket and cap share the user's paint choice.
const outer=[[.636,.810],[.794,.821],[.702,.676]];
const inner=[[.676,.787],[.749,.792],[.706,.730]];
const rings=[[0,-.008],[0,.008],[.055,.013],[.18,.015],
             [.84,.015],[1,.010],[1,-.010],[.84,-.015],[.18,-.015],[.055,-.013],[0,-.008]];
const mix=(a,b,t)=>a+(b-a)*t;
// Four samples on each corner, with straight spans between the fillets.
function contour(points,r){
 const out=[];
 for(let i=0;i<3;i++){
  const p=points[i],a=points[(i+2)%3],b=points[(i+1)%3];
  for(let j=0;j<4;j++){
   const t=j/3;
   out.push(p.map((x,k)=>x+r*((a[k]-x)*(1-t)**2+(b[k]-x)*t*t)));
  }
 }
 return out;
}
const face=contour(outer,.085),hole=contour(inner,.115);
export const inset=.015;
export function mirrorPivot(d,s){
 d.ell(s*.779,.799,-.495,.025,.025,.026,0x0c1016,12,6);
}
export function mirrorBrace(d,s){
 d.sheet(12,rings.length-1,(u,v)=>{
  const i=Math.round(u*12)%12,[k,h]=rings[Math.round(v*(rings.length-1))];
  const x=mix(face[i][0],hole[i][0],k),y=mix(face[i][1],hole[i][1],k);
  return [s*x,y,-.483+.11*(x-.72)-.15*(y-.76)+h];
 },(u,v)=>v>=.5&&v<=.6?0x0d121b:v===.3||v===.8?0x1a202a:0x131923);
}
