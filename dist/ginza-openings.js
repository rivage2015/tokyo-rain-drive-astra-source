import {districts} from './district-data.js';

// Both the pavement and the streamed terrain must leave the same wells open.
const ids=new Set([234847610,234945946,234945947,552375389,552375388]);
export const wells=districts.filter(([id])=>ids.has(id)).map(([id,,,p])=>{
 const i=id===234847610?0:1,a=p[i],b=p[i+1];
 const d=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/d,v=(b[1]-a[1])/d;
 const off=id===234945946?1:0;
 return {id,x:(p[0][0]+p[2][0])/2+v*off,z:(p[0][1]+p[2][1])/2-u*off,u,v,h:d/2};
});
export const wellMask=wells.map(({x,z,u,v,h})=>{
 const f=n=>n.toFixed(7);
 return `{
  vec2 deltaG=q-vec2(${f(x)},${f(z)});
  if(abs(dot(deltaG,vec2(${f(u)},${f(v)})))<${f(h-.06)} &&
     abs(dot(deltaG,vec2(${f(-v)},${f(u)})))<0.80) discard;
 }`;
}).join('\n');
