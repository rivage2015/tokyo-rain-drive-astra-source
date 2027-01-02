import {localizeSafetyDetails} from './ride-safety-notice.js?v=safetyLegal1';
import {guideFor,stepsFor} from './play-guide.js?v=72';
import {towerTitle} from './tower-narration.js';
import {localeKey} from './ui-locale.js?v=resume3';
import {shibuyaTitle} from './shibuya-text.js';
import {translate,language,direction,label,message,onLanguageChange} from './ui-locale.js?v=resume3';
// Native wording for all 31 languages / 33 text packs; regional variants use localeKey.
export const courseCopy={
 en:['Choose a tour','Recommended','Tokyo Night Tour'],
 ja:['コース選択','おすすめ','東京夜景めぐり'],
 fr:['Choisir un parcours','Recommandé','Tokyo de nuit'],
 zh:['选择路线','推荐','东京夜景之旅'],
 tw:['選擇路線','推薦','東京夜景之旅'],
 ko:['코스 선택','추천','도쿄 야경 투어'],
 th:['เลือกเส้นทาง','แนะนำ','เที่ยวชมโตเกียวยามค่ำคืน'],
 ms:['Pilih laluan','Disyorkan','Lawatan malam Tokyo'],
 id:['Pilih rute','Direkomendasikan','Tur malam Tokyo'],
 fil:['Pumili ng ruta','Inirerekomenda','Paglilibot sa Tokyo sa gabi'],
 vi:['Chọn tuyến đường','Đề xuất','Tham quan Tokyo về đêm'],
 hi:['मार्ग चुनें','अनुशंसित','टोक्यो की रात्रि सैर'],
 es:['Elige un recorrido','Recomendado','Recorrido nocturno por Tokio'],
 pt:['Escolha um percurso','Recomendado','Passeio noturno por Tóquio'],
 de:['Tour auswählen','Empfohlen','Nächtliche Tokio-Tour'],
 it:['Scegli un percorso','Consigliato','Tour notturno di Tokyo'],
 nl:['Kies een route','Aanbevolen','Nachttour door Tokio'],
 nb:['Velg en tur','Anbefalt','Tokyo om natten'],
 da:['Vælg en rute','Anbefalet','Tokyo om natten'],
 fi:['Valitse reitti','Suositeltu','Tokio yöllä'],
 sv:['Välj en rutt','Rekommenderas','Tokyo på natten'],
 et:['Vali marsruut','Soovitatav','Öine Tokyo'],
 lt:['Pasirinkite maršrutą','Rekomenduojama','Naktinis Tokijas'],
 ru:['Выберите маршрут','Рекомендуется','Ночной Токио'],
 tr:['Rota seçin','Önerilen','Gece Tokyo turu'],
 hu:['Válasszon útvonalat','Ajánlott','Éjszakai tokiói túra'],
 sk:['Vyberte trasu','Odporúčané','Nočné Tokio'],
 cs:['Vyberte trasu','Doporučeno','Noční Tokio'],
 pl:['Wybierz trasę','Polecane','Nocne Tokio'],
 he:['בחרו מסלול','מומלץ','סיור לילי בטוקיו'],
 ar:['اختر مسارًا','موصى به','جولة ليلية في طوكيو'],
 yue:['揀選路線','推薦','東京夜景之旅'],
 ptPT:['Escolha um percurso','Recomendado','Passeio noturno por Tóquio']
}
// Localized sports-car callout in the third full course only.
const sportCopy={"en":"Drive a sports car","ja":"スポーツカーで駆け抜ける","fr":"Au volant d’une sportive","zh":"驾驶跑车驰骋","tw":"駕駛跑車馳騁","ko":"스포츠카로 달리기","th":"ขับรถสปอร์ต","ms":"Pandu kereta sport","id":"Kendarai mobil sport","fil":"Magmaneho ng sports car","vi":"Lái xe thể thao","hi":"स्पोर्ट्स कार चलाएँ","es":"Conduce un deportivo","pt":"Dirija um carro esportivo","de":"Fahre einen Sportwagen","it":"Guida un’auto sportiva","nl":"Rijd in een sportwagen","nb":"Kjør en sportsbil","da":"Kør i en sportsvogn","fi":"Aja urheiluautolla","sv":"Kör en sportbil","et":"Sõida sportautoga","lt":"Vairuok sportinį automobilį","ru":"За рулём спорткара","tr":"Spor araba kullan","hu":"Vezess sportautót","sk":"Jazdi v športovom aute","cs":"Řiď sportovní vůz","pl":"Poprowadź sportowe auto","he":"נהיגה במכונית ספורט","ar":"قد سيارة رياضية","yue":"駕駛跑車飛馳","ptPT":"Conduz um carro desportivo"};
// Localized expressway callout.
const expressCopy={"en":"Through Tokyo after dark","ja":"東京の夜を駆け抜ける","fr":"Foncez dans Tokyo de nuit","zh":"驰骋东京夜色","tw":"馳騁東京夜色","ko":"도쿄의 밤을 달리기","th":"ขับฝ่าค่ำคืนแห่งโตเกียว","ms":"Susuri Tokyo pada waktu malam","id":"Melaju di Tokyo pada malam hari","fil":"Humataw sa gabi ng Tokyo","vi":"Lướt qua Tokyo về đêm","hi":"रात के टोक्यो में दौड़ें","es":"Recorre Tokio de noche","pt":"Percorra Tóquio à noite","de":"Durch Tokio bei Nacht fahren","it":"Sfreccia nella Tokyo notturna","nl":"Rijd door Tokio bij nacht","nb":"Kjør gjennom Tokyo om natten","da":"Kør gennem Tokyo om natten","fi":"Viiletä öisen Tokion halki","sv":"Far genom Tokyos natt","et":"Kihuta läbi öise Tokyo","lt":"Lėk per naktinį Tokiją","ru":"Промчитесь по ночному Токио","tr":"Gece Tokyo sokaklarında yol al","hu":"Száguldj az éjszakai Tokióban","sk":"Prežeň sa nočným Tokiom","cs":"Projeď se nočním Tokiem","pl":"Przemierzaj nocne Tokio","he":"דהירה בטוקיו בלילה","ar":"انطلق عبر طوكيو ليلاً","yue":"馳騁東京夜色","ptPT":"Percorre Tóquio à noite"};
// Driving order. d is progress on the full route, in metres. Use the lane
// pose, including heading, to disambiguate the two passes through Ginza.
export const departures=[
 {id:'shibuya',name:'渋谷発・首都高の夜',route:'shibuya',d:-1},
 {id:'tower-park',name:'東京タワーと芝公園',route:'tower-park',d:-2},
 {id:'virtual-c1',name:'VIRTUAL C1',route:'virtual-c1',d:-3},
 {id:'six',name:'GINZA 0',n:23,d:120,origin:[5963.918,-1215.966,-2.42498]},
 {id:'ginza',name:'銀座 夜光の時計塔',n:44,d:414,origin:[5922.856,-1179.219,0.71478]},
 {id:'yurakucho',name:'有楽町の高架',n:14,d:738,origin:[5880.283,-1408.799,-0.85153]},
 {id:'forum',name:'東京国際フォーラム',n:7,d:1110,origin:[5782.573,-1689.391,0.24498]},
 {id:'tokyo-station',name:'東京駅・丸の内駅舎',n:0,d:1768,origin:[5953.83,-2324.687,0.27491]},
 {id:'marunouchi-north',name:'東京駅 丸の内北口',n:0,suffix:'North',d:1950,origin:[6001.607,-2500.3,0.26347]},
 {id:'eitai',name:'永代通り',n:42,d:2345,origin:[6237.56,-2709.781,0.3814]},
 {id:'lanterns',name:'永代通りの提灯',n:43,suffix:'🏮',d:2670,origin:[6528.163,-2679.441,1.83829]},
 {id:'nihonbashi',name:'日本橋',n:3,d:2880,origin:[6719.209,-2592.911,2.01539]},
 {id:'kirin',name:'日本橋の麒麟像',n:3,suffix:'Kirin',d:3040,origin:[6834.068,-2609.837,0.46365]},
 {id:'mitsukoshi',name:'四越 日本橋本店',n:28,d:3189,origin:[6880.971,-2750.343,0.2086]},
 {id:'mitsui',name:'雨夜坂銀行',n:29,d:3290,origin:[6867.645,-2847.166,-0.30309]},
 {id:'tower',name:'日本橋 四井タワー',n:30,d:3340,origin:[6852.274,-2894.742,-0.32528]},
 {id:'coredo',name:'雨織 庭',n:35,d:3455,origin:[6814.449,-3003.336,-0.35201]},
 {id:'cafe',name:'雨の夜のカフェ',n:22,d:3560,origin:[6779.335,-3102.286,-0.2985]},
 {id:'shibuya-expressway',name:'首都高に乗ったところから',route:'shibuya-expressway',d:99999},
]
export function makeNightStarts({pause,start}){
 const dialog=document.createElement('dialog')
 dialog.id='nightStarts'
 dialog.setAttribute('data-native','')
 dialog.setAttribute('aria-labelledby','startsTitle')
 dialog.setAttribute('aria-describedby','startsHint')
 dialog.innerHTML=`
  <header><div><small></small><h2 id="startsTitle"></h2></div><button type="button">×</button></header>
  <p id="startsHint"></p><div class="startList"></div>
  <div id="courseGuide" hidden>
    <div class="courseSafety" role="note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 1.8 21h20.4L12 3Z"/><path d="M12 9v5m0 3v.2"/></svg><strong id="courseSafetyText"></strong></div>
    <button type="button" id="courseGuideToggle" aria-expanded="false" aria-controls="courseGuideBody"><strong id="courseGuideLabel"></strong><i aria-hidden="true">+</i></button>
    <div id="courseGuideBody" hidden><p class="guideIntro"></p><h3 class="guideCanTitle"></h3><div class="guideMenuLocations"></div><div class="guideSteps"></div><h3 class="guideLimitTitle"></h3><ul class="guideLimit"></ul><div class="rideSafetyDetails"></div></div>
  </div>`
 document.body.append(dialog)
 const close=dialog.querySelector('header button'),list=dialog.querySelector('.startList')
 const guide=dialog.querySelector('#courseGuide'),guideToggle=dialog.querySelector('#courseGuideToggle'),guideBody=dialog.querySelector('#courseGuideBody')
 function setGuide(open){
  guideToggle.setAttribute('aria-expanded',String(open));guideBody.hidden=!open
  guideToggle.querySelector('i').textContent=open?'−':'+'
  if(open)guideBody.scrollTop=0
 }
 guideToggle.onclick=()=>setGuide(guideBody.hidden)
 function fillList(selector,copy){const list=guideBody.querySelector(selector);list.replaceChildren(...copy.split('|').map(line=>{const li=document.createElement('li');li.textContent=line;return li}))}
 function localizeGuide(){
  const [guideLabel,safety,intro,canTitle,can,limitTitle,limits]=guideFor(localeKey)
  guide.querySelector('#courseGuideLabel').textContent=guideLabel
  guide.querySelector('#courseSafetyText').textContent=safety
  guideBody.querySelector('.guideIntro').textContent=intro
  const [stepsTitle,taxiLocation,lioraLocation,manual,sightseeing,driveControls,hideMap,showMap,mapLocation,shift,stopped,adjust,look]=stepsFor(localeKey)
  guideBody.querySelector('.guideCanTitle').textContent=stepsTitle
  const locations=guideBody.querySelector('.guideMenuLocations'),steps=guideBody.querySelector('.guideSteps')
  const chip=(caption,id)=>{
   const span=document.createElement('span');span.className='guideChip';span.dir='auto'
   const icon=id&&document.getElementById(id)?.querySelector('svg')
   if(icon){const svg=icon.cloneNode(true);svg.setAttribute('aria-hidden','true');span.append(svg)}
   span.append(document.createTextNode(caption));return span
  }
  const menu=(id)=>chip(label('menu'),id)
  const resume=()=>chip(label('resumeRide'),'settingsResume')
  const auto=value=>chip(translate('オートパイロット')+' '+value,'settingsAuto')
  const map=value=>chip(label('map')+' '+value,'settingsMap')
  const place=(caption,id)=>{
   const div=document.createElement('div');div.append(chip(label('menu'),id),document.createTextNode(' '+caption));return div
  }
  locations.replaceChildren(place(taxiLocation,'trayOpen'),place(lioraLocation.split(/[:：]/)[0]+(taxiLocation.match(/[:：].*$/)?.[0]||taxiLocation),'trayOpen'))
  function task(title,...items){
   const row=document.createElement('div');row.className='guideTask'
   const h=document.createElement('h4');h.textContent=title;row.append(h)
   const path=document.createElement('div');path.className='guidePath'
   items.forEach((item,i)=>{
    if(i){const arrow=document.createElement('span');arrow.className='guideArrow';arrow.setAttribute('aria-hidden','true');arrow.textContent=direction==='rtl'?'←':'→';path.append(arrow)}
    const node=typeof item==='string'?document.createElement('span'):item
    if(typeof item==='string'){node.textContent=item;node.dir='auto'}path.append(node)
   })
   row.append(path);return row
  }
  steps.replaceChildren(
   task(label('switchFokus'),menu('trayOpen'),chip(label('switchFokus'),'settingsVehicle')),
   task(label('switchTaxi'),menu('trayOpen'),chip(label('switchTaxi'),'settingsVehicle')),
   task(manual,menu(),auto('OFF'),resume(),driveControls),
   task(sightseeing,menu(),auto('ON'),resume()),
   task(label('changeView'),chip(label('changeView'),'camera'),look),
   task(hideMap,mapLocation,chip('×')),
   task(showMap,menu(),map('ON'),resume()),
   task(shift,chip('AT / MT'),chip('− / + (MT)')),
   task(translate('降りる'),stopped,chip('× '+translate('降りる'))),
   task(adjust,menu(),[label('rain'),translate('BGM音量'),translate('画質'),label('language')].join(' / '),resume())
  )
  guideBody.querySelector('.guideLimitTitle').textContent=limitTitle
  fillList('.guideLimit',limits)
  localizeSafetyDetails(guideBody.querySelector('.rideSafetyDetails'),localeKey)
 }
 let coursesOnly=false,opener=null
 const choices=[null,...departures]
 const rows=choices.map((place,i)=>{
  const row=document.createElement('button')
  row.type='button'
  row.innerHTML='<span aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><b dir="auto"></b><i aria-hidden="true"></i>'
  if(i===0){
   row.classList.add('taxi-course')
   const content=document.createElement('div');content.className='taxi-course-copy';content.append(row.querySelector('b'))
   const badge=document.createElement('em');badge.className='course-recommended';badge.hidden=true;content.append(badge)
   row.insertBefore(content,row.querySelector('i'))
   const car=document.createElement('img');car.className='taxi-course-car';car.src='./taxi-course.webp';car.alt='';car.width=360;car.height=197;car.decoding='async';car.draggable=false;row.append(car)
  }
  if(place?.route==='shibuya'){
   row.classList.add('express-course')
   const content=document.createElement('div');content.className='express-course-copy';content.append(row.querySelector('b'))
   const pitch=document.createElement('div');pitch.className='express-course-pitch';pitch.dir='auto';content.append(pitch)
   row.insertBefore(content,row.querySelector('i'))
   const shot=document.createElement('img');shot.className='express-course-shot';shot.src='./express-course.webp';shot.alt='';shot.width=360;shot.height=203;shot.decoding='async';shot.draggable=false;row.append(shot)
  }
  if(place?.route==='tower-park'||place?.route==='virtual-c1'){
   row.classList.add('liora-course')
   const content=document.createElement('div');content.className='liora-course-copy'
   content.append(row.querySelector('b'))
   const model=document.createElement('strong');model.className='liora-course-model';model.textContent='FoKus Liora 1.6';model.dir='ltr'
   const pitch=document.createElement('div');pitch.className='liora-course-pitch';pitch.dir='auto'
   content.append(model,pitch);row.insertBefore(content,row.querySelector('i'))
   const car=document.createElement('img');car.className='liora-course-car';car.src=place.route==='virtual-c1'?'./virtual-c1-card.webp':'./liora-course.webp';car.alt='';car.width=360;car.height=204;car.decoding='async';car.draggable=false;row.append(car)
  }
  row.onclick=()=>finish(place)
  list.append(row)
  return row
 })
 function focus(i){
  const available=coursesOnly?[...rows.slice(0,4),...(guide.hidden?[]:[guideToggle])]:rows
  const row=available[(i+available.length)%available.length]
  row.focus({preventScroll:true})
  row.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function localize(){
  const [courseTitle,recommended,ginzaTour]=courseCopy[localeKey]||courseCopy.en
  dialog.lang=language
  dialog.dir=direction
  dialog.querySelector('small').textContent='TOKYO RAIN DRIVE'
  dialog.querySelector('h2').textContent=coursesOnly?courseTitle:label('choose')
  dialog.querySelector('p').textContent=coursesOnly?'':label('hint')
  dialog.querySelector('p').hidden=coursesOnly
  close.setAttribute('aria-label',message(156))
  rows[0].querySelector('b').textContent=coursesOnly?ginzaTour:label('ginzaStart')
  rows[0].querySelector('em').textContent=recommended
  rows[0].querySelector('em').hidden=!coursesOnly
  rows[1].querySelector('.express-course-pitch').textContent=expressCopy[localeKey]||expressCopy.en
  rows[2].querySelector('.liora-course-pitch').textContent=sportCopy[localeKey]||sportCopy.en
  rows[3].querySelector('.liora-course-pitch').textContent=localeKey==='ja'?'仮想都心環状線・自由周回':'Virtual loop · Free drive'
  departures.forEach((place,i)=>{rows[i+1].querySelector('b').textContent=place.route==='virtual-c1'?'VIRTUAL C1':place.route==='tower-park'?towerTitle(localeKey):place.route==='shibuya'?shibuyaTitle(language):place.route==='shibuya-expressway'?(localeKey==='ja'?'首都高に乗ったところから':'Shibuya expressway entrance'):translate(place.name)})
  if(coursesOnly){
   try{localizeGuide();guide.hidden=false}
   catch(error){console.error('Optional play guide:',error);guide.hidden=true}
  }
 }
 onLanguageChange(()=>{if(dialog.open)localize()})
 function open(progress=0,onlyCourses=false,source=null,selected=0){
  if(dialog.open)return
  coursesOnly=onlyCourses;opener=source
  dialog.classList.toggle('courses-only',coursesOnly)
  guide.hidden=!coursesOnly;setGuide(false)
  rows.forEach((row,i)=>{row.hidden=coursesOnly&&i>3})
  localize()
  pause(true)
  dialog.showModal()
  list.scrollTop=0
  // On a repeat visit surface the most recent approach, so one press replays it.
  let current=coursesOnly?selected:0
  if(!coursesOnly&&progress>0)while(current<departures.length&&departures[current].d<=progress+1)current++
  focus(current)
 }
 function finish(place){
  if(!dialog.open)return
  dialog.close()
  if(place===undefined){pause(false);opener?.focus({preventScroll:true})}
  else start(place)
 }
 close.onclick=()=>finish()
 dialog.oncancel=e=>{e.preventDefault();finish()}
 // Back closes only this topmost dialog; the calling screen stays open.
 document.addEventListener('contextmenu',e=>{
  if(!dialog.open)return;
  e.preventDefault();finish()
 },true)
 dialog.onclick=e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finish()
 }
 function move(key){
  const available=coursesOnly?[...rows.slice(0,4),...(guide.hidden?[]:[guideToggle])]:rows
  if(coursesOnly&&document.activeElement===guideToggle&&!guideBody.hidden){
   const amount=Math.max(52,guideBody.clientHeight*.75)
   const bottom=guideBody.scrollHeight-guideBody.clientHeight
   if(key==='ArrowDown'&&guideBody.scrollTop<bottom-1){guideBody.scrollTop+=amount;return true}
   if(key==='ArrowUp'&&guideBody.scrollTop>1){guideBody.scrollTop-=amount;return true}
  }
  const i=available.indexOf(document.activeElement)
  const stride=available[0].offsetTop===available[1].offsetTop?2:1
  const step={ArrowUp:-stride,ArrowDown:stride,ArrowLeft:-1,ArrowRight:1}[key]
  if(step)focus(i<0?(step<0?available.length-1:0):i+step)
  else if(key==='Home'||key==='End')focus(key==='Home'?0:-1)
  else return false
  return true
 }
 dialog.onkeydown=e=>{if(move(e.key))e.preventDefault()}
 return {open,openCourses:(source,selected=0)=>open(0,true,source,selected),get active(){return dialog.open},input(pad){
  if(pad.tap(1))finish()
  else if(pad.tap(0)&&dialog.contains(document.activeElement))document.activeElement.click()
  else for(const [i,key] of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].entries()){
   if(pad.tap(12+i)){move(key);break}
  }
 }}
}
