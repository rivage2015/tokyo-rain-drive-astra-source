// Distances are in the same unwrapped metre frame as c1-path's tour branch.
// Each row is [distance, Japanese, English, localized fallback].
import {key} from './ginza-languages.js?v=70';
const cues=[
 [0,'渋谷入口です。坂を上がると、ビルの窓が目の高さまで下りてきますよ。','Here we go, up the Shibuya ramp. Watch the office windows come down to eye level.',p=>p.highway(0)],
 [490,'さっきまで見上げていたビルが、今はすぐ横ですね。ここからは屋上まで見渡せます。','A moment ago we were looking up at these buildings. Now we can look across their rooftops.',p=>p.w[19]],
 [2290,'高樹町です。近くの街灯と遠くのビル、窓を流れる速さがずいぶん違うでしょう。','Takagicho. See how the lamps zip by while the distant buildings hardly move?',p=>p.w[33]],
 [2860,'西麻布に入りました。カーブの向こうから、六本木の街が少しずつ見えてきます。','This is Nishi-Azabu. Roppongi comes into view a little at a time around the bend.',p=>p.w[7]+' '+p.n[39]+'.'],
 [3530,'六本木です。ガラスの向こうに、まだ明かりのついた窓がいくつもありますね。','Roppongi. So many windows are still lit behind those glass walls.',p=>p.n[39]+'. '+p.w[38]],
 [3970,'少し下り坂になります。道路の先で、街灯の列が低くなっていくのがわかりますか。','We’re heading downhill. See how the line of streetlights dips ahead?',p=>p.w[7]+' '+p.n[40]+'.'],
 [4450,'ここが谷町ジャンクション。ここから都心環状線、シーワンの外回りです。','Tanimachi Junction. We’re joining the outer loop of the C1 now.',p=>p.highway(2)],
 [4810,'街の明かりが、だんだん高いところに移っていきますね。この先はトンネルです。','The city lights seem to climb above us. There’s a tunnel just ahead.',0],
 [5200,'トンネルに入りました。さっきまで屋根をたたいていた雨の音、ふっと遠くなりましたね。','Hear how the patter of rain faded away as we entered the tunnel?',1],
 // The open stretch here lasts just five seconds at 80 km/h. Give advance notice.
 [6180,'この先、トンネルの合間に霞が関が見えます。こんな時間でも、官庁の窓は明るいですね。','A glimpse of Kasumigaseki between the tunnels. Even at this hour the ministry windows are glowing.',p=>p.n[12]+'. '+p.officeLights],
 [6400,'もう一度、トンネルです。今度は少し長いので、天井の明かりを追ってみてください。','Back underground. This tunnel is longer. Follow the lights along the ceiling.',3],
 [6650,'もうすぐ三宅坂ジャンクションです。地上では、皇居の西側を通る辺りです。','We’re nearing Miyakezaka Junction, on the west side of the Imperial Palace.',p=>p.w[7]+' '+p.n[4]+'.'],
 [7020,'壁の明かりが、フロントガラスの端から端へ、順番に流れていきますね。','Watch the light slide across the windscreen as we pass each lamp.',4],
 [7400,'この先は北の丸へ向かいます。トンネルを出ると、お濠に沿って走る区間です。','We’re headed for Kitanomaru. Beyond the tunnel the road follows the moat.',p=>p.w[7]+' '+p.n[41]+'.'],
 // Let the previous sentence finish before the open-air view at 7,940–8,240 m.
 [7920,'トンネルを出たら左手をご覧ください。木々の上に見える八角形の屋根が、日本武道館です。','Look left as we come out. That octagonal roof above the trees in Kitanomaru Park belongs to the Nippon Budokan.',p=>p.highway(4)],
 [8460,'短いトンネルを抜けて、北の丸です。木々の間に、街の明かりが戻ってきましたね。','We’re in Kitanomaru. Notice how different the light looks through the trees.',p=>p.n[41]+'. '+p.w[18]],
 [8930,'竹橋を過ぎるところです。雨の夜は、お濠の向こうの窓明かりがよく目立ちます。','We’re passing Takebashi. On rainy nights, lit windows stand out across the dark moat.',p=>p.w[41]],
 [9300,'さっきまで木々の間に見えていたビルが、今度は目の前に並びます。大手町の方です。','Those buildings we glimpsed through the trees are lining up ahead. That’s Otemachi.',p=>p.label('大手町')+'. '+p.w[19]],
 [9700,'神田橋ジャンクションです。ここからは、ビルの間を縫うように走っていきます。','Kandabashi Junction. From here the road threads between tall office buildings.',5],
 [10130,'この辺り、私は窓の明かりを見るのが好きなんです。ひとつだけ、ぽつんと灯っていたりして。','I like looking for the one lit window on an otherwise dark floor around here.',p=>p.w[38]],
 [10520,'日本橋です。今、車の真下を流れている日本橋川にも、街の明かりが映っていますね。','This is Nihonbashi. City lights shimmer on the Nihonbashi River just below us.',p=>p.n[3]+'. '+p.w[41]],
 [11120,'江戸橋ジャンクションに来ました。日本橋を背にして、これから銀座の方へ向かいます。','This is Edobashi Junction. We’re leaving Nihonbashi behind and turning toward Ginza.',5],
 [11560,'路面に伸びる街灯の光、カーブに合わせて、ゆっくり向きが変わるでしょう。','See the reflections of the lamps turn slowly across the wet road as we round the bend?',6],
 [12070,'宝町を過ぎて、まもなく京橋です。道路がまた、街より低いところへ下りていきます。','Past Takaracho, we’re nearing Kyobashi. The road dips below street level again.',p=>p.w[7]+' '+p.label('京橋')+'.'],
 [12940,'この辺りは銀座です。首都高はここで、街の通りの下をくぐっていきます。','We’re passing through Ginza. The expressway slips beneath the city streets here.',p=>p.w[19]],
 [13650,'この先の短いトンネルを抜けると、汐留の高層ビルが見えてきますよ。','Just beyond the next short tunnel, look for the towers of Shiodome.',p=>p.w[7]+' '+p.n[17]+'.'],
 [14320,'汐留です。トンネルを出ると、ガラス張りのビルが空まで続くようですね。','Here’s Shiodome. Out of the tunnel, those glass towers seem to reach the sky.',p=>p.n[17]+'. '+p.w[38]],
 // The tower moves into the forward view as the taxi rounds Hamazakibashi.
 [15710,'カーブの先、右手をご覧ください。雨の夜空にオレンジ色に浮かぶ、東京タワーです。','Look to the right as we round the bend. That orange glow in the rain is Tokyo Tower.',p=>p.highway(6)],
 [16300,'芝公園出口です。ここで首都高を降ります。','Here’s the Shibakoen exit. We’re leaving the expressway now.',p=>p.highway(7)]
];
export function expressGuide(){
 let last=-1;
 return (d,pack)=>{
  const i=cues.findLastIndex(row=>row[0]<=d);
  if(i<=last)return;
  last=i;
  const [,ja,en,other]=cues[i];
  if(!pack)return ja;
  const k=key(pack.tag);
  if(k==='en')return en;
  const text=typeof other==='function'?other(pack):phrases[k==='ptPT'?'pt':k].split('|')[other];
  return k==='zh'||k==='tw'||k==='yue'?text.replace(/\.\s*|。\s+/g,'。'):text;
 };
}
// Tunnel approach, acoustics, daylight gap, ceiling, passing lights, offices, rain.
const phrases={
fr:"Un tunnel approche.|La pluie se fait plus discrète ici.|Un instant, on aperçoit le ciel entre les tunnels.|Suivez les lumières du plafond.|Les lampes défilent sur le pare-brise.|La route serpente entre les tours.|Les réverbères se reflètent sur la chaussée mouillée.",
de:"Vor uns liegt ein Tunnel.|Hier klingt der Regen leiser.|Zwischen den Tunneln sieht man kurz den Himmel.|Folgen Sie den Lichtern an der Decke.|Licht gleitet über die Windschutzscheibe.|Die Straße schlängelt sich zwischen den Bürotürmen hindurch.|Die Straßenlaternen spiegeln sich auf der nassen Fahrbahn.",
es:"Se acerca un túnel.|Aquí se oye menos la lluvia.|Entre los túneles se ve el cielo un instante.|Siga con la mirada las luces del techo.|La luz recorre el parabrisas.|La carretera serpentea entre las torres de oficinas.|Las farolas se reflejan en el asfalto mojado.",
it:"Tra poco entriamo in galleria.|Qui la pioggia si sente appena.|Tra le gallerie si intravede il cielo.|Segua le luci sul soffitto.|La luce scorre sul parabrezza.|La strada curva tra i palazzi degli uffici.|I lampioni si riflettono sulla strada bagnata.",
pt:"Vamos entrar num túnel.|Aqui mal se ouve a chuva.|Entre os túneis vemos o céu por um instante.|Repare nas luzes do teto.|A luz desliza pelo para-brisa.|A estrada serpenteia entre os edifícios.|As luzes da rua refletem-se no asfalto molhado.",
nl:"We naderen een tunnel.|De regen klinkt hier zachter.|Tussen de tunnels zie je even de lucht.|Volg de lampen aan het plafond.|Het licht glijdt over de voorruit.|De weg slingert tussen de kantoren.|De straatlantaarns spiegelen zich in het natte wegdek.",
ru:"Впереди тоннель.|Здесь шум дождя стихает.|Между тоннелями на миг покажется небо.|Посмотрите на огни под сводом тоннеля.|Свет скользит по лобовому стеклу.|Дорога петляет между высотками.|Фонари отражаются в мокром асфальте.",
pl:"Przed nami tunel.|Tutaj deszcz cichnie.|Między tunelami na chwilę widać niebo.|Spójrz na światła pod sufitem.|Światło przesuwa się po przedniej szybie.|Droga wije się między biurowcami.|Latarnie odbijają się w mokrym asfalcie.",
zh:"前方就要进隧道了。|您听，车顶上的雨声变轻了。|两段隧道之间，能短暂地看到夜空。|请看隧道顶部一排排的灯。|灯光一道道掠过挡风玻璃。|公路在写字楼之间蜿蜒。|路灯倒映在湿漉漉的路面上。",
tw:"前方就要進隧道了。|您聽，車頂的雨聲變小了。|兩段隧道之間，能短暫看見夜空。|請看隧道頂上一排排的燈。|燈光一道道掠過擋風玻璃。|道路在辦公大樓之間蜿蜒。|路燈倒映在濕漉漉的路面上。",
yue:"就嚟入隧道喇。|聽吓，車頂嘅雨聲細咗。|兩條隧道之間，可以望到一陣夜空。|望吓隧道頂嗰排燈。|燈光喺擋風玻璃上面掠過。|條路喺商廈之間穿梭。|濕漉漉嘅路面映住街燈。",
ko:"곧 터널로 들어갑니다.|차 지붕을 두드리던 빗소리가 잦아들었죠.|터널 사이로 잠시 밤하늘이 보입니다.|천장에 늘어선 조명을 따라가 보세요.|불빛이 앞유리를 스쳐 지나갑니다.|빌딩 사이로 길이 굽이칩니다.|젖은 도로에 가로등이 비치네요.",
nb:"Vi nærmer oss en tunnel.|Regnet høres svakere her.|Mellom tunnelene ser vi himmelen et øyeblikk.|Følg lysene i taket.|Lyset glir over frontruten.|Veien slynger seg mellom kontorbyggene.|Gatelysene speiler seg i den våte veien.",
da:"Vi nærmer os en tunnel.|Regnen lyder svagere her.|Mellem tunnellerne ser vi kort himlen.|Følg lysene i loftet.|Lyset glider over forruden.|Vejen snor sig mellem kontorbygningerne.|Gadelygterne spejler sig i den våde vej.",
sv:"Vi närmar oss en tunnel.|Regnet hörs mindre här.|Mellan tunnlarna syns himlen ett ögonblick.|Följ ljusen i taket.|Ljuset glider över vindrutan.|Vägen slingrar sig mellan kontorshusen.|Gatlyktorna speglas i den våta vägen.",
fi:"Edessä on tunneli.|Sateen ääni hiljenee täällä.|Tunnelien välissä taivas näkyy hetken.|Seuratkaa katon valoja.|Valo liukuu tuulilasin poikki.|Tie kiemurtelee toimistotalojen välissä.|Katuvalot heijastuvat märästä asfaltista.",
et:"Ees on tunnel.|Siin on vihma vähem kuulda.|Tunnelite vahel paistab hetkeks taevas.|Jälgige laetulesid.|Valgus libiseb üle esiklaasi.|Tee lookleb büroohoonete vahel.|Tänavavalgustus peegeldub märjal asfaldil.",
lt:"Priekyje tunelis.|Čia lietus girdėti tyliau.|Tarp tunelių trumpam pasirodo dangus.|Stebėkite šviesas palubėje.|Šviesa slysta priekiniu stiklu.|Kelias vingiuoja tarp biurų pastatų.|Žibintai atsispindi šlapiame asfalte.",
cs:"Před námi je tunel.|Déšť je tu slyšet méně.|Mezi tunely na okamžik zahlédnete oblohu.|Sledujte světla na stropě.|Světlo klouže po čelním skle.|Silnice se vine mezi kancelářskými budovami.|Lampy se odrážejí v mokrém asfaltu.",
sk:"Pred nami je tunel.|Dážď tu počuť slabšie.|Medzi tunelmi na okamih uvidíte oblohu.|Sledujte svetlá na strope.|Svetlo kĺže po čelnom skle.|Cesta sa vinie medzi kancelárskymi budovami.|Lampy sa odrážajú na mokrom asfalte.",
hu:"Alagút következik.|Itt halkabb az eső hangja.|Az alagutak között egy pillanatra feltűnik az ég.|Figyelje a mennyezeti lámpákat.|Fény suhan végig a szélvédőn.|Az út irodaházak között kanyarog.|A lámpák fénye tükröződik a vizes aszfalton.",
tr:"İleride bir tünel var.|Burada yağmurun sesi hafifliyor.|Tüneller arasında gökyüzü bir an görünüyor.|Tavandaki ışıkları izleyin.|Işık ön camdan kayıp geçiyor.|Yol iş merkezlerinin arasında kıvrılıyor.|Sokak lambaları ıslak asfalta yansıyor.",
he:"אנחנו מתקרבים למנהרה.|כאן הגשם נשמע חלש יותר.|בין המנהרות רואים לרגע את השמיים.|שימו לב לאורות שבתקרה.|האור חולף על השמשה הקדמית.|הכביש מתפתל בין בנייני המשרדים.|פנסי הרחוב משתקפים בכביש הרטוב.",
ar:"نقترب من نفق.|هنا يخفت صوت المطر.|تظهر السماء للحظة بين النفقين.|تأملوا الأضواء في سقف النفق.|ينساب الضوء على الزجاج الأمامي.|يتعرج الطريق بين مباني المكاتب.|تنعكس أضواء الشارع على الطريق المبتل.",
hi:"आगे सुरंग है।|यहाँ बारिश की आवाज़ धीमी हो गई है।|दो सुरंगों के बीच पल भर को आसमान दिखेगा।|छत पर लगी रोशनियाँ देखिए।|सामने के शीशे पर रोशनी फिसलती है।|सड़क दफ़्तरों की इमारतों के बीच मुड़ती है।|गीली सड़क पर बत्तियों का अक्स देखिए।",
th:"ข้างหน้าเป็นอุโมงค์ค่ะ|เสียงฝนเบาลงแล้วนะคะ|ระหว่างอุโมงค์จะเห็นท้องฟ้าแวบหนึ่งค่ะ|ลองมองตามไฟบนเพดานนะคะ|แสงไฟพาดผ่านกระจกหน้ารถค่ะ|ถนนคดเคี้ยวไปตามอาคารสำนักงานค่ะ|ไฟถนนสะท้อนบนผิวทางที่เปียกฝนค่ะ",
ms:"Kita menghampiri terowong.|Bunyi hujan semakin perlahan di sini.|Langit kelihatan seketika antara dua terowong.|Perhatikan lampu di siling.|Cahaya melintasi cermin hadapan.|Jalan berliku di celah bangunan pejabat.|Cahaya lampu jalan terpantul di jalan yang basah.",
id:"Di depan ada terowongan.|Suara hujan mereda di sini.|Langit terlihat sekilas di antara dua terowongan.|Ikuti lampu di langit-langit.|Cahaya melintas di kaca depan.|Jalan berkelok di antara gedung perkantoran.|Lampu jalan terpantul di aspal yang basah.",
fil:"Papasok tayo sa tunel.|Humina ang tunog ng ulan dito.|Sandaling makikita ang langit sa pagitan ng mga tunel.|Tingnan ang mga ilaw sa kisame.|Dumaraan ang liwanag sa salamin sa harap.|Paliko-liko ang daan sa pagitan ng mga gusali.|Makikita sa basang kalsada ang repleksiyon ng mga ilaw.",
vi:"Phía trước là đường hầm.|Tiếng mưa ở đây nhỏ hơn rồi.|Giữa hai đường hầm ta sẽ thoáng thấy bầu trời.|Hãy nhìn dãy đèn trên trần hầm.|Ánh sáng lướt qua kính chắn gió.|Con đường uốn lượn giữa các tòa văn phòng.|Ánh đèn đường phản chiếu trên mặt đường ướt."
};

export {cues as expressCues};
