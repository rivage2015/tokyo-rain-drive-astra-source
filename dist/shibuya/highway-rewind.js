// Rewind a regular Shibuya tour, not standalone Virtual C1.
export const REWIND_LABEL='首都高入口からやり直す';
export const REWIND_LINE='あれ？ また左下が光ってますね。メニューを開くと、首都高に乗ったところからやり直せますよ。';
export const REWIND_CUE_SECONDS=120,REWIND_FLASH_SECONDS=30;
export const canRewind=s=>!!(s.highway&&!s.virtualC1&&s.car&&!s.visit&&!s.hotelExit);
export function rewindHighway(s,controller){
 if(!canRewind(s))return false;
 const auto=!!s.autoDrive,view=s.view,free=s.freeSteering,assist=s.assist,gear=s.fokusTransmission,unlocked=!!s.highway.nitro?.unlocked;
 // Recreate the entrance traffic, route state, camera and physics. Preserve the selected car and transmission mode.
 controller.express(auto,auto?12:0,0);
 if(unlocked&&s.taxi&&!s.fokus)s.highway.nitro={active:0,charge:0,elapsed:0,spoken:true,unlocked:true,cueHold:0};
 s.view=view;s.assist=assist;s.freeSteering=free;
 s.orbit=s.orbitLeft=s.pitch=0;s.camA=s.car.a;s.sportBox=null;
 if(gear){s.fokusTransmission={...gear,gear:auto?2:1,rpm:760,elapsed:1,shift:0,serial:(gear.serial||0)+1,throttle:0,limiter:false};s.towerGearCap=null}
 return !!s.highway&&s.highway.d===0;
}
export function makeRewindPrompt(){
 let elapsed=0,segment=null,spoken=false,opened=false,used=false;
 function reset(){elapsed=0;segment=null;spoken=opened=used=false}
 function tick(h,eligible,dt){if(!h){reset();return}if(h!==segment){segment=h;elapsed=0;spoken=opened=false}if(eligible&&!used&&Number.isFinite(dt)&&dt>0)elapsed+=dt}
 function attention(){return !!segment&&!used&&!opened&&elapsed>=REWIND_CUE_SECONDS&&elapsed<REWIND_CUE_SECONDS+REWIND_FLASH_SECONDS}
 return {reset,tick,attention,open(){if(attention())opened=true},used(){used=true;opened=true},claim(){if(spoken||!attention())return false;spoken=true;return true},get reserve(){return !spoken&&!used&&!opened&&elapsed>=REWIND_CUE_SECONDS-8&&elapsed<REWIND_CUE_SECONDS+REWIND_FLASH_SECONDS}};
}
