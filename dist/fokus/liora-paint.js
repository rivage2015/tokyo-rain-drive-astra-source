import {Color} from '../three.js';

// Body colors are sampled in sRGB. The renderer lights them in linear RGB.
export const paints=[
 ['yellow','#ffbb0a','イエロー','Yellow'],
 ['silver','#bec1c6','シルバー','Silver'],
 ['navy','#0b3064','ネイビー','Navy'],
 ['white','#eaebec','ホワイト','White'],
 ['wine','#861d1d','ワインレッド','Wine red'],
 ['onyx','#1f2226','ブラック','Black']
].map(([id,hex,ja,en])=>({id,hex,ja,en,rgb:new Color(hex)}));

const key='rain.liora.body';
export let bodyPaint=paints[0];
try{
 const stored=localStorage.getItem(key);
 bodyPaint=paints.find(p=>p.id===stored)||bodyPaint;
}catch{}
export const yellowBias={value:bodyPaint===paints[0]?1:0};
export function choosePaint(id){
 const next=paints.find(p=>p.id===id);
 if(!next||bodyPaint===next)return;
 bodyPaint=next;
 yellowBias.value=next===paints[0]?1:0;
 try{localStorage.setItem(key,id)}catch{}
}

// Bind only the outer panels and hinged door. Geometry can be replaced
// during studio setup, so read its shaded colours on the first repaint.
export function bindBody(root){
 const panels=[];
 root.traverse(mesh=>{
  if(mesh.isMesh&&mesh.material.userData.surface==='paint')panels.push({mesh});
 });
 let applied=paints[0];
 return ()=>{
  if(applied===bodyPaint)return;
  const {r,g,b}=bodyPaint.rgb;
  for(const part of panels){
   const attr=part.mesh.geometry.attributes.color,dest=attr.array;
   const src=part.original??=dest.slice();
   if(bodyPaint===paints[0])dest.set(src);
   else for(let i=0;i<src.length;i+=3){
    // The six ochre shades have red >= .65 before ambient occlusion.
    // The inset window gasket shares this mesh but is always below .07.
    const intensity=src[i];
    if(intensity<.22)continue;
    dest[i]=r*intensity;
    dest[i+1]=g*intensity;
    dest[i+2]=b*intensity;
   }
   attr.needsUpdate=true;
  }
  applied=bodyPaint;
 };
}
