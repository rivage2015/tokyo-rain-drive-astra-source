import assert from 'node:assert/strict';
for(const root of ['dist','dist/pc']){
 const {trafficSignal,strictOpposingStop}=await import('./'+root+'/shibuya/autodrive.js?v=gridlock98');
 const {trafficPaths,sample}=await import('./'+root+'/shibuya/routes.js');
 const {stopLines,signalState,signalPhase}=await import('./'+root+'/shibuya/lights.js?v=gridlock98');
 const path=trafficPaths[5],west=stopLines(path).find(v=>v.id===128),east=stopLines(trafficPaths[0]).find(v=>v.id===14);
 const direction={group:east.group,fx:east.fx,fz:east.fz};
 assert(strictOpposingStop(direction,west));assert(!strictOpposingStop(direction,east));
 function npc(p,bar,delta){const d=bar.d+delta;return {...sample(p,d),path:p,d,total:p.at(-1).d,speed:8.2,stopped:false,crossUntil:0,cruise:10}}
 let t=0;while(signalPhase(west.id,t)<8.3||signalPhase(west.id,t)>8.8)t+=.05;
 const opposing=npc(path,west,-7),old=npc(path,west,-7);
 // Only directional amber anticipation applies before the actual yellow.
 assert.equal(signalState(west.id,t),2);
 assert(Number.isFinite(trafficSignal(opposing,t,[],direction)));
 assert.equal(trafficSignal(old,t,[]),Infinity);
 const forward=npc(trafficPaths[0],east,-7),prior=npc(trafficPaths[0],east,-7);
 assert.equal(trafficSignal(forward,t,[],direction),trafficSignal(prior,t,[]));
 assert.equal(forward.signal,prior.signal);assert.equal(forward.greenPace,prior.greenPace);
 let yellow=t;while(signalState(west.id,yellow)!==1)yellow+=.02;
 const before=npc(path,west,-2.5);assert(Number.isFinite(trafficSignal(before,yellow,[],direction)));
 const inside=npc(path,west,+6);assert.equal(trafficSignal(inside,yellow,[],direction),Infinity);
 assert.equal(inside.crossing,6);
 console.log(root,'late-green opposing wait, preceding identical, yellow stop, committed clear PASS');
}
