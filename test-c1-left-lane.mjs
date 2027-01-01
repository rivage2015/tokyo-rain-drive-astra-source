import assert from 'node:assert/strict'
for(const profile of ['dist','dist/pc']){
 const {setTourRoad,loopLength,entryLength}=await import('./'+profile+'/shibuya/c1-path.js?v=ramp78')
 const {createState,attach}=await import('./'+profile+'/shibuya/game.js?v=c1left87')
 const s=createState(),ctl=attach(s,()=>{},()=>{},()=>null)
 s.fokus={};s.taxi=false;s.virtualC1=true;s.rain=true;setTourRoad(false);ctl.express(true,18,4900)
 const start=s.highway.d;let min=Infinity,max=-Infinity,wall=0,peak=0
 for(let i=0;i<150000&&s.highway.d<start+2*loopLength;i++){
   ctl.update(1/45,{up:0,right:0,drift:false})
   const h=s.highway;min=Math.min(min,h.side);max=Math.max(max,h.side);peak=Math.max(peak,s.car.speed);
   if(h.wall)wall++;
   assert(Math.abs(h.side+1.78)<.06,'C1 auto strayed from left lane '+h.side)
   assert(h.emptyRoad&&!h.traffic.some(c=>c.visible)&&!h.oncoming.some(c=>c.visible))
 }
 assert(s.highway.d>=start+2*loopLength);assert.equal(wall,0)
 ctl.toggleAuto();assert(!s.autoDrive)
 for(let i=0;i<100&&s.highway.side<1.3;i++)ctl.update(1/45,{up:.1,right:1,drift:false})
 assert(s.highway.side>.5,'manual steering should freely access right lane')
 ctl.toggleAuto();assert(s.autoDrive)
 const before=s.highway.side;ctl.update(1/45,{up:0,right:0,drift:false});assert(Math.abs(s.highway.side-before)<.2,'handoff must not snap')
 for(let i=0;i<300;i++)ctl.update(1/45,{up:0,right:0,drift:false})
 assert(Math.abs(s.highway.side+1.78)<.06,'auto returns to left')
 console.log(profile,{minSide:min,maxSide:max,peakKmh:peak*3.6,wall,manualRight:before,returnToLeft:s.highway.side})
}
