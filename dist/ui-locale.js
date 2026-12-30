import {controls,places} from './ui-text.js';
import {spots} from './tokyo-spots.js';
import {locales,key,resolveLanguage,languageStorage,savedLanguage,urlLanguage,systemLanguage,textDirection} from './tour-locales.js';
import {copy,properNames} from './tour-labels.js?v=resume3';
import {controlIds,localizedControls,streetNames} from './tour-controls.js';

const selectors=[],listeners=new Set();
export let preference='auto',language='en',localeKey='en',direction='ltr';
export function label(id){return copy[localeKey][id]}
export function onLanguageChange(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
const labels=new Map(),byId=new Map();
export function message(id){return byId.get(id)??''}
const custom={
 10:'menu',12:'map',19:'changeView',29:'hurry',30:'hurry',33:'driver',34:'crossing',
 49:'brake',50:'reverse',51:'gas',95:'slower',156:'close',264:'changeView',
 278:'ginza',313:'replay',377:'returnTitle',427:'cafe',612:'settings'
};
function rebuild(){
 const k=localeKey,w=copy[k],ja=k==='ja',en=k==='en';
 const local=new Map(controlIds.map((id,n)=>[id,localizedControls[k]?.[n]]));
 labels.clear();
 for(const [id,source,english] of controls){
  let text=ja?source:local.get(id)||english;
  if(custom[id])text=w[custom[id]];
  if(!en&&!ja){
   if(id===48||id===256)text=(id===256?'L2 ':'')+w.brake+' · '+w.reverse;
   if(id===66||id===82)text=w.close+' · '+(id===66?w.map:w.settings);
   if(id===84||id===85)text=id===84?'R2 '+w.gas:'L2 '+w.brake;
   if(id===134)text=local.get(132);
   if(id===87||id===90||id===91)text=local.get(id===87?273:id===90?349:132)+(id===87?' OFF':' ON');
   if(id===579)text=local.get(274);
   if(id===35)text=local.get(402)+' 50 km/h';
  }
  byId.set(id,text);
  labels.set(source,text);
 }
 for(const [source,english] of Object.entries(places)){
  if(!labels.has(source))labels.set(source,ja?source:english);
 }
 // Only public place names are shared with the original tour. Keep the
 // contest's shop names separate, including the four Amaori entrances.
 if(!en&&!ja){
  const names=streetNames[k==='yue'?'tw':k]||streetNames.latin;
  for(const [index,name] of Object.entries(names)){
   if(index==='42')labels.set('永代通り',name);
   else labels.set(spots[index][0],name);
  }
  if(names===streetNames.latin)labels.set('東京駅・丸の内',w.station+' · Marunouchi');
  const [ginzaZero,yostukoshi,,amaori,koharu]=properNames[k]||['GINZA 0','YOSTUKOSHI',w.tower,'Amaori','Koharu'];
  for(const [source,text] of Object.entries({
   'GINZA 0':ginzaZero,'四越':yostukoshi,'四越 日本橋本店':yostukoshi+' · '+w.bridge,
   '四越 銀座店':yostukoshi+' · '+w.ginza,'日本橋 四井タワー':w.bridge+' · '+w.tower,
   '雨夜坂銀行':w.bank,'東京駅・丸の内駅舎':labels.get('東京駅・丸の内'),
   '東京駅 丸の内北口':w.station+' · '+w.north,'丸の内・駅北側':w.north,
   '東京国際フォーラム':w.forum,'有楽町の高架':w.viaduct,'日本橋の麒麟像':w.kirin,
   '永代通りの提灯':w.lanterns,'日本橋本町　・　雨の夜のカフェ':w.bridge+' · '+w.cafe,
   'こはる':koharu,'左で移動・右で視点変更':w.walk,'移動スティック':message(444),
   '雨織 灯':amaori+' Akari','雨織 波':amaori+' Nami','雨織 紺':amaori+' Kon','雨織 庭':amaori+' Niwa'
  }))labels.set(source,text);
 }
 if(!ja){
  labels.set('銀座、午前零時',w.ginza+' · 00:00');
  labels.set('銀座、午前零時　／　BGM ON',w.ginza+' · 00:00 · BGM ON');
  labels.set('雨音・走行音・エンジン音のみ',message(274));
 }
 for(const [source,id] of Object.entries({'東京駅':'station','日本橋':'bridge','信号待ち':'wait',
    '銀座 夜光の時計塔':'clock','字幕':'subtitles','オート':'auto'}))labels.set(source,w[id]);
 // The title, credits link and journey card have English source text.
 for(const [id,english] of Object.entries(copy.en))labels.set(english,w[id]);
 labels.set('銀座 夜光',ja?'銀座 夜光':k==='zh'?'银座夜光':k==='yue'||k==='tw'?'銀座夜光':'GINZA YAKOU');
 labels.set('Koharu',ja?'こはる':properNames[k]?.[4]||'Koharu');
 labels.set('Night taxi tour of Tokyo',w.title);
 labels.set('Ginza · Tokyo Station · Nihonbashi',[w.ginza,w.station,w.bridge].join(' · '));
 labels.set('Ginza   /   Tokyo Station   /   Nihonbashi   /   Rainy Night Café',[w.ginza,w.station,w.bridge,w.cafe].join(' / '));
}
rebuild();
const jp=/[ぁ-ヿ一-龯]/;
const suffixes=['マップに切替','を目的地に選ぶ','の外観を見る','付近','から出発','に着きました','の夜景を準備しています','の夜景','付近に到着しました'];
export function translate(raw){
 if(!raw)return raw;
 const value=raw.trim();
 const exact=labels.get(value);
 if(exact)return value===raw?exact:raw.replace(value,()=>exact);
 if(localeKey==='ja'||!jp.test(value))return raw;
 if(value.endsWith('（全体音はオフ）'))return translate(value.slice(0,-'（全体音はオフ）'.length))+' · '+translate('全体音　OFF');
 const toggle=value.match(/^(.+?)\s*(ON|OFF)$/);
 if(toggle&&labels.has(toggle[1]))return labels.get(toggle[1])+' '+toggle[2];
 if(/^\d+件$/.test(value))return value.slice(0,-1)+' '+message(305);
 if(value.startsWith('上限 '))return message(402)+' '+value.slice(3);
 if(value.endsWith('に到着しました。'))return translate(value.slice(0,-'に到着しました。'.length))+' · '+message(433);
 for(const suffix of suffixes){
   if(value.endsWith(suffix))return translate(value.slice(0,-suffix.length))+' · '+labels.get(suffix)
 }
 for(const prefix of ['目的地　','✓ 到着済み　','自動運転で ','次は ']){
   if(value.startsWith(prefix))return translate(prefix.trim())+' · '+translate(value.slice(prefix.length))
 }
 if(value.includes('　'))return value.split('　').map(v=>translate(v.trim())).join(' · ');
 return raw;
}

// Retain the source string, not a reverse dictionary. A UI control can
// also acquire a fresh source (e.g. ON/OFF) after a language change.
const originals=new WeakMap(),attrs=['aria-label','title','placeholder','alt'];
const skip='script,style,textarea,title,svg,[data-native]';
function apply(node,attr){
 const raw=attr?node.getAttribute(attr):node.data;
 if(!raw)return;
 let record=originals.get(node);
 const old=record?.[attr];
 const source=old?.value===raw?old.source:raw;
 const value=translate(source);
 if(value===raw)return;
 if(!record)originals.set(node,record={});
 record[attr]={source,value};
 if(attr)node.setAttribute(attr,value);else node.data=value;
}
function scan(node){
 if(node.nodeType===3){
   if(!node.parentElement?.matches(skip))apply(node);
 }else if(node.nodeType===1&&!node.matches(skip)){
   for(const attr of attrs)if(node.hasAttribute(attr))apply(node,attr);
   for(const child of node.childNodes)scan(child);
 }
}
let installed=false;
function update(){
 language=preference==='auto'?systemLanguage():preference;
 localeKey=key(language);
 direction=textDirection(localeKey);
 rebuild();
 if(installed){
   const root=document.documentElement;
   root.lang=language;
   root.classList.toggle('rtlText',direction==='rtl');
   for(const select of selectors){
     const detected=locales.find(l=>l.tag===systemLanguage());
     select.options[0].textContent=label('auto')+' · '+detected.label.split(' · ')[0];
     select.value=preference;
     select.setAttribute('aria-label',label('language'));
   }
   // Also work in private tabs where storage is unavailable. Avoid
   // changing self-contained previews that use blob: links.
   for(const link of document.querySelectorAll('a[data-credits]')){
     if(link.getAttribute('href')?.startsWith('./tokyo-data.html'))
       link.setAttribute('href','./tokyo-data.html?lang='+encodeURIComponent(preference));
   }
   scan(document.body);
   for(const node of document.querySelectorAll('[data-copy]')){
     const name=node.dataset.copy;
     let text=label(name);
     if(name==='title'&&localeKey==='en')text='A Rainy Night\nin Tokyo';
     if(name==='audio'){
       const lang=locales.find(l=>l.tag===language).label.split(' · ')[0];
       text+=' · '+(localeKey==='ja'?'日本語字幕':localeKey==='en'?'English subtitles':label('subtitles')+' ('+lang+')');
     }
     node.textContent=text;
   }
 }
 for(const fn of listeners)fn();
}
export function chooseLanguage(tag){
 const value=resolveLanguage(tag);
 if(!value)return false;
 preference=value;
 try{globalThis.localStorage?.setItem(languageStorage,preference)}catch{}
 update();
 return true;
}
export function installLanguage(){
 if(installed)return;
 installed=true;
 preference=savedLanguage()||urlLanguage()||'auto';
 document.documentElement.classList.add('localized');
 for(const select of document.querySelectorAll('select[data-language]')){
  select.add(new Option('Auto','auto'));
  for(const {tag,label} of locales){
   const option=new Option(label,tag);option.lang=tag;option.dir='auto';select.add(option);
  }
  select.onchange=()=>chooseLanguage(select.value);
  selectors.push(select);
 }
 update();
 new MutationObserver(records=>{
  for(const r of records){
   if((r.target.nodeType===3?r.target.parentElement:r.target)?.closest?.(skip))continue;
   if(r.type==='attributes')apply(r.target,r.attributeName);
   else if(r.type==='characterData')scan(r.target);
   else for(const node of r.addedNodes)if(node.isConnected)scan(node)
  }
 }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
 window.addEventListener('languagechange',()=>{if(preference==='auto')update()});
 window.addEventListener('pageshow',e=>{if(e.persisted){preference=savedLanguage()||preference;update()}});
}
