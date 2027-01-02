// Menu input uses rising edges from the same snapshot as the rest of the
// game. Never synthesize Enter globally: behind a modal it could start a ride.
const enabled=el=>!!el&&!el.disabled&&!el.closest('[hidden],[inert],[aria-disabled="true"]')&&el.getClientRects().length>0
function focus(el){
 if(!enabled(el))return
 el.setAttribute('data-pad-focus','')
 el.focus({preventScroll:true})
 el.scrollIntoView({block:'nearest',inline:'nearest'})
}
function cycle(items,current,step){
 if(!items.length)return
 const i=items.indexOf(current)
 focus(items[i<0?(step>0?0:items.length-1):(i+step+items.length)%items.length])
}
function adjust(el,dir){
 if(el.tagName==='SELECT'){
  const n=el.options.length
  if(n){
   el.selectedIndex=(el.selectedIndex+dir+n)%n
   el.dispatchEvent(new Event('change',{bubbles:true}))
  }
 }else{
  const n=Number(el.max)>=100?5:1
  if(dir>0)el.stepUp(n);else el.stepDown(n)
  el.dispatchEvent(new Event('input',{bubbles:true}))
  el.dispatchEvent(new Event('change',{bubbles:true}))
 }
}
function activate(el){
 if(!enabled(el))return
 el.click()
 // Touch handlers may blur a button after a click. Keep the highlight on
 // a toggle, unless its handler closed the menu or moved focus elsewhere.
 if(document.activeElement===document.body&&enabled(el))focus(el)
}
const direction=(pad,a,b)=>pad.tap(a)?-1:pad.tap(b)?1:0

export function panelInput(pad,root,primary,{horizontal=true,selector='button,select,input[type="range"],a.home,a.taxiEntry'}={}){
 const v=direction(pad,12,13),h=horizontal?direction(pad,14,15):0
 if(!v&&!h&&!pad.tap(0))return false
 const rows=[...root.querySelectorAll(selector)].filter(enabled)
 const el=rows.includes(document.activeElement)?document.activeElement:null
 if(h&&el?.matches('select,input[type="range"]'))adjust(el,h)
 else if(v||h)cycle(rows,el,v||h)
 else if(el&&!el.matches('select,input[type="range"]'))activate(el)
 else if(el&&el.id!=='spots')cycle(rows,el,1)
 else primary()
 return true
}

// Square is a full-settings shortcut, not an autopilot or tray shortcut.
// Return undefined when it was not pressed; return the caller's closed mode
// when the full menu is already open. The normal panel controls stay intact.
export function squareMenuAction(pad,mode,full='settings',closed=''){
 if(!pad.tap(2))return undefined
 return mode===full?closed:full
}
