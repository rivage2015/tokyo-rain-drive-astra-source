import {lines} from './koharu-lines.js'
export {lines}
const route=Object.values(lines).filter(c=>c!==lines.bye&&c!==lines.fast&&c!==lines.slow)
export const nightAudio=new Map(Object.values(lines).map(c=>[c.line,c]))
export function koharuNight(distance,progress=0,bankAt=lines.bank.at){
 let i=0,nextTime=0,reply=null
 // When changing language mid-ride, never replay streets already passed.
 if(progress>0)while(i<route.length&&(route[i]===lines.bank?bankAt:route[i].at)<progress)i++
 function cue(left,clock,busy,columnView){
  if(busy||clock<nextTime)return
  if(route[i]===lines.bank&&columnView==='passed')i++
  const entry=route[i]
  let current
  if(reply){current=reply;reply=null}
  else if(entry===lines.bank){
   if(columnView!=='visible')return
   current=entry;i++
  }
  else if(entry&&distance-left>=entry.at-.01){current=entry;i++}
  if(!current)return
  nextTime=clock+current.seconds
  return current
 }
 cue.night=true
 cue.speed=fast=>{reply=fast?lines.fast:lines.slow}
 cue.remaining=()=>route.slice(Math.max(i,route.indexOf(lines.cafe)))
 cue.upcoming=()=>route[i]
 return cue
}
