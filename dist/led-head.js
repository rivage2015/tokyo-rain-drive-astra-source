// Horizontal Tokyo-style heads: green to the approaching driver's left.
// A single cached face per aspect. Off lenses keep their dark Fresnel rings.
// Soft rendering uses a prefiltered copy when individual diodes are subpixel.
export const tint=[0xff3240,0xffb41d,0x19ffc6]
const faces=[]
export function ledFace(state,small=false){
 const key=state+(small?3:0)
 if(faces[key])return faces[key]
 const w=small?96:576,h=w/3,data=new Uint8Array(w*h*4)
 const color=tint[state],rgb=[color>>16,color>>8&255,color&255]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const index=Math.floor(i/h),x=(i+.5)/h-index-.5,y=(j+.5)/h-.5
   const r=Math.hypot(x,y),k=(j*w+i)*4
   const rim=Math.abs(r-.407)<.016,lit=2-index===state
   const edge=Math.min(.5-Math.abs(y),.5-Math.abs((i+.5)/h-1.5)+1)
   let light=rim?112-85*y:r>.426?91-36*y:r>.385?15:40-25*y+5*Math.cos(r*190)
   if(edge<.025)light=y<0?178:106
   if(Math.hypot(Math.abs(x)-.438,Math.abs(y)-.438)<.026)light=177
   const row=Math.round(y*17),xx=x*15+(row&1)*.5
   const dot=Math.hypot(xx-Math.round(xx),y*17-row)
   for(let c=0;c<3;c++){
     let v=light*[.78,.91,1][c]
     if(lit&&r<.38){
       const core=small?.66:Math.max(0,1-dot*2.25)
       v=rgb[c]*(small?1:.73+.83*core)+core*core*106
     }else if(lit&&r<.48)v+=rgb[c]*(.48-r)*1.4
     data[k+c]=Math.min(255,v)
   }
   data[k+3]=255
 }
 return faces[key]={w,h,data,flip:true}
}
