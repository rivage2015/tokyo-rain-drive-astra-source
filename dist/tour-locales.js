// Same regions and display names as the main edition. A regional choice
// changes text only. Koharu always uses the Japanese recording.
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
 return Object.hasOwn(defaults,k)?defaults[k]:locales.find(l=>main(l.tag)===k)?.tag
}
export function detectLanguage(languages){
 for(const l of languages){const tag=resolveLanguage(l);if(tag&&tag!=='auto')return tag}
 return 'en-US'
}

// The game and its separate credits tab share one selection. Keep the
// preference ("auto" or a region) distinct from the resolved display tag.
export const languageStorage = 'rain.contest.language'
export function savedLanguage(){
 try{return resolveLanguage(globalThis.localStorage?.getItem(languageStorage))}catch{}
}
export function urlLanguage(){
 return resolveLanguage(new URLSearchParams(globalThis.location?.search).get('lang'))
}
export function systemLanguage(){
 return detectLanguage([globalThis.navigator?.language,...globalThis.navigator?.languages||[]])
}
export function textDirection(k){
 return k==='he'||k==='ar'?'rtl':'ltr'
}
