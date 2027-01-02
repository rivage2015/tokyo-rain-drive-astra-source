import assert from 'node:assert/strict';
for(const p of ['dist','dist/pc']){
 const {createState,attach}=await import('./'+p+'/shibuya/game.js?v=c1left87');
 const {setTourRoad}=await import('./'+p+'/shibuya/c1-path.js?v=ramp78');
 const {canRewind,rewindHighway,makeRewindPrompt}=await import('./'+p+'/shibuya/highway-rewind.js');
 const s=createState(),ctl=attach(s,()=>{},()=>{},()=>null);setTourRoad(true,true);s.taxi=true;s.hurry=true;
 assert(!canRewind(s));ctl.express(true,12,2200);assert(!s.hurry);s.hurry=true;s.view=2;s.assist=false;const old=s.highway;
 assert(canRewind(s)&&rewindHighway(s,ctl));assert.notEqual(s.highway,old);assert.equal(s.highway.d,0);assert.equal(s.view,2);assert(s.autoDrive&&s.taxi&&s.hurry&&!s.assist);assert(s.highway.traffic.some(c=>c.visible));
 for(let i=0;i<450;i++)ctl.update(1/45,{right:0,up:0,drift:false});
 assert(s.highway.d>0&&!s.highway.wall);
 s.fokus={};s.fokusTransmission={gear:5,serial:3};s.autoDrive=false;s.freeSteering=true;
 assert(rewindHighway(s,ctl));assert.equal(s.highway.d,0);assert.equal(s.car.speed,0);assert.equal(s.fokusTransmission.gear,1);assert(s.highway.emptyRoad&&!s.autoDrive&&s.freeSteering);
 s.virtualC1=true;assert(!rewindHighway(s,ctl));
 const prompt=makeRewindPrompt(),h={};prompt.tick(h,true,119);assert(!prompt.attention());prompt.tick(h,true,1);assert(prompt.attention()&&prompt.claim()&&!prompt.claim());prompt.open();assert(!prompt.attention());prompt.used();prompt.tick({},true,130);assert(!prompt.attention());prompt.reset();prompt.tick(h,true,150);assert(!prompt.attention());
 console.log(p,'rewind: auto/MT/manual, new traffic, same user settings, 120s/30s flash PASS')
}
