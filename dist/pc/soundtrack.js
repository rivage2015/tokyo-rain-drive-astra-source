import {coda} from './cafe-coda.js?v=tail11'
// The LP plays once. The driving mix has cyclic guards.
// The seam and all fades run on the audio clock, independent of the frame rate.
const taxi = {file:'ginza', title:'銀座、午前零時', seconds:96, level:43}
const c1 = {file:'c1-zone-v3', title:'ZONE — 雨の残響', seconds:83.47825396825397, level:32}
export function loopRegion(buffer,seconds) {
  const sr=buffer.sampleRate, frames=Math.round(sr*seconds)
  // Gapless cafe master. Allow for decoders that retain MP3 frame padding.
  if (buffer.length>=frames && buffer.duration-seconds<.10) {
    const delayFrames=Math.round(sr*1105/48000)
    const offset=buffer.length-frames>=delayFrames ? delayFrames : 0
    return {buffer,start:offset/sr,end:(offset+frames)/sr}
  }
  // Some WebKit decoders include both the encoder delay and MP3 frame padding.
  const delay=buffer.duration-seconds-.48>.022 ? 1105/48000 : 0
  const start=Math.round(sr*(.24+delay)), end=start+frames
  if(buffer.length<end || Math.abs(buffer.duration-seconds-.48)>.12)throw Error('Invalid loop length')
  // Blend the two encodings of the same 50 ms. Do not overlap the beats or
  // shorten a measure. Retain the guard frames to support interpolation.
  const window=Math.round(sr*.05)
  for(let i=0;i<buffer.numberOfChannels;i++){
    const x=buffer.getChannelData(i)
    for(let k=0;k<window;k++){
      const blend=.5-.5*Math.cos(Math.PI*k/(window-1))
      x[end-window+k]+=(x[start-window+k]-x[end-window+k])*blend
    }
  }
  return {buffer,start:start/sr,end:end/sr}
}

export function makeScore(ctx,out) {
  const ride=makeTrack(ctx,out,'./bgm/ginza.mp3?v=28',taxi.seconds)
  const zone=makeTrack(ctx,out,'./bgm/c1-zone-v3.mp3?v=zone3',c1.seconds)
  const cafe=makeTrack(ctx,out,'./bgm/cafe-jazz.mp3?v=grand1',coda.seconds,true)
  // One bar performance, heard first through a shut door. The short mono
  // lead-in has its own loop guards. It never replaces or seeks the ride.
  const street=makeTrack(ctx,out,'./bgm/door-jazz.mp3?v=grand1',12,false,true)
  return {
    approach(volume,walkIn){
      ride.pause();zone.pause(true);cafe.pause(true)
      street.update(0,volume*(.087+.14*walkIn.near),walkIn)
    },
    // Muting or hiding the tab preserves both cursors. Going back outside
    // rewinds just the band, so the next visit starts on the first chord.
    pause(outside=false){ride.pause();zone.pause(outside);cafe.pause(outside);street.pause(true)},
    prepareCafe(){cafe.preload();street.preload()},
    ready:cafe.ready,needle:cafe.needle,
    update(speed,volume,inCafe=false,virtualC1=false){
      street.pause(true)
      if(inCafe){ride.pause();zone.pause(true);cafe.update(0,volume)}
      else if(virtualC1){ride.pause();cafe.pause(true);zone.update(speed,volume)}
      else {zone.pause(true);cafe.pause(true);ride.update(speed,volume)}
    }
  }
}

// Open the room from a centred image into the original stereo recording.
// Complementary gains leave the mono sum unchanged, including on one speaker.
function openRoom(ctx,node,gain,at) {
  const centre=ctx.createGain(), wide=ctx.createGain()
  centre.channelCount=1
  centre.channelCountMode='explicit'
  centre.gain.value=1
  wide.gain.value=0
  centre.gain.setTargetAtTime(0,at,.053)
  wide.gain.setTargetAtTime(1,at,.053)
  node.connect(centre);centre.connect(gain)
  node.connect(wide);wide.connect(gain)
  return ()=>{centre.disconnect();wide.disconnect()}
}

