import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for (const dir of ['dist','dist/pc']) {
 const {atlasCopy}=await import('./'+dir+'/map-guidance.js');
 const {copy}=await import('./'+dir+'/tour-labels.js');
 const html=readFileSync(dir+'/tokyo.html','utf8'),main=readFileSync(dir+'/tokyo-main.js','utf8');
 for(const [locale,labels] of Object.entries(copy)){
  const route=atlasCopy(locale,true,labels.menu,labels.returnTitle);
  const places=atlasCopy(locale,false,labels.menu,labels.returnTitle);
  assert(route.title&&places.title&&route.title!==places.title&&route.note&&route.other.includes(labels.menu)&&route.other.includes(labels.returnTitle));
  assert(route.note===places.note);
  if(locale!=='en')assert.notEqual(route.title,'View driving route',locale);
 }
 assert(html.includes('id="mapPurpose" data-native'));
 assert(!html.includes('aria-label="タクシーの行き先を選ぶ"'));
 assert(!html.includes('aria-label="行きたい道路を選択"'));
 assert(!html.includes('aria-label="行き先を選択"'));
 assert(main.includes("syncMapGuidance();\n     $('zoom').hidden=!!west"));
 assert(main.includes("west?'route':'places'"));
 assert(main.includes("maps.pin(pin,null)"));
 assert(!main.match(/function pick\([^)]*\)\{[\s\S]*?\n \}/)?.[0].includes('navigate'));
 assert(main.includes("document.querySelectorAll('#atlas .close')"));
 console.log(dir, Object.keys(copy).length,'locale packs; actual route/place capability; labels and close handler OK');
}
