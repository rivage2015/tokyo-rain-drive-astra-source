// Map selection in the contest is a pin/label preview, not navigation.
// West and Virtual C1 use a read-only route canvas.
const words={
 ja:['走行ルートを確認する','地図で場所を確認する','地図で行き先は変更できません。','別コースへは'],
 en:['View driving route','Explore places on the map','The map does not change your destination.','For another course:'],
 fr:['Consulter le parcours','Repérer des lieux sur la carte','La carte ne change pas la destination.','Autre parcours :'],
 zh:['查看行驶路线','在地图上查看地点','地图不会更改目的地。','切换路线：'],
 tw:['查看行駛路線','在地圖上查看地點','地圖不會更改目的地。','切換路線：'],
 yue:['查看行駛路線','喺地圖睇地點','地圖唔會更改目的地。','轉路線：'],
 ko:['주행 경로 확인','지도에서 장소 확인','지도에서 목적지는 바뀌지 않습니다.','다른 코스:'],
 th:['ดูเส้นทางการขับรถ','ดูสถานที่บนแผนที่','แผนที่ไม่เปลี่ยนจุดหมายปลายทาง','เปลี่ยนเส้นทาง:'],
 ms:['Lihat laluan pemanduan','Lihat tempat pada peta','Peta tidak mengubah destinasi.','Laluan lain:'],
 id:['Lihat rute berkendara','Lihat lokasi pada peta','Peta tidak mengubah tujuan.','Rute lain:'],
 fil:['Tingnan ang ruta','Tingnan ang mga lugar sa mapa','Hindi binabago ng mapa ang destinasyon.','Ibang ruta:'],
 vi:['Xem lộ trình lái xe','Xem địa điểm trên bản đồ','Bản đồ không thay đổi điểm đến.','Lộ trình khác:'],
 hi:['ड्राइविंग मार्ग देखें','मानचित्र पर स्थान देखें','मानचित्र गंतव्य नहीं बदलता।','दूसरा मार्ग:'],
 es:['Ver ruta de conducción','Consultar lugares en el mapa','El mapa no cambia el destino.','Otro recorrido:'],
 pt:['Ver rota de condução','Consultar locais no mapa','O mapa não altera o destino.','Outro percurso:'],
 ptPT:['Ver percurso de condução','Consultar locais no mapa','O mapa não altera o destino.','Outro percurso:'],
 de:['Fahrstrecke ansehen','Orte auf der Karte ansehen','Die Karte ändert das Ziel nicht.','Andere Strecke:'],
 it:['Visualizza il percorso','Consulta i luoghi sulla mappa','La mappa non cambia la destinazione.','Altro percorso:'],
 nl:['Bekijk de rijroute','Bekijk plaatsen op de kaart','De kaart wijzigt de bestemming niet.','Andere route:'],
 nb:['Se kjøreruten','Se steder på kartet','Kartet endrer ikke reisemålet.','Annen rute:'],
 da:['Se kørselsruten','Se steder på kortet','Kortet ændrer ikke destinationen.','Anden rute:'],
 fi:['Katso ajoreitti','Katso paikkoja kartalla','Kartta ei muuta määränpäätä.','Toinen reitti:'],
 sv:['Visa körsträckan','Visa platser på kartan','Kartan ändrar inte destinationen.','Annan rutt:'],
 et:['Vaata sõidumarsruuti','Vaata kohti kaardil','Kaart ei muuda sihtkohta.','Teine marsruut:'],
 lt:['Žiūrėti važiavimo maršrutą','Peržiūrėti vietas žemėlapyje','Žemėlapis nekeičia kelionės tikslo.','Kitas maršrutas:'],
 ru:['Посмотреть маршрут','Посмотреть места на карте','Карта не меняет пункт назначения.','Другой маршрут:'],
 tr:['Sürüş rotasını görüntüle','Haritada yerleri incele','Harita varış noktasını değiştirmez.','Başka rota:'],
 hu:['Útvonal megtekintése','Helyek megtekintése a térképen','A térkép nem módosítja az úti célt.','Másik útvonal:'],
 sk:['Zobraziť trasu jazdy','Zobraziť miesta na mape','Mapa nemení cieľ cesty.','Iná trasa:'],
 cs:['Zobrazit trasu jízdy','Prohlédnout místa na mapě','Mapa nemění cíl cesty.','Jiná trasa:'],
 pl:['Zobacz trasę przejazdu','Zobacz miejsca na mapie','Mapa nie zmienia celu podróży.','Inna trasa:'],
 he:['הצגת מסלול הנסיעה','הצגת מקומות במפה','המפה לא משנה את היעד.','מסלול אחר:'],
 ar:['عرض مسار القيادة','استعراض الأماكن على الخريطة','الخريطة لا تغيّر الوجهة.','مسار آخر:']
};
export function atlasCopy(locale,readOnly,menu,returnTitle){
 const [route,places,note,other]=words[locale]||words.en;
 return {title:readOnly?route:places,note,other:locale==='ja'?other+' '+menu+' → '+returnTitle:other+' '+menu+' → '+returnTitle};
}
