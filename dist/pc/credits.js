// Only the credits page loads the extended text. The game keeps its original
// language menu and sends the selected preference in links to this page.
import {copy,properNames} from './tour-labels.js'
import {key,languageStorage,resolveLanguage,savedLanguage,systemLanguage,textDirection,urlLanguage} from './tour-locales.js'
import {credits} from './credits-text.js'

export function displayCredits(doc, preference) {
  const tag=preference==='auto'?systemLanguage():preference
  const pack=key(tag), ui=copy[pack], text=credits[pack]
  const root=doc.documentElement
  root.lang=tag
  root.dir=textDirection(pack)
  doc.title=ui.credits+' ｜ TOKYO RAIN DRIVE'
  doc.getElementById('heading').textContent=ui.credits
  doc.getElementById('route').textContent=[ui.ginza,ui.station,ui.bridge,ui.cafe].join(' · ')
  doc.getElementById('driver').textContent=pack==='ja'?'こはる':properNames[pack]?.[4]||'Koharu'
  for(const node of doc.querySelectorAll('[data-text]')) node.textContent=text[node.dataset.text]
  for(const node of doc.querySelectorAll('[data-jp]')){
    node.textContent=pack==='ja'?node.dataset.jp:node.dataset.name
  }
  const back=doc.getElementById('returnTitle')
  back.textContent=ui.returnTitle
  back.href=savedLanguage()===preference?'./tokyo.html':'./tokyo.html?lang='+encodeURIComponent(preference)
  doc.getElementById('localized').hidden=false
}

export function installCredits(doc, win) {
  let preference=urlLanguage()||savedLanguage()||'auto'
  const render=()=>displayCredits(doc,preference)
  function sync(next) {
    preference=next
    render()
    // Keep a previously opened credits link accurate on reload or copy.
    // Never create an extra Back step or persist a temporary preview language.
    try {
      const url=new URL(win.location.href)
      if(url.searchParams.get('lang')!==preference){
        url.searchParams.set('lang',preference)
        win.history.replaceState(win.history.state,'',url.href)
      }
    } catch {} // Some embedded viewers restrict history changes.
  }
  render()
  win.addEventListener('storage',e=>{
    if(e.key===languageStorage||e.key===null)sync(resolveLanguage(e.newValue)||'auto')
  })
  win.addEventListener('languagechange',()=>{if(preference==='auto')render()})
  win.addEventListener('pageshow',e=>{
    if(e.persisted)sync(savedLanguage()||preference)
  })
}
