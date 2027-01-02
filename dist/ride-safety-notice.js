// A new ride begins only after four seconds of visible safety guidance.
export const SAFETY_MS=4000;
export const safetyCopy={
 ja:{title:'安全運転のお願い',lines:['本作品はゲームです。速度・運転操作・交通ルールはゲーム用です。','暴走行為を推奨しているものではありません。','現実では法定速度・規制速度を守り、ゲームの中だけで非現実的な体験をお楽しみください。'],lawTitle:'日本の刑事罰・行政処分（2027年1月時点）',penalties:['速度違反（刑事手続の場合）：拘禁刑6か月以下 又は 罰金10万円以下','危険運転致死傷罪が成立した場合：負傷は拘禁刑15年以下、死亡は拘禁刑1年以上20年以下','免許停止・取消などの行政処分もあり得ます。'],wait:'まもなく出発します',more:'刑事罰・交通ルールの詳細（日本）',detail:'軽微な反則行為について反則金を納付した場合は、刑事手続きとは異なります。危険運転致死傷罪は、法律で定められた危険な運転により人を死傷させ、犯罪の成立要件を満たす場合に成立します。個別の事件で科される処分は状況により異なります。',sources:['法務省：危険運転致死傷罪','法務省：交通犯罪・刑罰','警視庁：交通反則通告制度']},
 en:{title:'Drive safely',lines:['This game adapts vehicle speed, driving controls and traffic rules for gameplay.','This game does not encourage reckless driving.','Obey statutory and posted speed limits on real roads. Enjoy this fictional experience only in the game.'],lawTitle:'Penalties in Japan (as of January 2027)',penalties:['Speeding, if criminally prosecuted: up to 6 months of imprisonment or a fine of up to ¥100,000.','If dangerous driving causing death or injury is established: injury, up to 15 years of imprisonment; death, 1–20 years of imprisonment.','Licence suspension or revocation may also apply.'],wait:'Your ride will begin shortly',more:'More about Japanese driving laws and penalties',detail:'For eligible minor traffic violations, payment of a traffic infraction payment is not the same as criminal proceedings. Dangerous driving causing injury or death applies only when the statutory elements of the offence are established. Individual consequences depend on the circumstances.',sources:['Ministry of Justice: dangerous driving causing death or injury','Ministry of Justice: traffic offences and penalties','Tokyo Metropolitan Police: traffic infraction notification system']}
};
export const safetySources=['https://www.moj.go.jp/keiji1/keiji12_00239.html','https://www.moj.go.jp/KANBOU/KOHOSHI/no94/1.html','https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/tetsuzuki/tsukoku.html'];
export function localizeSafetyDetails(root,language){
 const lang=language==='ja'?'ja':'en',copy=safetyCopy[lang];root.lang=lang;root.dir='ltr';
 root.replaceChildren();const title=document.createElement('h3');title.textContent=copy.more;root.append(title);
 const law=document.createElement('strong');law.textContent=copy.lawTitle;root.append(law);
 const ul=document.createElement('ul');for(const text of copy.penalties){const li=document.createElement('li');li.textContent=text;ul.append(li)}root.append(ul);
 const detail=document.createElement('p');detail.textContent=copy.detail;root.append(detail);
 const links=document.createElement('ul');safetySources.forEach((url,i)=>{const li=document.createElement('li'),a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=copy.sources[i];li.append(a);links.append(li)});root.append(links);
}
export function makeRideSafetyNotice({getLanguage,before,after}){
 const dialog=document.createElement('dialog');dialog.id='rideSafetyNotice';dialog.setAttribute('data-native','');dialog.setAttribute('aria-labelledby','rideSafetyTitle');dialog.setAttribute('aria-describedby','rideSafetyText');
 dialog.innerHTML=`<div class="rideSafetyPanel"><svg class="rideSafetyIcon" aria-hidden="true" viewBox="0 0 48 48"><path d="M24 5 3 42h42L24 5Z"/><path d="M24 17v12m0 5v1"/></svg><h2 id="rideSafetyTitle" tabindex="-1"></h2><div id="rideSafetyText"><p></p><p class="rideSafetyStrong"></p><section class="rideSafetyLaw"><h3></h3><ul><li></li><li></li><li></li></ul></section><p class="rideSafetyClosing"></p></div><div class="rideSafetyTimer" aria-hidden="true"><i></i></div><div class="rideSafetyWait"></div></div>`;
 document.body.append(dialog);
 let generation=0,previous=null,elapsed=0;
 const title=dialog.querySelector('h2'),rows=[...dialog.querySelectorAll('p')],lawTitle=dialog.querySelector('.rideSafetyLaw h3'),penalties=[...dialog.querySelectorAll('.rideSafetyLaw li')],progress=dialog.querySelector('.rideSafetyTimer i'),wait=dialog.querySelector('.rideSafetyWait');
 dialog.oncancel=e=>e.preventDefault();
 // A right click cannot dismiss a safety message or the title behind it.
 dialog.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()});
 document.addEventListener('visibilitychange',()=>{previous=null});
 function open(callback){
  if(dialog.open)return false;
  const id=++generation,lang=getLanguage()==='ja'?'ja':'en',copy=safetyCopy[lang];
  dialog.lang=lang;dialog.dir='ltr';title.textContent=copy.title;rows.forEach((row,i)=>row.textContent=copy.lines[i]);lawTitle.textContent=copy.lawTitle;penalties.forEach((row,i)=>row.textContent=copy.penalties[i]);wait.textContent=copy.wait;progress.style.width='0%';
  before();elapsed=0;previous=null;dialog.showModal();title.focus({preventScroll:true});
  const tick=ms=>{
   if(id!==generation||!dialog.open)return;
   if(document.hidden)previous=null;
   else {if(previous!==null)elapsed+=Math.max(0,ms-previous);previous=ms;progress.style.width=Math.min(100,elapsed/SAFETY_MS*100)+'%'}
   if(elapsed>=SAFETY_MS){dialog.close();after();callback();return}
   requestAnimationFrame(tick)
  };
  requestAnimationFrame(tick);return true
 }
 return {open,get active(){return dialog.open}}
}
