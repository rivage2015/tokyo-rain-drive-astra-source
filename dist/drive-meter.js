// Foreground driving intervals only. These measure frame pacing, not GPU time.
export function driveMeter(canvas,gl){
 const panel=document.createElement('div')
 panel.style.cssText='position:fixed;left:max(9px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));z-index:100000;pointer-events:none;white-space:pre;font:600 12px/1.45 ui-monospace,monospace;color:#fff7dd;background:#03101bd9;padding:7px 10px;border-radius:9px;text-align:left;letter-spacing:0'
 panel.hidden=true
 canvas.parentNode.append(panel)
 let last=null,total=0
 const times=[]
 return (ms,renderer,scale,quality)=>{
   if(ms==null){
     if(last!==null){last=null;times.length=0;total=0;panel.hidden=true}
     return
   }
   if(last===null){last=ms;panel.textContent='v32  計測中…';panel.hidden=false;return}
   const step=ms-last;last=ms
   if(step<=0)return
   times.push(step);total+=step
   if(total<1000)return
   times.sort((a,b)=>a-b)
   const avg=total/times.length,p95=times[Math.ceil(times.length*.95)-1]
   panel.textContent=[
    'v32  '+quality+'  '+(gl?'WebGL':'CPU'),
    (1000/avg).toFixed(1)+' FPS   平均 '+avg.toFixed(1)+' ms',
    'P95 '+p95.toFixed(1)+' ms   >20ms '+times.filter(t=>t>20).length+'回',
    canvas.width+'×'+canvas.height+(gl?'  自動 '+Math.round(100*scale)+'%':''),
    gl?'路面反射 '+(renderer.wetSize?renderer.wetSize+'px':'OFF')+'  光芒 '+renderer.mistCount+'灯':'軽量描画'
   ].join('\n')
   times.length=0;total=0
 }
}