function makeTrack(ctx,out,url,seconds,bar=false,street=false) {
  let approach=null
  let decoded=false,pending, playing=null, cursor=0, level=0, active=false
  let earliest=0, retryAt=0, attempts=0, request=0
  async function getAudio(){
    const response=await fetch(new URL(url,import.meta.url))
    if(!response.ok)throw Error('Music unavailable')
    const bytes=await response.arrayBuffer()
    // Decode once at 32 kHz to limit stereo PCM memory on mobile.
    const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext
    if(Offline){
      try{
        const decoder=new Offline(2,1,32000)
        return loopRegion(await decoder.decodeAudioData(bytes.slice(0)),seconds)
      }catch{}
    }
    return loopRegion(await ctx.decodeAudioData(bytes),seconds)
  }
  function pause(rewind=false){
    if(rewind)cursor=0
    if(!active)return
    active=false
    ++request
    if(!playing)return
    const {node,gain,at,offset}=playing, now=ctx.currentTime
    if(!rewind){const elapsed=offset+Math.max(now-at,0);cursor=bar?Math.min(elapsed,seconds):elapsed%seconds}
    gain.gain.cancelScheduledValues(now)
    gain.gain.setTargetAtTime(0,now,.042)
    node.stop(now+.24)
    playing=null
  }
  function prepare(){
    return pending??=getAudio().then(audio=>{decoded=true;return audio}).catch(e=>{pending=null;throw e})
  }
  let warmAfter=0
  function preload(){
    // Door updates can arrive every frame. Back off failed downloads,
    // but never delay a real entry just because preloading failed.
    if(!pending&&ctx.currentTime>=warmAfter)prepare().catch(()=>{warmAfter=ctx.currentTime+5})
  }
  function start(){
    const id=++request
    retryAt=Infinity
    prepare().then(loop=>{
      if(request!==id||!active)return
      if(bar&&cursor>=seconds){retryAt=Infinity;return}
      const gain=ctx.createGain(), node=ctx.createBufferSource()
      const at=Math.max(ctx.currentTime+.015,earliest)
      gain.gain.value=0
      node.buffer=loop.buffer
      node.loop=!bar;node.loopStart=loop.start;node.loopEnd=loop.end
      if(street)cursor=(seconds-Math.max(0,approach.lead-(at-ctx.currentTime)))%seconds
      const release=bar&&cursor===0 ? openRoom(ctx,node,gain,at) : null
      if(!release)node.connect(gain)
      // The arrangement already fades in amplitude. Gently roll off the
      // highs to move the band into the distance, including after a resume.
      let distance
      if(street&&ctx.createBiquadFilter){
        distance=ctx.createBiquadFilter()
        distance.type='lowpass';distance.Q.value=-3
        distance.frequency.value=560+540*approach.near
        gain.connect(distance);distance.connect(out)
      }else if(bar&&ctx.createBiquadFilter){
        distance=ctx.createBiquadFilter()
        distance.type='lowpass';distance.Q.value=-3
        const hz=distance.frequency,high=ctx.sampleRate*.5
        hz.value=high
        if(cursor===0){
          // Light reaches the threshold first, then the high frequencies.
          hz.setValueAtTime(2400,at)
          hz.exponentialRampToValueAtTime(high,at+.155)
        }
        const u=Math.max(0,(cursor-coda.fade)/(seconds-coda.fade))
        hz.setValueAtTime(high*(1700/high)**u,at+Math.max(0,coda.fade-cursor))
        hz.exponentialRampToValueAtTime(1700,at+seconds-cursor)
        gain.connect(distance);distance.connect(out)
      }else gain.connect(out)
      // Tap both channels before the volume fader to drive the amplifier VUs.
      let meters
      if(bar&&ctx.createChannelSplitter&&ctx.createAnalyser){
        const split=ctx.createChannelSplitter(2)
        node.connect(split)
        meters=[0,1].map(i=>{
          const a=ctx.createAnalyser()
          a.fftSize=512;split.connect(a,i)
          const wave=new Float32Array(a.fftSize)
          let val=0,prev=at
          return now=>{
            a.getFloatTimeDomainData(wave)
            let power=0
            for(const sample of wave)power+=sample*sample
            const dest=Math.min(1,Math.sqrt(power/wave.length)*5.5)
            val+=(dest-val)*(1-Math.exp(-Math.max(0,now-prev)/(dest>val?.045:.26)))
            prev=now
            return val
          }
        })
      }
      node.onended=()=>{node.disconnect();release?.();gain.disconnect();distance?.disconnect()}
      gain.gain.setTargetAtTime(level,at,bar?(cursor?.028:.015):street?.09:.27)
      node.start(at,loop.start+cursor)
      playing={node,gain,at,offset:cursor,target:level,meters,distance}
      attempts=0
    }).catch(()=>{
      if(request===id)retryAt=ctx.currentTime+Math.min(60,3*2**attempts++)
    })
  }
  function update(speed,volume,walkIn){
    approach=walkIn
    const base=.44+.088*Math.min(speed/50,1)
    level=base*volume/taxi.level
    if(!active){
      active=true
      earliest=ctx.currentTime+(bar||pending ? .02 : .12)
      attempts=0
      start()
    }else if(!playing){
      if(ctx.currentTime>=retryAt)start()
    }else if(ctx.currentTime>=playing.at&&Math.abs(playing.target-level)>.003){
      playing.gain.gain.setTargetAtTime(level,ctx.currentTime,street?.10:.48)
      if(street)playing.distance?.frequency.setTargetAtTime(560+540*approach.near,ctx.currentTime,.085)
      playing.target=level
    }
  }
  function needle(){
    if(!playing||ctx.state!=='running')return null
    const now=ctx.currentTime
    return {time:playing.offset+Math.max(0,now-playing.at),meter:playing.meters?.map(read=>read(now))}
  }
  return {pause,update,preload,needle,ready:()=>!!playing||decoded}
}

