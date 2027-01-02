// Game-only taxi boost. State belongs to this highway ride, never a real car.
export const NITRO_KMH=180,NITRO_SECONDS=30,NITRO_RECHARGE=5,NITRO_CUE_SECONDS=20;
export const NITRO_LINE='お急ぎでしたら、少し急ぎますよ。……もしかして、お手洗いですか？ ここだけの秘密にしてくださるなら、ニトロも使えますよ。';
export const eligible=s=>!!(s.highway&&s.taxi&&!s.fokus&&!s.virtualC1);
export const active=s=>eligible(s)&&(s.highway.nitro?.active||0)>0;
function state(s){return s.highway.nitro??={active:0,charge:0,elapsed:0,spoken:false,unlocked:false,cueHold:0}}
export function boost(s){
 if(!eligible(s))return false;
 const n=state(s);
 if(!n.unlocked||n.active>0||n.charge>0)return false;
 n.active=NITRO_SECONDS;delete n.settle;n.returnLeft=false;s.highway.autoTime=0;s.highway.cool=0;return true
}
export function tickNitro(s,dt){
 if(!s.highway)return;
 if(!eligible(s)){delete s.highway.nitro;return}
 const n=state(s);n.elapsed+=dt;if(n.cueHold>0)n.cueHold=Math.max(0,n.cueHold-dt);
 if(n.active>0){n.active=Math.max(0,n.active-dt);if(n.active<1e-7){n.active=0;n.charge=NITRO_RECHARGE;n.settle=0;n.returnLeft=!!s.autoDrive;s.highway.autoTime=0;s.highway.cool=0;if(s.highway.change?.lane>0&&s.highway.target<0)s.highway.change=null}}
 else {if(n.charge>0){n.charge=Math.max(0,n.charge-dt);if(n.charge<1e-7)n.charge=0}if(n.settle!=null)n.settle+=dt}
}
// End boost and restore the posted game limit immediately, but do not
// teleport velocity to the limit. Coasting/braking remains in the road
// physics; the timer and UI never extend the boost.
export function settling(s){return eligible(s)&&!active(s)&&s.highway.nitro?.settle!=null}
export function motionCeiling(s,limit,v,dt){
 if(!settling(s)||v<=limit)return limit;
 const t=Math.min(1,s.highway.nitro.settle/.45);
 const rate=1.2+3.1*t*t*(3-2*t); // smooth onset, same 4.3m/s² as the taxi pilot
 return Math.max(limit,v-rate*dt)
}
export function finishSettling(s,v,limit){
 if(settling(s)&&v<=limit+1e-6)delete s.highway.nitro.settle
}
export function returnToLeft(s){return eligible(s)&&!!s.highway.nitro?.returnLeft}
export function finishReturn(s){if(s.highway?.nitro)s.highway.nitro.returnLeft=false}
export function cueReady(s){return eligible(s)&&state(s).elapsed>=NITRO_CUE_SECONDS&&!state(s).spoken}
export function claimCue(s,busy=false){if(busy||!cueReady(s))return false;const n=state(s);n.spoken=true;n.cueHold=10;return true}
export function unlockNitro(s,voicePending=false){if(!eligible(s))return false;const n=state(s);if(n.spoken&&!voicePending&&n.cueHold<1e-7)n.unlocked=true;return n.unlocked}
export function nitroView(s){
 if(!eligible(s))return {visible:false,active:false,charge:0,seconds:0};
 const n=state(s);return {visible:n.unlocked,active:n.active>0,charge:n.charge,seconds:Math.ceil(n.active||n.charge),ready:n.unlocked&&!n.active&&!n.charge}
}
