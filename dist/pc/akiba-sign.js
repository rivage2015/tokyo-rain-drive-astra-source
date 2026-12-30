// Paint once at material creation. Canvas and WebGL share the same lightbox.
export function lightbox(texture,id,text,bg,fg,ratio,large){
 const vertical=ratio<.715&&/[ぁ-龯ァ-ヿ]/.test(text)
 const tall=ratio<.715
 const length=large?768:448
 const short=Math.max(80,Math.min(240,Math.round(length*Math.min(ratio,1/ratio))))
 texture(id,tall?short:length,tall?length:short,(g,W,H)=>{
  const unit=Math.min(W,H),rim=Math.max(2,Math.round(unit*.025))
  g.fillStyle='#202335';g.fillRect(0,0,W,H)
  g.fillStyle=bg;g.fillRect(rim,rim,W-2*rim,H-2*rim)
  const light=g.createLinearGradient(0,0,0,H)
  for(const [y,c] of [[0,'#080d2366'],[.045,'#ffffff29'],[.34,'#fff9e411'],[.85,'#050c230c'],[1,'#04081462']])light.addColorStop(y,c)
  g.fillStyle=light;g.fillRect(rim,rim,W-2*rim,H-2*rim)
  g.fillStyle='#fff6dbab';g.fillRect(1,1,W-2,1.5)
  g.fillStyle='#06091488';g.fillRect(0,H-rim,W,rim)
  if(large){
   for(const x of [rim*1.8,W-rim*1.8])for(const y of [rim*1.8,H-rim*1.8]){
    g.fillStyle='#141b3088';g.fillRect(x-1,y-1,3,3)
    g.fillStyle='#fffbe4bb';g.fillRect(x-1,y-1,2,1)
   }
  }
  // Work in physical proportions, even on very long fascia panels.
  g.save()
  const w=H*ratio
  g.scale(W/w,1);g.translate(w/2,H/2)
  g.textBaseline='middle';g.textAlign='center';g.fillStyle=fg
  const font=size=>{g.font='900 '+size+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif'}
  const draw=(s,x,y,max)=>{
   g.shadowColor='#080d2959';g.shadowOffsetY=large?2:1;g.shadowBlur=1
   g.fillText(s,x,y,max)
  }
  if(vertical){
   const chars=Array.from(text.replace(/\s/g,'')),step=Math.min(w*1.62,H*.9/chars.length)
   font(Math.min(w*.8,step*.93))
   chars.forEach((ch,i)=>{
    g.save();g.translate(0,(i-(chars.length-1)/2)*step)
    if('ーｰ'.includes(ch))g.rotate(Math.PI/2)
    draw(ch,0,0,w*.85);g.restore()
   })
  }else{
   if(tall)g.rotate(Math.PI/2)
   const width=tall?H:w,height=tall?w:H
   const serif=/そば|そ ば|神田|宵火|宵 火|千鳥|麻 雀/.test(text)
   if(serif)g.font='bold '+height*.72+'px "Hiragino Mincho ProN","Noto Serif CJK JP",serif'
   else font(height*(/^[A-Z0-9 ]+$/.test(text)?.91:.76))
   const measured=g.measureText(text),extent=Math.min(width*.91,measured.width)
   const shift=(measured.actualBoundingBoxAscent-measured.actualBoundingBoxDescent)/2
   const y=Number.isFinite(shift)?shift:0
   const letters=Array.from(text)
   const spread=large&&letters.length>1&&extent<width*.63&&!/\s/.test(text)
   if(spread){
    const spacing=Math.min(height*.22,(width*.73-extent)/(letters.length-1))
    let left=-(extent+spacing*(letters.length-1))/2
    for(const ch of letters){
     const advance=g.measureText(ch).width
     draw(ch,left+advance/2,y,advance*1.05)
     left+=advance+spacing
    }
   }else draw(text,0,y,width*.91)
   if(large&&extent<width*.7){
    const gap=spread?Math.min(width*.73,extent+height*.22*(letters.length-1)):extent
    for(const side of [-1,1]){
     g.fillStyle=fg;g.globalAlpha=.72
     g.fillRect(side*(gap/2+height*.19),-height*.025,side*(width*.445-gap/2-height*.19),height*.05)
    }
   }
  }
  g.restore()
 })
}
