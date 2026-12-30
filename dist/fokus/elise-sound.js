// Series 3 Elise 1.6, 1598 cc Toyota 1ZR-FAE and EC60 six-speed transaxle.
// Lotus Service Notes, Elise MY 2011, TDP, TDQ and EH. Road speeds in km/h per
// 1,000 crankshaft rpm. All acoustic excitation and filtering are synthesized.
// The NA exhaust and intake share the same clock in the garage and on-road.
import {naSample,previewPull,demoLength} from './engine-na.js'
export const kph=[7.64,14.1,20.6,27.9,33.1,38.6], idleSpeed=760, revLimit=9000, shiftLight=8600
const stockBand=7000
const bound = (x, a=0, b=1) => Math.max(a,Math.min(b,x))
const chase = (x,y,dt,time) => x + (y-x)*(1-Math.exp(-dt/time))
// Both the tachometer and the synthesizer use this free-clutch curve.
// A short intake pulse leads the crank, which then settles on the actual
// wheel speed in the lower gear as the car continues to slow down.
function snapThrottle(m,t){
  return m.strength*rise(t/.15)*(1-rise((t-.35)/.33))
}
function snapSpeed(m,t){
  const lift=m.lift*rise(t/.52)*(1-rise((t-.52)/.48))
  return bound(m.from+(m.target-m.from)*rise(t/.55)+lift,idleSpeed,revLimit)
}
export function eliseTelemetry(){
  let gear=1, rpm=idleSpeed, load=0, active=false, shift=0, hold=0, shiftFrom=0, last=0, vPrev=0, instant=0, ignition=0, t=0, neutral=false, limiter=false, flywheel=idleSpeed, inlet=0, previousBox=null, serial=0
  let match=null
  return ({kind=0, driving=false, speed=0, transmission=null, gas=false, brake=false, throttle=1, inside=false, autoDrive=false, drift=false, preview=false,rev=0,azimuth=Math.PI,dt=.016}={}) => {
    if(kind!==4 || !driving){active=false;return null}
    dt=bound(dt,.001,.12)
    const v=Math.abs(speed), reverse=speed<-.25, pedal=reverse?brake:gas&&!brake
    const switched=previousBox!==transmission
    previousBox=transmission
    if(!active||preview!==neutral||switched){
      match=null
      gear=1;rpm=idleSpeed;load=shift=hold=instant=0;active=true;last=0;vPrev=v
      ignition=v<1?.93:0
      neutral=preview;flywheel=idleSpeed;limiter=false;inlet=0
      if(transmission){
        gear=transmission.gear;serial=transmission.serial
        if(v>3){rpm=transmission.rpm;ignition=0}
      }else {
        // A rolling handover must not re-arm the launch gear.
        if(speed>0)gear=2
        while(gear<kph.length && v>kph[gear-1]*5.7)gear++
      }
    }
    t+=dt;ignition=Math.max(0,ignition-dt)
    shift=Math.max(0,shift-dt);hold=Math.max(0,hold-dt)
    const idle=idleSpeed+Math.sin(t*3.18)*9+Math.sin(t*5.41)*7+Math.sin(t*12.73)*4
      +650*bound(ignition/.61)**2
    if(preview){
      const request=bound(rev)*bound((.695-ignition)*24)
      // Free-rev response integrates torque and drag independent of GUI fps.
      const frame=dt/Math.ceil(dt*180)
      let reachedLimit=false
      for(let i=0;i<Math.ceil(dt*180);i++){
        if(flywheel>=revLimit)limiter=true
        if(flywheel<revLimit-281)limiter=false
        // Partial throttle blips keep a little charge in the runners. As the
        // engine slows, the idle controller catches it instead of a hard stop.
        inlet=chase(inlet,request,frame,request>inlet?.016:.040)
        const drive=limiter?0:inlet
        const delta=flywheel-idleSpeed
        const drag=delta*1.30+bound(delta/410)*(1190-590*inlet)
        const torque=13950-2190*Math.min(1,flywheel/stockBand)
        flywheel=bound(flywheel+(drive*torque-drag)*frame,idleSpeed,revLimit)
        if(flywheel>=revLimit)reachedLimit=true
      }
      load=chase(load,limiter?0:inlet*.91,dt,limiter?.012:.033)
      // Retain a brief peak between two display frames, as on the road.
      rpm=reachedLimit?revLimit:Math.max(flywheel+idle-idleSpeed, idle)
      return {gear:0,rpm:bound(rpm,720,revLimit),lift:false,load,inside:!!inside,cut:+limiter,instant:0,shift:0,
        overrun:rev<.05&&rpm>1440,ignition,preview:true,rear:.5-.5*Math.cos(azimuth),pan:Math.sin(azimuth)}
    }
    const pressure=bound(throttle)
    const accel=bound((v-vPrev)/(dt*3.6),-10,10)
    vPrev=v
    const old=gear
    // Surface streets have no separate AT clock. The expressway supplies
    // its own ratios and shift events. Never make decisions on behalf of MT.
    const automatic=!transmission||transmission.automatic===true
    const slowing=!pedal&&!reverse&&!drift&&accel<-.15

    let peak=0
    if(transmission){
      gear=transmission.gear
      // Use the physics shift clock, including at lower mobile frame rates.
      if(serial!==transmission.serial){
        serial=transmission.serial;last=transmission.shift;instant++
        if(last>0)peak=transmission.upRPM||0
        shiftFrom=peak||rpm
      }
      shift=Math.max(0,(last>0?.185:.204)-transmission.elapsed)
      if(!last)shift=0
    }else if(reverse || v===0){gear=reverse?-1:1;hold=shift=last=0}
    else {
      if(gear<0)gear=2
      // Stay in first only during launch. Even a walking-speed turn is
      // taken in second, including after a hard stop short of zero.
      if(v<=7&&gear>2)gear=2
      const coupled=v*1000/kph[gear-1]
      // Keep gentle throttle quiet. Open the last 2,200 rpm progressively
      // near the end of the trigger travel, including a fully pressed R2.
      const up=autoDrive?3040:pedal?2850+3950*pressure**1.5+(revLimit-6800)*bound((pressure-.68)/.32)**2:3700
      const down=autoDrive?1280:pedal?1250+810*pressure:1320
      // Brake earlier into the next usable gear. On lift-off leave more
      // room, and keep the automatic driver's target below its upshift.
      const lower=gear>2?v*1000/kph[gear-2]:Infinity
      const matchBelow=autoDrive?2580:brake?6100:3650
      if(gear===1&&(slowing||brake||(!pedal&&v>=5)))gear=2
      else if(!hold&&slowing&&v>15&&lower<=matchBelow)gear--
      else if((!hold||coupled>=revLimit) && gear<kph.length && coupled>=up && (pedal || (autoDrive&&!brake))){
        if(coupled>=revLimit)peak=revLimit
        gear++
      }else if(!autoDrive&&!hold&&pedal&&pressure>.94&&v>7){
        // Kickdown uses the same second-gear floor as corner braking.
        while(gear>2&&v*1000/kph[gear-2]<up-900)gear--
      }else if((!hold || coupled<1000) && gear>2 && coupled<down && v>7)gear--
    }
    if(!transmission && old>0 && gear>0 && old!==gear && v>7){
      shift=gear>old?.235:.204;hold=gear<old&&slowing?.36:.57;shiftFrom=peak||rpm;last=gear-old;instant++
    }
    const wheelRPM=transmission?.rpm??(v*1000/(gear<0?8.12:kph[gear-1]))
    const demand=transmission ? (brake&&!reverse?0:transmission.throttle*.98) : pedal ? (autoDrive ? .19+.26*bound(accel/2):pressure*(reverse?.57:.98)) :
      autoDrive&&!brake&&v>3 ? .105+v*.0015:0
    // The clutch separates crank speed from road speed during a downshift.
    // Latch the pulse once, then follow the falling target as the car brakes.
    // This throttle never feeds driveForce, the gas pedal or the brake lights.
    if(gear!==old){
      match=null
      const delta=wheelRPM-rpm
      if(old>gear&&gear>0&&v>15&&wheelRPM<=revLimit&&!drift&&!reverse){
        if(automatic&&delta>145&&(slowing||transmission?.corner)){
          match={id:instant,from:rpm,target:wheelRPM,age:0,duration:.24,
            lift:Math.min(224,75+.095*delta,Math.max(0,revLimit-wheelRPM)),
            strength:bound(.64+delta/6600+(brake?.05:0),.65,.96)}
        }else if(!automatic&&delta>220&&(brake||accel<-.35)){
          match={from:rpm,age:0,duration:.24,strength:bound(.44+delta/6100,.45,.96)}
        }
      }
    }
    if(match&&(gear<1||reverse||v<10||transmission?.limiter||drift||match.age>=match.duration))match=null
    // Copy each frame's state so the audio side can finish the pulse on
    // its own sample clock even when the game is rendering single-digit fps.
    const snap=match&&automatic?{...match,target:wheelRPM}:null
    const phase=match?bound((match.age+Math.min(dt,automatic?.015:.055))/match.duration):0
    const blip=snap?snapThrottle(snap,phase):match?match.strength*rise(phase/.22)*(1-rise((phase-.40)/.38)):0
    const cut=transmission?.limiter?1:match?0:bound((shift-.025)*9)
    load=chase(load,match?blip:demand*(1-cut),dt,match?.023:cut>.4?.021:demand>load?.067:.098)
    // Slip the clutch on launch. At road speed the tach is fixed to the
    // wheels, not to a decorative throttle-dependent pitch bend.
    let wanted=Math.max(idle+load*(autoDrive?710:1280),wheelRPM)
    if(drift&&!transmission)wanted+=bound(v/40)*640
    if(shift && last>0)wanted+=(shiftFrom-wanted)*bound((shift-.069)/.142)
    if(match){
      wanted=snap?snapSpeed(snap,phase):match.from+(wheelRPM-match.from)*rise(phase/.79)
      match.age+=dt
    }
    // The physics loop can cross the limiter and shift between two paints.
    // Sample that final crank speed before interpolating clutch engagement.
    rpm=match?bound(wanted,720,revLimit):peak||(!shift&&wheelRPM>=revLimit?revLimit:chase(rpm,bound(wanted,720,revLimit),dt,shift?.039:v<13?.098:.042))
    return {gear,rpm,lift:false,load,inside:!!inside,cut,instant,shift:last,blip,snap,overrun:!match&&!pedal&&(!transmission||demand<.025)&&v>15&&!shift&&!drift,ignition}
  }
}

