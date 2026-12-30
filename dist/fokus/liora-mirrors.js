import {bodyPaint} from './liora-paint.js?v=380';
// A single preference for the gallery, both road cars and the cockpit.
// Private browsing can deny storage; switching still works for this session.
const key='rain.liora.mirrors';
export let mirrorColor='black';
try{
 // Version 347 stored "yellow" for the body-matched option.
 if(['body','yellow'].includes(localStorage.getItem(key)))mirrorColor='body';
}catch{}
export function chooseMirrors(color){
 if((color!=='black'&&color!=='body')||color===mirrorColor)return;
 mirrorColor=color;
 try{localStorage.setItem(key,color)}catch{}
}

// Keep both shells in the existing trim batches, including the hinged door.
// Record just the cover and arm, excluding the glass and rubber surrounds.
export function mirrorShell(skin,build){
 const start=skin.c.length;
 build();
 skin.mirrorRange={start,end:skin.c.length};
}

export function fitMirrors(root,panels){
 let applied='black';
 // Capture offsets on the two skins, never the full temporary body arrays.
 const parts=panels.map(([skin,mesh])=>{
  const {start,end}=skin.mirrorRange;
  return {mesh,start,end,base:mesh.geometry.attributes.color.array.slice(start,end)};
 });
 root.userData.syncMirrors=()=>{
  const finish=mirrorColor==='black'?'black':bodyPaint.id;
  if(applied===finish)return;
  for(const part of parts){
   const {mesh,start,end,base}=part;
   const {color,position}=mesh.geometry.attributes;
   if(!part.black){
    // The studio gives each panel a private, shaded buffer after assembly.
    // Capture the occlusion only once so switching never accumulates shading.
    part.black=color.array.slice(start,end);
   }
   if(finish==='black')color.array.set(part.black,start);
   else{
    const paint=bodyPaint.rgb;
    for(let i=0;i<end-start;i+=3){
     const light=part.black[i]/base[i];
     const y=position.getY((start+i)/3);
     const top=Math.max(0,Math.min(1,(y-.746)/.11));
     const glow=.14*top**6;
     const gain=light*(.50+.50*top);
     const original=finish==='yellow',shine=original?0:glow*.42;
     color.array[start+i]=(paint.r+shine)*gain;
     color.array[start+i+1]=(paint.g+(original?.09*top:shine))*gain;
     color.array[start+i+2]=(paint.b+(original?glow:shine))*gain;
    }
   }
   color.addUpdateRange?.(start,end-start);
   color.needsUpdate=true;
  }
  applied=finish;
 };
}
