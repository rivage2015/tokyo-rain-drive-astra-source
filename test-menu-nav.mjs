import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for (const dir of ['dist','dist/pc']) {
 const html=readFileSync(dir+'/tokyo.html','utf8'),main=readFileSync(dir+'/tokyo-main.js','utf8'),css=readFileSync(dir+'/scenery.css','utf8'),dash=readFileSync(dir+'/liora-dash64.css','utf8');
 const actions=html.match(/<div id="settingsActions">([\s\S]*?)<\/div>/)?.[1];
 assert(actions?.includes('id="settingsResume"')&&actions?.includes('id="settingsTitle"'));
 assert.equal((html.match(/id="settingsTitle"/g)||[]).length,1);
 assert.equal((html.match(/id="settingsResume"/g)||[]).length,1);
 assert(main.includes("click('settingsResume',()=>show())"));
 assert(main.includes("click('settingsTitle',returnToTitle)"));
 assert(main.includes("querySelectorAll('#atlas .close')"));
 assert(main.includes("initial=null;"));
 assert(css.includes('#settingsActions{\n position:sticky;top:0;'));
 assert(dash.includes('#drive:is(.boarding,.hotel-exit) #hud:not(.quiet) #trayOpen{display:flex;visibility:visible;'));
 const {makeHighwayInvite,bindHighwayInvite}=await import('./'+dir+'/highway-invite.js');
 let order=['navigation','header','auto','map','vehicle','error','camera']; 
 const after=(name,...nodes)=>{let items=nodes.map(n=>n.name);order=order.filter(x=>!items.includes(x));order.splice(order.indexOf(name)+1,0,...items)};
 const classes=new Set(),classList={contains:x=>classes.has(x),toggle:(x,b)=>b?classes.add(x):classes.delete(x)};
 const el=name=>({name,after:(...nodes)=>after(name,...nodes)});
 const invite=makeHighwayInvite(),ctl=bindHighwayInvite(invite,{menu:{classList:{toggle(){}}},settings:{classList},vehicle:el('vehicle'),error:el('error'),navigation:el('navigation'),normalAnchor:el('map')});
 const hw={};invite.tick(hw,true,0);invite.tick(hw,true,61);ctl.update(true,true);assert.deepEqual(order.slice(0,3),['navigation','vehicle','error']);
 ctl.update(false);assert.deepEqual(order,['navigation','header','auto','map','vehicle','error','camera']);
 console.log(dir,'menu navigation, fixed buttons, highway offer promotion/reset, cinematic fallback OK');
}
