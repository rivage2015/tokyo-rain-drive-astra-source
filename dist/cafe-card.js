// A note kept with the fare ticket. Nothing to open, copy or send.
export const cardDelay=10000
export const cardMarkup=`<aside hidden id="journeyCard" role="status" aria-live="polite">
 <div class="ticketLine" aria-hidden="true"><i></i><b></b><i></i></div>
 <h2>Rainy Night Café</h2>
 <p>The city sounds softer from here.</p>
 <div class="ticketRoute">Ginza <i></i> Tokyo Station <i></i> Nihonbashi</div>
</aside>`

// Count time on the in-game side of the threshold. Menu and visibility
// pauses may overlap. Do not charge either to the visit, or count them twice.
export function journeyCard(card,now=()=>performance.now(),signal){
 let entered=null,paused=null,menu=false
 card.hidden=true
 function sync(){
  if(entered===null)return
  if(menu||document.hidden)paused??=now()
  else if(paused!==null){entered+=now()-paused;paused=null}
 }
 document.addEventListener?.('visibilitychange',sync,{signal})
 function update(inside){
  if(!inside){
   entered=paused=null
   card.hidden=true
   return
  }
  entered??=now()
  sync()
  if(paused===null&&card.hidden&&now()-entered>=cardDelay)card.hidden=false
 }
 update.setPaused=value=>{menu=value;sync()}
 return update
}
