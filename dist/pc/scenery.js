export function passengerView(hud,refreshMap){
 let timer, down, active=false
 const toggle=hud.querySelector('#mapToggle')
 const settings=document.getElementById('settingsMap')
 const map=hud.querySelector('#mapBtn')
 const mapClose=hud.querySelector('#mapClose')
 function setMap(on){
  for(const button of [toggle,settings])button.setAttribute('aria-pressed',String(on))
  settings.querySelector('b').textContent=on?'ON':'OFF'
  map.hidden=!on
  mapClose.hidden=!on
  if(on)refreshMap()
 }
 toggle.addEventListener('click',()=>{setMap(map.hidden);close()})
 settings.addEventListener('click',()=>setMap(map.hidden))
 mapClose.addEventListener('click',e=>{e.stopPropagation();setMap(false);close()})
 const opener=hud.querySelector('#trayOpen')
 const nitro=hud.querySelector('#nitro')
 const isolated=target=>[toggle,opener,mapClose,nitro].some(b=>b?.contains(target))
 function close(){
  clearTimeout(timer)
  hud.classList.remove('tray')
 }
 function reveal(){
  if(!active)return
  clearTimeout(timer)
  hud.classList.add('tray')
  timer=setTimeout(close,3000)
 }
 // Nitro is an independent gameplay tap, not a request for the passenger tray.
 hud.addEventListener('click',e=>{if(!isolated(e.target))reveal()},true)
 hud.addEventListener('focusin',e=>{if(!isolated(e.target)&&e.target.matches(':focus-visible'))reveal()})
 document.addEventListener('keydown',e=>{if(e.key==='Tab')reveal()})
 function tap(e){
  if(!down||down.id!==e.pointerId)return
  const start=down
  down=null
  if(active&&Math.hypot(start.x-e.clientX,start.y-e.clientY)<9){
   if(hud.classList.contains('tray'))close()
   else reveal()
  }
 }
 return {
  close,setMap,
  get mapHidden(){return map.hidden},
  update(enabled){
   if(enabled===active)return
   active=enabled
   hud.classList.toggle('scenery',active)
   down=null
   close()
  },
  start(e){
   if(active&&e.isPrimary)down={id:e.pointerId,x:e.clientX,y:e.clientY}
   return active
  },
  moved(e){
   if(!down)return true
   if(Math.hypot(down.x-e.clientX,down.y-e.clientY)<9)return false
   down=null
   return true
  },
  end(e){if(e.type==='pointerup')tap(e);else down=null}
 }
}

// The same event path is used by mouse, touch and accessible keyboard clicks.
export function bindNitroButton(button,activate){
 button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();button.blur();activate()})
}
