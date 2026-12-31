import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
for (const folder of ['dist','dist/pc']){
 const src=readFileSync(folder+'/tokyo-main.js','utf8');
 const start=src.lastIndexOf('   updateIndicators(s,u,dt);updateDash(s);');
 const end=src.indexOf('\n  }\n  requestAnimationFrame(frame)',start);
 assert(start>0&&end>start);
 const frame=new Function('updateIndicators','updateDash','s','u','dt','gl','quality','interval','scale','profiles','profile','resize','draw','meter','mode','document','ms','west','cityRenderer','q',src.slice(start,end));
 for(const seq of [[.73,.64],[.64,.67],[.85,.85]]){
  const calls=[];const expected=seq[0]===seq[1]?['draw','meter']:['resize','draw','meter']
  frame(()=>{},()=>{},{qualityLevel:2},{},.016,true,{sample:()=>seq[1]},16,seq[0],{medium:{floor:.64}},'medium',()=>calls.push('resize'),()=>calls.push('draw'),()=>calls.push('meter'),'',{hidden:false},16,{},null,{options:[{text:'Medium'}],selectedIndex:0})
  assert.deepEqual(calls,expected);
 }
 console.log(folder,'scale decreases, increases and unchanged -> resize precedes draw: PASS')
}
