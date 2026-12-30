import {ground} from './geo.js'
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const fadeIn=1.05,hold=2,fadeOut=1.15
const release=fadeIn+hold,end=release+fadeOut
function active(s,t){
 return t>=0&&t<end&&s.autoDrive&&s.taxi&&s.nav?.toExpress&&!s.highway&&
   s.view===0&&!(s.orbitLeft>0)&&!s.reduce&&!s.hachiBlocked
}
// A separate, nearly stationary shot. Never fly the eye across the plaza.
export function hachiView(cam,s){
 if(s.hachiAt==null)return
 const t=s.clock-s.hachiAt
 if(!active(s,t)){s.hachiAt=null;return}
 if(s.hachiRoad)return
 const base=ground(193,60),x=198.2+.42*ease(Math.min(1,t/release)),z=55.9
 cam.position.set(x,base+2.15,z)
 const distance=Math.hypot(x-193.12,z-60)
 cam.rotation.set(Math.atan2(-.40,distance),Math.atan2(x-193.12,z-60),0,'YXZ')
 cam.fov=2*Math.atan(Math.max(4.45,2.95/cam.aspect)/(2*distance))*180/Math.PI
 cam.updateProjectionMatrix()
 cam.updateMatrixWorld()
}

// Capture only the outgoing frame at each cut. The incoming view stays live,
// including rain, with one scene render per frame and no extra WebGL pass.
export function hachiDissolve(canvas){
 let layer=null,start=null,leaving=false
 function clear(){
   if(layer){layer.remove();layer.width=layer.height=0;layer=null}
 }
 function reset(){clear();start=null;leaving=false}
 function capture(){
   clear()
   const pic=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(canvas.width,canvas.height))
   pic.width=Math.round(canvas.width*scale);pic.height=Math.round(canvas.height*scale)
   pic.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;object-fit:cover'
   pic.setAttribute('aria-hidden','true')
   const ctx=pic.getContext('2d',{alpha:false})
   if(!ctx||!pic.width||!pic.height)return false
   ctx.drawImage(canvas,0,0,pic.width,pic.height)
   canvas.after(pic);layer=pic;return true
 }
 function draw(s,render){
   const t=s.clock-s.hachiAt
   if(s.hachiAt==null||!active(s,t)){
     s.hachiAt=null;reset();return render()
   }
   const first=start!==s.hachiAt
   if(first){reset();start=s.hachiAt}
   const last=!leaving&&t>=release
   // Read the drawing buffer in the same frame, before WebGL discards it.
   s.hachiRoad=first||leaving
   if(last)leaving=true
   let result
   try{result=render()}finally{s.hachiRoad=false}
   if(first||last){
     if(!capture()){s.hachiAt=null;reset()}
   }
   const progress=leaving?(t-release)/fadeOut:t/fadeIn
   if(progress>=1)clear()
   else if(layer)layer.style.opacity=String(1-ease(progress))
   return result
 }
 return {draw,reset}
}
