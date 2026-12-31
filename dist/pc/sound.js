// Tokyo Rain Drive • taxi engine, city ambience, effects and music.
import {makeScore} from './soundtrack.js?v=zone3silent'
// One stereo output after the driving compressor and the parked narration.
// Keep the +3 dB slope through ordinary levels and round only loud peaks.
// Bake the gain into the curve so the shaper sees the original headroom.
function finalOutput(ctx) {
  if (!ctx.createWaveShaper) return ctx.destination
  const master = ctx.createWaveShaper()
  const gain = 10 ** (3 / 20), knee = .72, span = .16
  const curve = new Float32Array(4097)
  const mid = (curve.length - 1) / 2
  for (let i = 1; i <= mid; ++i) {
    const y = gain * i / mid
    const level = y <= knee ? y : knee + span * Math.tanh((y - knee) / span)
    curve[mid + i] = level
    curve[mid - i] = -level
  }
  master.curve = curve
  master.connect(ctx.destination)
  return master
}

export function makeSound() {
  let fokus=null
  function stopFokus(){fokus?.close();fokus=null}
  let ctx, out, master, score, noise, enabled = false, volume = 0
  let rpm = 880
  let last = {}, ambient, rainHits, tyres, skid, wind, intake, engine, shaft, whine
  let driving = false, inside = false, walkScene=null
  const tau = Math.PI * 2, clamp = x => Math.max(0, Math.min(x, 1))
  const target = (param, v, seconds = .045) => param.setTargetAtTime(v, ctx.currentTime, seconds)
  const bus = (dest, level = 1) => {
    const node = ctx.createGain()
    node.gain.value = level
    node.connect(dest)
    return node
  }
  function filter(dest, type, freq, q = .7) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = freq
    node.Q.value = q
    node.connect(dest)
    return node
  }
  function source(dest, buf = noise) {
    const node = ctx.createBufferSource()
    node.buffer = buf
    node.connect(dest)
    return node
  }
  function osc(dest, type, f) {
    const o = ctx.createOscillator()
    o.frequency.value = f
    if (typeof type === 'string') o.type = type
    else o.setPeriodicWave(type)
    o.connect(dest)
    return o
  }
  function loop(buf, shape, f, q, rate = 1) {
    const g = bus(out, 0), eq = filter(g, shape, f, q), src = source(eq, buf)
    src.loop = true
    src.playbackRate.value = rate
    src.start(0, Math.random() * buf.duration)
    return { level: g.gain, hz: eq.frequency, tap:g }
  }
  function motor(partials, hz) {
    const wave = ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials))
    const g = bus(out, 0), eq = filter(g, 'lowpass', 580)
    const o = osc(eq, wave, hz)
    o.start()
    return { level: g.gain, cut: eq.frequency, hz: o.frequency }
  }
  function open() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!Audio) return false
    ctx = new Audio()
    const lim = ctx.createDynamicsCompressor()
    lim.threshold.value = -11
    lim.knee.value = 8
    lim.ratio.value = 5
    lim.attack.value = .004
    lim.release.value = .19
    master = finalOutput(ctx)
    lim.connect(master)
    out = bus(lim, 0)
    score = makeScore(ctx, out)
    // Independent, decorrelated stereo rain bed and short resonating impacts.
    const sr = ctx.sampleRate
    noise = ctx.createBuffer(2, Math.floor(sr * 3.85), sr)
    const drops = ctx.createBuffer(2, Math.floor(sr * 6.1), sr)
    for (let ch = 0; ch < 2; ++ch) {
      const n = noise.getChannelData(ch), d = drops.getChannelData(ch)
      for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1
      for (let k = 0; k < 570; k++) {
        const p = Math.floor(Math.random() * (d.length - sr * .05))
        const hz = 650 + Math.random() * 4300, amp = .15 + Math.random() ** 3 * .72
        const len = (sr * (.008 + Math.random() * .029)) | 0
        for (let j = 0; j < len; j++) {
          const t = j / len
          d[p+j] += amp * (1-t) ** 4 * (.75 * n[j + k * 4] + .32 * Math.sin(tau * hz * j / sr * (.86 + t * .14)))
        }
      }
    }
    ambient = loop(noise, 'bandpass', 1900, .42)
    rainHits = loop(drops, 'lowpass', 6200, .47)
    tyres = loop(noise, 'bandpass', 1100, .46, .853)
    // A single early reflection from the deck, fed only by the tyre signal.
    const bounce = ctx.createDelay(.08)
    bounce.delayTime.value = .032
    const echoNode = bus(out, 0)
    tyres.echo = echoNode.gain
    tyres.tap.connect(bounce)
    bounce.connect(filter(echoNode, 'lowpass', 1750))
    wind = loop(noise, 'lowpass', 310, .46, .75)
    skid = loop(noise, 'bandpass', 1430, 7.4, 1.18)
    intake = loop(noise, 'lowpass', 420, 1.55, .96)
    engine = motor([0, .92, .47, .27, .19, .18, .22, .09, .13, .115, .067, .055, .082, .032, .04, .026, .045, .02, .022, .012, .02], 29)
    shaft = motor([0, .38, .14, .8, .12, .4, .12, .29, .085, .21, .04, .16, .06, .08], 14.5)
    whine = motor([0, 1, .27, .09], 280)
    whine.cut.value = 3700
    return true
  }
  function enable(on) {
    if (!on && !ctx) return
    try {
      if (!ctx && !open()) return
      if (on && ctx.state !== 'running') ctx.resume()?.catch(() => {})
      if (enabled === !!on) return
      enabled = !!on
      target(out.gain, enabled ? .8 : 0, .028)
      if (!enabled) {
        stopFokus()
        walkScene=null
        score.pause()
      }
    } catch (_) {
      enabled = false
      if (ctx && !whine) {
        ctx.close?.()?.catch(() => {})
        ctx = out = master = score = null
      }
    }
  }
  function music(value) {
    volume = Math.min(100, Math.max(0, value || 0))
    if (!volume) score?.pause()
  }
  // A controller can start a route before iOS has granted audio playback.
  // Retry on the next real interaction without overriding mute or pause.
  function resume() {
    if (enabled && ctx && ctx.state !== 'running') ctx.resume()?.catch(() => {})
  }
  if (globalThis.window) {
    for(const event of ['pointerdown','touchend','keydown'])window.addEventListener(event,resume,{passive:true})
  }
  function note(t, f, end, length, volume, type = 'sine', dest = out, attack = .006, hold = 0) {
    const g = bus(dest, 0), o = osc(g, type, f)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(volume, t + attack)
    if (hold > 0) g.gain.setValueAtTime(volume * .83, t + attack + hold)
    g.gain.exponentialRampToValueAtTime(.00004, t + length)
    if (end !== f) {
      o.frequency.setValueAtTime(f, t)
      o.frequency.exponentialRampToValueAtTime(end, t + length * .75)
    }
    o.start(t)
    o.stop(t + length + .01)
  }
  function burst(t, hz, q, len, volume, dest = out, shape = 'bandpass') {
    const g = bus(dest, 0), eq = filter(g, shape, hz, q), n = source(eq)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(volume, t + .003)
    g.gain.exponentialRampToValueAtTime(.00002, t + len)
    n.start(t, Math.random() * 2, len)
  }
  function fx(name) {
    if (!enabled || !ctx) return
    const t = ctx.currentTime + .006
    if (t - (last[name] ?? -10) < (name === 'hit' ? .24 : name === 'step' ? .16 : .085)) return
    last[name] = t
    switch (name) {
      case 'latch':
        burst(t,1380,.8,.045,.085)
        note(t+.008,423,285,.085,.021,'triangle')
        burst(t+.022,375,.85,.115,.117,out,'lowpass')
        break
      case 'sit':
        burst(t,670,1.2,.23,.036,out,'lowpass')
        note(t+.05,103,66,.19,.013)
        break
      case 'coffee':
        // A china saucer against wood, then the small ring of the cup.
        burst(t,870,1.2,.092,.066,out,'lowpass')
        note(t,391,263,.10,.028)
        note(t+.019,2125,2125,.235,.014,'sine',out,.002)
        note(t+.021,3238,3238,.148,.005,'sine',out,.002)
        break
      case 'enter':
      case 'exit': {
        const t0 = t + (name === 'enter' ? .23 : .09)
        burst(t, 2700, 1, .1, .12)
        note(t+.012, 510, 200, .06, .05, 'triangle')
        burst(t0, 540, .7, .25, .48, out, 'lowpass')
        note(t0, 128, 42, .25, .21)
        burst(t0+.024, 2200, 1, .08, .085)
        if (name === 'enter') {
          rpm = 1560
          note(t0+.08, 460, 460, .32, .033)
        }
        break
      }
      case 'horn':
        for (const f of [355, 445]) {
          note(t, f, f * .992, .39, .079, 'triangle', out, .02, .22)
          note(t, f * 2, f * 1.995, .35, .027, 'sine', out, .017, .21)
        }
        break
      case 'hit':
        note(t, 137, 29, .49, .31)
        burst(t, 840, .65, .52, .77, out, 'lowpass')
        burst(t+.025, 2360, 1.05, .23, .27)
        for (let i = 0; i < 4; i++) burst(t+.085+i*.041, 1300 + i*410, 2.5, .09, .13/(1+i*.5))
        break
      case 'step':
        burst(t, 390, .8, .14, .26, out, 'lowpass')
        burst(t+.016, 1840 + Math.random()*760, .72, .18, .07)
        note(t, 103, 63, .105, .046)
        break
      case 'start':
      case 'success':
      case 'fail': {
        if (!volume) break // No musical cues in ambience-only mode.
        const notes = name === 'start' ? [392, 587, 784] : name === 'success' ? [392, 494, 587, 740, 988, 1175] : [370, 294, 220]
        notes.forEach((f, i) => {
          const at = t + i * (name === 'fail' ? .16 : .087)
          note(at, f, f, .68, .088, 'triangle', out, .01, .055)
          note(at+.012, f * 1.003, f, .9, .028)
        })
        if (name === 'success') burst(t, 2800, .6, 1.2, .105)
        break
      }
    }
  }
  // Decode on approach without starting a source or opening the audio context.
  function prepareCafe() {
    if(enabled&&volume)score.prepareCafe()
  }
  // The band keeps playing under the first swell of rain.
  // Schedule the rain envelopes once at a boundary, even on slow phones.
  function walk(inCafe,raining=true,atDoor=false,after=false,quiet=false,approach=null) {
    if(!enabled)enable(true)
    if(!enabled||!ctx)return
    const scene=after&&raining?(inCafe?'under':'after'):raining&&(quiet||inCafe&&(!volume||!score.ready()))?'room':
      inCafe?'cafe':raining?'rain':'dry'
    if(walkScene!==scene){
      walkScene=scene
      quietCar()
      // A narrow rain bed under the last bars, then full-band street rain
      // in the dark. Both envelopes settle before the rain hold begins.
      const outside=scene==='rain',tail=scene==='after',under=scene==='under'||scene==='room'
      target(ambient.hz,tail?1940:under?950:2060,tail?.20:.08)
      target(rainHits.hz,under?1640:tail?5400:5700,tail?.20:.12)
      target(ambient.level,outside?.049:tail?.086:under?.025:0,tail?.22:under?.77:inCafe?.225:.17)
      target(rainHits.level,outside?.15:tail?.187:under?.044:0,tail?.24:under?.82:inCafe?.16:.14)
    }
    if(atDoor)prepareCafe()
    if(inCafe&&volume)score.update(0,volume*1.18,true)
    else if(atDoor&&volume&&approach)score.approach(volume,approach)
    else score.pause(true)
  }
  function update(params = {}) {
    walkScene=null
    let {speed=0,gas=false,drift=false,inside:cockpit=false,driving:inCar=false,rain=true,dt=.016}=params
    if (!enabled || !ctx) return
    const t = ctx.currentTime, v = Math.min(260, Math.abs(speed) || 0)
    inside = cockpit
    driving = inCar
    dt = Math.max(.001, Math.min(.1, dt || .016))
    const traction = clamp(v/115), torque = gas ? 1 : 0
    const demand = 735 + Math.min(1,v/50)*1280 + Math.max(0,v-50)*17 + torque*235
    rpm += (demand - rpm) * (1-Math.exp(-dt*7))
    const hz = (rpm + Math.sin(t * 17) * 9 + Math.sin(t * 25.2) * 6) / 30
    const cab = inside ? .68 : 1
    if(params.fokusPower){
      fokus??=params.connectFokus(ctx,out)
      fokus.update(params.fokusPower)
    }else if(fokus)stopFokus()
    const motorVol = driving && !params.fokusPower ? .16 * (inside ? .84 : 1) : 0
    target(engine.hz, hz, .023)
    target(shaft.hz, hz*.499, .024)
    target(whine.hz, hz*4.003, .033)
    target(engine.level, motorVol * (.068 + torque*.07 + .036*traction))
    target(shaft.level, motorVol * (.039 + torque*.036))
    target(whine.level, motorVol * traction * (.009 + torque * .012))
    target(engine.cut, (285 + torque * 720 + traction * 440) * cab)
    target(shaft.cut, (275 + torque * 310) * cab)
    target(intake.hz, 170 + hz*2.8)
    target(intake.level, motorVol * (.045 + torque * .147))
    const roadLevel = .72
    target(tyres.level, driving ? roadLevel * Math.sqrt(traction) * (rain ? .096 : .057) * cab : 0)
    target(tyres.hz, 680 + traction * 720)
    target(wind.level, driving ? roadLevel * traction * .36 * cab : 0, .14)
    target(wind.hz, 270 + 260 * traction, .12)
    target(skid.level, driving && drift ? .41 * clamp(v/32) * cab : 0)
    target(skid.hz, 980 + Math.sin(t*11)*150 + traction * 310)
    const roof = params.railCover || 0
    target(tyres.echo, .18 * roof, .08)
    target(ambient.level, params.preview ? 0 : (rain ? .049 : .013) * cab * (1-.39*roof), roof ? .12 : .3)
    target(ambient.hz, inside ? 930 : 2060, .18)
    target(rainHits.level, rain && !params.covered ? (inside ? .095 : .15) * (1-.78*roof) : 0, roof ? .09 : .28)
    target(rainHits.hz, inside ? 2400 : 5700, .19)
    const level = volume * (params.musicGain ?? 1)
    if (level && driving && !params.preview) score.update(v, level,false,!!params.virtualC1)
    else score.pause()
  }
  // Open or resume on the user's tap. A menu preview must not unmute
  // the engine, music or rain while the simulation is paused.
  async function voiceOutput(preview) {
    if (!ctx && !open()) return null
    if (ctx.state !== 'running') await ctx.resume()
    return preview ? master : out
  }
  function quietCar(){
    stopFokus()
    driving=inside=false
    for(const part of [engine,shaft,whine,intake,tyres,skid,wind])target(part.level,0,.016)
    target(tyres.echo,0,.016)
  }
  function titleRain(){
    if(!enabled||!ctx||walkScene==='title')return
    // Reuse both rain loops and their blackout filters through the reveal.
    // The first visit and every return settle on the same soft rain bed.
    const time=walkScene==='after'?1.75:.36
    walkScene='title'
    score.pause(true)
    quietCar()
    target(ambient.hz,1940,.20)
    target(rainHits.hz,5400,.20)
    target(ambient.level,.031,time)
    target(rainHits.level,.067,time)
  }
  return { titleRain, running:()=>enabled&&ctx?.state==='running', needle:()=>score?.needle(), resetCafe:()=>score?.pause(true), walk, prepareCafe, enable, voiceOutput, update, fx, music, get arrivalOutput() { return master } }
}
