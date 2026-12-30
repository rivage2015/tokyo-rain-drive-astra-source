// Detached canvases only. No WebGL materials, scene nodes or active textures.
// Budget measures RGBA pixels, not browser overhead or total GPU memory.
export function facadeCache(limit=32*1024*1024){
 const stock=new Map()
 let bytes=0
 const rank=id=>id==='stationWindows'?4:id==='wako'?3:
   ['nissan','gardenStone','maruGranite','maruBrick','wako-tower'].includes(id)?2:1
 function remove(id,release){
  const item=stock.get(id)
  if(!item)return
  stock.delete(id);bytes-=item.size
  if(release)item.image.width=item.image.height=1
  else return item.image
 }
 return {
  has(id){return stock.has(id)},
  take(id){return remove(id,false)},
  put(id,image){
   const size=image.width*image.height*4,priority=rank(id)
   remove(id,true)
   while(bytes+size>limit){
    let victim=null,lowest=priority
    for(const [key,value] of stock){
     if(value.priority<=lowest&&(victim===null||value.priority<lowest)){
      victim=key;lowest=value.priority
     }
    }
    if(victim===null){image.width=image.height=1;return}
    remove(victim,true)
   }
   stock.set(id,{image,size,priority});bytes+=size
  },
  clear(){for(const id of stock.keys())remove(id,true)},
  get bytes(){return bytes}
 }
}
