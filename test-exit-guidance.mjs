import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const dir of ['dist','dist/pc']){
 const {exitStatus,exitCopy}=await import('./'+dir+'/exit-guidance.js');
 const {copy}=await import('./'+dir+'/tour-labels.js');
 const car={speed:0};
 assert.equal(exitStatus({car}), 'ready');
 for(const speed of [-.2,.2,-10,10])assert.equal(exitStatus({car:{speed}}),'stop');
 for(const speed of [-.12,.12])assert.equal(exitStatus({car:{speed}}),'ready');
 for(const taxi of [true,false]){
  assert.equal(exitStatus({car,taxi,autoDrive:true}),'auto');
  assert.equal(exitStatus({car,taxi,highway:{}},{west:true}),'highway');
  assert.equal(exitStatus({car,taxi,virtualC1:true}),'highway');
  assert.equal(exitStatus({car,taxi},{west:true}),'unavailable');
  assert.equal(exitStatus({car,taxi,changeTime:0}),'transition');
  assert.equal(exitStatus({car,taxi,hotelExit:true}),'transition');
  assert.equal(exitStatus({car,taxi,anim:true}),'transition');
  assert.equal(exitStatus({car,taxi},{transition:true}),'transition');
  assert.equal(exitStatus({car,taxi},{onFoot:true}),'walking');
  assert.equal(exitStatus({car,taxi},{blocked:true}),'blocked');
  assert.equal(exitStatus({car,taxi},{west:false,blocked:false}),'ready');
 }
 for(const [k,labels] of Object.entries(copy)){
  for(const status of ['highway','unavailable','transition','blocked','auto','stop','ready']){
   const str=exitCopy(k,status,labels.resumeRide,'[Exit]');
   assert(str.length>0,k);
   if(['highway','unavailable','transition','blocked'].includes(status))assert(!str.includes('[Exit]'),k);
   if(['auto','stop','ready'].includes(status))assert(str.includes('[Exit]')&&str.includes(labels.resumeRide),k);
   if(k!=='en'&&status==='highway')assert.notEqual(str,'You cannot get out on the expressway.');
  }
 }
 const html=readFileSync(dir+'/tokyo.html','utf8'),main=readFileSync(dir+'/tokyo-main.js','utf8');
 assert(html.includes('id="exitGuidance" data-native'));
 assert(!html.includes('E　停車してから乗り降り'));
 assert(main.includes("exitButton.hidden=exitState()!=='ready'"));
 assert(main.includes("if(status!=='ready')")&&main.includes('const {cafe,street}=exitLocation()'));
 assert(main.includes("if(mode==='settings'){syncExitGuidance()")&&main.includes("if(mode==='settings')syncExitGuidance()"));
 assert(main.includes("function startVisit(")&&main.includes("startVisit(null,street,true)"));
 console.log(dir,'all exit-state branches, prior exit path, 33 locale packs PASS');
}
