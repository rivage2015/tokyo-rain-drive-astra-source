// A single optional invitation per continuous highway ride. Only active taxi
// gameplay time counts; the caller excludes menu pauses and hidden tabs.
export const HIGHWAY_INVITE_SECONDS=300;
export function makeHighwayInvite(){
 let segment=null,seconds=0,offered=false,opened=false,retired=false;
 const reset=()=>{segment=null;seconds=0;offered=false;opened=false;retired=false};
 function tick(highway,taxi,elapsed){
  if(!highway){reset();return}
  if(highway!==segment){reset();segment=highway;return}
  if(!taxi){seconds=0;if(offered){offered=false;retired=true}return}
  if(retired||offered)return
  if(Number.isFinite(elapsed)&&elapsed>0)seconds+=elapsed
  if(seconds>=HIGHWAY_INVITE_SECONDS)offered=true
 }
 return {tick,reset,open(){if(offered)opened=true},get offered(){return offered},get attention(){return offered&&!opened}};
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
