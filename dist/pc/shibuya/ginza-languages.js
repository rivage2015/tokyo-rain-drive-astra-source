import {russianLines,russianStops} from './ginza-ru.js?v=64';
import {translations} from './ginza-text.js?v=65';

// Regional choices with the same script share a recorded voice.
const regions=`ja-JP 日本語
zh-CN 中文（简体）
zh-TW 中文（繁體）
yue-HK 廣東話（香港）
ko-KR 한국어
th-TH ไทย
en-SG English · Singapore
ms-MY Bahasa Melayu
id-ID Bahasa Indonesia
fil-PH Filipino
vi-VN Tiếng Việt
hi-IN हिन्दी
en-AU English · Australia
en-NZ English · New Zealand
en-US English · USA
en-CA English · Canada
es-MX Español · México
pt-BR Português · Brasil
es-AR Español · Argentina
es-CL Español · Chile
en-GB English · UK
fr-FR Français · France
de-DE Deutsch · Deutschland
it-IT Italiano
es-ES Español · España
nl-NL Nederlands
nl-BE Nederlands · België
de-CH Deutsch · Schweiz
de-AT Deutsch · Österreich
pt-PT Português · Portugal
nb-NO Norsk
da-DK Dansk
fi-FI Suomi
sv-SE Svenska
et-EE Eesti
lt-LT Lietuvių
ru-RU Русский
tr-TR Türkçe
hu-HU Magyar
sk-SK Slovenčina
cs-CZ Čeština
pl-PL Polski
he-IL עברית
ar-AE العربية · الإمارات
ar-JO العربية · الأردن
ar-EG العربية · مصر
ar-SA العربية · السعودية
en-ZA English · South Africa`;
export const locales=regions.split('\n').map(row=>{
 const [tag,...text]=row.split(' ');
 return {tag,label:text.join(' ')};
});
const byCode=new Map(locales.map(l=>[l.tag.toLowerCase(),l.tag]));
const latinStops=['Ginza 8','GINZA SIX','Wako','Mitsukoshi','Miharabashi','Kabukiza','Higashi-Ginza','Showa-dori','Nair','Harumi-dori','Ginza 4','Yurakucho','Sotobori-dori','Tokyo · Yaesu'];
const norm=tag=>String(tag||'').toLowerCase().replaceAll('_','-').replace(/^iw(?=-|$)/,'he').replace(/^in(?=-|$)/,'id').replace(/^tl(?=-|$)/,'fil').replace(/^no(?=-|$)/,'nb');
const main=tag=>norm(tag).split('-')[0];
export function key(tag){
 if(tag==='zh-TW')return 'tw';
 if(tag==='pt-PT')return 'ptPT';
 return main(tag)
}
const defaults={en:'en-US',es:'es-ES',de:'de-DE',ar:'ar-SA',zh:'zh-CN',pt:'pt-BR'};
export function resolveLanguage(input){
 const code=norm(input);
 if(byCode.has(code))return byCode.get(code);
 if(code==='auto')return 'auto';
 const k=main(code);
 if(k==='zh'){
  if(/-(hk|mo|yue)\b/.test(code))return 'yue-HK';
  if(/-(tw|hant)\b/.test(code))return 'zh-TW';
 }
 return defaults[k]||locales.find(l=>main(l.tag)===k)?.tag
}
export function detectLanguage(languages){
 for(const l of languages){const tag=resolveLanguage(l);if(tag&&tag!=='auto')return tag}
 return 'ja-JP'
}
export function guidePack(tag){
 const k=key(tag);
 if(k==='ja')return null;
 const [ui,lines,stops]=translations[k];
 const [title,start,subtitles,mute,taxi,voiceName,clock,restaurant,station]=ui.split('|');
 const names=stops?stops.split('|'):latinStops.map((s,i)=>i===2?clock:i===8?restaurant:i===13?station:s);
 return {tag,dir:['he','ar'].includes(k)?'rtl':'ltr',title,start,subtitles,mute,taxi,voiceName,
  stops:k==='ru'?russianStops:names,lines:k==='ru'?russianLines:lines}
}
