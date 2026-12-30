// Share the rain setting across both taxi renderers.
export const rainMix={value:.3}
const levels=[0,30,50]
const key='rain.contest.rainMix'

export function setRainMix(percent){
 if(levels.includes(percent))rainMix.value=percent/100
}

export function installRainMix(panel){
 try{
   const saved=localStorage.getItem(key)
   if(saved!==null&&levels.some(n=>String(n)===saved))setRainMix(Number(saved))
 }catch{}
 const buttons=panel.querySelectorAll('button')
 const sync=()=>{
   for(const b of buttons)b.setAttribute('aria-pressed',String(Number(b.value)===rainMix.value*100))
 }
 for(const b of buttons)b.addEventListener('click',()=>{
   setRainMix(Number(b.value))
   sync()
   try{localStorage.setItem(key,b.value)}catch{}
 })
 sync()
}
