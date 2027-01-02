import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=fs.readFileSync('dist/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const store=(v={})=>({getItem(k){return v[k]||null},setItem(k,s){v[k]=s},removeItem(k){delete v[k]}});
function route(suffix,nav={},mq={},ls=store()){
 const location=new URL('https://example.test/'+suffix);let got;
 location.replace=u=>got=u;vm.runInNewContext(root,{location,navigator:nav,matchMedia:q=>({matches:!!mq[q]}),localStorage:ls,URL,URLSearchParams});
 return got;
}
const pc={userAgent:'Windows NT 10.0'},iphone={userAgent:'iPhone Safari',maxTouchPoints:5},ipad={userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:5},android={userAgent:'Android Mobile'};
const fine={'(pointer: coarse)':true,'(any-pointer: fine)':true};
for(const [name,n,q,expected] of [['pc',pc,{},'pc'],['iphone',iphone,{},'mobile'],['ipad',ipad,{},'mobile'],['android',android,{},'mobile'],['touch-pc',{...pc,maxTouchPoints:10},fine,'pc'],['touch-only-windows',{...pc,maxTouchPoints:10},{'(pointer: coarse)':true},'pc']]){
 for(const suffix of ['','?start=shibuya&v=106&lang=ja#foo']){
 const url=route(suffix,n,q);assert.equal(url.pathname,expected==='pc'?'/pc/tokyo.html':'/tokyo.html');assert.equal(url.searchParams.get('quality'),expected==='pc'?'high':'medium');
 if(suffix){assert.equal(url.searchParams.get('start'),'shibuya');assert.equal(url.searchParams.get('v'),'106');assert.equal(url.searchParams.get('lang'),'ja');assert.equal(url.hash,'#foo')}
 console.log(name,suffix,url.href)}
}
assert.equal(route('?device=pc&quality=medium&tag=x',iphone).pathname,'/pc/tokyo.html');
assert.equal(route('?device=pc&quality=medium&tag=x',iphone).searchParams.get('quality'),'medium');
assert.equal(route('?device=mobile',pc).pathname,'/tokyo.html');
let local=store({'rain.contest.editionV107':'mobile','rain.contest.graphicsProfileV31':'high'});
assert.equal(route('?start=virtual-c1',pc,{},local).pathname,'/tokyo.html');
assert.equal(route('?start=virtual-c1',pc,{},local).searchParams.get('quality'),'high');
assert.equal(route('?device=pc',iphone,{},local).pathname,'/pc/tokyo.html');
assert.equal(route('?device=auto',iphone,{},local).pathname,'/tokyo.html');
assert.equal(route('?device=auto',iphone,{},local).searchParams.get('quality'),'medium');
assert.equal(route('?device=auto',pc,{},local).pathname,'/pc/tokyo.html');
assert.equal(route('?device=auto',pc,{},local).searchParams.get('quality'),'high');
assert.equal(route('?start=shibuya',iphone,{}, {getItem(){throw Error('blocked')}}).pathname,'/tokyo.html');
for(const [dir,other] of [['dist','pc'],['dist/pc','mobile']]){
 const html=fs.readFileSync(dir+'/tokyo.html','utf8');
 const script=html.match(/<script>\n\(\(\)=>\{\n const key='rain.contest.editionV107'([\s\S]*?)<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');
 const els=Object.fromEntries(['editionSwitch','editionAuto'].map(id=>[id,{href:'',addEventListener(k,f){this[k]=f}}]));
 const local=store();const location=new URL('https://example.test/'+(dir.endsWith('/pc')?'pc/':'')+'tokyo.html?start=shibuya&lang=ja&quality=high#foo');
 vm.runInNewContext(script,{document:{getElementById:id=>els[id]},URL,location,localStorage:local});
 assert.equal(els.editionSwitch.href.pathname,'/');assert.equal(els.editionSwitch.href.searchParams.get('device'),other);assert.equal(els.editionSwitch.href.searchParams.get('start'),'shibuya');
 els.editionSwitch.click();assert.equal(local.getItem('rain.contest.editionV107'),other);els.editionAuto.click();assert.equal(local.getItem('rain.contest.editionV107'),null);assert.equal(els.editionAuto.href.searchParams.get('device'),'auto');assert.equal(els.editionAuto.href.searchParams.has('quality'),false);
 console.log('switch',dir,els.editionSwitch.href.href);
}
console.log('PASS all routing cases');
