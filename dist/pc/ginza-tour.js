// Named points lie on the correct carriageway. In particular the two visits
// to 4-chome must not be merged or routed via the other side of the median.
const points=[
 ['銀座八丁目',5577,-809],
 ['GINZA 0',5896,-1145],
 ['銀座 夜光の時計塔',6015.4,-1287],
 ['四越 銀座店',6056,-1266],
 ['三原橋交差点',6201,-1123],
 ['歌舞伎座',6260,-1060],
 ['東銀座',6307,-1020],
 ['昭和通り',6376.1,-1321.6],
 ['ナイルレストラン',6249,-1150],
 ['晴海通り',6184,-1123],
 ['銀座四丁目',6015.4,-1287],
 ['有楽町方面',5879,-1410],
 ['外堀通り',6215,-1995],
 // Drop off at the entrance to the rank, before its two queue hairpins.
 ['東京駅 八重洲中央口タクシー乗り場',6350.9,-2293.2]
];
export const ginzaCourse={
 title:'銀座の街めぐり',subtitle:'新橋駅発・銀座 夜光・歌舞伎座・ナイル・東京駅八重洲口',
 ginza:true,origin:[5461.8,-794.3,1.877],minutes:9,
 ids:points.map(([name,x,z])=>({name,x,z}))
};

