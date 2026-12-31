// Render-only opacity: collision and traffic admission continue to use visible.
export const TRAFFIC_GHOST_SECONDS=1.6;
export const ghostOpacity=actor=>actor.visible?1:Math.max(0,actor.ghostAlpha||0);
export const ghostEase=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)};
const faded=new WeakMap();
export function restoreGhostMaterials(root){
 if(!root)return
 const job=faded.get(root)
 if(job){
  for(const [node,material] of job.nodes)node.material=material
  for(const copy of job.copies.values())copy.dispose()
  faded.delete(root)
 }
 root.userData.ghostOpacity=1;
}
// Never alter a cached/shared material: multiple traffic models share the
// same wheels, lamps and panel materials, as does the player's car.
export function fadeGhostMaterials(root,alpha){
 if(!root)return
 if(alpha>=1||alpha<=0){restoreGhostMaterials(root);return}
 let job=faded.get(root)
 if(!job){
  job={nodes:[],copies:new Map()};faded.set(root,job)
  const clone=material=>{
   if(job.copies.has(material))return job.copies.get(material)
   const copy=material.clone();
   copy.onBeforeCompile=material.onBeforeCompile;
   copy.customProgramCacheKey=material.customProgramCacheKey;
   copy.transparent=true;copy.depthWrite=false;
   job.copies.set(material,copy);return copy
  }
  root.traverse(node=>{
   if(!node.material)return
   const original=node.material
   job.nodes.push([node,original])
   node.material=Array.isArray(original)?original.map(clone):clone(original)
  })
 }
 for(const [original,copy] of job.copies)copy.opacity=original.opacity*alpha
 root.userData.ghostOpacity=alpha
}