export function musicControls(audio){
  const $=id=>document.getElementById(id)
  const get=(k,d)=>{try{return localStorage.getItem('astra.bgm.'+k)??d}catch{return d}}
  const save=(k,v)=>{try{localStorage.setItem('astra.bgm.'+k,String(v))}catch{}}
  const block=$('bgmPanel'),button=$('music'),range=$('bgmLevel'),amount=$('bgmAmount')
  let quick
  // Keep the volume preference but reset mute for each session.
  function preference(track){const n=Number(get(track.file,track.level));return n>=1&&n<=100?Math.round(n):track.level}
  let selected=taxi, v=preference(taxi), on=true, master=true
  // Independent session settings: the C1 engine and rain are the default soundtrack.
  const enabledByTrack=new Map([[taxi.file,true],[c1.file,false]])
  function render(){
    const label=on?'OFF':'ON'
    button.textContent='無音モード　'+label
    button.setAttribute('aria-pressed',String(!on))
    block.classList.toggle('muted',!master)
    block.classList.toggle('silent',!on)
    $('bgmTitle').textContent=on||selected===c1?selected.title:'雨音・走行音・エンジン音のみ'
    $('bgmState').textContent=on?'BGM ON':'BGM OFF'
    if(quick){
      quick.setAttribute('aria-pressed',String(!on))
      quick.querySelector('b').textContent=label
      quick.querySelector('small').textContent=master?'雨音・走行音・エンジン音のみ':'設定で全体音がオフになっています'
    }
    range.value=String(v)
    amount.textContent=v+'%'
    audio.music(on?v:0)
  }
  function toggle(){
    on=!on;enabledByTrack.set(selected.file,on);render()
    if(!master)return '無音モード '+(on?'OFF':'ON')+'（全体音はオフ）'
    return on?selected.title+'　／　BGM ON':'無音モード　雨音・走行音・エンジン音のみ'
  }
  function attach(el){
    quick=el
    quick.onclick=toggle
    render()
  }
  button.onclick=toggle
  range.oninput=()=>{
    v=Number(range.value);save(selected.file,v)
    on=true;enabledByTrack.set(selected.file,true)
    render()
  }
  function sync(_cab,sound,virtualC1=false){
    const next=virtualC1?c1:taxi; if(selected!==next){selected=next;v=preference(selected);on=enabledByTrack.get(selected.file)}
    master=sound;render()
  }
  render()
  return {sync,toggle,attach}
}
