import assert from 'node:assert/strict';
import fs from 'node:fs';
for(const root of ['dist','dist/pc']){
 const {syncNitroSpeed}=await import('./'+root+'/nitro-speed-hud.js');
 const {tickNitro,boost,nitroView,claimCue,unlockNitro}=await import('./'+root+'/shibuya/taxi-nitro.js');
 const panel={hidden:true},digits={textContent:'0'},s={taxi:true,fokus:null,virtualC1:false,highway:{},car:{speed:80/3.6}};
 let sync=(blocked=false)=>syncNitroSpeed(panel,digits,nitroView(s),s,blocked);
 sync();assert(panel.hidden);
 tickNitro(s,20);claimCue(s);tickNitro(s,10);unlockNitro(s);sync();assert(panel.hidden);
 assert(boost(s));sync();assert(!panel.hidden&&digits.textContent==='80');
 s.car.speed=173.4/3.6;sync();assert(!panel.hidden&&digits.textContent==='173');
 sync(true);assert(panel.hidden);sync(false);assert(!panel.hidden);
 s.fokus={};sync();assert(panel.hidden);s.fokus=null;
 s.virtualC1=true;sync();assert(panel.hidden);s.virtualC1=false;
 const before=s.car.speed;tickNitro(s,30);sync();assert(panel.hidden&&nitroView(s).charge>0&&s.car.speed===before);
 tickNitro(s,5);sync();assert(panel.hidden);
 const html=fs.readFileSync(root+'/tokyo.html','utf8'),main=fs.readFileSync(root+'/tokyo-main.js','utf8'),css=fs.readFileSync(root+'/nitro-speed-hud.css','utf8');
 assert(html.includes('id="nitroSpeed" hidden')&&html.includes('id="nitroSpeedKmh"'));
 assert(main.includes("syncNitroSpeed($('nitroSpeed'),$('nitroSpeedKmh'),n,s,!!(mode||quiet||switchingVehicle))"));
 assert(css.includes('pointer-events:none')&&css.includes('[inert]')&&css.includes('body:has(#nightStarts[open])'));
 console.log(root,'speed shows only during active taxi boost, actual value, switches and charging hidden, no speed change: PASS');
}
