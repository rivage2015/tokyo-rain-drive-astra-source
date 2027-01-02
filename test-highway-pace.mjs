import assert from 'node:assert/strict';
import fs from 'node:fs';
for(const root of ['dist','dist/pc']){
 const {createState,attach}=await import('./'+root+'/shibuya/game.js?v=c1left87');
 const {setTourRoad}=await import('./'+root+'/shibuya/c1-path.js?v=ramp78');
 const {rewindHighway}=await import('./'+root+'/shibuya/highway-rewind.js');
 const {taxiLimitKmh,briskApproachKmh}=await import('./'+root+'/shibuya/taxi-speed.js');
 const {NITRO_SECONDS,NITRO_RECHARGE,NITRO_CUE_SECONDS,NITRO_LINE,tickNitro,boost,nitroView,claimCue,cueReady,unlockNitro}=await import('./'+root+'/shibuya/taxi-nitro.js');
 const {makeGuide}=await import('./'+root+'/taxi-guide.js');
 const s=createState(),ctl=attach(s,()=>{},()=>{},()=>null);
 s.taxi=true;s.hurry=true;s.autoDrive=true;s.nightRun=true;s.destination={toExpress:true,fixedApproach:true};
 assert.equal(taxiLimitKmh(s),60);assert.equal(briskApproachKmh,60);s.hurry=false;assert.equal(taxiLimitKmh(s),50);s.hurry=true;
 setTourRoad(true,true);ctl.express(true,12,0);
 assert(!s.hurry&&s.taxi&&s.autoDrive&&taxiLimitKmh(s)===60);
 for(let i=0;i<10*90;i++){ctl.update(1/90,{right:0,up:0,drift:false});assert(s.car.speed*3.6<=60.00001)}
 assert(s.highway.traffic.some(v=>v.visible));
 s.hurry=true;assert.equal(taxiLimitKmh(s),100);
 assert(rewindHighway(s,ctl)&&s.hurry&&taxiLimitKmh(s)===100);
 s.hurry=false;assert(rewindHighway(s,ctl)&&!s.hurry&&taxiLimitKmh(s)===60);
 assert.equal(NITRO_CUE_SECONDS,20);assert.equal(NITRO_SECONDS,30);assert.equal(NITRO_RECHARGE,5);
 tickNitro(s,19.99);assert(!cueReady(s)&&!claimCue(s));
 tickNitro(s,.01);assert(cueReady(s));
 const guide=makeGuide(()=>{}),clock={clock:0};
 guide.speak(clock,'既存の字幕',3);
 assert(guide.busy(clock)&&!claimCue(s,guide.busy(clock)));
 clock.clock=3.01;assert(!guide.busy(clock)&&claimCue(s,guide.busy(clock)));
 guide.speak(clock,NITRO_LINE,10);
 tickNitro(s,10);assert(!unlockNitro(s,guide.busy(clock,NITRO_LINE))&&!nitroView(s).visible);
 clock.clock+=10.01;assert(!guide.busy(clock,NITRO_LINE)&&unlockNitro(s,guide.busy(clock,NITRO_LINE)));
 assert(boost(s));assert.equal(taxiLimitKmh(s),180);
 tickNitro(s,29.99);assert(nitroView(s).active);tickNitro(s,.01);assert.equal(nitroView(s).charge,5);assert(!boost(s));tickNitro(s,4.99);assert(!boost(s));tickNitro(s,.01);assert(nitroView(s).ready);
 // A decoding/playing voice reserves the subtitle even at a later clock.
 guide.speak(clock,'先の音声',3,{finished:false,audible:false});clock.clock+=100;assert(guide.busy(clock));
 guide.reset();assert(!guide.busy(clock));
 // Existing sport mode and player-controlled pace remain independent.
 s.fokus={};s.hurry=true;ctl.express(true,12,0);assert(s.hurry&&s.highway.emptyRoad&&!boost(s));
 const main=fs.readFileSync(root+'/tokyo-main.js','utf8');
 assert(main.includes('setHurry(!fromHighway)')&&main.includes('syncNitro();syncHurry();'));
 assert(main.includes('const guideBusy=!!narration||guide.busy(s);')&&main.includes("claimCue(s,guideBusy)")&&main.includes("!guideBusy&&highwayInvite.claimSpeech()")&&main.includes("!guideBusy&&rewindPrompt.claim()"));
 assert(main.includes('unlockNitro(s,narration?.line===NITRO_LINE||guide.busy(s,NITRO_LINE))'));
 assert(main.includes("$('hud').inert=!!mode;syncNitro();"));
 console.log(root,'60 normal highway, 100 hurry, rewind preserve, 20s guide waits for voice/captions, 30s active, 5s charge, city/sports unchanged PASS');
}
