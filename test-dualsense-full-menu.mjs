import assert from 'node:assert/strict'
import fs from 'node:fs'
const dirs=['dist',...(fs.existsSync('dist/pc/tokyo-main.js')?['dist/pc']:[])]
for(const dir of dirs){
 const {makePad}=await import('./'+dir+'/controller.js')
 const {squareMenuAction,panelInput}=await import('./'+dir+'/menu-pad.js')
 const g={id:'DualSense Wireless Controller',mapping:'standard',index:0,connected:true,buttons:Array(17).fill(0),axes:[0,0,0,0]}
 const pad=makePad({getGamepads:()=>[g]})
 let mode='',opens=0,closes=0,autoChanges=0
 const apply=(full='settings',closed='')=>{
   const a=squareMenuAction(pad,mode,full,closed)
   if(a!==undefined){mode=a;mode===full?opens++:closes++;pad.release();return true}
   return false
 }
 const sample=(button=null)=>{g.buttons.fill(0);if(button!==null)g.buttons[button]=1;pad.read(true)}
 sample();apply();sample(2);assert.ok(apply());assert.equal(mode,'settings')
 for(let i=0;i<40;i++){sample(2);assert.equal(apply(),false)}
 assert.equal(opens,1,'Held square must not close a newly opened menu')
 sample();apply();sample(2);assert.ok(apply());assert.equal(mode,'')
 assert.equal(closes,1)
 sample();apply();mode='atlas';sample(2);assert.ok(apply());assert.equal(mode,'settings','Square opens full settings from map')
 assert.equal(autoChanges,0)
 sample();apply();sample(9);assert.equal(apply(),false,'OPTIONS remains the caller’s existing binding')
 const main=fs.readFileSync(dir+'/tokyo-main.js','utf8'),html=fs.readFileSync(dir+'/tokyo.html','utf8')
 assert.match(main,/const squareAction=squareMenuAction\(pad,mode\);\s*if\(squareAction!==undefined\)\{show\(squareAction\);return null\}/)
 assert.match(main,/if\(pad\.tap\(9\)\)\{show\(mode\?'':'settings'\);return null\}/)
 assert.doesNotMatch(main,/if\(pad\.tap\(2\)\)toggleAuto/)
 assert.match(main,/\$\('settings'\)\.hidden=(?:v|mode)!=='settings'/)
 assert.match(html,/id="settingsAuto"/)
 assert.match(main,/click\('settingsAuto',/)
 assert.match(html,/□ \/ OPTIONS/)

 // Execute the actual edition's input handler against a mock navigator pad
 // and visible modal state. The source is used unchanged; the harness only
 // substitutes WebGL/audio and DOM boundaries that are unrelated to menu input.
 const rawInput=main.slice(main.indexOf(' function input(dt){'),main.indexOf(' function driveInput(',main.indexOf(' function input(dt){')))
 assert.ok(rawInput.includes('squareMenuAction'))
 const sourcePad=makePad({getGamepads:()=>[g]})
 const liveInput=new Function('pad','squareMenuAction',`
   let mode='',hasDriven=true,comparison=null,autoChanges=0,opened=0
   const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,{hidden:true,toggleAttribute(){},click(){}});return nodes.get(id)}
   const s={autoDrive:true},liora={pad:()=>false},picker={open(){}},menu={start(){}}
   const document={querySelector:()=>({click(){}})}
   function unlock(){} function text(){} function panelInput(){} function routeInput(){}
   function toggleAuto(){autoChanges++}
   function show(next=''){mode=next;$('settings').hidden=mode!=='settings';$('atlas').hidden=mode!=='atlas';opened++;pad.release()}
   ${rawInput}
   return {input:()=>input(.016),setMode:v=>{mode=v;$('settings').hidden=v!=='settings';$('atlas').hidden=v!=='atlas'},state:()=>({mode,opened,autoChanges,settings:$('settings').hidden,atlas:$('atlas').hidden})}
 `)(sourcePad,squareMenuAction)
 g.buttons.fill(0);sourcePad.read(true)
 g.buttons[2]=1;liveInput.input()
 assert.deepEqual(liveInput.state(),{mode:'settings',opened:1,autoChanges:0,settings:false,atlas:true})
 for(let i=0;i<12;i++)liveInput.input()
 assert.equal(liveInput.state().opened,1)
 g.buttons.fill(0);sourcePad.read(true)
 g.buttons[2]=1;liveInput.input()
 assert.equal(liveInput.state().mode,'');assert.equal(liveInput.state().settings,true)
 g.buttons.fill(0);sourcePad.read(true);liveInput.setMode('atlas')
 g.buttons[2]=1;liveInput.input();assert.equal(liveInput.state().mode,'settings');assert.equal(liveInput.state().atlas,true)
 g.buttons.fill(0);sourcePad.read(true);g.buttons[9]=1;liveInput.input();assert.equal(liveInput.state().mode,'')
 assert.equal(liveInput.state().autoChanges,0)

 // Normal full panel remains operable by the existing D-pad and confirm action.
 globalThis.document={body:{},activeElement:null}
 class Button{constructor(id){this.id=id;this.tagName='BUTTON';this.clicks=0} closest(){return null}getClientRects(){return [{}]}setAttribute(){}focus(){document.activeElement=this}scrollIntoView(){}click(){this.clicks++;this.onclick?.()}matches(){return false}}
 const resume=new Button('settingsResume'),title=new Button('settingsTitle'),auto=new Button('settingsAuto')
 auto.onclick=()=>autoChanges++;
 const panel={querySelectorAll:()=>[resume,title,auto]}
 sample();panelInput(pad,panel,()=>{})
 for(let i=0;i<3;i++){sample();panelInput(pad,panel,()=>{});sample(13);panelInput(pad,panel,()=>{})}
 sample();panelInput(pad,panel,()=>{});sample(0);panelInput(pad,panel,()=>{})
 assert.equal(autoChanges,1,'Autopilot toggle remains available in the full menu')
 if(fs.existsSync(dir+'/main.js')){
  const legacy=fs.readFileSync(dir+'/main.js','utf8'),legacyHtml=fs.readFileSync(dir+'/index.html','utf8')
  sample();apply();mode=null;sample(2);assert.ok(apply('pause',null));assert.equal(mode,'pause')
  sample();apply('pause',null);sample(2);assert.ok(apply('pause',null));assert.equal(mode,null)
  assert.match(legacy,/squareMenuAction\(pad,mode,'pause',null\)/)
  assert.match(legacy,/if\(squareAction!==undefined\)\{panel\(squareAction\);return\}/)
  assert.match(legacy,/if\(pad\.tap\(9\)\)\{panel\('pause'\);return\}/)
  assert.match(legacy,/hide\('pauseAuto',!!s\.mission\|\|!!s\.anim/)
  assert.match(legacyHtml,/data-pad="2">□<\/b>メニュー/)
 }
 console.log(dir,'DualSense Square edge → full menu, held/release/reopen, map transfer, OPTIONS unchanged, D-pad/confirm autopilot passed')
}
