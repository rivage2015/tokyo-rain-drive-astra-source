import {makeRideSafetyNotice} from './ride-safety-notice.js?v=safetyLegal1';
import {syncNitroSpeed} from './nitro-speed-hud.js?v=1';
import {boost,nitroView,claimCue,cueReady,unlockNitro,NITRO_LINE} from './shibuya/taxi-nitro.js';
import {makeRewindPrompt,canRewind,REWIND_LINE,REWIND_LABEL} from './shibuya/highway-rewind.js';
import {exitStatus,exitCopy} from './exit-guidance.js?v=exit90';
import {atlasCopy} from './map-guidance.js?v=map89';
import {guideFor} from './play-guide.js?v=72';
import {modernCues} from './shibuya-modern-cues.js?v=77';
import {makeHighwayInvite,bindHighwayInvite,HIGHWAY_INVITE_LINE,HIGHWAY_INVITE_VOICE_SECONDS} from './highway-invite.js?v=menu95';
import {drawDrive} from './shibuya/arcade-slide.js?v=sport65';
import {towerAudio,towerLines,towerGuide,towerTitle,towerPlace} from './tower-narration.js';
import {createTowerGear} from './tower-gear.js?v=liora64';
import {makeFootTownCamera} from './tower-camera.js';
import {shibuyaAudio,westOpening,westLanding,westFarewell} from './shibuya-audio.js?v=invite82';
import {shibuyaName,shibuyaTitle} from './shibuya-text.js';
import {prepareRoads} from './road-guide.js'
import {steeringEnabled,toggleAssist} from './manual-steering.js';
import {frameQuality,initialScale} from './frame-quality.js?v=28';
import {profiles,mobileDevice,selectProfile,profileLabels} from './graphics-profile.js?v=31';
import {koharuNight,lines as kh,nightAudio} from './koharu-night.js';
import {passage} from './yuraku-light.js';
import {toggleIndicator,updateIndicators,indicatorDash} from './turn-signals.js';
import {visit} from './visit.js?v=tail11';
import {canExit,streetWalk} from './street-walk.js';
import {inBuilding,prepareGinza} from './district.js?v=club2';
import {makeTokyoDrive} from './tokyo-drive.js?v=sport65';
import {ground} from './altitude.js';
import {makeExitDock} from './exit-dock.js';
import {bindDriveButtons} from './manual-drive.js';
import {makeStreetAT} from './street-at.js';
import {makeGuide} from './taxi-guide.js?v=highwayPace1';
import {network} from './tokyo-net.js';
import {boundary} from './ringpoly.js';
import {makeMaps,metres,nearestSpot} from './tokyo-map.js';
import {departures,makeNightStarts} from './night-starts.js?v=safetyLegal1';
import {nightRide} from './night-ride.js';
import {taxiLimitKmh} from './taxi-speed.js?v=brisk76';
import {fixedRide} from './course-book.js';
import {courses} from './tokyo-tour.js';
import {makeSound} from './sound.js?v=zone3silent';
import {trialStats} from './pc-quality.js';
import {decodeClip,prepareGuide} from './akari-voice.js?v=invite82';
import {musicControls} from './soundtrack.js?v=zone3silent';
import {makePad} from './controller.js';
import {makeCockpit} from './cockpit.js';
const $=id=>document.getElementById(id);
const visibleText=new Map();
function text(id,source){
 const node=$(id),value=translate(source);
 if(node.textContent!==value)node.textContent=value;
 visibleText.set(id,source);
}
const click=(id,fn)=>{$(id).onclick=e=>{e.currentTarget.blur();fn()}};
const read=(k,d)=>{try{return localStorage.getItem('rain.contest.'+k)??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('rain.contest.'+k,v)}catch{}};
const limit=(n,a,b)=>Math.min(b,Math.max(a,n));
import {translate,language,direction,label,localeKey,message,onLanguageChange} from './ui-locale.js?v=resume3';
import {panelInput,squareMenuAction} from './menu-pad.js?v=pad-full-menu';
import {passengerView,bindNitroButton} from './scenery.js?v=nitro-isolated93';
// The tour starts in a taxi. Switch only on an explicit player request.
export async function setFokus(state,enabled=true){
 const ticket=state.vehicleRequest=(state.vehicleRequest||0)+1
 if(!enabled){state.fokus?.reset();state.fokus=null;if(state.car)state.car.slideYaw=0;state.fokusTransmission=null;state.towerGearCap=null;state.sportBox=null;return true}
 const {createFokus}=await import('./fokus/index.js?v=liora84')
 if(ticket!==state.vehicleRequest)return false
 state.fokus=state.fokusCache??=createFokus();state.sportBox=null;state.traffic=state.highway||state.cars?state.traffic:[];if(state.highway){state.highway.autoTime=0;state.highway.at.gear=1;state.highway.at.previousKph=undefined}
 return true
}
export async function boot(){
 const streetAT=makeStreetAT(), entry=new URL(location.href);
 const audio=makeSound();
 let mode='routes',audioOn=read('audio','on')!=='off',unlocked=false,s;
 function syncTitleRain(){
   if(mode!=='routes')return
   const audible=audioOn&&s?.rain!==false&&!document.hidden
   audio.enable(audible)
   if(audible)audio.titleRain()
 }
 function unlock(){
   if(unlocked)return
   unlocked=true
   if(mode==='routes')syncTitleRain()
   else audio.enable(audioOn&&!mode&&!document.hidden)
 }
 // Try immediately under the visible title. The existing Web Audio
 // gesture listeners resume this same context if autoplay is suspended.
 window.addEventListener('pointerdown',unlock);window.addEventListener('keydown',unlock);
 document.addEventListener('visibilitychange',syncTitleRain);
 window.addEventListener('pageshow',syncTitleRain);
 window.addEventListener('pagehide',()=>{if(mode==='routes')audio.enable(false)});
 syncTitleRain();
 const guide=makeGuide(tourVoice,(line)=>{if(audioOn&&!$('bgmPanel').classList.contains('silent'))prepareGuide(line,null)});
 const canvas=$('scene'),attr={alpha:false,antialias:true,powerPreference:'high-performance',stencil:false};
 const gl=canvas.getContext('webgl2',attr)||canvas.getContext('webgl',attr);
 const [data,lib]=await Promise.all([fetch('./inner.bin?v=363').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),
   gl?import('./tokyo-webgl.js?v=roadmark94'):import('./tokyo-soft.js?v=roadmark94'),prepareRoads()]);
 const net=network(data);
 let c={kind:2,color:0x103b40,x:0,z:0,y:0,grade:0,a:0,speed:0,slip:0,door:0,steer:0};
 const passenger=passengerView($('hud'),()=>{lastMap=-1});
 let profile=selectProfile(entry.searchParams.get('quality'),read('graphicsProfileV31',''),mobileDevice(navigator,window.matchMedia.bind(window)),!!gl);
 if(profile==='high')await prepareGinza();
 const level=profiles[profile].level;
 function toggleSteering(){
   toggleAssist(s);
   save('assist',s.assist?'on':'off');
   settings();
   if(!mode)notify('運転アシスト '+(s.assist?'ON':'OFF'))
 }
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 s={car:c,taxi:true,hurry:true,traffic:[],road:null,clock:0,camA:0,view:0,qualityLevel:level,orbit:0,pitch:0,shake:0,rain:true,brake:false,gas:false,drift:false,assist:read('assist','on')!=='off',autoDrive:false,route:null,stroll:false,routeIndex:0,left:0};
 const east=s;
 const towerGear=createTowerGear(()=>s,notify),footTown=makeFootTownCamera();
 let towerStageModule=null,towerCrew=null,towerMapBefore=null;
 const towerChoice=()=>departures.find(p=>p.route==='tower-park');
 function ensureTowerCrew(){if(s.towerRun&&s.fokus&&towerStageModule){towerCrew??=towerStageModule.crew();if(towerCrew.parent!==s.fokus.model)s.fokus.model.add(towerCrew)}}
 function clearTower(){if(!east.towerRun)return;towerCrew?.removeFromParent();towerCrew=null;towerGear.reset();east.changeTime=null;east.hotelExit=false;east.hotelAtDoor=null;east.towerRun=false;east.towerCamera=null;east.towerScene=null;
  $('drive').classList.remove('boarding','hotel-exit','tower-drive');$('drive').style.removeProperty('--hotel-fade');$('towerDash').hidden=true;
  if(towerMapBefore!==null){passenger.setMap(towerMapBefore);towerMapBefore=null}}
 let west=null,westWorld=null,loadingRoute=false,expressRide=false,towerArrival=null,c1Title=false;
 const approach=$('approach');
 const drive=makeTokyoDrive(net,east,boundary);
 const maps=makeMaps(net,east,pick),pad=makePad(navigator);
 const cityAssets=await lib.prepareTokyoAssets?.();
 let cityRenderer=gl?null:lib.makeTokyoSoft(canvas,net),extent;
 if(cityRenderer)await cityRenderer.prepareStores();
 function ensureCityRenderer(){
  if(!cityRenderer){
   cityRenderer=lib.makeTokyoWebGL(canvas,net,gl,cityAssets);
   cityRenderer.resize(...extent)
  }
  return cityRenderer
 }
 const render={
  resize(...args){extent=args;cityRenderer?.resize(...args)},
  render(dt,state){return ensureCityRenderer().render(dt,state)}
 },taxiCockpit=makeCockpit($('drive'));
 let fokusCockpit=null,switchingVehicle=false;
 function cockpit(args){
   if(args.active&&s.fokus){
     taxiCockpit({active:false});
     fokusCockpit??=s.fokus.makeCockpit($('drive'));
     fokusCockpit({...args,power:args.fokusPower});
   }else{
     fokusCockpit?.({active:false});
     taxiCockpit(args);
   }
 }
 const keys=new Set(),holds=new Map();
 let onFoot=null,pendingVisit=false,lift=0,last=0,lastMap=-1,drag=null,trip=null;
 let exitProbe=null;
 let noteEnd=0,quiet=false,pausedForTab=document.hidden;
 const bgm=musicControls(audio,true);
 const q=$('quality'),tq=$('titleQuality');
 const syncQuality=()=>{
  const [medium,high]=profileLabels(localeKey,message(110),message(111));
  for(const select of [q,tq]){
   select.options[0].textContent=medium;select.options[1].textContent=high;
   select.value=profile;select.setAttribute('aria-label',message(108));
  }
  $('titleQualityLabel').textContent=message(108);
  // Keep the complete recommendation in both native pickers.
  const value=profile==='high'?high:medium;
  const name=$('titleQualityName'),short=value.replace(/\s*[(（].*$/u,'');
  name.textContent=short;
  if(short!==value){
    const hint=document.createElement('span');
    hint.className='recommendation';hint.textContent=value.slice(short.length);
    name.append(hint)
  }
 };
 syncQuality();tq.disabled=false;onLanguageChange(syncQuality);
 const cameraDistances=[85,100,115];
 let cameraDistance=Number(read('c1CameraDistance','85'));
 if(!cameraDistances.includes(cameraDistance))cameraDistance=85;
 const camPanel=$('c1CameraDistance');
 function syncC1Camera(){
   camPanel.hidden=!s.virtualC1;
   $('c1CameraLabel').textContent=localeKey==='ja'?'カメラの距離':'Camera distance';
   const labels=localeKey==='ja'?['近','標準','遠']:['Near','Normal','Far'];
   [...camPanel.querySelectorAll('button')].forEach((button,i)=>{
     button.textContent=labels[i];
     button.setAttribute('aria-pressed',String(Number(button.value)===cameraDistance));
   });
 }
 for(const button of camPanel.querySelectorAll('button')){
   button.onclick=()=>{cameraDistance=Number(button.value);s.c1CameraDistance=cameraDistance/100;save('c1CameraDistance',String(cameraDistance));syncC1Camera()}
 }
 const settings=()=>{if(mode==='settings')syncExitGuidance();syncC1Camera();syncVehicleButton();syncAutoButton();bgm.sync(s.taxi,audioOn,!!s.virtualC1);text('audio','全体音　'+(audioOn?'ON':'OFF'));text('assist','アシスト　'+(steeringEnabled(s)?'ON':'OFF'))};
 const quality=frameQuality();
 const startingScale=()=>gl?(profile==='high'?initialScale(innerWidth,innerHeight,globalThis.devicePixelRatio):.85):1;
 let scale=startingScale();
 function resize(){
  if(west)west.renderer.resize(innerWidth,innerHeight,scale,s.qualityLevel);
  else render.resize(innerWidth,innerHeight,scale);
  if(mode==='atlas'){if(west)west.map($('big'),true);else maps.full()}lastMap=-1;
 }
 window.addEventListener('resize',resize);
 function notify(t,seconds=2.3){$('note').lang=language;$('note').dir=direction;$('note').classList.remove('arrived');$('note').classList.remove('badge');text('note',t);noteEnd=s.clock+seconds;$('note').hidden=false}
 function clean(value){
  quiet=value;$('hud').classList.toggle('quiet',quiet);syncNitro();
  $('clean').title=quiet?'操作表示を戻す':'景色だけに切り替え';
  $('clean').setAttribute('aria-pressed',String(quiet));$('clean').setAttribute('aria-label',quiet?'操作表示を戻す':'景色だけに切り替え')
 }
 function clearControls(){keys.clear();holds.clear();drag=null;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
 function release(){clearControls();pad.release(true)}

 const highwayInvite=makeHighwayInvite(),rewindPrompt=makeRewindPrompt();
 const highwayOffer=bindHighwayInvite(highwayInvite,{menu:$('trayOpen'),settings:$('settings'),vehicle:$('settingsVehicle'),error:$('vehicleError'),navigation:$('settingsActions'),normalAnchor:$('settingsMap')});
 const inviteEligible=()=>!!(west&&s.highway&&s.taxi&&!s.fokus&&!switchingVehicle&&!pendingVisit&&!onFoot);
 function rewindEligible(){return !!(west&&canRewind(s)&&!switchingVehicle&&!pendingVisit&&!onFoot)}
 function syncHighwayOffer(entering=false){
   highwayOffer.update(inviteEligible(),entering);
   const enabled=rewindEligible(),button=$('settingsRewind');
   button.hidden=!enabled;button.disabled=!enabled;
   button.querySelector('span').textContent=localeKey==='ja'?REWIND_LABEL:'Restart from Shibuya expressway entrance';
   if(entering)rewindPrompt.open();
   $('trayOpen').classList.toggle('highwayRewindAttention',enabled&&inviteEligible()&&rewindPrompt.attention());
 }
 function restartHighway(){
   if(mode!=='settings'||!rewindEligible())return;
   release();silenceNarrator();pausedLine=null;guide.reset();
   if(!west.rewind())return;
   rewindPrompt.used();highwayInvite.reset();c=s.car;
   wasAuto=s.autoDrive;lastMap=-1;lift=0;noteEnd=-1;towerGear.tick(0);
   show();draw(.016,{up:0,right:0,drift:false});
 }
 click('settingsRewind',restartHighway);
 let returnVeil=null
 function syncVehicleButton(){
   const button=$('settingsVehicle');
   button.disabled=!!s.virtualC1||switchingVehicle||!!pendingVisit||!!onFoot||!!s.visit||!!(s.towerRun&&(s.changeTime!=null||s.hotelExit));
   button.hidden=!!s.virtualC1;
   button.querySelector('.vehicleLabel').textContent=label(s.fokus?'switchTaxi':'switchFokus');
   button.setAttribute('aria-pressed',String(!!s.fokus));
 }
 async function switchVehicle(){
   if(s.virtualC1||mode!=='settings'||switchingVehicle||pendingVisit||onFoot||s.visit||s.towerRun&&(s.changeTime!=null||s.hotelExit))return;
   switchingVehicle=true;syncVehicleButton();
   try{
     const selected=await setFokus(s,!s.fokus);
     if(selected&&mode==='settings'){
       // Keep the route, automatic/manual mode, position, direction and speed.
       c.door=0;lastMap=-1;pad.suppressHeldSteering?.();
       if(s.fokus&&!s.autoDrive){if(west)west.controller.releaseForSports();else drive.releaseForSports()}
       if(west){west.controller.syncTraffic();highwayInvite.tick(s.highway,!!(s.taxi&&!s.fokus),0)}
       if(s.towerRun){if(s.fokus)ensureTowerCrew();else towerGear.reset();}
       show();
       draw(.016,{up:0});
     }
   }catch(error){
     console.error('FOKUS could not load',error);
     $('vehicleError').hidden=false;
   }finally{
     switchingVehicle=false;syncVehicleButton();
   }
 }
 $('settingsVehicle').addEventListener('click',switchVehicle);

 function syncMapGuidance(){
   const copy=atlasCopy(localeKey,!!west,label('menu'),label('returnTitle'));
   $('mapPurpose').textContent=copy.title;
   $('mapLimit').textContent=copy.note;
   $('mapOther').textContent=copy.other;
   $('big').setAttribute('aria-label',copy.title);
   $('atlas').dataset.capability=west?'route':'places';
 }
 function show(next=''){
   if(next!=='settings'&&switchingVehicle)s.vehicleRequest=(s.vehicleRequest||0)+1;
   if(next==='settings'){$('vehicleError').hidden=true;$('settingsAutoStatus').hidden=true;}
   if(next!=='routes'){returnVeil?.remove();returnVeil=null}
   clearControls();pad.release();
   if(next){passenger.update(false);clean(false);settings()}
   mode=next;last=0;lastMap=-1;
   if(mode)$('towerDash').hidden=true;
   $('nightMenu').hidden=mode!=='routes';
   $('hud').hidden=mode==='sight'||mode==='routes';
   $('hud').inert=!!mode;syncNitro();
   $('dialog').hidden=mode!=='settings'&&mode!=='atlas';
   $('atlas').hidden=mode!=='atlas';
   $('settings').hidden=mode!=='settings';
   syncHighwayOffer(mode==='settings');
   if(mode==='settings'){syncExitGuidance();$('settings').scrollTop=0;document.querySelector('#settings .sub').textContent=s.towerRun?towerTitle(localeKey):s.virtualC1?'VIRTUAL C1':expressRide?shibuyaTitle(language):translate('Ginza · Tokyo Station · Nihonbashi')}
   if(mode==='atlas'){
     syncMapGuidance();
     $('zoom').hidden=!!west;$('mapMenu').hidden=!!west;$('big').style.pointerEvents=west?'none':'';$('big').style.cursor=west?'default':'';
     if(west)west.map($('big'),true);else {maps.show();text('detail','Ginza   /   Tokyo Station   /   Nihonbashi   /   Rainy Night Café')}
   }
   if(mode&&!pendingVisit)interruptGuide();
   if(mode==='routes')syncTitleRain();
   else if(unlocked)audio.enable(!mode&&audioOn&&!document.hidden);
   if(!mode)resumeGuide();
 }
 let narration=null,pausedLine=null;
 function interruptGuide(){
   const job=narration;
   if(!job)return;
   if(s.autoDrive&&s.nightRun||job.arrival){
     const offset=job.offset+(job.source?Math.max(0,job.source.context.currentTime-job.started):0);
     pausedLine={line:job.line,arrival:job.arrival,tail:job.tail,offset};
   }
   job.finish();
 }
 function resumeGuide(){
   if(!pausedLine||document.hidden||starts.active||mode&&mode!=='sight')return;
   const {line,arrival,tail,offset}=pausedLine;
   pausedLine=null;
   if(!arrival&&!s.autoDrive)return;
   readAloud(line,arrival,tail,offset);
   // Muting in settings leaves the stopped job's caption cursor in place.
   // The trip clock may be ahead if the voice took time to load.
   if(narration)guide.resume(narration);
   lastMap=-1;
 }
 function silenceNarrator(){narration?.finish()}
 function tourVoice(line,seconds){
   readAloud(line);
   guide.speak(s,line,seconds,narration);lastMap=-1;
  const upcoming=trip?.koharu?.upcoming()
  if(upcoming&&audioOn)prepareGuide(upcoming.line,null)
 }
 function readAloud(line,arrival=false,tail=null,offset=0){
  silenceNarrator();
  const enabled=()=>audioOn&&!$('bgmPanel').classList.contains('silent')&&!document.hidden;
  if(!line||!enabled())return;
  const take=nightAudio.get(line)||towerAudio.get(line)||shibuyaAudio.get(line);
  if(!take)return;
  const job=narration={line,offset,until:s.clock+13,audible:false,arrival,finish,advance,take,tail};
  function advance(){
   if(narration!==job)return;
   const next=job.tail?.shift();
   finish();
   if(next)readAloud(next.line,true,job.tail);
   // A missing final clip must still leave a farewell on the parked view.
   // Pauses, restarts and early exits use finish() directly, never this path.
   if(job.arrival&&!narration&&!document.hidden&&
      (next||(!job.audible&&line===kh.bye.line&&offset<take.seconds)))guide.silentArrival()
  }
  function finish(){
   guide.endArrival(job);
   job.finished=true;clearTimeout(job.timer);
   if(job.source){
    // Preserve the subtitle cursor when playback is cut short mid-sentence.
    if(job.audible)job.offset+=Math.max(0,job.source.context.currentTime-job.started);
    job.source.onended=null;
    try{job.source.stop()}catch{}
    job.source.disconnect();job.source=null
   }
   if(narration===job)narration=null;
  }
  job.timer=setTimeout(advance,12000);
  // Resume synchronously on the tap, before waiting for the network.
  audio.voiceOutput(arrival).then(async output=>{
   if(narration!==job)return;
   if(!output){advance();return}
   const ctx=output.context,buffer=await decodeClip(line,ctx,null);
   if(narration!==job)return;
   if(!enabled()||ctx.state!=='running'){advance();return}
   const source=job.source=ctx.createBufferSource();
   source.buffer=buffer;
   // Parking may have begun while the audio was decoding.
   source.connect(job.arrival?audio.arrivalOutput:output);
   source.onended=()=>{
    if(narration!==job)return;
    if(!job.arrival)guide.endCaption(s,line);
    if(take&&!job.arrival&&trip?.koharu)trip.nextSpeech=s.clock+take.pause;
    advance()
   };
   job.started=ctx.currentTime;
   if(offset>=buffer.duration){guide.endCaption(s,line);advance();return}
   source.start(0,offset);
   clearTimeout(job.timer);
   // Visit mode suspends the driving clock. Bound a stalled audio device
   // independently, while normally letting onended release the parked cab.
   if(job.arrival)job.timer=setTimeout(advance,buffer.duration*1000+2500);
   job.audible=true;job.until=s.clock+buffer.duration-offset+2;
   if(job.arrival)guide.arrival(job);
   lastMap=-1;
  }).catch(err=>{
   if(narration===job){console.warn('Guide audio:',err);advance()}
  })
 }

 const titleButton=document.createElement('button');
 titleButton.textContent=label('returnTitle');titleButton.id='returnTitle';titleButton.hidden=true;
 canvas.parentNode.append(titleButton);
 function bindWorld(next){
   const prev=s;west=next;s=west?.state||east;c=s.car;bgm.sync(s.taxi,audioOn,!!s.virtualC1);
   s.qualityLevel=prev.qualityLevel;s.assist=prev.assist;s.view=prev.view;
   canvas.hidden=!!west;canvas.setAttribute('aria-hidden',String(!!west));approach.hidden=!west;
   quality.reset();scale=startingScale();resize();last=0;lastMap=-1;
 }
 function quitGuide(keepVoice=false){
   highwayInvite.reset();rewindPrompt.reset();highwayOffer.update(false);$('trayOpen').classList.remove('highwayRewindAttention');
   if(!keepVoice)silenceNarrator();
   guide.reset();pausedLine=null;
   if(s.towerRun)clearTower();
   if(west)west.controller.endRoute();else drive.navigate(null);trip=null;s.scenicSpeed=null;s.stroll=false;s.nightRun=false;
   $('drive').classList.remove('panorama','riding','virtual-c1');lastMap=-1;
 }
 function returnToTitle(veil){
   const natural=veil?.id==='lastChord'
   const tail=natural&&audioOn&&unlocked&&s.rain!==false&&audio.running()&&!document.hidden
   pendingVisit=false;onFoot?.close();quitGuide();release();setFokus(s,false);
   const fromC1=!!s.virtualC1;
   if(west)bindWorld(null);expressRide=false;
   initial=null;
   document.querySelector('#nightMenu .ticket').classList.remove('fromPlace');
   $('depart').textContent=label('depart');
   setC1Title(fromC1);
   titleButton.hidden=true;cockpit({active:false});
   s.view=0;wasAuto=false;s.expressLanding=false;
   show('routes');$('depart').focus({preventScroll:true});
   if(natural){
     returnVeil=veil
     const reveal=veil.animate([{opacity:Number(veil.style.opacity)},{opacity:0}],{duration:tail?3500:1500,easing:'ease-in-out',fill:'forwards'})
     reveal.onfinish=()=>{veil.remove();if(returnVeil===veil)returnVeil=null}
     veil.style.pointerEvents='none'

   }
 }
 titleButton.onclick=returnToTitle;
 click('trayTitle',returnToTitle);click('settingsTitle',returnToTitle);click('settingsResume',()=>show());
 function setC1Title(on){
   c1Title=!!on;
   $('nightMenu').classList.toggle('c1-title',c1Title);
   $('c1Safety').textContent=(localeKey==='ja'?'このゲームは架空の道路を舞台としたシミュレーションです。':'This game takes place on fictional roads. ')+' '+guideFor(localeKey)[1];
   $('c1Tag').textContent=localeKey==='ja'?'雨の夜を、駆け抜ける。':'Drive through the rainy night.';
   $('c1SignSub').textContent=localeKey==='ja'?'仮想都心環状線':'Virtual city loop';
   $('c1Hero').hidden=!c1Title;
   $('c1Hero').setAttribute('aria-hidden',String(!c1Title));
   $('chooseStart').textContent=c1Title?(localeKey==='ja'?'コースを選ぶ':'Choose a course'):translate('Choose a starting point');
   $('c1Safety').hidden=!c1Title;
 }
 async function startC1(){
   if(loadingRoute)return;loadingRoute=true;unlock();release();quitGuide();setFokus(s,false);titleButton.hidden=true;
   show('routes');$('loading').hidden=false;$('startError').hidden=true;
   try{
     const [mod,carModule]=await Promise.all([import('./shibuya/night-west.js?v=gridlock98'),import('./fokus/index.js?v=liora84')]);
     const previous=s;westWorld??=mod.westDrive(approach,notify);
     const fokus=previous.fokusCache??carModule.createFokus();
     const fx=entry.searchParams.get('c1fx')==='old'?0:entry.searchParams.get('c1fx')==='road'?1:2;
     const param=Number(entry.searchParams.get('c1at'));const d=param>=4900&&param<19300?param:4900;
     if(!westWorld.beginC1(fokus,s.qualityLevel,s.assist,fx,d))throw Error('Virtual C1 could not start');
     bindWorld(westWorld);expressRide=true;
     $('drive').classList.add('virtual-c1');s.nightRun=true;s.stroll=false;s.rain=true;s.view=0;s.c1CameraDistance=cameraDistance/100;s.reduce=reduced.matches;s.railCover=0;
     s.fokusTransmission=null;s.towerGearCap=null;s.sportBox=null;wasAuto=s.autoDrive;s.camA=c.a;
     trip=null;noteEnd=-1;lift=0;setHurry(false);
     $('trayDepartures').hidden=false;clean(false);show();draw(.016,{up:0});
   }catch(error){console.error('Virtual C1:',error);if(west){quitGuide();bindWorld(null)}expressRide=false;setC1Title(true);show('routes');$('startError').hidden=false}
   finally{$('loading').hidden=true;loadingRoute=false}
 }
 async function startWest(fromHighway=false){
   setC1Title(false);
   if(loadingRoute)return;loadingRoute=true;unlock();release();quitGuide();setFokus(s,false);titleButton.hidden=true;
   show('routes');$('loading').hidden=false;$('startError').hidden=true;
   if(audioOn&&!document.hidden)audio.enable(true);
   try{
     const modules=await Promise.all([import('./shibuya/night-west.js?v=gridlock98'),import('./shibuya/tower-arrival.js?v=port1')]);
     towerArrival=modules[1].towerArrival;
     westWorld??=modules[0].westDrive(approach,notify);
     if(!westWorld.begin(true,s.qualityLevel,s.assist))throw Error('Shibuya approach could not start');
     if(fromHighway){westWorld.controller.express(true,12,0);if(!westWorld.state.highway||westWorld.state.highway.emptyRoad)throw Error('Shibuya highway start could not start')}
     const previous=s;bindWorld(westWorld);expressRide=true;
     s.fokus=null;s.fokusCache=previous.fokusCache;s.view=0;s.nightRun=true;s.stroll=true;s.reduce=reduced.matches;
     s.railCover=0;wasAuto=s.autoDrive;s.camA=c.a;
     trip=null;noteEnd=-1;lift=0;setHurry(!fromHighway);
     $('trayDepartures').hidden=false;clean(false);show();
     if(!fromHighway){if(audioOn)prepareGuide(modernCues[0].line);tourVoice(westOpening,8)}
     draw(.016,{up:0});
   }catch(error){console.error('Shibuya route:',error);if(west){quitGuide();bindWorld(null)}expressRide=false;show('routes');$('startError').hidden=false}
   finally{$('loading').hidden=true;loadingRoute=false}
 }
 function enterTower(){
   const next=fixedRide(courses[1]),prev=s,rolling=c.speed;
   const selected=prev.fokus,cache=prev.fokusCache;
   const auto=prev.autoDrive,view=prev.view,camA=prev.camA,orbit=prev.orbit,orbitLeft=prev.orbitLeft,pitch=prev.pitch,free=prev.freeSteering;
   west.controller.endRoute();bindWorld(null);
   s.clock=prev.clock;s.fokus=selected;s.fokusCache=cache;s.fokusTransmission=prev.fokusTransmission;s.towerGearCap=prev.towerGearCap;s.sportBox=null;prev.fokus=null;
   s.traffic=[];s.taxi=true;s.hurry=prev.hurry;s.expressLanding=true;lift=0;
   if(!drive.spawn(...next.origin)||!drive.navigate(next.path,auto,true)){quitGuide();expressRide=false;show('routes');$('startError').hidden=false;return}
   c.speed=Math.max(0,rolling);Object.assign(s,{view,camA,orbit,orbitLeft,pitch,freeSteering:free});s.stroll=true;s.nightRun=true;wasAuto=auto;trip=next;
   s.scenicSpeed=null;lastMap=-1;
   if(!narration)tourVoice(westLanding,8);else trip.landingCue=true;
 }
 async function startTowerRoute(){
   setC1Title(false);
   if(loadingRoute)return;loadingRoute=true;unlock();release();quitGuide();setFokus(s,false);if(west)bindWorld(null);expressRide=false;titleButton.hidden=true;
   show('routes');$('loading').hidden=false;$('startError').hidden=true;if(audioOn&&!document.hidden)audio.enable(true);
   try{
    const [stage,carModule]=await Promise.all([import('./tower-transfer.js?v=liora84'),import('./fokus/index.js?v=liora84')]);towerStageModule=stage;
    const next=fixedRide(courses.find(def=>def.tower));s.fokusCache??=carModule.createFokus();
    s.traffic=[];s.view=0;s.freeSteering=false;s.expressLanding=false;s.orbit=s.orbitLeft=s.pitch=lift=0;s.clock=0;noteEnd=-1;
    if(!drive.spawn(...next.origin)||!drive.navigate(next.path,true,false))throw Error('Tower route could not start');
    s.towerRun=true;$('drive').classList.add('tower-drive');s.nightRun=true;s.stroll=true;s.reduce=reduced.matches;s.changeTime=0;s.hotelExit=false;s.towerScene=stage.transferScene;s.towerCamera=stage.stationShot;
    towerGear.reset();towerMapBefore=!passenger.mapHidden;passenger.setMap(true);
    trip=next;const cue=towerGuide(next);trip.towerCue=(left,clock,busy)=>s.changeTime==null?cue(left,clock,busy):null;
    s.scenicSpeed=null;wasAuto=true;s.camA=c.a;setHurry(true);
    $('drive').classList.add('boarding');$('drive').classList.remove('panorama');clean(false);show();tourVoice(towerLines[0],7);draw(.016,{up:0});
   }catch(error){console.error('Tower route:',error);quitGuide();show('routes');$('startError').hidden=false}
   finally{$('loading').hidden=true;loadingRoute=false}
 }
 function startRide(place){
   if(loadingRoute)return;
   if(place?.route==='virtual-c1'){if(s.virtualC1)return startC1();if(west){quitGuide();bindWorld(null)}setC1Title(true);show('routes');return}
   setC1Title(false);
   if(place?.route==='tower-park')return startTowerRoute();
   if(place?.route==='shibuya-expressway')return startWest(true);
   if(place?.route==='shibuya')return startWest();
   unlock();release();quitGuide();setFokus(s,false);if(west)bindWorld(null);expressRide=false;titleButton.hidden=true;
   const next=fixedRide(courses[0]);
   s.traffic=[];s.view=0;s.freeSteering=false;s.expressLanding=false;
   s.orbit=s.orbitLeft=s.pitch=lift=0;noteEnd=-1;
   if(!drive.spawn(...(place?.origin||next.origin))||!drive.navigate(next.path,true,true)){
     show('routes');$('startError').hidden=false;return
   }
   s.camA=c.a;s.stroll=true;s.nightRun=true;wasAuto=true;
   if(place)c.speed=8;
   setHurry(true);trip=next;trip.show=nightRide(next,c,place?.id);
   const bankAt=place?.id==='tower'?kh.bank.at:trip.show.bankAt;
   trip.koharu=koharuNight(trip.distance,place?trip.distance-s.left:0,bankAt);
   trip.nextSpeech=0;s.scenicSpeed=trip.show.speed;
   $('drive').classList.add('panorama');clean(false);show();
   if(!place){
     const first=trip.koharu(trip.distance,s.clock,false);
     tourVoice(first.line,first.seconds);
   }
   draw(.016,{up:0});
 }
 let arrivalFocus=null;
 function finishTrip(){
   if(s.towerRun){
     const at=trip.steps.at(-1).name;
     if(s.fokus){
       drive.navigate(null);trip=null;release();s.hotelExit=true;s.hotelAtDoor=null;s.changeTime=0;s.view=0;s.orbit=s.pitch=s.orbitLeft=0;s.camA=c.a;s.gas=s.brake=s.drift=false;
       towerGear.reset();$('drive').classList.add('hotel-exit');$('drive').classList.remove('boarding');clean(false);titleButton.hidden=true;cockpit({active:false});
       readAloud(towerLines[13],true);if(narration)guide.speak(s,towerLines[13],5,narration);else guide.silentArrival();
       return
     }
     quitGuide();clean(false);notify(towerPlace(at,localeKey),7);titleButton.hidden=false;readAloud(towerLines[13],true);return
   }
   if(expressRide){
     quitGuide();clean(false);pendingVisit=false;cockpit({active:false});exitButton.hidden=true;
     show('sight');titleButton.hidden=true;
     readAloud(westFarewell,true);if(narration)guide.speak(s,westFarewell,5,narration);
     onFoot=towerArrival({s,render,canvas,pad,button:titleButton,reduced:reduced.matches,
       listen:()=>{if(audioOn&&unlocked&&!document.hidden)audio.walk(false,s.rain!==false,false,false,false,0)},
       leave:()=>{onFoot=null;silenceNarrator();guide.reset()}});
     return
   }
   const at=trip.steps.at(-1).name;
   pendingVisit=at;
   // Keep the last view while parked, until the player looks or drives away.
   if(trip.show&&s.view===0&&!reduced.matches&&s.orbitLeft<=0&&!drag){
     const shot=trip.show.frame(trip.distance,false,s.camA);
     if(shot){
       s.orbit=shot.yaw;s.pitch=shot.pitch;
       // Preserve the final frame until the cab exit starts on the next tick.
       if(at.includes('雨の夜のカフェ'))arrivalFocus=shot.focus;
     }
   }
   // Finish any pending Rainy Night Café speech on the parked cab bus, then thank the passenger.
   const tail=trip.koharu&&s.taxi?[...trip.koharu.remaining(),kh.bye]:null;
   const continuing=tail&&narration?.take;
   quitGuide(continuing);clean(false);titleButton.hidden=false;
    if(continuing){
     const job=narration;
     job.arrival=true;job.tail=tail;
     if(job.audible)guide.arrival(job);
     if(job.source){
      job.source.disconnect();job.source.connect(audio.arrivalOutput);
      job.timer=setTimeout(job.advance,job.source.buffer.duration*1000+2500)
     }
    }else readAloud(tail.shift().line,true,tail);
   if(!narration)guide.silentArrival();
   notify('Rainy Night Café',5);
 }
 function pick(x,z,title){
   const pin=net.nearest(x,z,title?45:105);
   maps.pin(pin,null);
   text('detail',title||pin?.seg?.name||nearestSpot(x,z));
 }
 function manualHandoff(){
   pausedLine=null;silenceNarrator();guide.pause(s);clean(false);lastMap=-1;
   $('drive').classList.remove('panorama');
 }
 function syncAutoButton(){
   const active=!!s.autoDrive,button=$('settingsAuto');
   button.setAttribute('aria-pressed',String(active));
   button.disabled=!!pendingVisit||!!onFoot||!!s.visit||!!(s.towerRun&&(s.changeTime!=null||s.hotelExit));
   button.querySelector('span').textContent=translate('オートパイロット');
   button.querySelector('b').textContent=active?'ON':'OFF';
   $('auto').setAttribute('aria-pressed',String(active));
   $('auto').querySelector('b').textContent=active?'ON':'OFF';
 }
 function toggleAuto(){
   if(s.towerRun&&(s.changeTime!=null||s.hotelExit)||onFoot||pendingVisit)return false;
   const before=!!s.autoDrive;
   let failure='';
   if(west){
     if(s.highway||before)west.controller.toggleAuto();
     else west.controller.pilotC1();
     if(before&&!s.autoDrive)manualHandoff();
     if(!before&&!s.autoDrive)failure='案内線の近くに戻ってからお試しください';
   }else if(before){
     drive.toggleAuto();manualHandoff();notify('手動運転に戻りました');
   }else if(s.route&&s.left>1){
     if(!drive.toggleAuto())failure='案内線の近くに戻ってからお試しください';
     else if(trip?.show)$('drive').classList.add('panorama');
   }else failure='Restart the tour from the menu.';
   wasAuto=!!s.autoDrive;lastMap=-1;
   syncAutoButton();
   if(failure){
     notify(failure);
     if(mode==='settings'){
       const status=$('settingsAutoStatus');
       status.textContent=failure==='Restart the tour from the menu.'?label('restartHint'):translate(failure);
       status.hidden=false;
     }
   }else $('settingsAutoStatus').hidden=true;
   return before!==!!s.autoDrive;
 }
 function settingsAuto(){
   if(mode!=='settings'||$('settingsAuto').disabled)return;
   release();
   $('settingsAutoStatus').hidden=true;
   toggleAuto();syncExitGuidance();
 }
 function syncNitro(){
   const n=nitroView(s),b=$('nitro'),ja=localeKey==='ja';
   b.hidden=!(n.visible&&!mode&&!quiet&&!switchingVehicle);
   syncNitroSpeed($('nitroSpeed'),$('nitroSpeedKmh'),n,s,!!(mode||quiet||switchingVehicle));
   b.disabled=!n.ready;b.dataset.active=String(n.active);
   const status=n.active?'ON '+n.seconds+'s':n.charge>0?(ja?'充電 ':'Charge ')+n.seconds+'s':(ja?'使用可':'Ready');
   if($('nitroStatus').textContent!==status)$('nitroStatus').textContent=status;
   b.setAttribute('aria-pressed',String(n.active));b.setAttribute('aria-label',ja?'ニトロ '+status:'Nitro '+status);
 }
 function capTaxi(){
  if(s.fokus)return;
  const max=taxiLimitKmh(s);
  c.speed=limit(c.speed,-max/3.6,max/3.6);
  text('taxiLimit','上限 '+max+' km/h');
 }
 function syncHurry(){
  const pressed=String(!!(s.taxi&&s.hurry));
  if($('hurry').getAttribute('aria-pressed')!==pressed)$('hurry').setAttribute('aria-pressed',pressed);
  text('hurryState',pressed==='true'?'ON':'OFF');
 }
 function setHurry(value){
  s.hurry=s.taxi&&value;
  syncHurry();
  if(s.taxi)capTaxi();
 }
 function hurry(value){
   setHurry(value);
   if(s.autoDrive&&trip?.koharu)trip.koharu.speed(value);
   else notify(value?'Fast pace':'Easy pace');
 }
 function recover(){if(s.towerRun&&s.changeTime!=null)return;if(west)west.controller.recover();else drive.recover();show();notify('Back on the road')}
 const camera=()=>{if(s.changeTime!=null)return;s.view=(s.view+1)%4;s.orbit=s.pitch=0;notify(['車の後ろ','広角','運転席','ボンネット'][s.view],1.1)};
 click('trayOpen',()=>show('settings'));click('lioraMenu',()=>show('settings'));click('mapBtn',()=>show('atlas'));click('nav',()=>show('atlas'));
 click('auto',toggleAuto);click('settingsAuto',settingsAuto);click('camera',camera);click('clean',()=>clean(!quiet));
 click('rideBrief',()=>show('atlas'));
 click('assist',toggleSteering);
 click('audio',()=>{audioOn=!audioOn;save('audio',audioOn?'on':'off');settings()});
 click('backRoad',recover);click('rescue',recover);
 function changeQuality(value){
  if(!profiles[value])return;
  if(value==='high')prepareGinza();
  quality.reset();profile=value;s.qualityLevel=profiles[profile].level;
  scale=startingScale();save('graphicsProfileV31',profile);syncQuality();resize();
 }
 q.onchange=()=>changeQuality(q.value);
 tq.onchange=()=>changeQuality(tq.value);
 document.querySelectorAll('#atlas .close').forEach(b=>b.onclick=()=>show());
 $('dialog').onclick=e=>{if(e.target===$('dialog'))show()};
 bindDriveButtons(document.querySelectorAll('[data-key]'),holds,'key','held');
 click('reset',()=>startRide(s.virtualC1?departures.find(p=>p.route==='virtual-c1'):s.towerRun?towerChoice():expressRide?departures.find(p=>p.route==='shibuya'):undefined));
 click('hurry',()=>hurry(!s.hurry));
 bindNitroButton($('nitro'),()=>{if(boost(s)){passenger.close();syncNitro();notify('NITRO ON · 180 km/h',2)}});
 const safetyNotice=makeRideSafetyNotice({getLanguage:()=>localeKey,before:()=>{unlock();release();last=0;interruptGuide()},after:()=>{release();last=0}});
 function safeStart(callback){if(!loadingRoute&&!safetyNotice.active)safetyNotice.open(callback)}
 function startSelected(place){
   // The special C1 course first opens its own title; warn once only at actual departure.
   if(place?.route==='virtual-c1'&&!s.virtualC1)return startRide(place);
   safeStart(()=>startRide(place));
 }
 const starts=makeNightStarts({
   pause:paused=>{
     release();last=0;
     if(paused){passenger.close();interruptGuide();const speedMeter=$('nitroSpeed');if(speedMeter)speedMeter.hidden=true}
     if(mode!=='routes'&&unlocked)audio.enable(!paused&&!mode&&audioOn&&!document.hidden);
     if(!paused){resumeGuide();syncNitro()}
   },
   start:startSelected
 });
 click('trayDepartures',()=>s.virtualC1?starts.openCourses($('trayDepartures'),3):starts.open(trip?trip.distance-s.left:0,false,$('trayDepartures')));
 click('chooseStart',()=>c1Title?starts.openCourses($('chooseStart'),3):starts.open(0,false,$('chooseStart')));
 let initial=departures.find(p=>p.id===entry.searchParams.get('start'));
 function localizeRide(){
   for(const [id,source] of visibleText)text(id,source);
   setC1Title(c1Title);
   $('depart').textContent=initial&&initial.route!=='virtual-c1'?initial.route==='tower-park'?towerTitle(localeKey):initial.route==='shibuya'?shibuyaTitle(language):initial.route==='shibuya-expressway'?(localeKey==='ja'?'首都高に乗ったところから':'Shibuya expressway entrance'):label('startNear').replace('{place}',translate(initial.name)):label('depart');
   $('autoText').setAttribute('data-short',label('auto'));
   $('auto').setAttribute('aria-label',translate('オートパイロット'));
   $('note').lang=language;$('note').dir=direction;
   titleButton.textContent=label('returnTitle');
   settings();lastMap=-1;
   syncMapGuidance();
   if(mode==='atlas'){if(west)west.map($('big'),true);else maps.full()}
   if(mode==='settings')document.querySelector('#settings .sub').textContent=s.towerRun?towerTitle(localeKey):s.virtualC1?'VIRTUAL C1':expressRide?shibuyaTitle(language):translate('Ginza · Tokyo Station · Nihonbashi');
 }
 onLanguageChange(localizeRide);
 localizeRide();
 if(initial?.route==='virtual-c1')setC1Title(true);
 click('depart',()=>c1Title?safeStart(startC1):initial&&initial.route!=='virtual-c1'?startSelected(initial):starts.openCourses($('depart')));
 const captions=$('captionToggle');
 function captionMode(on){
   captions.setAttribute('aria-pressed',String(on));
   $('hud').classList.toggle('captions-off',!on);
 }
 captionMode(read('subtitles','on')==='on');
 click('captionToggle',()=>{
   const on=captions.getAttribute('aria-pressed')!=='true';
   captionMode(on);save('subtitles',on?'on':'off');
 });
 const exitButton=$('exitCar');
 const positionExit=makeExitDock(exitButton);
 function startVisit(stop,street=null,exitNow=false){
   const cafe=!street&&(!stop||stop.includes('雨の夜のカフェ'));
   // Also warm the music when the passenger leaves the cab manually.
   if(cafe&&audioOn&&unlocked&&!document.hidden)audio.prepareCafe();
   exitButton.hidden=true;show('sight');pendingVisit=false;cockpit({active:false});
   const farewell=cafe&&stop&&narration?.arrival?narration:null;
   if(cafe)titleButton.hidden=false;
   onFoot=visit({s,render,pad,canvas,stop,street,exitNow,
     needle:audio.needle,cue:audio.fx,finish:returnToTitle,
     rainReady:()=>audioOn&&unlocked&&s.rain!==false&&audio.running(),
     waitingForFarewell:()=>!!farewell&&!!(narration?.arrival||pausedLine?.arrival),
    listen:(p,phase,approach)=>{
     // The farewell belongs to the parked cab. It is on a separate voice bus.
     if(phase==='parked')return
     if(narration)silenceNarrator()
     if(!audioOn||!unlocked||document.hidden)return
     audio.walk(phase==='opening'||phase==='cafe'||phase==='overlap',s.rain!==false,
       phase==='door',phase==='overlap'||phase==='after',phase==='quiet',approach)
    },
    leave:()=>{
      if(cafe){audio.resetCafe();canvas.parentNode.append(titleButton)}
      onFoot=null;titleButton.hidden=true;pausedLine=null;
      silenceNarrator();guide.reset();show();noteEnd=-1
    }});
   if(cafe)$('walkInvite').append(titleButton)
 }
 function beginArrival(){
   if(s.autoDrive||Math.abs(c.speed)>.12){pendingVisit=false;return}
   startVisit(pendingVisit);
 }
 function exitLocation(){
   const cafe=Math.hypot(c.x-7005,c.z+3300)<=19;
   return {cafe,street:cafe?null:streetWalk(s,{ground,inside:cityRenderer?.inside||inBuilding})}
 }
 function exitState(){
   const context={west:!!west,transition:!!pendingVisit||!!switchingVehicle,onFoot:!!onFoot};
   const status=exitStatus(s,context);
   if(status!=='ready'){exitProbe=null;return status}
   const key=[c.x,c.z,c.y,c.a,!!s.taxi,!!s.road?.bridge,!!s.road?.tunnel].join('/');
   if(!exitProbe||exitProbe.key!==key||exitProbe.state!==s||exitProbe.renderer!==cityRenderer){
     const p=exitLocation();exitProbe={key,state:s,renderer:cityRenderer,blocked:!p.cafe&&!p.street};
   }
   return exitStatus(s,{...context,blocked:exitProbe.blocked});
 }
 function exitInstruction(status,inMenu=true){
   return exitCopy(localeKey,status,label('resumeRide'),message(150),{inMenu,keyboard:!mobileDevice(navigator,window.matchMedia.bind(window))});
 }
 function syncExitGuidance(){
   const status=exitState(),node=$('exitGuidance');
   node.hidden=status==='walking';node.dataset.exitState=status;node.textContent=exitInstruction(status);
 }
 function exitCar(){
   if(mode)return;
   const status=exitState();
   if(status!=='ready'){if(status!=='walking')notify(exitInstruction(status,false));return}
   const {cafe,street}=exitLocation();
   if(!cafe&&!street){notify(exitInstruction('blocked',false));return}
   c.speed=c.steer=c.slip=c.slideYaw=0;s.gas=s.brake=s.drift=false;
   startVisit(null,street,true)
 }
 click('exitCar',exitCar);
 function takeCamera(){
  if(s.towerRun&&footTown.take(s))return;
  $('drive').classList.toggle('taxi',!s.fokus);
  const composed=trip?.show||trip?.landmarkViews;
  if(!composed||!s.autoDrive||s.view!==0||reduced.matches)return;
  const at=trip.distance-s.left,active=composed.frame(at,false,s.camA);
  if(!active)return;
  s.orbit+=active.yaw;s.pitch+=active.pitch;s.orbitLeft=1.65;
  composed.frame(at,true,s.camA)
 }
 for(const driveCanvas of [canvas,approach]){
 driveCanvas.onpointerdown=e=>{
  if(mode||s.hotelExit||s.towerRun&&s.changeTime!=null)return;
  const defer=passenger.start(e);
  if(!defer)takeCamera();driveCanvas.setPointerCapture(e.pointerId);
  drag={defer,x:e.clientX,y:e.clientY,o:s.orbit,p:s.pitch,a:s};
 };
 driveCanvas.onpointermove=e=>{if(!drag||passenger.moved(e)===false)return;const a=drag.a;
 if(drag.defer){takeCamera();drag.defer=false;drag.o=a.orbit;drag.p=a.pitch}
 a.orbit=drag.o+(drag.x-e.clientX)*(a===s ? .009 : .004*a.zoom);a.pitch=limit(drag.p+(drag.y-e.clientY)*.002,a===s?-.37:-.72,a===s ? .43 : .72);a.orbitLeft=1.65};
 driveCanvas.onpointerup=driveCanvas.onpointercancel=e=>{passenger.end(e);drag=null};
 }
 const updateDash=indicatorDash($('meter'));
 const aliases={KeyW:'ArrowUp',KeyA:'ArrowLeft',KeyS:'ArrowDown',KeyD:'ArrowRight'};
 // One level of Back, not a reset or a change of route. A native select,
 // a cinematic/foot scene, and normal driving are not navigation panels.
 window.addEventListener('contextmenu',e=>{
  if(safetyNotice.active){e.preventDefault();return}
  if(mode==='routes'&&c1Title&&!starts.active&&!(e.target instanceof HTMLSelectElement)){e.preventDefault();setC1Title(false);return}
  if(e.defaultPrevented||starts.active||e.target instanceof HTMLSelectElement)return;
  if(mode==='settings'||mode==='atlas'){e.preventDefault();show();return}
  if(!mode&&quiet){e.preventDefault();clean(false)}
 });

 window.addEventListener('keydown',e=>{
  if(safetyNotice.active||starts.active||e.target instanceof HTMLSelectElement||e.ctrlKey||e.metaKey||e.altKey||onFoot)return;
  if(mode==='routes')return;
  if(e.code==='Escape'&&!e.repeat){if(quiet)clean(false);else show(mode?'':'settings');return}
  if(e.code==='KeyM'&&!e.repeat){show(mode==='atlas'?'':'atlas');return}
  if(mode)return;
  if(towerGear.active()&&e.code==='KeyU'&&!e.repeat){towerGear.toggle();e.preventDefault();return}
  if(towerGear.active()&&s.fokusTransmission&&['KeyI','KeyK'].includes(e.code)&&!e.repeat){towerGear.shift(e.code==='KeyI'?1:-1);e.preventDefault();return}
  if(s.towerRun&&s.changeTime!=null)return;
  if(e.code==='KeyE'){if(!e.repeat)exitCar();return}
  const k=aliases[e.code]||e.code;
  if(k==='Space'&&(e.target===$('mapToggle')||e.target===$('mapClose')||e.target===$('trayOpen')||e.target===$('lioraMenu')||e.target===$('trayTitle')||e.target===$('trayDepartures')||e.target===$('captionToggle')||e.target===$('nitro')))return;
  if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
  keys.add(k);if(!e.repeat)({Comma:()=>toggleIndicator(s,-1),Period:()=>toggleIndicator(s,1),KeyJ:()=>hurry(!s.hurry),KeyN:()=>notify(bgm.toggle()),KeyP:toggleAuto,KeyR:recover,KeyC:camera,KeyH:()=>clean(!quiet),KeyG:toggleSteering}[k])?.()
 });
 window.addEventListener('keyup',e=>keys.delete(aliases[e.code]||e.code));
 window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',()=>{
  pausedForTab=document.hidden;if(pausedForTab)interruptGuide()
  last=0;release()
  if(mode!=='routes'&&unlocked)audio.enable(!pausedForTab&&(!mode||mode==='sight'&&!!onFoot)&&!starts.active&&audioOn)
  if(!pausedForTab)resumeGuide()
 });
 window.addEventListener('pageshow',()=>{pausedForTab=document.hidden;if(pausedForTab)interruptGuide();else resumeGuide();last=0});
 const down=k=>keys.has(k)||Array.from(holds.values()).includes(k);
 function input(dt){
  const p=pad.read(!!mode);
  if(p.connected)unlock();
  if(mode==='settings'){
    $('padInputs').hidden=!p.connected;
    if(p.connected){
      text('pedalR2',Math.round(100*p.gas)+'%');
      text('pedalL2',Math.round(100*p.brake)+'%');
    }
  }
  if(mode==='routes'){
    if(pad.tap(9))$('depart').click();
    else panelInput(pad,$('nightMenu'),()=>$('depart').click(),{selector:'button,select'});
    return null;
  }
  const squareAction=squareMenuAction(pad,mode);
  if(squareAction!==undefined){show(squareAction);return null}
  if(pad.tap(9)){show(mode?'':'settings');return null}
  if(mode){
    if(pad.tap(1))show();
    else panelInput(pad,$(mode),()=>show());
    return null;
  }
  if(s.towerRun&&s.changeTime!=null)return {up:0,right:0,drift:false};
  if(towerGear.active()&&pad.tap(11)){towerGear.toggle();return null}
  if(towerGear.active()&&s.fokusTransmission){if(pad.tap(5)||pad.tap(12)){towerGear.shift(1);return null}if(pad.tap(4)||pad.tap(13)){towerGear.shift(-1);return null}}
  if(pad.tap(4)){show('atlas');return null}
  if(pad.tap(14)||pad.tap(15))toggleIndicator(s,pad.tap(14)?-1:1);
  if(pad.tap(13))hurry(!s.hurry);
  if(pad.tap(3)||pad.tap(10))camera();if(pad.tap(5))recover();
  if(pad.tap(0)){
    if(!titleButton.hidden&&!s.autoDrive&&Math.abs(c.speed)<.12){titleButton.click();return null}
    if(s.highway||s.autoDrive)clean(!quiet);
    else {exitCar();if(onFoot)return null}
  }
  const j=pad.drive(true);
  if(pad.cameraReady&&(p.rx||p.ry)){takeCamera();s.orbit+=p.rx*dt*2.9;s.pitch=limit(s.pitch+p.ry*dt*1.28,-.36,.48);s.orbitLeft=.83}
  return driveInput(j)
 }
 function driveInput(j){
  return {up:Number(down('ArrowUp'))-Number(down('ArrowDown'))||j.up,right:Number(down('ArrowRight'))-Number(down('ArrowLeft'))||j.right,drift:!!s.fokus&&(down('Space')||j.drift)}
 }
 $('towerMT').onclick=()=>towerGear.toggle();$('towerUp').onclick=()=>towerGear.shift(1);$('towerDown').onclick=()=>towerGear.shift(-1);
 function syncTowerDash(power){
  const enabled=towerGear.active()&&!mode&&!quiet; $('towerDash').hidden=!enabled;
  $('hud').classList.toggle('liora-dash',enabled);$('taxiLimit').hidden=!!s.fokus;
  $('tach').hidden=$('rpm').hidden=!enabled;
  if(!enabled)return;const mt=!!s.fokusTransmission;
  $('towerMT').textContent=mt?'MT':'AT';$('towerMT').setAttribute('aria-pressed',String(mt));$('towerDown').hidden=$('towerUp').hidden=!mt;
  const rpm=power?.rpm??760,gear=power?.gear??s.fokusTransmission?.gear??1;
  $('gear').textContent=gear<0?'R':String(gear);$('km').textContent=String(Math.round(Math.abs(c.speed)*3.6));$('rpm').textContent=Math.round(rpm/10)*10+' rpm';
  $('tach').classList.toggle('redline',rpm>=8600);$('tach').classList.toggle('warm',rpm>=6880);$('tach').querySelector('i').style.width=Math.min(100,rpm/90)+'%';
 }
 function hud(scenic){
  syncNitro();syncHurry();
  const manual=!!s.car&&!s.autoDrive&&s.changeTime==null;
  const hudEl=$('hud');
  if(manual&&quiet&&!hudEl.classList.contains('manual-drive'))clean(false);
  hudEl.classList.toggle('manual-drive',manual);
  if(manual)$('drive').classList.remove('riding');
  if(s.atEdge)clean(false);
  $('rescue').hidden=!s.atEdge;
  // Scenic mode hides the HUD, but the driver still needs approach updates.
  if(quiet&&s.changeTime==null&&!(s.autoDrive&&(s.taxi)))return;
  if(s.clock-lastMap>.115||lastMap<0){
   const forceMap=lastMap<0;
   lastMap=s.clock;
   if(west){
    if(!quiet&&!passenger.mapHidden)west.map($('mini'));
    const leg=west.info((line,seconds)=>tourVoice(line,seconds),!!narration||guide.busy(s)||(inviteEligible()&&!quiet&&(highwayInvite.reservesSpeech||rewindPrompt.reserve||cueReady(s))));
    text('area',shibuyaName(leg.area,localeKey));text('street',shibuyaName(leg.street,localeKey));
    text('going',shibuyaName(leg.name,localeKey));text('distance',metres(leg.distance));
    if(s.autoDrive&&!s.virtualC1)guide.update(s,null,shibuyaName(leg.name,localeKey),leg.distance,true,!!narration?.audible);
   }else{
    if(!quiet&&!passenger.mapHidden)maps.mini(forceMap);
    const where=nearestSpot(c.x,c.z);
    text('area',where.split('・')[0].replace('銀座 雨音堂','雨音堂').replace('四越 日本橋本店','四越'));text('street',s.road?.name||'');
   }
   text('km',String(Math.round(Math.abs(c.speed)*3.6)).padStart(s.autoDrive?1:3,'0'));
   if(s.taxi&&!s.autoDrive)text('gear',c.speed<-.1?'R':'D');
   if(s.taxi)capTaxi();
   syncAutoButton();
   const riding=s.autoDrive;
   if(!expressRide&&!s.towerRun&&riding&&trip&&!trip.farewellPrepared&&s.left<120&&audioOn){
     trip.farewellPrepared=true;prepareGuide(kh.bye.line,null);
     audio.prepareCafe()
   }
   $('drive').classList.toggle('riding',riding);
   $('rideBrief').hidden=!riding;
   $('nav').hidden=riding||!s.route||s.left<1;
   if(!west&&s.route&&trip){
    const step=trip?.show?.next(trip.distance-s.left)||trip?.steps.find(a=>a.i>s.routeIndex);
    const name=step?.name||'夜景ドライブ',d=Math.max(0,s.left-(step?trip.distance-step.at:0));
    const shown=s.towerRun?(s.changeTime!=null?(s.fokus?'FoKus Liora 1.6':'東京駅・丸の内'):towerPlace(name,localeKey)):name;
    text('going',shown);text('distance',metres(d));
    if(riding)guide.update(s,s.towerRun?null:step,shown,d,!!trip,!!narration?.audible,trip.koharu||trip.towerCue,!!narration||!!(trip?.koharu&&s.clock<trip.nextSpeech))
   }
  }
  $('note').hidden=s.clock>noteEnd;
 }
 function draw(dt,u){
  // A passenger may pan or change views at any time. Apply the camera
  // offset for this render only, never to steering, input or navigation.
  const orbit=s.orbit,pitch=s.pitch;s.moatRise=0;s.tourLens=0;s.ginzaFocus=arrivalFocus;arrivalFocus=null;
  const intro=west?.intro(innerWidth<innerHeight*.88);if(intro){s.orbit+=intro.yaw;s.pitch+=intro.pitch}
  $('drive').classList.toggle('taxi',!s.fokus);
  const composed=trip?.show||trip?.landmarkViews;
  if(composed&&s.taxi&&!s.fokus&&s.autoDrive&&s.view===0&&!reduced.matches){
    const focus=composed.frame(trip.distance-s.left,drag||s.orbitLeft>0,s.camA,!!trip.koharu);
    if(focus){s.tourLens=focus.zoom;s.ginzaFocus=focus.focus}
    if(focus){s.orbit+=focus.yaw;s.pitch+=focus.pitch}
  }
  if(s.ginzaFocus?.shot?.station){
    // Pull the camera inside the curb line to clear the Marunouchi facades.
    const dx=6109-c.x,dz=-2415-c.z,r=6.45/Math.max(1,Math.hypot(dx,dz));
    const shot=s.ginzaFocus.shot;
    shot.from=shot.to=[c.x-dx*r,c.y+2.22,c.z-dz*r];
  }
  const glance=footTown.frame(s,drag,reduced.matches,innerWidth<.88*innerHeight);if(glance){s.orbit+=glance.yaw;s.pitch+=glance.pitch;s.tourLens+=glance.zoom||0}else s.tourLens+=footTown.releaseZoom(s,reduced.matches);
  if(narration&&(s.clock>=narration.until||!audioOn||$('bgmPanel').classList.contains('silent')))silenceNarrator();
  const scenic=s.autoDrive&&!s.atEdge&&!s.hotelExit;
  passenger.update(scenic&&!quiet&&!mode,'en');
  // Raise the horizon view for the two chase cameras only. Preserve composed
  // landmark shots, the passenger's drag, and both in-car viewpoints.
  let targetLift=scenic&&s.taxi&&!s.fokus&&s.view<2&&!s.ginzaFocus&&!s.tourLens&&s.pitch===pitch?(innerHeight>innerWidth?.062:.038):0;
  // Keep the heading and the driver's controls intact on Gyoko-dori.
  if(!titleButton.hidden&&(s.autoDrive||Math.abs(c.speed)>1.2))titleButton.hidden=true;
  if(!west&&!s.towerRun&&!drag&&!s.orbit&&!s.pitch&&!s.ginzaFocus&&!s.tourLens&&s.orbitLeft<=0&&
     s.view<2&&!reduced.matches){
    const x=6109-c.x,z=-2415-c.z,d=x*.966+z*.258,u=x*.258-z*.966;
    const margin=limit(Math.min((d-30)/75,(550-d)/200,(80-Math.abs(u))/45,
      (Math.cos(s.camA-1.832)-.77)/.22),0,1);
    targetLift=Math.max(targetLift,margin*margin*(3-2*margin)*(innerHeight>innerWidth?.112:.098));
  }
  lift=s.view>=2||s.reduce||drag||s.orbitLeft>0||reduced.matches?targetLift:lift+(targetLift-lift)*(1-Math.exp(-dt*5));
  s.pitch-=lift;
  s.mapDue=!quiet&&!passenger.mapHidden&&(s.clock-lastMap>.115||lastMap<0);
  if(!west)passage(s,true);
  else s.hachiBlocked=!!drag||reduced.matches;
  if(expressRide&&!west&&s.autoDrive&&trip?.landingCue&&!narration){trip.landingCue=false;tourVoice(westLanding,8)}
  const mirror=drawDrive(west?west.renderer:render,dt,s);
  // Use the final camera after the automatic pan or manual orbit.
  s.columnView=trip?.show?.columnView?.(trip.distance-s.left,cityRenderer?.cam,inBuilding);
  s.orbit=orbit;s.pitch=pitch;
  const transmission=streetAT(s);
  const args={speed:c.speed*3.6,transmission,virtualC1:!!s.virtualC1,kind:s.fokus?4:2,taxi:!s.fokus,driving:true,gas:s.gas,throttle:Math.abs(u.up),brake:s.brake,drift:s.drift,rain:!(s.highway?.tunnel||c.tunnel),railCover:s.railCover,covered:!!s.highway?.tunnel,inside:s.view===2,autoDrive:s.autoDrive,dt};
  if(!s.visit)s.fokus?.drive(args,!!(s.highway?.tunnel||c.tunnel),s.fokusTransmission||(c.speed>=0?(s.highway?.at||(s.sportBox?.car===c?s.sportBox.at:null)):null));
  if(s.hotelAtDoor!=null)args.musicGain=limit(1-(s.changeTime-s.hotelAtDoor)/1.9,0,1)
  if(narration?.audible)args.musicGain=.52;
  if(audioOn&&unlocked)audio.update(args);
  cockpit({...args,mirror,active:s.view===2&&s.changeTime==null,steer:c.steer,time:s.clock});
  hud(scenic);syncTowerDash(args.fokusPower);
  exitButton.hidden=exitState()!=='ready';
  if(!west)positionExit(s,cityRenderer);
 }
 const meter=new URL(location.href).searchParams.get('perf')==='1'?(await import('./drive-meter.js?v=32')).driveMeter(canvas,gl):null
 let wasAuto=false;
 function frame(ms){
  if(meter&&(!last||mode||pausedForTab||starts.active||document.hidden))meter(null)
  const interval=last?ms-last:0;
  if(!last)quality.reset();
  const dt=last?limit(interval/1000,.001,(s.taxi&&!s.fokus)&&s.autoDrive ? .35:.11):.016;last=ms;
  onFoot?.setPaused?.(starts.active||mode!=='sight'||pausedForTab);
  if(safetyNotice.active){if(!pausedForTab)pad.read(true);requestAnimationFrame(frame);return}
  if(starts.active){if(!pausedForTab){pad.read(true);starts.input(pad)}requestAnimationFrame(frame);return}
  if(!mode&&pendingVisit)beginArrival();
  if(mode==='sight'){if(!pausedForTab)onFoot?.(dt);requestAnimationFrame(frame);return}
  const u=pausedForTab?null:input(dt);
  if(u&&!mode){
   if(s.hotelExit){
    const elapsed=limit(interval/1000,0,1);s.clock+=elapsed;s.changeTime+=elapsed;
    if(s.hotelAtDoor==null&&towerStageModule.hotelWalk(c,s.changeTime).arrived)s.hotelAtDoor=s.changeTime;
    if(s.hotelAtDoor!=null){const hold=s.changeTime-s.hotelAtDoor;if(hold>=1.9&&!narration?.arrival){returnToTitle();requestAnimationFrame(frame);return}if(hold>1)$('drive').style.setProperty('--hotel-fade',String(limit((hold-1)/.9,0,1)))}
    draw(dt,{up:0,right:0});requestAnimationFrame(frame);return
   }
   const steps=Math.ceil(dt*90);
   for(let i=0;i<steps;i++){
    if(west){
     towerGear.tick(dt/steps);
     if(west.advance(dt/steps,u)){enterTower();wasAuto=s.autoDrive;break}
     if(wasAuto&&!s.autoDrive)manualHandoff();
     wasAuto=s.autoDrive;continue
    }
    s.clock+=dt/steps;
    if(s.towerRun&&s.changeTime!=null){
      const previous=s.changeTime;s.changeTime+=dt/steps;
      if(previous<towerStageModule.boarding&&s.changeTime>=towerStageModule.boarding){s.fokus=s.fokusCache;ensureTowerCrew();lastMap=-1}
      if(s.changeTime<towerStageModule.departure)continue;
      s.changeTime=null;s.view=0;$('drive').classList.remove('boarding');pad.suppressHeldSteering?.();lastMap=-1;
    }
    towerGear.tick(dt/steps);
    drive.update(dt/steps,u);
    if(wasAuto&&!s.autoDrive){
     if(trip&&s.left<.02&&!s.atEdge)finishTrip();
     else manualHandoff();
    }
    if(!s.hotelExit&&!s.autoDrive&&s.route&&s.left===0&&!s.atEdge)quitGuide();
    wasAuto=s.autoDrive
    if(pendingVisit||s.hotelExit)break
   }
   highwayInvite.tick(west?s.highway:null,!!(s.taxi&&!s.fokus),Math.max(0,interval/1000));
   rewindPrompt.tick(west?s.highway:null,inviteEligible(),Math.min(1,Math.max(0,interval/1000)));
   syncHighwayOffer();unlockNitro(s,narration?.line===NITRO_LINE||guide.busy(s,NITRO_LINE));syncNitro();
   const guideBusy=!!narration||guide.busy(s);
   const nitroCue=inviteEligible()&&!quiet&&claimCue(s,guideBusy);
   if(nitroCue)tourVoice(NITRO_LINE,10);
   if(!nitroCue&&inviteEligible()&&!quiet&&!guideBusy&&highwayInvite.claimSpeech())tourVoice(HIGHWAY_INVITE_LINE,HIGHWAY_INVITE_VOICE_SECONDS);
   else if(!nitroCue&&inviteEligible()&&!quiet&&!guideBusy&&rewindPrompt.claim())tourVoice(REWIND_LINE,10);
   updateIndicators(s,u,dt);updateDash(s);
   // Resizing a WebGL drawing buffer clears its previous frame. Resize before
   // the draw in the same animation callback so the final frame is rendered
   // at the new resolution, rather than presenting an empty canvas.
   if(gl&&s.qualityLevel>0){
    const next=quality.sample(interval,scale,profiles[profile].floor);
    if(next!==scale){scale=next;resize()}
   }
   draw(dt,u);
   if(typeof trialStats!=='undefined'&&trialStats){const stats=globalThis.__pcQualityStats;if(stats)Object.assign(stats,{scale,interval,clock:s.clock,view:s.view,course:s.highway?'C1':west?'Shibuya':'Tokyo',state:{x:s.car?.x,z:s.car?.z,speed:s.car?.speed}});}
   if(meter&&!mode&&!document.hidden)meter(ms,west?.renderer||cityRenderer,scale,q.options[q.selectedIndex].text)
  }
  requestAnimationFrame(frame)
 }
 settings();resize();show('routes');
 $('loading').hidden=true;
 requestAnimationFrame(frame);
}
