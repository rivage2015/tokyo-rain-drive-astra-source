export const visits={
 bunka:[[-266,-60],[-335,-111],[-320,-146]],
 parco:[[25,-305]],
 tower:[[96,-249],[147,-210],[204,-184],[208,-260]],
 miyashita:[[246,-288],[331,-245]],
 cross:[[349,-35],[199,15]],
 sakura:[[163,80],[230,265],[271,304]],
 cerulean:[[270,370],[212,348],[229,293],[152,273],[88,303]],
 '109':[[68,257],[13,130],[112,78],[164,55],[169,15],[83,7]]
}

// Stops are chosen on the through side of the landmark. Individual map
// destinations still use the original entrance coordinates.
export function tourRoute(plan,car,id){
 const path=[];
 let start=car;
 for(const [x,z] of visits[id]){
   const leg=plan(start,{x,z});
   if(!leg||leg.disconnected||!leg.path.length)return null;
   for(const p of leg.path){
     const prev=path.at(-1),length=prev?Math.hypot(prev.x-p.x,prev.z-p.z):0;
     if(prev&&length<.05)continue;
     path.push({...p,d:(prev?.d||0)+length});
   }
   start=path.at(-1);
 }
 return path.length>1?{path,through:true}:null;
}
