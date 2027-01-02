import {canExit} from './street-walk.js';
// The same gate drives the prompt, the HUD button and the exit command.
export function exitStatus(s,{west=false,transition=false,onFoot=false,blocked=false}={}){
 if(onFoot)return 'walking';
 if(transition||s.hotelExit||s.changeTime!=null||s.anim||!s.car)return 'transition';
 if(s.highway||s.virtualC1)return 'highway';
 if(west)return 'unavailable';
 if(s.autoDrive)return 'auto';
 if(!canExit(s))return 'stop';
 if(blocked)return 'blocked';
 return 'ready';
}
// Short copy in each of the supported locale packs. Control names come
// from the game's existing localized dictionary, not from a second mapping.
const words={
 ja:['この区間では降車できません。','高速道路では降車できません。','乗降演出が終わるまでお待ちください。','安全な場所に少し移動してください。','オートパイロットをOFF','停車する'],
 en:['You cannot get out in this area.','You cannot get out on the expressway.','Wait for the boarding or arrival sequence to finish.','Move the car a little to a safe place.','Turn autopilot OFF','Stop the car'],
 fr:['Impossible de descendre dans cette zone.','Impossible de descendre sur la voie rapide.','Attendez la fin de la séquence de montée ou d’arrivée.','Déplacez un peu la voiture vers un endroit sûr.','Désactivez le pilotage automatique','Arrêtez la voiture'],
 zh:['此区域无法下车。','高速公路上无法下车。','请等待上下车演出结束。','请将车辆稍微移到安全地点。','关闭自动驾驶','停车'],
 tw:['此區域無法下車。','高速公路上無法下車。','請等待上下車演出結束。','請將車輛稍微移至安全地點。','關閉自動駕駛','停車'],
 yue:['呢個區域唔可以落車。','高速公路上唔可以落車。','請等上落車演出完結。','請將車移到安全位置。','關閉自動駕駛','停車'],
 ko:['이 구간에서는 내릴 수 없습니다.','고속도로에서는 내릴 수 없습니다.','승하차 연출이 끝날 때까지 기다리세요.','차를 안전한 곳으로 조금 이동하세요.','오토파일럿 OFF','정차'],
 th:['ไม่สามารถลงรถในบริเวณนี้ได้','ไม่สามารถลงรถบนทางด่วนได้','รอให้ฉากขึ้นหรือลงรถจบก่อน','ขยับรถไปยังจุดที่ปลอดภัย','ปิดระบบขับอัตโนมัติ','หยุดรถ'],
 ms:['Anda tidak boleh keluar di kawasan ini.','Anda tidak boleh keluar di lebuh raya.','Tunggu sehingga adegan naik atau turun selesai.','Gerakkan kereta sedikit ke tempat selamat.','Matikan autopilot','Berhenti'],
 id:['Anda tidak dapat turun di area ini.','Anda tidak dapat turun di jalan tol.','Tunggu hingga adegan naik atau turun selesai.','Geser mobil sedikit ke tempat yang aman.','Matikan autopilot','Berhenti'],
 fil:['Hindi maaaring bumaba sa lugar na ito.','Hindi maaaring bumaba sa expressway.','Hintaying matapos ang pagsakay o pagbaba.','Ilipat nang kaunti ang kotse sa ligtas na lugar.','I-off ang autopilot','Ihinto ang kotse'],
 vi:['Không thể xuống xe tại khu vực này.','Không thể xuống xe trên đường cao tốc.','Chờ cảnh lên hoặc xuống xe kết thúc.','Di chuyển xe một chút đến nơi an toàn.','Tắt lái tự động','Dừng xe'],
 hi:['इस क्षेत्र में उतर नहीं सकते।','एक्सप्रेसवे पर उतर नहीं सकते।','चढ़ने या उतरने का दृश्य पूरा होने दें।','गाड़ी को थोड़ा सुरक्षित जगह ले जाएँ।','ऑटोपायलट बंद करें','गाड़ी रोकें'],
 es:['No puedes bajar en esta zona.','No puedes bajar en la autopista.','Espera a que termine la secuencia de embarque o llegada.','Mueve un poco el coche a un lugar seguro.','Desactiva el piloto automático','Detén el coche'],
 pt:['Não é possível sair do carro nesta zona.','Não é possível sair na via expressa.','Aguarde o fim da sequência de entrada ou chegada.','Mova um pouco o carro para um local seguro.','Desligue o piloto automático','Pare o carro'],
 ptPT:['Não é possível sair do carro nesta zona.','Não é possível sair na autoestrada.','Aguarde o fim da sequência de entrada ou chegada.','Mova um pouco o carro para um local seguro.','Desligue o piloto automático','Pare o carro'],
 de:['Hier kann man nicht aussteigen.','Auf der Schnellstraße kann man nicht aussteigen.','Warte, bis die Ein- oder Ausstiegssequenz endet.','Fahre ein Stück an einen sicheren Ort.','Autopilot ausschalten','Anhalten'],
 it:['Non puoi scendere in quest’area.','Non puoi scendere sulla superstrada.','Attendi la fine della sequenza di salita o arrivo.','Sposta un po’ l’auto in un posto sicuro.','Disattiva il pilota automatico','Ferma l’auto'],
 nl:['Je kunt hier niet uitstappen.','Je kunt niet uitstappen op de snelweg.','Wacht tot de instap- of aankomstscène voorbij is.','Verplaats de auto iets naar een veilige plek.','Zet de autopilot uit','Stop de auto'],
 nb:['Du kan ikke gå ut her.','Du kan ikke gå ut på motorveien.','Vent til påstignings- eller ankomstsekvensen er ferdig.','Flytt bilen litt til et trygt sted.','Slå av autopiloten','Stopp bilen'],
 da:['Du kan ikke stige ud her.','Du kan ikke stige ud på motorvejen.','Vent til indstignings- eller ankomstsekvensen er færdig.','Flyt bilen lidt til et sikkert sted.','Slå autopilot fra','Stands bilen'],
 fi:['Et voi poistua autosta täällä.','Et voi poistua autosta moottoritiellä.','Odota nousu- tai saapumiskohtauksen päättymistä.','Siirrä autoa hieman turvalliseen paikkaan.','Sammuta automaattiohjaus','Pysäytä auto'],
 sv:['Du kan inte kliva ur här.','Du kan inte kliva ur på motorvägen.','Vänta tills påstignings- eller ankomstsekvensen är klar.','Flytta bilen lite till en säker plats.','Stäng av autopiloten','Stanna bilen'],
 et:['Siin ei saa autost väljuda.','Kiirteel ei saa autost väljuda.','Oota sisenemis- või saabumisstseeni lõpuni.','Liiguta autot veidi ohutusse kohta.','Lülita autopiloot välja','Peata auto'],
 lt:['Čia negalima išlipti.','Greitkelyje negalima išlipti.','Palaukite, kol pasibaigs įlipimo ar atvykimo scena.','Šiek tiek perkelkite automobilį į saugią vietą.','Išjunkite autopilotą','Sustabdykite automobilį'],
 ru:['Здесь нельзя выйти из машины.','На скоростной дороге нельзя выходить из машины.','Дождитесь окончания сцены посадки или прибытия.','Переместите машину немного в безопасное место.','Выключите автопилот','Остановитесь'],
 tr:['Bu bölgede araçtan inemezsiniz.','Otoyolda araçtan inemezsiniz.','Biniş veya varış sekansının bitmesini bekleyin.','Aracı güvenli bir yere biraz kaydırın.','Otomatik pilotu kapatın','Aracı durdurun'],
 hu:['Itt nem lehet kiszállni.','Az autópályán nem lehet kiszállni.','Várd meg a beszállási vagy érkezési jelenet végét.','Vidd az autót egy kicsit biztonságosabb helyre.','Kapcsold ki az autopilotot','Állítsd meg az autót'],
 sk:['Tu sa nedá vystúpiť.','Na diaľnici sa nedá vystúpiť.','Počkajte na koniec nastupovania alebo príchodu.','Posuňte auto na bezpečné miesto.','Vypnite autopilota','Zastavte auto'],
 cs:['Zde nelze vystoupit.','Na dálnici nelze vystoupit.','Počkejte na konec nástupu nebo příjezdu.','Posuňte auto na bezpečné místo.','Vypněte autopilota','Zastavte auto'],
 pl:['Tutaj nie można wysiąść.','Na drodze ekspresowej nie można wysiąść.','Poczekaj na koniec sceny wsiadania lub przyjazdu.','Przesuń samochód w bezpieczne miejsce.','Wyłącz autopilota','Zatrzymaj samochód'],
 he:['לא ניתן לצאת מהרכב באזור זה.','לא ניתן לצאת מהרכב בכביש המהיר.','המתינו לסיום סצנת הכניסה או ההגעה.','הזיזו מעט את הרכב למקום בטוח.','כבו את הטייס האוטומטי','עצרו את הרכב'],
 ar:['لا يمكنك النزول في هذه المنطقة.','لا يمكنك النزول على الطريق السريع.','انتظر انتهاء مشهد الركوب أو الوصول.','حرّك السيارة قليلاً إلى مكان آمن.','أوقف القيادة الآلية','أوقف السيارة']
};
export function exitCopy(locale,status,resume,exit,{inMenu=true,keyboard=true}={}){
 const [unavailable,highway,transition,blocked,manual,stop]=words[locale]||words.en;
 if(status==='walking')return '';
 if(status==='unavailable')return unavailable;
 if(status==='highway')return highway;
 if(status==='transition')return transition;
 if(status==='blocked')return inMenu?resume+' → '+blocked:blocked;
 const button=exit+(keyboard?' (E)':'');
 const steps=status==='auto'?[manual,stop,button]:status==='stop'?[stop,button]:[button];
 if(inMenu){
  if(status==='auto')steps.splice(1,0,resume);
  else steps.unshift(resume);
 }
 return steps.join(' → ');
}
