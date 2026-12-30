// Project the lit lattice at several heights: the tip can be above the
// windscreen while the lower deck is still directly under the minimap.
export function towerInFrame(cam,s,base,range,depth=null,w=0,h=0){
 if(!s.autoDrive||s.sight||s.changeTime!=null||s.road?.tunnel||s.highway?.tunnel||s.car?.tunnel)return false
 const dx=4247-cam.position.x,dz=113-cam.position.z
 if(dx*dx+dz*dz>range*range)return false
 const m=cam.matrixWorldInverse.elements,p=cam.projectionMatrix.elements
 const top=base+333-cam.position.y
 for(let y=top;y>=top-324;y-=6){
  const z=-(m[2]*dx+m[6]*y+m[10]*dz)
  if(z<2)continue
  const u=(m[0]*dx+m[4]*y+m[8]*dz)*p[0]/z
  const v=(m[1]*dx+m[5]*y+m[9]*dz)*p[5]/z
  if(Math.abs(u)>1||v>1||v<(s.view===2?-.12:-1))continue
  if(depth&&depth[Math.min(h-1,Math.floor((1-v)*h*.5))*w+Math.min(w-1,Math.floor((u+1)*w*.5))]*(z-4)>1)continue
  return true
 }
 return false
}

// Keep the actual driving mode independent of the camera and transmission.
export function driveHud(el,s,menu){
 el.classList.toggle('auto-drive',!!s.autoDrive && !menu)
 el.classList.toggle('lotus-auto',!!s.autoDrive && !menu && !s.taxi && (s.car?.kind===4 || s.taxi===false))
}
