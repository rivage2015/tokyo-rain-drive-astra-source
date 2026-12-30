// One drawing program, two callers: finish synchronously for a close view,
// or yield between original strokes while streaming a distant building.
export function slicedPaint(steps){
 function paint(...args){
  for(const _ of steps(...args)){}
 }
 paint.steps=steps
 return paint
}

// Canvases are private until all strokes are complete. A nearer cell may take
// over another cell's job for the same atlas, never restart it. No timer
// callbacks survive disposal, teleports or a change of renderer.
export function facadeJobs(surfaces){
 const staged=new Map()
 let forecast=[]
 function advance(id){
  const src=surfaces.get(id)
  if(!src?.paint.steps)return true
  let item=staged.get(id)
  if(!item){
   const canvas=document.createElement('canvas')
   canvas.width=src.w;canvas.height=src.h
   item={canvas,job:src.paint.steps(canvas.getContext('2d'),src.w,src.h)}
   staged.set(id,item)
  }
  if(!item.job)return true
  if(!item.job.next().done)return false
  item.job=null
  return true
 }
 function discard(id,item){
  staged.delete(id)
  item.canvas.width=item.canvas.height=1
 }
 return {
  advance,
  take(id){
   const item=staged.get(id)
   if(!item)return
   // Jumping to a sight or teleporting to a close view must never show gaps.
   while(item.job)advance(id)
   staged.delete(id)
   return item.canvas
  },
  plan(candidates,known,limit){
   // Keep all in-progress demand work. Limit speculative memory separately.
   forecast=[]
   for(const [id,item] of staged){
    if(!candidates.has(id)||known(id))discard(id,item)
    else limit-=item.canvas.width*item.canvas.height*4
   }
   for(const [id] of [...candidates].sort((a,b)=>a[1]-b[1])){
    if(known(id))continue
    if(!staged.has(id)){
     const src=surfaces.get(id),bytes=src.w*src.h*4
     if(bytes>limit)continue
     limit-=bytes
    }else if(!staged.get(id).job)continue
    forecast.push(id)
   }
  },
  warm(known,ms){
   if(!forecast.length)return
   const end=performance.now()+ms
   do{
    const id=forecast[0]
    if(known(id)||advance(id))forecast.shift()
   }while(forecast.length&&performance.now()<end)
  },
  clear(){
   for(const [id,item] of staged)discard(id,item)
   forecast=[]
  }
 }
}