// Each cue is tied to distance along this particular itinerary, including
// two separate passes through the same crossing. Shorter legs share a cue
// in brisk mode. No timers run while the player pauses or opens the map.
function ginzaStory(steps){
 const [,six,clock,store,bridge,stage,,,nair,,back,yuraku,soto,end]=steps.map(s=>s.at);
 const lines=[
  [0,'こんばんは、あかりです。新橋駅から銀座を巡って、東京駅の八重洲口までご案内します。'],
  [64,'明治五年、横浜まで鉄道が開通した頃の新橋駅は、今の汐留にあったんですよ。'],
  [204,'銀座八丁目から中央通りに入ります。一本裏の通りには、夜に看板を灯すクラブが並びます。'],
  [389,'銀座の名前の由来は、江戸時代に銀貨を造っていた役所です。今の二丁目にありました。'],
  [six-103,'右手のGINZA 0。光ののれんが並んでいるようですね。地下には能楽堂もあります。'],
  [clock-99,'左手の時計塔をご覧ください。今の塔は二代目。昭和七年に完成した、服部時計店の建物です。'],
  [store-48,'四丁目を右へ曲がります。左に見える四越 銀座店の正面では、ライオン像が一頭、お客様を迎えます。'],
  [bridge-110,'この先の三原橋。昔は三十間堀という水路があって、晴海通りに本当に橋が架かっていました。'],
  [stage-73,'左手が歌舞伎座です。屋根の向こうに、二十九階建ての歌舞伎座タワーがそびえています。'],
  [stage-6,'玄関の屋根が波のようにうねっているでしょう。あの曲線を描く部分を、唐破風と呼びます。',true],
  [stage+82,'最初の歌舞伎座が開いたのは明治二十二年。今の建物は、平成二十五年に開いた五代目です。'],
  [stage+176,'歌舞伎座の裏手は、かつての木挽町。江戸城の工事で木を挽く職人たちが暮らした町です。'],
  [stage+270,'歌舞伎の幕間には、お弁当を開く楽しみもあります。幕が下りると、今度は客席がにぎやかです。'],
  [stage+365,'東銀座には歌舞伎役者さんが通ったお店もあります。次は、カレーのお話をしましょうか。'],
  [nair-229,'南インド出身のナイルさんが銀座にお店を開いたのは、昭和二十四年。日印親善は台所から、が信条でした。'],
  [nair-48,'右手に赤い看板が見えてきます。日本最古のインド料理専門店、ナイルレストラン。名物はムルギーランチ。'],
  [nair+11,'骨付きチキンのカレーです。お肉をほぐして、ターメリックライス、キャベツ、マッシュポテトとよく混ぜます。'],
  [nair+107,'ポテトで辛さがまろやかに。私なら、お休みの日に冷えたインドビールを合わせたいですね。'],
  [back-114,'四丁目に戻ってきました。今度は右手に四越、その先に銀座 夜光の時計塔が見えてきます。',true],
  [back-26,'時計の文字盤は四つ。さっきとは違う面が、こちらを向いていますよ。'],
  [yuraku-101,'このまま晴海通りを有楽町へ。銀座をぶらぶら歩くことを、銀ぶらとも言いますね。',true],
  [yuraku+72,'有楽町のガード下には、電車の音を聞きながら一杯楽しめる、小さな飲み屋さんが並びます。'],
  [soto-428,'外堀通りを東京駅へ向かっています。通りの名前には、江戸城の外堀の名残があります。'],
  [soto-212,'八重洲の名前は、家康に仕えたオランダ人航海士、ヤン・ヨーステンに由来するといわれます。'],
  [soto+8,'東京駅が開業したのは大正三年。出発した新橋駅も、このとき烏森駅から今の名に変わりました。'],
  [end-221,'左手に東京駅の八重洲口が見えてきます。二つの高層ビルの間に、白い大屋根があるでしょう。'],
  [end-129,'あの屋根は、光の帆をイメージしたグランルーフ。長さはおよそ二百三十メートルもあります。'],
  [end-60,'北側のビルには大丸東京店が入っています。まもなく八重洲中央口のタクシー乗り場です。']
 ];
 let index=0,ready=-1;
 return (at,now,fast)=>{
   while(index<lines.length&&fast&&lines[index][2])index++;
   if(index===lines.length||now<ready||at<lines[index][0])return;
   // On a speed change, discard an outdated aside rather than accumulating
   // a speech queue. Always align the next caption to the visible landmark.
   while(index+1<lines.length&&at>=lines[index+1][0])index++;
   const [,line]=lines[index++];
   const seconds=Math.max(8,Math.min(10.8,line.length*.22));
   ready=now+seconds+1.3;
   return {id:index,line,seconds}
 }
}
export const farewell='東京駅、八重洲中央口に到着しました。雨ですから、お忘れ物のないように。またご一緒できたら嬉しいです。';
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
export function ginzaRide(trip,isHurry=()=>false,labels=null){
 const scenes=trip.steps.map((s,i)=>({...s,name:labels?.[i]??s.name,lead:0}));
 const [,six,clock,store,,stage,,,nair,,back,,,end]=scenes.map(s=>s.at);
 const story=ginzaStory(scenes);
 // Keep the camera looking at each building while the taxi turns. The camera
 // only borrows the view for these intervals. Swiping cancels the whole shot.
 const shots=[];
 function shot(mark,a,b,c,d,from,to,target,portraitFov,landscapeFov){
   shots.push({begin:mark+a,hold:mark+b,release:mark+c,end:mark+d,from,to,target,portraitFov,landscapeFov});
 }
 shot(0,-5,0,22,22,[5472,6,-791],[5473,6.6,-789],[5423,10,-797],45,35);
 shot(six,-124,-72,-23,8,null,null,[5905,15,-1134],57,47);
 shot(clock,-137,-66,-10,7,[5980,7,-1246],[6011,7,-1277],[6022.5,36.7,-1324.56],27,19);
 const firstWako=shots.at(-1);
 shot(clock,7,22,48,77,[6008,6.4,-1295],[6022,6.4,-1277],[6051,21,-1299],55,42);
 shot(stage,-119,-62,4,51,[6217.4,6.4,-1086.2],[6254.5,5.9,-1044.4],[6256,14.8,-1076],80,70);
 shots.at(-1).tower=true;
 shot(nair,-39,-39,19,19,[6227,6,-1149],[6222,6.5,-1143],[6210.5,7.45,-1154.1],47,39);
 shot(back,-149,-88,-51,-30,null,null,[6051,17,-1296],49,38);
 shot(back,-30,-12,12,63,[6040,6,-1269],[6008,6,-1299],[6022.5,29,-1324.56],47,38);
 // Looking across the forecourt from Sotobori-dori, then into the bay.
 shot(end,-244,-173,-92,-14,[6302,10,-2192],[6380,9,-2312],[6310,16,-2310],69,58);
 const limits=[[six-107,six+2,7],[clock-117,store+38,4.7],[stage-123,stage+50,4.1],
   [nair-68,nair+37,4.4],[back-131,back+49,4.6],[end-80,end,3.6]];
 return {
   setLabels(labels){scenes.forEach((scene,i)=>{scene.name=labels?.[i]??trip.steps[i].name})},
   story,
   next(at){return scenes.find(s=>s.at>at)||scenes.at(-1)},
   speed(left){
     const at=trip.distance-left;
     for(const [a,b,v] of limits)if(at>=a&&at<=b)return v;
     return Infinity;
   },
   frame(at,manual){
     // Lock the pace on approach so switching modes cannot reopen the shot.
     // Cut about 2.5 s from the hold, retaining the original 17 m ease-out.
     if(!firstWako.timed&&at>=firstWako.begin&&at<firstWako.end){
       const trim=isHurry()?21:11;
       firstWako.release-=trim;
       firstWako.end-=trim;
       firstWako.timed=true;
     }
     const shot=shots.find(o=>o.begin<=at&&at<o.end);
     if(!shot)return null;
     if(manual)shot.cancelled=true;
     if(shot.cancelled)return null;
     const {begin,hold,release,end}=shot;
     const weight=(hold===begin?1:ease((at-begin)/(hold-begin)))*(end===release?1:ease((end-at)/(end-release)));
     const u=(at-begin)/(end-begin);
     return {yaw:0,pitch:0,zoom:0,focus:{shot,weight,u}};
   }
 }
}

// Apply after the normal car camera has resolved its road clearance. The
// software and WebGL views share the same framing, in world metres.
export function frameGinza(cam,focus){
 const {shot:s,weight:w,u}=focus;
 const {position:p,rotation:r}=cam,[x,y,z]=cam.aspect>=.88&&s.landscapeTarget?s.landscapeTarget:s.target;
 if(s.from)for(const [i,k] of ['x','y','z'].entries()){
   const t=s.from[i]+(s.to[i]-s.from[i])*u;
   p[k]+=(t-p[k])*w;
 }
 // Follow the vertical line of the office tower, then settle on the portico.
 const lift=s.tower?ease((u-.1)/.22)*ease((.6-u)/.23):0;
 const yaw=-Math.atan2(x+9.3*lift-p.x,p.z-z+15.5*lift),pitch=Math.atan2(y+10.6*lift-p.y,Math.hypot(x-p.x,z-p.z));
 const delta=yaw-r.y;
 r.set(r.x+(pitch-r.x)*w,r.y+Math.atan2(Math.sin(delta),Math.cos(delta))*w,r.z*(1-w),'YXZ');
 const fov=cam.aspect<.88?s.portraitFov:s.landscapeFov;
 cam.fov+=(fov+8*lift-cam.fov)*w;
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
