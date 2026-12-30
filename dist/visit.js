import {panelInput} from './menu-pad.js'
import {listeningRoom} from './cafe-ending.js?v=tail11'
import {walkRadius,approachHeight} from './cafe-layout.js'
import {createCafeSlide} from './cafe-slide.js'
import {canVisit,visitPath} from './cafe-path.js'
import {cafePoint} from './district.js?v=club2'
import {ground} from './altitude.js'
import {floorTarget,walkToward,isTap,lookDelta,walkPitchLimit} from './walk-target.js'
const {sin,cos,hypot,atan2,min,max,PI}=Math
const clamp=(n,l,h)=>max(l,min(h,n)),ease=t=>(t=clamp(t,0,1),t*t*(3-2*t))
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// Local curb runs along z + .706x = 10.54. Keep the tyres on asphalt.
const side=(u,y,v)=>[2.85-.576*u+.817*v,y,9.95-.817*u-.576*v]
// Use the same physical layout as the two key clusters on the keyboard.
// Keep the action names in separate text nodes for the game's translator.
function cafeControls(){
 const group=(keys,stick,label)=>`<div><span class="walkKeys" dir="ltr">${keys.map(([code,key])=>`<kbd id="hint${code}">${key}</kbd>`).join('')}</span><i>${stick}</i><strong dir="auto">${label}</strong></div>`
 return `<div id="cafeHelp" hidden role="status" aria-live="polite">
  ${group([['KeyW','W'],['KeyA','A'],['KeyS','S'],['KeyD','D']],'L','移動')}
  ${group([['ArrowUp','↑'],['ArrowLeft','←'],['ArrowDown','↓'],['ArrowRight','→']],'R','視点変更')}
 </div>`
}
export function visit({s,render,pad,canvas,leave,stop=null,street=null,exitNow=false,listen,needle,cue,finish,rainReady,waitingForFarewell}){
 const cafe=!street&&(!stop||stop.includes('雨の夜のカフェ'))
 const station=stop==='東京駅・丸の内'
 const car=s.car,C=cos(car.a),S=sin(car.a)
 const toCurb=(x,z)=>[-.576*(x-2.85)-.817*(z-9.95),.817*(x-2.85)-.576*(z-9.95)]
 function point([x,y,z]){
  if(cafe)return cafePoint([x,y,z])
  const [left,forward]=toCurb(x,z)
  return [car.x-C*left+S*forward,car.y+y,car.z-S*left-C*forward]
 }
 function allowed(x,z,d){
  if(street)return street.clear(x,z)
  if(cafe)return canVisit(x,z,d)
  const [u,v]=toCurb(x,z)
  if(station&&u>1.52){
   const [X,,Z]=point([x,0,z]),dx=6109-X,dz=-2415-Z
   const depth=.966*dx+.258*dz,across=Math.abs(.258*dx-.966*dz)
   if(depth>26&&depth<120&&(across<20||depth>114&&across<72))return true
  }
  return u>1.52&&u<4.25&&Math.abs(v)<8
 }
 const root=document.createElement('div')
 root.id='visit'
 root.classList.add('walkControls')
 root.innerHTML=`<div id="walkLook" aria-hidden="true"></div><div class="vtop"><button id="rideBack">‹ タクシーへ</button><button id="replay">降車を再生</button></div>
 <div id="cafeMove" role="group" aria-label="移動スティック"><i id="cafeMoveKnob"></i></div>
 <div id="cafeLook" role="group" aria-label="視点変更"><i id="cafeKnob"></i></div>
 <div id="walkTo"><button id="guideWalk" class="accent"></button><button id="height">目線を下げる</button></div>
 ${cafe?cafeControls():''}
 <div id="walkInvite"></div>
 <span id="vtip"></span>
 <span id="walkTap" aria-hidden="true"></span>`
 canvas.parentNode.append(root)
 const el=id=>root.querySelector('#'+id)
 const look=el('walkLook')
 let t,x,z,yaw,pitch,slide,drag,goal=null,blockedTime=0,low=false,parked=true,step=0
 const keys=new Set(),events=new AbortController(),on=(n,e,f,capture=false,passive=false)=>n.addEventListener(e,f,{capture,passive,signal:events.signal})
 const nativeTouch=typeof window.TouchEvent==='function'&&(globalThis.navigator?.maxTouchPoints||0)>0
 document.documentElement?.classList.add('walk-gesture-lock')
 const [cx,,cz]=street?[]:point(side(0,0,0)),cab=street?null:{x:cx,z:cz,y:(cafe?ground(cx,cz):car.y)+.02,a:cafe?PI-.332:car.a}
 const v={...s,car:{...s.car,speed:0,steer:0,grade:0,tunnel:false},view:0,orbit:0,pitch:0,zoom:1,traffic:[],autoDrive:false,route:null,road:null,brake:true,gas:false,visit:{cab},sight:{key:'visit',span:3},changeTime:0}
 if(street){
  // Shibuya identifies the player vehicle by reference in the fleet.
  Object.assign(v,{car,streetWalk:true,changeTime:null,road:s.road,traffic:s.traffic,visit:null,reveal:0,ginzaFocus:null,destination:null,nav:null})
  v.sight.key='parked'
  el('rideBack').textContent='乗る'
  el('vtip').textContent='左で移動・右で視点変更'
  el('replay').hidden=el('guideWalk').hidden=true
 }
 let route=[]
 function cancelGoal(){
  goal=null;blockedTime=0;route=[]
 }
 function headFor(target){
  cancelGoal()
  if(!target)return
  route=cafe?visitPath({x,z},target):[target]
  goal=route.shift()??null
 }
 const room=cafe?listeningRoom({root,signal:events.signal,needle,cue,finish,rainReady,reduce:s.reduce}):null
 const help=cafe?el('cafeHelp'):null
 let inputMode
 function showInput(mode){
  if(!help||mode===inputMode)return
  inputMode=mode
  help.classList.toggle('sticks',mode!=='keys')
  help.classList.toggle('pad',mode==='pad')
 }
 showInput(pad.state?.connected?'pad':window.matchMedia?.('(pointer: coarse)').matches?'touch':'keys')
 if(help)on(root,'pointerdown',e=>{if(e.pointerType==='touch')showInput('touch')},true)
 function press(code,down){
  if(keys.has(code)===down)return
  if(down){keys.add(code);showInput('keys')}
  else keys.delete(code)
  if(help)el('hint'+code).classList.toggle('pressed',down)
 }
 const touch={x:0,y:0,rx:0,ry:0},resets=[]
 function releaseInputs(){for(const code of keys)press(code,false);for(const reset of resets)reset()}
 {
  on(window,'blur',releaseInputs)
  on(document,'visibilitychange',()=>{if(document.hidden)releaseInputs()})
  for(const camera of [false,true]){
   const node=el(camera?'cafeLook':'cafeMove')
   const knob=el(camera?'cafeKnob':'cafeMoveKnob')
   const ax=camera?'rx':'x',ay=camera?'ry':'y'
   let owner=null
   function update(e){
    if(e.pointerId!==owner)return
    const r=node.getBoundingClientRect()
    let x=2*(e.clientX-r.left)/r.width-1,y=2*(e.clientY-r.top)/r.height-1
    const d=hypot(x,y)
    const scale=d<.12?0:min(1,(d-.12)/.58)/d
    touch[ax]=x*scale;touch[ay]=y*scale
    knob.style.transform=`translate(${touch[ax]*70}%,${touch[ay]*70}%)`
   }
   function release(){
    owner=null
    touch[ax]=touch[ay]=0
    knob.style.transform=''
   }
   resets.push(release)
   on(node,'pointerdown',e=>{
    if(owner!==null||!ready()||e.button!==0)return
    e.preventDefault();cancelGoal();owner=e.pointerId
    try{node.setPointerCapture(owner)}catch{}
    update(e)
   })
   on(node,'pointermove',update)
   for(const type of ['pointerup','pointercancel','lostpointercapture'])on(window,type,e=>{
    if(owner===e.pointerId)release()
   },true)
  }
 }
 let inside=false,lowering=0,glance=0
 const lowered=()=>low
 function heightLabel(){el('height').textContent=lowered()?'目線を戻す':'目線を下げる'}
 function eyeHeight(){
  const high=1.59+(s.reduce?0:.019*sin(step))
  return high+(1.19-high)*(cafe?ease(lowering):Number(low))
 }
 function reset(){
  releaseInputs();inside=false;glance=0;lowering=Number(low);heightLabel()
  cancelGoal();el('walkTap').classList.remove('pulse')
  room?.reset();delete v.visit?.show;delete v.visit?.seated
  if(help)help.hidden=true
  if(cafe)root.classList.add('escorted')
  t=0;x=.99;z=7.4;yaw=cafe?-.32:.73;pitch=0;slide=0;parked=true;drag=null
  if(street){
   x=street.x;z=street.z;yaw=street.yaw;pitch=street.pitch
   parked=false
  }
  if(station){
   const a=point([x,0,z]),b=point([x+1,0,z]),d=point([x,0,z+1])
   const dx=6109-a[0],dz=-2415-a[2]
   yaw=atan2(dx*(b[0]-a[0])+dz*(b[2]-a[2]),-dx*(d[0]-a[0])-dz*(d[2]-a[2]))
   pitch=.19
  }
 }
 reset()
 // The opening café scene starts on the sidewalk, not inside the cab.
 // Replay still uses the original taxi exit animation.
 let pause=stop?1.25:0,autoExit=cafe||pause>0
 function close(){if(!events.signal.aborted){events.abort();document.documentElement?.classList.remove('walk-gesture-lock');root.remove();leave()}}
 el('rideBack').onclick=close
 el('replay').onclick=()=>{reset();parked=false}
 el('height').onclick=()=>{low=!low; heightLabel()}
 function exitCab(){
  if(parked){parked=false;t=s.reduce?5.4:0}
  else t=5.4
 }
 if(exitNow&&!street)exitCab()
 function interact(){if(inside&&root.classList.contains('listeningQuiet')){room.wake();return}
  if(street||t>=5.4)close();else exitCab()}
 el('guideWalk').onclick=exitCab
 on(window,'blur',()=>{drag=null;cancelGoal()})
 on(window,'keydown',e=>{
  if(e.code==='Escape'){e.stopImmediatePropagation();return close()}
  if(e.code==='KeyE'&&!e.repeat){e.stopImmediatePropagation();return interact()}
  if(/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)){
   if(e.metaKey||e.ctrlKey||e.altKey||e.target?.tagName==='INPUT')return
   e.preventDefault();cancelGoal();press(e.code,true)
  }
 },true)
 on(window,'keyup',e=>press(e.code,false))
 // The projection is shared by both renderers (perspective vertical FOV).
 function localFloor(X,Z){
  if(street)return street.floor(X,Z)
  if(cafe)return approachHeight(X,Z)
  if(station){const [wx,,wz]=point([X,0,Z]);return ground(wx,wz)-car.y}
  return 0
 }
 function tapToWalk(e){
  const rect=canvas.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  const u=2*(e.clientX-rect.left)/rect.width-1,vv=1-2*(e.clientY-rect.top)/rect.height
  if(Math.abs(u)>1||Math.abs(vv)>1)return
  const target=floorTarget({x,z,yaw,pitch,height:eyeHeight(),
   fov:innerHeight>innerWidth?84:72,aspect:rect.width/rect.height,u,v:vv,floor:localFloor,maxDistance:24})
  // Floor rays through a window stop on the current side of the glass.
  // Crossing the threshold is still possible by aiming through the door.
  if(cafe&&target&&z*target.z<0){
   const cross=x+(target.x-x)*z/(z-target.z)
   if(Math.abs(cross)>.81-walkRadius){
    const edge=z<0?-.45:1.04
    const t=clamp((edge-z)/(target.z-z),0,1)
    target.x=x+(target.x-x)*t;target.z=z+(target.z-z)*t
   }
  }
  headFor(target)
  if(goal){
   const r=root.getBoundingClientRect(),mark=el('walkTap')
   mark.style.left=(e.clientX-r.left)+'px';mark.style.top=(e.clientY-r.top)+'px'
   mark.classList.remove('pulse');void mark.offsetWidth;mark.classList.add('pulse')
  }
 }
 const ready=()=>cafe?!!v.visit.seated:street?t>=.72||s.reduce:t>=5.4
 // Own the entire walking viewport, independent of the current rendering
 // canvas, HUD layers or Safari's implicit touch pointer capture.
 function beginLook(e){
  e.stopImmediatePropagation()
  if(nativeTouch&&e.pointerType==='touch'&&!e.nativeTouch)return
  if(!ready()||(e.pointerType==='mouse'&&e.button!==0)||drag)return
  if(e.cancelable)e.preventDefault()
  if(!e.nativeTouch)try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,
   moved:false,threshold:e.pointerType==='mouse'?3:6}
 }
 function updateLook(e){
  if(drag?.id!==e.pointerId)return false
  e.stopImmediatePropagation()
  if(e.cancelable)e.preventDefault()
  if(!drag.moved&&!isTap(drag,e.clientX,e.clientY)){drag.moved=true;cancelGoal()}
  if(drag.moved){
   if(inside){room.look();glance=0}
   const {width,height}=canvas.getBoundingClientRect()
   ;({yaw,pitch}=lookDelta(yaw,pitch,e.clientX-drag.lastX,e.clientY-drag.lastY,width,height))
   drag.lastX=e.clientX;drag.lastY=e.clientY
  }
  return true
 }
 function finishLook(e){
  if(drag?.id!==e.pointerId)return false
  // A quick swipe can finish between two rendered frames; include the final
  // coordinates, but do not reinterpret a completed drag as a destination.
  updateLook(e)
  const tap=isTap(drag,e.clientX,e.clientY);drag=null
  if(tap&&ready()&&!inside)tapToWalk(e)
  return true
 }
 function abortLook(e){
  if(drag?.id!==e.pointerId)return
  e.stopImmediatePropagation();drag=null;cancelGoal()
 }
 for(const surface of [look,canvas]){
  on(surface,'pointerdown',beginLook,true)
  on(surface,'pointermove',e=>{if(!updateLook(e))e.stopImmediatePropagation()},true)
  on(surface,'pointerup',e=>{if(!finishLook(e))e.stopImmediatePropagation()},true)
  on(surface,'pointercancel',abortLook,true)
  on(surface,'lostpointercapture',abortLook,true)
 }
 // Fallback when pointer capture is unavailable or the finger leaves the
 // original surface. Only the active look gesture owns these events.
 on(window,'pointermove',updateLook,true)
 on(window,'pointerup',finishLook,true)
 on(window,'pointercancel',abortLook,true)
 // iOS may start its native pan recognizer even if pointer events were
 // consumed. Cancel the touch default from the very first touch event.
 // Use a distinct touch identity, so synthesized pointer events cannot
 // turn the camera twice or convert a swipe into a floor tap.
 if(nativeTouch){
  const touchID=t=>'touch:'+t.identifier
  const gesture=(e,t)=>({nativeTouch:true,pointerType:'touch',pointerId:touchID(t),
   button:0,clientX:t.clientX,clientY:t.clientY,cancelable:e.cancelable,
   preventDefault:()=>e.preventDefault(),stopImmediatePropagation:()=>e.stopImmediatePropagation()})
  for(const surface of [look,canvas])on(surface,'touchstart',e=>{
   if(e.cancelable)e.preventDefault()
   e.stopImmediatePropagation()
   if(!drag&&e.changedTouches.length)beginLook(gesture(e,e.changedTouches[0]))
  },true,false)
  for(const [type,handler] of [['touchmove',updateLook],['touchend',finishLook],['touchcancel',abortLook]]){
   on(window,type,e=>{
    if(!drag||typeof drag.id!=='string')return
    const touch=Array.from(e.changedTouches).find(t=>touchID(t)===drag.id)
    if(!touch)return
    if(e.cancelable)e.preventDefault()
    handler(gesture(e,touch))
   },true,false)
  }
 }
 const manualStep=cafe?createCafeSlide():null
 const held=(a,b)=>+(keys.has('Arrow'+a)||keys.has('Key'+b))
 function move(dt){
  // The path is independent of tap goals. Blur, a held steering key or
  // gamepad drift cannot strand the passenger at the oak doors.
  if(cafe&&!inside){
   const dz=dt*1.61*ease((t-5.4)/.32)
   const Z=z-dz, X=.99*ease(Z/7.4)
   if(!canVisit(X,Z,slide))return
   step+=hypot(X-x,dz)*5.3
   x=X;z=Z
   yaw=-.32*ease((Z-.12)/7.28)
   return
  }
  if(cafe&&!v.visit.seated)return
  const p=pad.drive(false),stick=pad.cameraReady?pad.state:{}
  // Keep the same bindings across the café threshold. A held key must
  // never switch from walking to looking while passing through the door.
  const yawKey=cafe?+keys.has('ArrowRight')-keys.has('ArrowLeft'):held('Right','D')-held('Left','A')
  const walkKey=cafe?+keys.has('KeyW')-keys.has('KeyS'):held('Up','W')-held('Down','S')
  const strafeKey=cafe?+keys.has('KeyD')-keys.has('KeyA'):0
  const pitchKey=cafe?+keys.has('ArrowUp')-keys.has('ArrowDown'):0
  const turn=yawKey+(stick.rx||0)+touch.rx
  const f=walkKey+p.up-touch.y,side=strafeKey+p.right+touch.x
  const tilt=pitchKey+(stick.ry||0)-touch.ry
  if(cafe&&(p.right||p.up||stick.rx||stick.ry))showInput('pad')
  if(turn||f||side||tilt)cancelGoal()
  yaw+=turn*dt*1.74
  pitch=clamp(pitch+tilt*dt,-walkPitchLimit,walkPitchLimit)
  if(inside){
   if(turn||tilt){room.wake();room.look();glance=0}
   return
  }
  const X=x,Z=z,walkSpeed=low?1.23:1.61
  if(goal&&!drag){
   const next=walkToward(x,z,yaw,goal,dt,walkSpeed,route.length ? .003 : (cafe ? .045 : .07))
   yaw=next.yaw
   if(next.arrived){
    if(route.length){
     // Reach each bend before following the next segment. Cutting even 5 cm
     // from a corner can put the next step inside a chair or the door jamb.
     if(allowed(goal.x,goal.z,slide)){x=goal.x;z=goal.z;goal=route.shift();blockedTime=0}
     else if((blockedTime+=dt)>.95)cancelGoal()
    }
    else cancelGoal()
   }
   else if(!next.turning){
    const canMove=allowed(next.x,next.z,slide)
    if(canMove){x=next.x;z=next.z;blockedTime=0}
    else if((blockedTime+=dt)>.95)cancelGoal()
   }
  }else{
   const dx=f*sin(yaw)+side*cos(yaw),dz=-f*cos(yaw)+side*sin(yaw)
   const speed=dt*walkSpeed/max(1,hypot(dx,dz))
   if(cafe&&z<.35){
    const next=manualStep(x,z,dx*speed,dz*speed,slide)
    x=next.x;z=next.z
   }else{
    const nextX=x+dx*speed
    if(allowed(nextX,z,slide))x=nextX
    if(allowed(x,z+dz*speed,slide))z+=dz*speed
   }
  }
  const moved=hypot(x-X,z-Z)
  step+=moved*5.3
 }
 function tick(dt){
  pad.read(true);if(pad.tap(1))return close()
  if(cafe&&!v.visit.seated){ /* automatic arrival, back still works */ }
  else if(street||t<5.4){if(pad.tap(0))interact()}
  else if(panelInput(pad,root,interact,{selector:'button'}))room?.wake()
  if(events.signal.aborted)return
  if(street){
   t+=dt;v.clock+=dt
   const u=s.reduce?1:ease(t/.72)
   if(u===1){
    const n=Math.ceil(dt/.015)
    for(let j=0;j<n;j++)move(dt/n)
   }
   const X=street.start.x+(x-street.start.x)*u,Z=street.start.z+(z-street.start.z)*u
   v.stationRoof=street.covered?.(X,Z)||X>6695&&X<6799&&Math.abs(Z+4294)<3||X>6684&&X<=6695&&Z< -4288&&Z> -4319
   const Y=street.floor(X,Z)+(low?1.19:1.59+(s.reduce?0:.019*sin(step)))-.42*(1-u)
   Object.assign(v.sight,{x:X,y:Y,z:Z,tx:X+sin(yaw),ty:Y+Math.tan(pitch),tz:Z-cos(yaw),walkFov:innerHeight>innerWidth?84:72})
   if(t>=5&&el('vtip').textContent)el('vtip').textContent=''
   listen?.(v.sight,t<.72?'exit':'street');render.render(dt,v);return
  }
  // Keep the normal minimum pause for muted trips. A slow download or
  // longer localized greeting holds only automatic departure.
  if(autoExit){
   pause=Math.max(0,pause-dt)
   if(!parked)autoExit=false
   else if(!pause&&!waitingForFarewell?.()){autoExit=false;exitCab()}
  }
  if(!parked)t+=dt;v.clock+=dt;v.changeTime=t
  const portrait=innerHeight>innerWidth,exit=t<5.4
  v.visit.exit=exit
  let eye,target,fov=portrait?84:72
  if(exit){
   const pull=ease((t-.55)/1.97),go=ease((t-2.58)/1.71),turn=ease((t-4.04)/1.36)
   eye=lerp(side(2.92+pull*(portrait?2.81:1.49),.91+.59*pull,-.06-pull*(stop?.includes("八重洲")?1.72:2.96)),side(4.64,1.66,stop?.includes("八重洲")?-1.65:-2.68),go)
   target=side(.94+.35*pull+1.86*go,.63+.36*pull+.35*go,.34-1.06*pull+.67*go)
   const a=atan2(target[0]-eye[0],eye[2]-target[2]),b=yaw-a
   const look=a+atan2(sin(b),cos(b))*turn
   const h=(target[1]-eye[1])/hypot(target[0]-eye[0],target[2]-eye[2])
   eye=lerp(eye,[x,1.59,z],turn)
   target=[eye[0]+sin(look),eye[1]+h*(1-turn)+Math.tan(pitch)*turn,eye[2]-cos(look)]
   fov=(portrait?61:43)+(portrait?23:29)*ease((t-.6)/1.8)
  }else{
   const n=Math.ceil(dt/.015)
   for(let j=0;j<n;j++){
    const open=cafe&&Math.abs(z)<1.52&&Math.abs(x)<1.24
    if(open&&slide===0&&!inside)cue?.('latch')
    slide=clamp(slide+(open?1.10:-.78)*dt/n,0,.81)
    move(dt/n)
    if(cafe&&!inside&&z<0){
     room.enter(x,z,yaw,pitch,eyeHeight())
     inside=true;drag=null;cancelGoal();releaseInputs()
     el('walkTap').classList.remove('pulse')
     yaw=0;pitch=-.111
     break
    }
   }
   let h=eyeHeight()
   if(cafe){
    if(inside){
     if(room.play(v.visit))return
     const a=room.camera(portrait)
     const wide=portrait?96:clamp(360/PI*Math.atan(.931*innerHeight/innerWidth),55,86)
     fov+=(wide-fov)*(a?.zoom??1)+(a?.extra||0)
     if(a)({x,z,h,yaw,pitch}=a)
     else{
      if(!v.visit.seated){
       releaseInputs();root.classList.remove('escorted')
       yaw=0;pitch=-.111;v.visit.seated=true
      }
      const delta=room.glance(portrait)
      yaw+=delta-glance;glance=delta
      x=0;z=-4.59;h=1.495
     }
    }else{
     v.visit.seated=false
     lowering=s.reduce?Number(low):clamp(lowering+(low?1:-1)*dt/1.15,0,1)
    }
   }
   eye=[x,h,z];target=[x+sin(yaw),h+Math.tan(pitch),z-cos(yaw)]
  }
  if(t<.68){
   const k=ease(t/.68)
   eye=lerp(side(portrait?6.6:5.34,1.62,stop?.includes("八重洲")?-1.66:-2.53),eye,k);target=lerp(side(0,.83,0),target,k);fov=(portrait?79:54)*(1-k)+fov*k
  }
  // Translate target and eye together to avoid tilting the horizon.
  const [wx,,wz]=point(eye)
  const rise=cafe?approachHeight(eye[0],eye[2]):station?ground(wx,wz)-car.y:0
  eye[1]+=rise;target[1]+=rise
  const [X,Y,Z]=point(eye),[tx,ty,tz]=point(target)
  Object.assign(v.car,{x:X,y:Y-1.56,z:Z})
  Object.assign(v.sight,{x:X,y:Y,z:Z,tx,ty,tz,walkFov:fov})
  v.visit.slide=slide;v.rain=s.rain&&(!cafe||eye[2]>1.1)
  root.classList.toggle('exit',exit)
  el('rideBack').textContent=parked?'‹ 運転に戻る':'‹ タクシーへ'
  el('guideWalk').hidden=!exit||autoExit
  el('guideWalk').textContent=parked?'タクシーを降りる':'スキップ ›'
  el('vtip').textContent=cafe?'':exit?(cafe?'日本橋本町　・　雨の夜のカフェ':(stop||'').replace('東京駅 八重洲中央口タクシー乗り場','東京駅 八重洲中央口')):t<11?'左で移動・右で視点変更':''
  const phase=parked?'parked':exit?'exit':inside?room.phase:cafe?(slide>0?'opening':'door'):'street'
  // The music opens with the moving leaves, before the camera crosses.
  const walkIn=phase==='door'?{near:ease(1-(z-1.52)/5.88),
   lead:Math.max(0,(z-1.52)/1.61)+.16*(1-ease((t-5.4)/.32))}:null
  listen?.(v.sight,phase,walkIn)
  if(!inside||!room.dark)render.render(dt,v)
 }
 tick.setPaused=room?.pause
 tick.close=close;return tick
}
