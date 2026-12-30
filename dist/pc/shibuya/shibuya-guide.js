import {key} from './ginza-languages.js?v=70';

// Metres left on the 106 → Shibuya ramp approach. The street lights and
// cornering affect travel time, so follow the route rather than a timer.
const remaining=[1975,1810,1710,1610,1500,112];
export function shibuyaGuide(){
 let last=-1,ready=5.55,seen=false,pending=false; // allow for Akari's welcome
 return (s,busy,announce)=>{
  const nav=s.nav;
  if(!s.taxi||!s.autoDrive||!nav?.toExpress)return;
  // Keep the station cues anchored to distance from departure even if
  // the turn at the far end changes. The ramp cue stays arrival-relative.
  const approach=nav.fixedApproach?1980.38-nav.d:nav.remaining;
  // Use the actual crossing, even with muted audio or a red light.
  if(!seen&&approach<=1901){
   if(!s.tourPack&&busy&&approach>1880)return;
   seen=true;
   if(Math.hypot(s.car.x-193,s.car.z-60)<61){
    s.hachiAt=s.clock;
    pending=!s.tourPack;
   }
  }
  if(pending&&!busy){
     pending=false;
     last=Math.max(last,0);
     ready=s.clock+6.4;
     announce('ハチ公像は、日本人の若者の待ち合わせ場所として親しまれています。',6.4);
     return
  }
  if(busy){ready=Math.max(ready,s.clock+.2);return}
  if(s.clock<ready||nav.remaining<54)return;
  // Skip missed sights after a detour or a long utterance. Never replay
  // a previous line if a correction increases the remaining distance.
  const i=remaining.findLastIndex((m,j)=>(j===remaining.length-1?nav.remaining:approach)<=m);
  if(i<=last)return;
  const lang=s.tourPack?key(s.tourPack.tag):'ja';
  const duration=i===remaining.length-1?5:8;
  last=i;
  ready=s.clock+duration+.35;
  announce(lines[lang][i],duration);
 };
}

