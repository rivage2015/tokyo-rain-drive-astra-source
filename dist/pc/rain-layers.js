// Two depth bands in a single pool. In between, smoothly interpolate the
// same drop instead of spawning a second one or switching its size.
export function foreground(radius2){
  const t=Math.max(0,Math.min(1,(225-radius2)/144)) // 9 to 15 metres
  return t*t*(3-2*t)
}

// Per-index characteristics never depend on camera, weather, or quality.
// Use a fixed integer hash so the existing world random stream is untouched.
export function makeDrops(count){
  const drops=[]
  for(let i=0;i<count;i++){
    let h=Math.imul(i+1,0x7feb352d)
    h=Math.imul(h^(h>>>16),0x846ca68b)
    h=(h^(h>>>16))>>>0
    const u=(h&255)/256, size=u<.20?0:u<.40?1:2
    const jitter=((h>>>8)&255)/255-.5
    const slant=((h>>>16)&255)/255-.5
    const variation=(h>>>24)/255-.5
    drops.push({
      size,
      length:[.185,.263,.347][size]+jitter*.042,
      speed:[12.5,14.35,16.1][size]+variation*1.8,
      lean:.088+slant*.037,
      strength:[.73,.855,.968][size]+jitter*.062
    })
  }
  return drops
}

// The software renderer knows each streak's virtual depth in advance.
// Precompute projected motion; the undo buffer permits at most 11 rows.
export function makeScreenDrops(){
  const drops=makeDrops(530)
  for(let i=0;i<drops.length;i++){
    const p=drops[i], depth=.7+20*(i*137%373)/373
    const near=foreground(depth*depth)
    p.depth=depth
    p.rate=(p.speed/22)*(.81+.36*near)
    p.rows=Math.min(11,Math.round(p.length*27*(.86+.26*near)))
    p.slant=p.lean*12.5*(.9+.2*near)
    p.gain=p.strength*(.83+.28*near)
    p.base=(.88+.22*near)*(.84+.19*p.strength)
  }
  return drops
}