// Stable normalized two-pole acoustic mode. Tuning stays fixed in Hz while
// engine orders sweep through the exhaust, airbox and aluminium tub modes.
class Mode {
  constructor(rate,hz,q){
    const a=2*Math.PI*hz/rate, k=Math.sin(a)/(2*q)
    this.g=k/(1+k);this.a=2*Math.cos(a)/(1+k);this.b=(k-1)/(1+k)
    this.x=0;this.y=0
  }
  tick(x){
    const y=this.g*x+this.x
    this.x=this.a*y+this.y
    this.y=this.b*y-this.g*x
    return y
  }
}
function rise(x){
  const t=bound(x)
  return t*t*(3-2*t)
}
// Pressure variations by cylinder, in firing order 1-3-4-2.
const heat=[1,.894,1.056,.954], jitter=[.0029,-.0053,.0037,-.0013]
// A brief open-clutch throttle snap when taking the wheel. The firing
// order, intake, tailpipe, reverb and lift-off are the normal 1ZR voice.
// Never feed the transient back into the road speed or the gearbox.
export function engagement(p,t){
  if(!p||t<0||t>=1.08)return p
  const attack=bound(t/.31),release=bound((t-.31)/.77)
  const lift=attack*(2-attack)*(1-release)**2
  const pedal=bound(t/.032)*bound((.306-t)/.072)
  const rpm=p.rpm+Math.max(0,Math.min(6200,4680+.27*p.rpm)-p.rpm)*lift
  return {...p,rpm,load:Math.max(p.load,.95*pedal),ignition:0,
   overrun:t<.30?false:t<.72&&p.load<.2||p.overrun}
}
export class EliseVoice {
  constructor(sr){
    this.sr=sr
    this.phase=0;this.cyl=3;this.seed=794365;this.fire=1;this.wander=0
    this.rpm=idleSpeed;this.throttle=this.cab=this.gain=this.over=0
    this.tail=this.low=this.slug=this.air=this.clink=this.loom=0
    this.dry=this.rumble=this.dash=this.eddy=this.cough=0
    this.phaseG=0;this.rear=1;this.pan=0
    this.collector=new Mode(sr,593,1.47)
    this.throat=new Mode(sr,99,1.39)
    this.liner=new Mode(sr,1370,1.59)
    this.piston=new Mode(sr,311,1.4)
    this.lag=1-Math.exp(-1/(sr*.022))
    this.lp=1-Math.exp(-2*Math.PI*1630/sr)
    this.hp=1-Math.exp(-2*Math.PI*33/sr)
    this.lo=1-Math.exp(-2*Math.PI*330/sr)
    this.med=1-Math.exp(-2*Math.PI*1070/sr)
    this.sil=1-Math.exp(-2*Math.PI*478/sr)
    this.open=1-Math.exp(-2*Math.PI*3400/sr)
    this.thud=Math.exp(-1/(sr*.009))
    this.valve=Math.exp(-1/(sr*.00089))
    this.valve2=Math.exp(-1/(sr*.00163))
    this.trunk=new Mode(sr,102,1.34)
    this.pipe=new Mode(sr,209,1.12)
    this.muffler=new Mode(sr,363,1.38)
    this.rasp=new Mode(sr,816,1.76)
    this.bell=new Mode(sr,405,1.12)
    this.runner=new Mode(sr,678,1.32)
    this.cam=new Mode(sr,1107,1.68)
    this.valves=new Mode(sr,2085,1.61)
    this.tub=new Mode(sr,119,1.71)
    this.case=new Mode(sr,459,1.84)
    this.delay=new Float32Array(1<<Math.ceil(Math.log2(.10*sr)))
    this.index=0;this.mask=this.delay.length-1
    this.left=Math.round(.02831*sr);this.right=Math.round(.03756*sr)
    this.first=Math.round(.00271*sr);this.second=Math.round(.00388*sr)
    this.late=Math.round(.06312*sr);this.late2=Math.round(.07925*sr)
    this.power=null;this.crank=0;this.starter=0;this.startFilter=new Mode(sr,825,2.4)
    this.clunk=new Mode(sr,94,2.4)
    this.sizzle=new Mode(sr,3120,1.61)
    this.idler=new Mode(sr,218,1.22)
    this.surge=0;this.spark=0
    this.echo=new Float32Array(this.delay.length)
    this.pressure=0;this.flow=0;this.spool=0
    this.dwell=0;this.lash=0;this.cut=0
    this.pairA=Math.round(.00214*sr);this.pairB=Math.round(.00259*sr)
    this.box=Math.round(.00496*sr)
    // The two short centre outlets share a common rear silencer.
    this.tipA=Math.round(.00077*sr);this.tipB=Math.round(.00091*sr)
    this.mach=new Mode(sr,2880,2.19)
    this.res=new Mode(sr,72,1.18)
    this.flutter=1-Math.exp(-2*Math.PI*9/sr)
    this.blockLP=1-Math.exp(-2*Math.PI*123/sr)
    this.chest=1-Math.exp(-2*Math.PI*368/sr)
    this.hop=Math.exp(-1/(sr*.096))
    // Use one source for both silencer tunings. The cabin and centre
    // exhaust should stay centred as the engine sweeps through a gear.
    this.chamber=new Mode(sr,176,1.5)
    this.port=new Mode(sr,477,2.23)
    this.edge=new Mode(sr,1280,1.46)
    this.seam=new Mode(sr,2426,1.53)
    this.vent=new Mode(sr,258,1.61)
    this.fizz=new Mode(sr,965,1.32)
    this.charge=this.shell=this.diffL=this.diffR=this.studio=this.sport=this.tunnel=0
    this.chargeLag=1-Math.exp(-1/(sr*.111))
    this.scatter=1-Math.exp(-2*Math.PI*435/sr)
    this.smooth=1-Math.exp(-2*Math.PI*865/sr)
    this.crossfeed=1-Math.exp(-1/(sr*.053))
    this.inletTrim=this.lipTrim=this.upperTrim=1
    this.freeMix=0;this.demoId=0;this.demoClock=0
    this.pipeAir=new Mode(sr,4540,4.3)
    this.shellAir=new Mode(sr,5620,4.9)
    this.airDuct=new Mode(sr,3090,2.2)
    this.caseNoise=new Mode(sr,420,1.06)
  }
  random(){
    let s=this.seed|0
    s^=s<<13;s^=s>>>17;s^=s<<5
    this.seed=s
    return s/2147483648
  }
  render(L,R){
    // Time the blip in samples so a GPU shader compilation or a slow
    // animation frame cannot leave the engine hanging on the rev peak.
    let p=this.power
    // Older browsers supply up to 2048 frames at once. Advance the
    // rising pitch in the same small steps as the AudioWorklet.
    if((p?.demoId||p?.snap)&&L.length>128){
      for(let n=0;n<L.length;n+=128)this.render(L.subarray(n,n+128),R.subarray(n,n+128))
      return
    }
    if(p?.engagementId&&p.engagementId!==this.lastEngagement){
      this.lastEngagement=p.engagementId;this.blipTime=0
    }
    if(this.blipTime<1.08){
      if(!p)this.blipTime=2
      else{p=engagement(p,this.blipTime);this.blipTime+=L.length/this.sr}
    }
    // Keep demonstration timing on the sample clock when graphics slow down.
    if(p?.demoId){
      if(p.demoId!==this.demoId){
        this.demoId=p.demoId;this.demoClock=p.demoTime||0
      }
      const t=this.demoClock+L.length*.5/this.sr
      this.demoClock+=L.length/this.sr
      p={...p,...previewPull(Math.min(t,demoLength))}
    }else this.demoId=0
    const cranking=p?bound((p.ignition-.63)*17):0
    if(this.crank>.66&&cranking<.66)this.surge=1
    if(this.crank<.2&&cranking>.82)this.spark=1
    if(!p && this.gain<.0001){L.fill(0);R.fill(0);return}
    const tg=p?1:0
    let target=p?p.rpm:idleSpeed, load=p?p.load:0
    const snap=p?.snap
    if(snap&&!(this.blipTime<1.08)){
      if(this.snapId!==snap.id){this.snapId=snap.id;this.snapTime=0}
      const seconds=L.length/this.sr
      this.snapTime=Math.max(this.snapTime,snap.age)
      const phase=bound((this.snapTime+.5*seconds)/snap.duration)
      target=snapSpeed(snap,phase)
      load=snapThrottle(snap,phase)
      this.snapTime+=seconds
    }else this.snapId=null
    const rear=p?.rear??1, pan=p?.pan??0
    const aimed=p?.sport?1:0, studio=p?.preview?1:0, enclosed=p?.tunnel?1:0
    const cut=p?.cut??0, cab=p&&p.inside?1:0, over=p&&p.overrun?1:0
    const trims=p?.tone
    const lowTrim=trims?.[0]??1,midTrim=trims?.[1]??1,highTrim=trims?.[2]??1
    const free=p?.free??(over?1:0),test=!!p?.demoId
    const reverse=p&&p.gear<0, lag=this.lag,sr=this.sr,buf=this.delay,mask=this.mask
    for(let i=0;i<L.length;i++){
      this.crank+=(cranking-this.crank)*lag
      this.surge*=this.hop;this.spark*=this.thud
      this.rpm+=(target*(1-this.crank*.77)-this.rpm)*lag*(test?2.7:snap?2.1:1)
      this.freeMix+=(free-this.freeMix)*this.crossfeed*(test?2:1)
      this.throttle+=(load-this.throttle)*lag*(snap?1.8:1)
      this.cut+=(cut-this.cut)*lag*1.64
      this.cab+=(cab-this.cab)*lag*.24
      this.rear+=(rear-this.rear)*lag*.32
      this.pan+=(pan-this.pan)*lag*.32
      this.gain+=(tg-this.gain)*lag*.6
      this.over+=(over-this.over)*lag*.4
      const gas=this.throttle, seat=this.cab, rev=this.rpm/stockBand
      this.sport+=(aimed-this.sport)*this.crossfeed
      this.tunnel+=(enclosed-this.tunnel)*this.crossfeed*.31
      this.studio+=(studio-this.studio)*this.crossfeed
      this.charge+=(gas-this.charge)*this.chargeLag
      const hot=this.sport
      const tipIn=bound((gas-this.charge)*2.6)
      const tipOut=bound((this.charge-gas)*2.34)*(1-this.cut)
      const coast=this.over*bound((rev-.19)*6)
      const flow=gas+.22*tipIn
      const hiss=this.random(), sand=this.random()
      this.eddy+=this.lo*(hiss-this.eddy)
      this.rumble+=this.hp*(sand-this.rumble)
      this.flow+=this.flutter*(hiss-this.flow)
      this.spool+=this.blockLP*(sand-this.spool)
      const grain=bound(this.flow*26,-1,1)
      const surge=bound(rev*.97+gas*.4)
      const quiet=bound(1.7-rev*4.15)*(1-gas)
      // Four pressure fronts per 720°. Each arrival varies slightly with
      // runner length, combustion energy, and cycle-to-cycle turbulence.
      const na=rise((this.rpm-3300)/1050)
      const step=this.rpm/(30*sr)*(1+(this.wander+.009*grain)*(1-(.59-.19*this.freeMix)*na))
      this.phase+=step
      if(this.phase>=1){
        this.phase-=1
        const j=this.cyl=(this.cyl+1)&3
        const variance=.178-.080*rev+.16*coast+.076*quiet
        this.wander=jitter[j]+(.021-.012*rev+.013*quiet)*this.random()
        this.fire=heat[j]*(1+variance*this.random())*(1+.115*grain)*(1-.52*coast)
        if(this.cut>.21&&this.random()+1<this.cut*1.44)this.fire*=.31
        this.dwell=.12+.094*this.random()
        this.slug+=this.fire
        this.clink+=this.fire
        // A short uneven after-note on throttle lift; never a continuous misfire.
        if(tipOut>.13&&rev>.28&&this.random()>.78)this.cough=(.20+.32*hot)*tipOut
      }
      // Delayed hydraulic tappet/valve seating transient.
      if(this.phase>this.dwell&&this.dwell<1){
        this.lash=.8+.48*this.random()
        this.dwell=2
      }
      this.lash*=this.valve
      this.cough*=this.thud
      this.slug*=this.valve2
      this.clink*=this.valve
      // Blow-down then scavenging. A second, broader depression models
      // the intake stroke, offset from the positive exhaust wave.
      const ph=this.phase, spin=Math.sin(6.283185307*ph)
      const fullness=1.21-.54*rev
      const stroke=(this.slug*(1+.38*hiss+.19*gas*sand)+this.cough*(.54+.35*hiss))*fullness
      // Valve openings radiate through unequal primary pairs. Follow the
      // first arrival with a reflected rarefaction and a damped return
      // through the silencer. No continuous high-frequency tone is mixed in.
      const j=this.index
      const old=this.echo[(j-this.box)&mask]
      const pair=this.echo[(j-((this.cyl&1)?this.pairA:this.pairB))&mask]
      this.pressure+=this.chest*(stroke+.28*old-this.pressure)
      this.echo[j]=this.pressure
      const outlets=.5*(this.echo[(j-this.tipA)&mask]+this.echo[(j-this.tipB)&mask])
      const note=this.pressure-.32*pair+.21*old+.25*(this.pressure-outlets)
      const crank=(this.cyl+ph)*Math.PI
      const odd=Math.sin(crank+.43),half=Math.sin(crank*1.5+.32)
      const beat=(odd*.061+half*.046)*(.10+rev*.66+this.over*.18)
      const pulse=.30*stroke+.70*note+spin*(.014+.023*rev)+beat+this.eddy*(.20+gas*.31)
      this.tail+=(pulse-this.tail)*this.lp
      this.low+=(this.tail-this.low)*this.hp
      this.loom+=(this.tail-this.loom)*this.sil
      const primary=this.tail-this.low
      const bass=this.loom-this.low
      const barrel=this.trunk.tick(primary)*1.11+this.pipe.tick(primary)*.63
      const hollow=this.muffler.tick(primary)*.42+this.rasp.tick(primary)*(.12+.42*gas)
      const breath=this.throat.tick(sand)*(.52+gas*.74+this.over*.27)
      const rumble=this.res.tick(bass+this.spool*(.95+.5*grain))*(.52+gas*.36+.27*quiet)
      const race=this.liner.tick(sand*(.21+this.clink*.87)+spin*this.eddy*(.37+gas))*(.14+gas*.47+.17*rev)
      const grit=this.collector.tick((this.clink+.26)*hiss+this.cough*sand)*(.32+gas*1.03+this.over*.45)
      const throat=this.idler.tick(this.clink*(.35+hiss*.87)+sand*.22)
      const gritHi=this.sizzle.tick(this.clink*sand+hiss*(.049+.23*gas))*(.047+.31*gas+.08*rev)
      // Attenuated chamber, open outlet and gas flow. A sport can passes
      // more pressure at the lip and a little more high-frequency rasp.
      const wallTone=this.chamber.tick(primary)
      const pore=this.port.tick(note)
      const exhaustBody=.84*barrel+.52*bass+.32*wallTone+.63*hollow
      const direct=primary*.21+.45*hollow+.36*pore
      const rush=this.edge.tick((this.clink+.045+.24*rev)*hiss+this.eddy*.28)
      const mouth=exhaustBody+direct*(.34+.26*rev+hot*.86)
      this.shell+=this.smooth*(mouth-this.shell)
      const tailpipe=this.shell+(mouth-this.shell)*(.28+.43*flow+.47*hot)
      const exhaust=tailpipe*(.28+.70*gas+.072*rev+.29*this.surge+.14*tipOut)*(.99+.125*hot)
        +breath*.8+grit*(.64+.32*hot)+race*(.64+.31*hot)+throat*(.17+.18*coast)
        +gritHi*(.36+.41*hot)+rumble*(.53+.12*hot)
        +rush*(.045+.38*flow+hot*.18*flow+.18*tipOut)
        +this.fizz.tick(this.eddy+(.3+.7*this.clink)*sand)*(.05+tipOut*.31+rev*.095)
      // Valvematic's continuously varying inlet lift opens the airbox tone
      // progressively with load, without an on/off high-lobe sound.
      const fill=gas*(.58+.42*rev)
      const draw=spin*(.34+.15*spin)-.075
      const suck=this.clink*(.78+.53*sand)-draw*(.064+rev*.13+fill*.06)
        +hiss*(.065+.29*gas+.13*fill)+this.eddy*(.15+surge*.67)
      this.air+=(suck-this.air)*this.open
      const bark=this.bell.tick(this.air)*1.09+this.runner.tick(this.air)*.98
      const duct=this.cam.tick(this.air)
      const throatNoise=this.vent.tick(this.air*.85+this.eddy*(.73+gas)+sand*.35)
      const airLip=this.seam.tick(this.air+.3*this.lash*hiss)
      const intake=(bark*(.62+.16*fill)+duct*(.35+.63*surge)+airLip*(.16+.5*rev)
        +throatNoise*(.55+.42*tipIn))*(.13+flow*(.54+.59*rev))
      const tappet=this.mach.tick(this.lash*(sand+.35*hiss))
      const metal=this.valves.tick((.18+this.clink)*sand)*(.117+.27*rev)+tappet*(.168+.14*rev)
      this.phaseG+=step*3
      if(this.phaseG>=1)this.phaseG--
      const gear=reverse?Math.sin(6.283185307*this.phaseG)*rev*.13:0
      const block=.62*this.tub.tick(primary)+.29*this.case.tick(this.air)
        +this.piston.tick(this.clink*.23+beat+(.31+.41*rev)*sand)
      // Walking around the parked Elise changes both the apparent direction
      // of the rear silencer and its balance against the side air intake.
      const outside=exhaust*(.53+.47*this.rear)+intake*(1.14-.37*this.rear)+metal*.77+block*.24+gear
      const bulkhead=exhaust*.45+intake*.78+metal*.73+block*.79+gear*1.34
      this.dash+=this.med*(bulkhead-this.dash)
      const source=outside*(1-seat)+(.54*bulkhead+.46*this.dash)*seat
      this.dry+=this.hp*(source-this.dry)
      let start=0
      if(this.crank>.001){
        this.starter+=(465+82*spin+112*this.eddy+40*(1-this.crank))/sr
        if(this.starter>1)this.starter--
        start=this.crank*(.044*Math.sin(this.starter*6.2831853)+.69*this.startFilter.tick(sand*(.54+spin*.36)))
      }
      start+=this.clunk.tick(this.surge*(sand*.94+.27*spin)+this.spark*hiss*3)+this.spark*.14*sand
      const raw=(source-this.dry+.12*this.rumble)*(.452-.069*rev)*(1-this.crank*.54)+start*.79
      let dry=raw/Math.sqrt(1+raw*raw*1.98)
      if(na>0){
        this.inletTrim+=(lowTrim-this.inletTrim)*this.crossfeed
        this.lipTrim+=(midTrim-this.lipTrim)*this.crossfeed
        this.upperTrim+=(highTrim-this.upperTrim)*this.crossfeed
        // The third, fifth and seventh crank orders sit *between* the
        // firing harmonics. Preserve their independent resonances as
        // load, exhaust selection, listener position and engine speed vary.
        const turn=((this.cyl&1)+ph)*.5
        const body=this.inletTrim*(1+.11*seat)
        const ring=this.lipTrim*(.96+.045*hot+.045*this.rear)
        const edge=this.upperTrim*(.93+.22*hot-.18*seat+.08*tipIn)
        const tone=naSample(this.rpm,turn,this.freeMix,body,ring,edge)
        // Shallow fluctuations below the harmonics and a pair of air
        // resonances that cross over as the manifold pressure builds.
        const upper=rise((this.rpm-5600)/2350)
        const breath=this.pipeAir.tick(hiss)*(1.24-.46*upper)
          +this.shellAir.tick(sand)*(.46+.32*upper)
          +this.airDuct.tick(sand)*(.34+.23*upper)
        const flutter=this.caseNoise.tick(hiss)*(.66-.23*this.freeMix+.36*quiet)
        const colour=(.97+.14*(this.fire-1)+.032*grain)*(1-.32*this.cut)
        const drive=.11+.096*gas+.03*tipIn
        const freeLevel=test&&this.demoClock<2.7?this.freeMix*(.219-drive)*rise((this.rpm-3550)/650):0
        const level=(drive+.016*hot+freeLevel)*(1-.14*seat)*(.89+.11*this.rear)
        const tuned=level*(tone*colour+(breath*(.68-.518*this.freeMix)+flutter)*(.98-.53*seat))
        const blend=na*(.88+.043*gas-.19*this.cut)
        const sum=dry*(1-blend)+tuned*blend
        dry=sum/Math.sqrt(1+sum*sum*.56)
      }
      // Short reflections from the rear bulkhead and the two sides of a
      // street. Keep the direct signal coherent on phone speakers.
      const l=buf[(j-this.left)&mask], r=buf[(j-this.right)&mask]
      const late=buf[(j-this.late)&mask], late2=buf[(j-this.late2)&mask]
      const scale=.9*this.gain*(1-.09*seat)
      const first=.064+.082*seat, wall=(.143-.074*seat+this.tunnel*(.199-.088*seat))*(1-.58*this.studio)
      const a=buf[(j-this.first)&mask]*first+(l+.51*late+.26*late2)*wall
      const b=buf[(j-this.second)&mask]*first+(r+.51*late2+.26*late)*wall
      // Diffuse only the upper reflections. Low-frequency cancellation at
      // the two fixed delay times otherwise pulls the engine left and right.
      this.diffL+=this.scatter*(a-this.diffL)
      this.diffR+=this.scatter*(b-this.diffR)
      const centre=dry+.235*(a+b)+.088*(this.diffL+this.diffR)
      const side=(a-b-this.diffL+this.diffR)*.35+this.pan*((1-na)*(exhaust*.063-intake*.023)+na*dry*.115)
      L[i]=(centre+side)*scale
      R[i]=(centre-side)*scale
      buf[j]=dry+(late*.18+late2*.13)*(1+this.tunnel*.98)
      this.index=(j+1)&mask
    }
  }
}

if(typeof AudioWorkletProcessor!=='undefined'){
  registerProcessor('elise-1zr',class extends AudioWorkletProcessor{
    constructor(){
      super()
      this.voice=new EliseVoice(sampleRate)
      this.port.onmessage=e=>{this.voice.power=e.data}
    }
    process(_,outputs){
      this.voice.render(outputs[0][0],outputs[0][1])
      return true
    }
  })
}