// Crossing (1973), Hachiko at the unveiling, the river valley, the elevated
// Ginza Line platform, the old Toyoko Line terminus, and the ramp approach.
// https://trafficnews.jp/post/122022/2
// https://www.lib.city.shibuya.tokyo.jp/shibuya/shibuya-more/hachiko-meeting/
// https://www.gsi.go.jp/common/000061701.pdf
// https://www.tokyometro.jp/news/2019/203391.html
// https://www.tokyu.co.jp/history/chapter09_4_1/
const lines={
 "ja": [
  "渋谷のスクランブル交差点です。斜めに渡れるようになったのは、昭和四十八年です。",
  "駅前のハチ公、最初の銅像のお披露目には、ハチも出席したんですよ。",
  "渋谷って、坂が多いでしょう。駅は、渋谷川と宇田川が出会う谷底にあるんです。",
  "ここは明治通りです。地下鉄の銀座線、渋谷ではこの通りの上にホームがあるんですよ。",
  "右手の渋谷ストリーム。かつてここに、東横線のホームがありました。",
  "この先で、首都高に乗りますね。"
 ],
 "en": [
  "Here’s Shibuya Crossing. People have been walking diagonally across it since 1973.",
  "You know Hachiko, the dog by the station? He actually attended the unveiling of his first statue.",
  "Ever wondered why Shibuya is so hilly? The station sits in a valley where two rivers meet.",
  "This is Meiji Avenue. The Ginza subway line has its platform right above the street.",
  "Shibuya Stream, on our right, stands where trains on the Toyoko Line used to stop.",
  "We’re about to join the expressway."
 ],
 "zh": [
  "前面是涩谷十字路口。从一九七三年起，行人就能斜着过街了。",
  "车站前的第一尊八公铜像揭幕时，八公自己也来了呢。",
  "涩谷站就在涩谷川和宇田川交汇的谷底，难怪周围这么多坡。",
  "这里是明治大道。地铁银座线的站台，就在这条路上方。",
  "涩谷 Stream 所在的地方，以前是东横线的站台。",
  "快到首都高速入口了。"
 ],
 "tw": [
  "前面是澀谷十字路口。從一九七三年起，行人就能斜著穿越馬路了。",
  "車站前第一座八公銅像揭幕的時候，八公自己也來了喔。",
  "澀谷站就在澀谷川和宇田川交會的谷底，難怪附近這麼多斜坡。",
  "這裡是明治通。地鐵銀座線的月台，就在這條路的上方喔。",
  "澀谷 Stream 所在的位置，以前是東橫線的月台。",
  "快到首都高速公路入口了。"
 ],
 "yue": [
  "前面係澀谷十字路口。由一九七三年開始，行人就可以打斜過馬路喇。",
  "車站門口第一座八公銅像揭幕嗰陣，八公自己都有嚟㗎。",
  "澀谷站喺澀谷川同宇田川交匯嘅谷底，唔怪得附近咁多斜路啦。",
  "呢度係明治通。地鐵銀座線嘅月台，就喺呢條路上面。",
  "澀谷 Stream 呢個位置，以前係東橫線嘅月台。",
  "就快到首都高速入口喇。"
 ],
 "ko": [
  "앞은 시부야 스크램블 교차로예요. 1973년부터 대각선으로 건널 수 있었죠.",
  "역 앞에 첫 하치코 동상이 세워졌을 때, 하치코도 제막식에 왔답니다.",
  "시부야역은 시부야강과 우다강이 만나는 골짜기에 있어요. 그래서 언덕이 많죠.",
  "여긴 메이지도리예요. 지하철 긴자선 승강장이 바로 이 길 위에 있어요.",
  "시부야 스트림 자리에는 예전에 도요코선 승강장이 있었어요.",
  "곧 수도고속도로 입구예요."
 ],
 "th": [
  "ข้างหน้าคือแยกชิบูย่าค่ะ ที่นี่เริ่มให้คนเดินข้ามแนวทแยงในปี 1973",
  "วันเปิดตัวรูปปั้นฮาจิโกะตัวแรกหน้าสถานี ฮาจิโกะก็มาด้วยนะคะ",
  "สถานีชิบูย่าอยู่ก้นหุบตรงที่แม่น้ำชิบูย่ากับอูดะมาบรรจบกัน แถวนี้เลยมีเนินเยอะค่ะ",
  "นี่คือถนนเมจิค่ะ ชานชาลารถไฟใต้ดินสายกินซ่าอยู่เหนือถนนเส้นนี้นะคะ",
  "ตรงที่เป็นชิบูย่าสตรีม เคยเป็นชานชาลารถไฟสายโทโยโกะค่ะ",
  "ใกล้ถึงทางขึ้นทางด่วนชูโตะแล้วค่ะ"
 ],
 "ms": [
  "Di depan, simpang Shibuya. Sejak 1973, pejalan kaki boleh melintas secara menyerong di sini.",
  "Hachiko sendiri hadir semasa patung pertamanya dirasmikan di depan stesen.",
  "Stesen Shibuya di dasar lembah, tempat Sungai Shibuya dan Uda bertemu. Sebab itu jalannya berbukit.",
  "Ini Jalan Meiji. Platform metro Laluan Ginza terletak betul-betul di atas jalan ini.",
  "Tapak Shibuya Stream ini dulunya platform kereta api Laluan Toyoko.",
  "Kita hampir di susur masuk Lebuhraya Shuto."
 ],
 "id": [
  "Di depan, persimpangan Shibuya. Sejak 1973, orang bisa menyeberang secara diagonal di sini.",
  "Saat patung pertama Hachiko di depan stasiun diresmikan, Hachiko sendiri juga hadir, lho.",
  "Stasiun Shibuya ada di lembah pertemuan Sungai Shibuya dan Uda. Pantas banyak tanjakan, ya.",
  "Ini Jalan Meiji. Peron kereta bawah tanah Jalur Ginza justru ada di atas jalan ini.",
  "Lokasi Shibuya Stream ini dulunya peron kereta Jalur Toyoko.",
  "Sebentar lagi kita masuk Tol Shuto."
 ],
 "fil": [
  "Nasa unahan ang Shibuya Crossing. Mula noong 1973, puwede nang tumawid nang pahilis dito.",
  "Dumalo mismo si Hachiko sa seremonya para sa una niyang rebulto sa harap ng istasyon.",
  "Nasa lambak ang Shibuya Station, sa tagpuan ng mga ilog Shibuya at Uda. Kaya maraming paahon dito.",
  "Ito ang Meiji Avenue. Nasa ibabaw ng kalsadang ito ang plataporma ng subway na Ginza Line.",
  "Dati, plataporma ng Toyoko Line ang kinatatayuan ng Shibuya Stream.",
  "Malapit na ang pasukan ng Shuto Expressway."
 ],
 "vi": [
  "Phía trước là giao lộ Shibuya. Từ năm 1973, người đi bộ đã có thể băng chéo qua đây.",
  "Ngày khánh thành bức tượng Hachiko đầu tiên trước nhà ga, chính Hachiko cũng có mặt đấy.",
  "Ga Shibuya ở đáy thung lũng, nơi sông Shibuya gặp sông Uda. Vì thế quanh đây có nhiều dốc.",
  "Đây là đường Meiji. Sân ga tàu điện ngầm tuyến Ginza nằm ngay phía trên con đường này đấy.",
  "Nơi Shibuya Stream tọa lạc trước kia là sân ga của tuyến Toyoko.",
  "Sắp đến lối vào cao tốc Shuto rồi."
 ],
 "hi": [
  "सामने शिबुया चौराहा है। यहाँ 1973 से लोग तिरछे भी सड़क पार कर सकते हैं।",
  "स्टेशन के सामने हाचिको की पहली मूर्ति के अनावरण पर खुद हाचिको भी आया था।",
  "शिबुया स्टेशन घाटी में है, जहाँ शिबुया और उदा नदियाँ मिलती हैं। इसीलिए यहाँ इतनी ढलानें हैं।",
  "ये मेइजी मार्ग है। गिन्ज़ा मेट्रो लाइन का प्लेटफ़ॉर्म इसी सड़क के ऊपर है।",
  "जहाँ आज शिबुया स्ट्रीम है, वहाँ कभी तोयोको लाइन का प्लेटफ़ॉर्म था।",
  "आगे शुतो एक्सप्रेसवे पर चढ़ेंगे।"
 ],
 "fr": [
  "Voici le carrefour de Shibuya. On le traverse en diagonale depuis 1973.",
  "Devant la gare, Hachiko était là pour l’inauguration de sa toute première statue !",
  "La gare est dans la vallée où se rejoignent la Shibuya et l’Udagawa. D’où toutes ces pentes !",
  "Voici l’avenue Meiji. Le quai du métro de la ligne Ginza est juste au-dessus !",
  "À la place de Shibuya Stream, il y avait autrefois les quais de la ligne Toyoko.",
  "On va bientôt prendre l’autoroute urbaine."
 ],
 "de": [
  "Da ist die Shibuya-Kreuzung. Seit 1973 darf man hier diagonal über die Straße.",
  "Als Hachikos erste Statue vor dem Bahnhof enthüllt wurde, war er selbst dabei!",
  "Der Bahnhof liegt im Tal, wo Shibuya und Udagawa zusammenfließen. Daher die vielen Steigungen.",
  "Das ist die Meiji-Allee. Der Bahnsteig der U-Bahn-Linie Ginza liegt über der Straße!",
  "Wo heute Shibuya Stream steht, waren früher die Bahnsteige der Toyoko-Linie.",
  "Gleich geht’s auf die Stadtautobahn."
 ],
 "it": [
  "Ecco l’incrocio di Shibuya. Dal 1973 si può attraversare in diagonale.",
  "Quando hanno inaugurato la prima statua di Hachiko davanti alla stazione, c’era anche lui!",
  "La stazione è a fondovalle, dove si uniscono lo Shibuya e l’Udagawa. Ecco perché tante salite.",
  "Siamo sul viale Meiji. La banchina della metro, linea Ginza, è proprio sopra la strada!",
  "Al posto di Shibuya Stream c’erano le banchine della linea Toyoko.",
  "Tra poco entriamo in autostrada."
 ],
 "es": [
  "Ahí está el cruce de Shibuya. Desde 1973 se puede cruzar en diagonal.",
  "¡Hasta el propio Hachiko estuvo en la inauguración de su primera estatua frente a la estación!",
  "La estación está en el valle donde se unen el Shibuya y el Udagawa. De ahí tantas cuestas.",
  "Esta es la avenida Meiji. ¡El andén de la línea Ginza del metro está justo encima!",
  "Donde hoy está Shibuya Stream, antes estaban los andenes de la línea Toyoko.",
  "Ya viene la entrada a la autopista."
 ],
 "pt": [
  "À frente, o cruzamento de Shibuya. Desde 1973, dá pra atravessar na diagonal.",
  "Na inauguração da primeira estátua do Hachiko, em frente à estação, até ele estava lá!",
  "A estação fica no vale onde os rios Shibuya e Udagawa se encontram. Daí tantas ladeiras.",
  "Esta é a avenida Meiji. A plataforma da linha Ginza do metrô fica bem acima da avenida!",
  "Onde hoje fica o Shibuya Stream, antes ficavam as plataformas da linha Toyoko.",
  "Já vamos entrar na via expressa."
 ],
 "ptPT": [
  "Ali à frente fica o cruzamento de Shibuya. Desde 1973, pode atravessar-se na diagonal.",
  "O próprio Hachiko assistiu à inauguração da sua primeira estátua em frente à estação!",
  "A estação fica no fundo do vale, onde se juntam os rios Shibuya e Udagawa. Daí tantas subidas.",
  "Estamos na avenida Meiji. O cais da linha Ginza do metro fica mesmo por cima da avenida!",
  "Onde hoje fica o Shibuya Stream, ficavam os cais da linha Toyoko.",
  "Estamos quase a entrar na via rápida."
 ],
 "nl": [
  "Daar is het kruispunt van Shibuya. Sinds 1973 mag je er schuin oversteken.",
  "Toen het eerste beeld van Hachiko voor het station werd onthuld, was hij er zelf bij!",
  "Het station ligt in het dal waar de Shibuya en de Udagawa samenkomen. Vandaar al die hellingen.",
  "Dit is de Meiji-laan. Het perron van de Ginza-metrolijn ligt boven de weg!",
  "Waar nu Shibuya Stream staat, lagen vroeger de perrons van de Toyoko-lijn.",
  "We gaan zo de snelweg op."
 ],
 "nb": [
  "Der er Shibuya-krysset. Siden 1973 har det vært lov å gå på skrå over krysset.",
  "Da den første statuen av Hachiko ble avduket foran stasjonen, var han der selv!",
  "Stasjonen ligger i dalbunnen der elvene Shibuya og Udagawa møtes. Derfor er det så mange bakker her.",
  "Nå er vi i Meiji-gata. T-baneplattformen til Ginza-linjen ligger rett over gata!",
  "Der Shibuya Stream står nå, lå før plattformene til Toyoko-linjen.",
  "Snart kjører vi ut på motorveien."
 ],
 "da": [
  "Der er Shibuya-krydset. Siden 1973 har man kunnet gå skråt over krydset.",
  "Da den første statue af Hachiko blev afsløret foran stationen, var han selv med!",
  "Stationen ligger i dalbunden, hvor floderne Shibuya og Udagawa mødes. Derfor er der så mange bakker.",
  "Her er Meiji-gaden. Metroperronen til Ginza-linjen ligger lige over gaden!",
  "Hvor Shibuya Stream ligger i dag, lå engang perronerne til Toyoko-linjen.",
  "Vi kører snart på motorvejen."
 ],
 "sv": [
  "Där framme är Shibuyakorsningen. Sedan 1973 får man gå diagonalt över den.",
  "När den första statyn av Hachiko avtäcktes framför stationen var han själv på plats!",
  "Stationen ligger i dalen där floderna Shibuya och Udagawa möts. Det är därför det är så backigt här.",
  "Nu är vi på Meijigatan. Tunnelbanans Ginza-linje har sin perrong precis ovanför gatan!",
  "Där Shibuya Stream ligger i dag låg en gång Toyokolinjens perronger.",
  "Snart kör vi ut på motorvägen."
 ],
 "fi": [
  "Edessä on Shibuyan risteys. Sen on saanut ylittää vinottain vuodesta 1973.",
  "Kun Hachikon ensimmäinen patsas paljastettiin aseman edessä, koira oli itse paikalla!",
  "Asema on laaksossa, jossa Shibuya ja Udagawa yhtyvät. Siksi täällä on niin mäkistä.",
  "Nyt olemme Meiji-kadulla. Metron Ginza-linjan laituri on suoraan kadun yläpuolella!",
  "Shibuya Streamin paikalla olivat ennen Toyoko-linjan laiturit.",
  "Kohta ajamme moottoritielle."
 ],
 "et": [
  "Ees on Shibuya kuulus ristmik. Siin saab diagonaalis üle tee minna alates 1973. aastast.",
  "Kas teadsite, et Hachikō oli ise kohal, kui jaama ees avati tema esimene kuju?",
  "Shibuya jaam on oru põhjas, kus kohtuvad Shibuya ja Uda jõgi. Seepärast ongi siin nii palju tõuse.",
  "See on Meiji puiestee. Ginza metrooliini perroon asub otse selle tee kohal.",
  "Seal, kus praegu on Shibuya Stream, oli kunagi Tōyoko liini perroon.",
  "Kohe jõuame linnakiirteele."
 ],
 "lt": [
  "Priešais mus garsioji Šibujos sankryža. Įstrižai ją galima kirsti nuo 1973 metų.",
  "Ar žinojote, kad atidengiant pirmąją Hačiko skulptūrą prie stoties dalyvavo ir pats Hačiko?",
  "Šibujos stotis yra slėnyje, kur susilieja Šibujos ir Udos upės. Todėl čia tiek įkalnių.",
  "Važiuojame Meidži prospektu. Tiesiai virš jo yra Ginzos metro linijos peronas.",
  "Ten, kur dabar stovi „Shibuya Stream“, kadaise buvo Tojoko linijos peronas.",
  "Tuoj įvažiuosime į miesto greitkelį."
 ],
 "ru": [
  "Впереди знаменитый перекрёсток Сибуя. С 1973 года его можно переходить по диагонали.",
  "Знаете, на открытие первого памятника Хатико у станции пришёл и сам Хатико.",
  "Станция Сибуя стоит в низине, где сливаются реки Сибуя и Уда. Отсюда и столько подъёмов.",
  "Мы на проспекте Мэйдзи. Прямо над ним находится платформа линии метро Гиндза.",
  "На месте комплекса «Сибуя Стрим» раньше была платформа линии Тоёко.",
  "Скоро въезд на скоростную трассу."
 ],
 "tr": [
  "İleride ünlü Şibuya Kavşağı var. Burada 1973'ten beri çapraz geçilebiliyor.",
  "İstasyon önündeki ilk Haçiko heykelinin açılışına Haçiko da gelmiş, biliyor muydunuz?",
  "Şibuya İstasyonu, Şibuya ve Uda nehirlerinin birleştiği vadinin dibinde. Bu yüzden burada çok yokuş var.",
  "Meici Caddesi’ndeyiz. Ginza metro hattının peronu tam bu caddenin üzerinde.",
  "Bugünkü Şibuya Stream’in yerinde eskiden Toyoko hattının peronu vardı.",
  "Birazdan şehir içi otoyola gireceğiz."
 ],
 "hu": [
  "Előttünk a híres sibujai kereszteződés. 1973 óta átlósan is át lehet kelni rajta.",
  "Tudták, hogy az állomás előtti első Hacsikó-szobor avatásán maga Hacsikó is ott volt?",
  "A Sibuja állomás a Sibuja és az Uda összefolyásánál, a völgyben van. Ezért van itt annyi emelkedő.",
  "Ez a Meidzsi sugárút. A Ginza metróvonal peronja közvetlenül az út fölött van.",
  "A Shibuya Stream helyén egykor a Tójoko vonal peronja állt.",
  "Mindjárt felhajtunk a gyorsforgalmi útra."
 ],
 "sk": [
  "Pred nami je slávna križovatka v Šibuji. Od roku 1973 sa cez ňu dá prejsť aj šikmo.",
  "Vedeli ste, že pri odhalení prvej sochy Hačika pred stanicou bol aj sám Hačiko?",
  "Stanica Šibuja leží na dne údolia, kde sa spájajú rieky Šibuja a Uda. Preto je tu toľko stúpaní.",
  "Sme na triede Meidži. Priamo nad ňou je nástupište linky metra Ginza.",
  "Tam, kde dnes stojí Shibuya Stream, bolo kedysi nástupište linky Tójóko.",
  "O chvíľu vojdeme na mestskú diaľnicu."
 ],
 "cs": [
  "Před námi je slavná křižovatka v Šibuji. Od roku 1973 se tu dá přecházet i šikmo.",
  "Věděli jste, že u odhalení první sochy Hačika před nádražím byl i sám Hačikó?",
  "Stanice Šibuja leží na dně údolí, kde se stékají řeky Šibuja a Uda. Proto je tu tolik kopců.",
  "Jedeme po třídě Meidži. Přímo nad ní je nástupiště linky metra Ginza.",
  "Tam, kde dnes stojí Shibuya Stream, bývalo nástupiště linky Tójóko.",
  "Za chvíli najedeme na městskou dálnici."
 ],
 "pl": [
  "Przed nami słynne skrzyżowanie w Shibui. Od 1973 roku można tu przechodzić na ukos.",
  "Wiecie, że na odsłonięcie pierwszego pomnika Hachikō przed stacją przyszedł sam Hachikō?",
  "Stacja Shibuya leży na dnie doliny, gdzie łączą się rzeki Shibuya i Uda. Stąd tyle stromych ulic.",
  "Jedziemy aleją Meiji. Tuż nad nią znajduje się peron linii metra Ginza.",
  "W miejscu dzisiejszego kompleksu Shibuya Stream był kiedyś peron linii Tōyoko.",
  "Zaraz wjedziemy na miejską autostradę."
 ],
 "he": [
  "לפנינו הצומת המפורסם של שיבויה. מאז 1973 אפשר לחצות אותו גם באלכסון.",
  "ידעתם שהאצ׳יקו עצמו הגיע לטקס הסרת הלוט מהפסל הראשון שלו מול התחנה?",
  "תחנת שיבויה נמצאת בתחתית העמק, במפגש הנהרות שיבויה ואודה. לכן יש כאן כל כך הרבה עליות.",
  "אנחנו בשדרות מייג׳י. ממש מעל הכביש נמצא הרציף של קו הרכבת התחתית גינזה.",
  "במקום שבו נמצא היום מתחם שיבויה סטרים, היה פעם הרציף של קו טויוקו.",
  "עוד מעט נעלה לכביש המהיר העירוני."
 ],
 "ar": [
  "أمامنا تقاطع شيبويا الشهير. منذ عام 1973، يمكن للمشاة عبوره بشكل قطري أيضاً.",
  "هل تعلمون أن هاتشيكو نفسه حضر حفل إزاحة الستار عن أول تمثال له أمام المحطة؟",
  "تقع محطة شيبويا في قاع الوادي عند ملتقى نهري شيبويا وأودا. لذلك تكثر المنحدرات هنا.",
  "نحن في شارع ميجي. وفوق هذا الشارع مباشرة يقع رصيف خط مترو غينزا.",
  "كان رصيف خط تويوكو قديماً في موقع مجمّع شيبويا ستريم الحالي.",
  "نقترب من مدخل الطريق السريع."
 ]
};

export {lines as shibuyaLines};
