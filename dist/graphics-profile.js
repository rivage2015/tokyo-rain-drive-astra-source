// Two explicit presets; renderer's existing internal levels are preserved.
export const profiles={medium:{level:2,floor:.60},high:{level:3,floor:.52}};
export function mobileDevice(nav,query){
 const ua=nav?.userAgent||'';
 return nav?.userAgentData?.mobile===true||/Android|iPhone|iPad|iPod|Mobile|IEMobile/i.test(ua)
   ||(/Macintosh|MacIntel/i.test(ua+' '+(nav?.platform||''))&&(nav?.maxTouchPoints||0)>1)
   ||((nav?.maxTouchPoints||0)>0&&!!query?.('(pointer: coarse)').matches&&!query?.('(any-pointer: fine)').matches);
}
export function selectProfile(request,saved,mobile,webgl=true){
 if(/^(high|ultra)$/i.test(request||''))return 'high';
 if(/^(medium|standard|low)$/i.test(request||''))return 'medium';
 if(saved==='high'||saved==='medium')return saved;
 return mobile||!webgl?'medium':'high';
}
export function profileLabels(locale,standard,high){
 const medium={ja:'中画質（モバイル推奨）',en:'Medium (Mobile recommended)',zh:'中画质（推荐移动端）',tw:'中畫質（推薦行動裝置）',yue:'中畫質（推薦手機）',ko:'중간 화질 (모바일 권장)',fr:'Moyenne (mobile conseillé)',de:'Mittel (Mobil empfohlen)',es:'Media (móvil recomendado)',it:'Media (mobile consigliato)',pt:'Média (recomendada para celular)',ptPT:'Média (recomendada para telemóvel)',nl:'Gemiddeld (mobiel aanbevolen)'};
 const desktop={ja:'高画質（PC推奨）',en:'High (PC recommended)',zh:'高画质（推荐电脑）',tw:'高畫質（推薦電腦）',yue:'高畫質（推薦電腦）',ko:'고화질 (PC 권장)',fr:'Élevée (PC conseillé)',de:'Hoch (PC empfohlen)',es:'Alta (PC recomendado)',it:'Alta (PC consigliato)',pt:'Alta (PC recomendado)',ptPT:'Alta (PC recomendado)',nl:'Hoog (pc aanbevolen)'};
 return [medium[locale]||standard+' (Mobile)',desktop[locale]||high+' (PC)'];
}
