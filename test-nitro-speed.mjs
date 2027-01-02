import assert from 'node:assert/strict';
import fs from 'node:fs';
// Taxi boost has no speed-number UI. Existing game mechanics and the
// ON/OFF/charging indicator remain in place.
for(const root of ['dist','dist/pc']){
 const {tickNitro,boost,nitroView,claimCue,unlockNitro}=await import('./'+root+'/shibuya/taxi-nitro.js');
 const s={taxi:true,fokus:null,virtualC1:false,highway:{},car:{speed:80/3.6}};
 tickNitro(s,20);claimCue(s);tickNitro(s,10);unlockNitro(s);assert(boost(s));
 assert(nitroView(s).active);s.car.speed=173.4/3.6;const before=s.car.speed;
 tickNitro(s,30);assert(!nitroView(s).active&&nitroView(s).charge>0&&s.car.speed===before);
 tickNitro(s,5);assert(nitroView(s).ready);
 const html=fs.readFileSync(root+'/tokyo.html','utf8'),main=fs.readFileSync(root+'/tokyo-main.js','utf8');
 assert(!html.includes('id="nitroSpeed"')&&!html.includes('id="nitroSpeedKmh"')&&!html.includes('nitro-speed-hud.css'));
 assert(!main.includes('syncNitroSpeed')&&!main.includes("('nitroSpeed')"));
 assert(html.includes('id="nitro"')&&main.includes("n.active?'ON '")&&main.includes('n.charge>0'));
 console.log(root,'taxi boost speed digits removed; 30s boost and 5s recharge preserved: PASS');
}
