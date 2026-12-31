import assert from 'node:assert/strict'
for(const profile of ['dist','dist/pc']){
 const els=new Map();
 globalThis.document={getElementById(id){if(!els.has(id))els.set(id,{textContent:'',value:'',setAttribute(){},classList:{toggle(){}}});return els.get(id)}}
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}}
 const {musicControls}=await import('./'+profile+'/soundtrack.js')
 const calls=[];const c=musicControls({music(n){calls.push(n)}})
 assert.equal(calls.at(-1),43)
 c.sync(false,true,true);assert.equal(calls.at(-1),0);assert.equal(els.get('bgmState').textContent,'BGM OFF')
 assert.match(els.get('bgmTitle').textContent,/ZONE/)
 c.toggle();assert.equal(calls.at(-1),32);assert.equal(els.get('bgmState').textContent,'BGM ON')
 c.sync(true,true,false);assert.equal(calls.at(-1),43)
 c.toggle();assert.equal(calls.at(-1),0)
 c.sync(false,true,true);assert.equal(calls.at(-1),32)
 c.toggle();assert.equal(calls.at(-1),0)
 c.sync(true,true,false);assert.equal(calls.at(-1),0)
 console.log(profile,'C1 default BGM off; optional on; separate taxi state: passed')
}
