// A single invitation per continuous highway ride; only active taxi gameplay counts.
export const HIGHWAY_INVITE_SECONDS=60;
export const HIGHWAY_ATTENTION_SECONDS=30;
export const HIGHWAY_INVITE_LINE='あれ？左下がなんだか眩しくないですか？';
export const HIGHWAY_INVITE_VOICE_SECONDS=3.456;
export function makeHighwayInvite(){
 let segment=null,seconds=0,offered=false,opened=false,retired=false,spoken=false,speechUntil=0;
 const reset=()=>{segment=null;seconds=0;offered=false;opened=false;retired=false;spoken=false;speechUntil=0};
 const attention=()=>offered&&!opened&&seconds<HIGHWAY_INVITE_SECONDS+HIGHWAY_ATTENTION_SECONDS;
 function tick(highway,taxi,elapsed){
  if(!highway){reset();return}
  if(highway!==segment){reset();segment=highway;return}
  if(!taxi){seconds=0;if(offered){offered=false;retired=true}return}
  if(retired)return
  if(Number.isFinite(elapsed)&&elapsed>0)seconds+=elapsed
  if(seconds>=HIGHWAY_INVITE_SECONDS)offered=true
 }
 return {tick,reset,open(){if(offered)opened=true},
  claimSpeech(){if(!attention()||spoken)return false;spoken=true;speechUntil=seconds+HIGHWAY_INVITE_VOICE_SECONDS+.5;return true},
  get reservesSpeech(){return !!segment&&!retired&&((!offered&&seconds>=HIGHWAY_INVITE_SECONDS-10)||(attention()&&!spoken)||(spoken&&seconds<speechUntil))},
  get offered(){return offered},get attention(){return attention()}};
}
// Move the existing button (rather than duplicating its handler). Preserve
// the normal menu's order, and retain the accessible resume button.
export function bindHighwayInvite(invite,{menu,settings,vehicle,error,title}){
 function update(eligible,entering=false){
  const promote=!!eligible&&invite.offered;
  if(promote&&entering)invite.open()
  menu.classList.toggle('highwayInviteAttention',!!eligible&&invite.attention);
  if(settings.classList.contains('highwayVehicleOffer')===promote)return
  settings.classList.toggle('highwayVehicleOffer',promote)
  if(promote){
   settings.insertBefore(vehicle,settings.firstElementChild)
   vehicle.after(error)
  }else{
   settings.insertBefore(vehicle,title)
   settings.insertBefore(error,title)
  }
 }
 return {update}
}
