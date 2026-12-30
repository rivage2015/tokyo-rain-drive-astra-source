// Measure actual foreground frame intervals, independent of simulation time.
// Limit initial framebuffer work before the first timing samples arrive.
export function initialScale(w,h,dpr=1){
 const ratio=Math.max(1.55,Math.min(3,dpr||1))
 const pixels=Math.min(3720000,w*h*ratio*ratio)
 return Math.max(.64,Math.min(1,Math.floor(100*Math.sqrt(1550000/pixels))/100))
}
export function frameQuality(){
 const intervals=[]
 let elapsed=0,slow=0,steady=0,sinceRaise=Infinity,wait=0,backoff=0
 function clearWindow(){intervals.length=0;elapsed=slow=0}
 function reset(){
   clearWindow()
   steady=wait=backoff=0
   sinceRaise=Infinity
 }
 function sample(ms,scale,floor=.64){
   if(!Number.isFinite(ms)||ms<=0)return scale
   const pct=Math.round(scale*100)
   intervals.push(ms)
   elapsed+=ms
   if(ms>20)slow++
   // React to sustained stalls without treating one asset upload as overload.
   const severe=elapsed>=250&&intervals.length>=6&&slow>=intervals.length*.7
   if(!severe&&(elapsed<800||intervals.length<6))return scale
   intervals.sort((a,b)=>a-b)
   const p95=intervals[Math.ceil(.95*intervals.length)-1]
   const duration=elapsed,avg=elapsed/intervals.length
   clearWindow()
   sinceRaise+=duration
   wait=Math.max(0,wait-duration)
   if(severe||p95>20){
     steady=0
     if(sinceRaise<=1800){
       backoff=Math.min(24000,backoff?backoff*2:6000)
       wait=backoff
     }
     sinceRaise=Infinity
     return Math.max(Math.round(floor*100),pct-(severe?9:3))/100
   }
   if(wait||pct>=100||p95>18||avg>17.3){
     steady=0
     return scale
   }
   steady+=duration
   if(steady<(pct<76?3200:5600))return scale
   steady=sinceRaise=0
   return Math.min(100,pct+3)/100
 }
 return {reset,sample}
}
