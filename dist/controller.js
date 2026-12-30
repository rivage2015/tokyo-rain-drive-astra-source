// Gamepad snapshots can be immutable on WebKit. Always poll a fresh list,
// and keep only our own numeric state, never browser gamepad objects.
const clamp=(a,lo=-1,hi=1)=>Math.min(hi,Math.max(lo,Number.isFinite(a)?a:0));
const released=()=>({connected:false,name:'',lx:0,ly:0,rx:0,ry:0,gas:0,brake:0,buttons:0,taps:0});
// Keep fractional travel when present. Some button snapshots only report
// the digital press (including a pressed button with a zero value).
const value=b=>clamp(typeof b==='number'?b:b?.value>0?b.value:Number(!!b?.pressed),0,1);
const STEER=1,FORWARD=2,LOOK_X=4,LOOK_Y=8,GAS=16,BRAKE=32,DRIFT=64;
const LOOK=LOOK_X|LOOK_Y,STICKS=STEER|FORWARD|LOOK,ALL=STICKS|GAS|BRAKE|DRIFT;
function savedZone(){
  // The Tokyo route screen shares the controller settings with Shibuya.
  try{
    const value=Number(localStorage.getItem('rain.contest.pad.zone'));
    if(value>=5&&value<=30)return value/100;
  }catch{}
  return .13;
}
function stick(x,zone){
  const u=Math.max(0,(Math.abs(clamp(x))-zone)/(1-zone));
  return Math.sign(clamp(x))*u*(.61+.39*u);
}
const isSony=p=>/dualsense|dualshock|playstation|wireless controller|054c/i.test(p?.id||'');
function supported(p){
  return p&&p.connected!==false&&p.buttons?.length>=12&&p.axes?.length>=4&&
    (p.mapping==='standard'||(!p.mapping&&isSony(p)&&p.axes.length===4&&p.buttons.length>=16));
}
// The connection event can arrive before getGamepads() starts returning
// a controller. Carry the notice's consumed press across the async boot
// even if the first few title-screen polls still return an empty list.
const startupHeld=new WeakSet()
export function consumeStartupCross(source){startupHeld.add(source)}
export function makePad(source){
  const fromNotice=startupHeld.delete(source);
  let last='',previous=0,freeze=true,seen=false,waiting=false,held=0,blocked=0;
  const pad={state:released(),zone:savedZone(),one:false,unavailable:false,other:false,
    suppressHeldSteering(){
      // Only held steering and camera axes wait for neutral after a car swap.
      // Preserve pedal travel, vertical stick input and button edges.
      blocked|=held&(STEER|LOOK);
    },
    release(background=false){
      // When returning from a menu, wait only for controls held in that
      // menu. A real focus loss or reconnect also discards unseen inputs.
      blocked|=background&&seen?ALL:held;
      freeze=true;
      pad.state={...released(),connected:pad.state.connected,name:pad.state.name,index:pad.state.index};
    },
    read(allowFirstConfirm=false){
      let pads=[],chosen;
      try{
        pad.unavailable=typeof source?.getGamepads!=='function';
        if(!pad.unavailable)pads=Array.from(source.getGamepads()||[]);
      }catch{pad.unavailable=true}
      const list=pads.filter(supported);
      const key=p=>p.index+'|'+p.id;
      chosen=list.find(p=>key(p)===last)||list.find(isSony)||list[0];
      pad.other=!chosen&&pads.some(p=>p&&p.connected!==false);
      if(!chosen){waiting=!seen;last='';previous=held=0;freeze=true;return pad.state=released()}
      const k=key(chosen),b=chosen.buttons,a=chosen.axes;
      let buttons=0;
      for(let i=0;i<Math.min(17,b.length);i++)if((i===0&&b[i]?.pressed)||value(b[i])>.5)buttons|=1<<i;
      // Some browsers expose a controller only on its first press. Accept
      // that press in a waiting menu, never while driving, on a reconnect,
      // or on the first sample after the safety notice (× may still be held).
      const firstConfirm=allowFirstConfirm&&waiting&&!seen&&!fromNotice;
      waiting=false;
      const changed=k!==last;
      if(changed){
        // The very first button that exposes a pad can be R2 or L2.
        blocked=seen?ALL:STICKS|DRIFT;
        freeze=true;seen=true;
      }
      const taps=freeze?(firstConfirm?buttons&1:0):buttons&~previous;
      previous=buttons;last=k;freeze=false;
      const trigger=i=>Math.max(0,(value(b[i])-.045)/.955);
      const p={connected:true,index:chosen.index,name:/dualsense|0ce6|0df2/i.test(chosen.id)?'DualSense':/dualshock|05c4|09cc/i.test(chosen.id)?'DUALSHOCK 4':'ゲームパッド',
        lx:stick(a[0],pad.zone),ly:-stick(a[1],pad.zone),rx:stick(a[2],pad.zone),ry:stick(a[3],pad.zone),
        gas:trigger(7),brake:trigger(6),buttons,taps};
      // Rearm each axis independently even if another axis drifts.
      held=(p.lx?STEER:0)|(p.ly?FORWARD:0)|(p.rx?LOOK_X:0)|(p.ry?LOOK_Y:0)|(p.gas?GAS:0)|
           (p.brake?BRAKE:0)|(buttons&2?DRIFT:0);
      blocked&=held;
      pad.state=p;
      // Keep physical travel in pad.state for the controller test panel.
      return blocked&LOOK?{...p,rx:blocked&LOOK_X?0:p.rx,ry:blocked&LOOK_Y?0:p.ry}:p;
    },
    get armed(){return pad.state.connected&&!freeze&&!blocked},
    get cameraReady(){return pad.state.connected&&!freeze&&(!(blocked&LOOK)||!!(held&LOOK&~blocked))},
    get gas(){return blocked&GAS?0:pad.state.gas},
    get brake(){return blocked&BRAKE?0:pad.state.brake},
    tap(i){return !!(pad.state.taps&(1<<i))},
    drive(inCar){
      const p=pad.state;
      if(!p.connected||freeze)return {right:0,up:0,run:false,drift:false};
      const trigger=pad.brake>0?-pad.brake:pad.gas;
      const right=blocked&STEER?0:p.lx,forward=blocked&FORWARD?0:p.ly;
      return {right,up:inCar?(trigger||(pad.one?forward:0)):forward,
        drift:inCar&&!(blocked&DRIFT)&&!!(p.buttons&2),run:!inCar&&(pad.gas>.2||!!(p.buttons&1024))};
    }
  };
  return pad;
}
