// Scene coordinates in metres. Keep a landmark's actual position separate
// from its street access so a tap never steers towards the building itself.
// The last pair gives preferred caption positions on the north-up city map.
const list=[
 ['109','SHIBUYA106','106','道玄坂と文化村通りの角','bag','rose',42,4,73,9,.413,.456],
 ['miyashita','宮下公園','宮下公園','明治通り沿いの屋上公園','tree','mint',303,-243,332,-245,.78,.346],
 ['hachi','忠犬ハチ公像','ハチ公像','渋谷駅前の待ち合わせ場所','dog','honey',193,60,182.25,56.25,.794,.536],
 ['cross','スクランブル交差点','スクランブル','ハチ公口前の五差路','cross','sky',181,12,181,12,.694,.463],
 ['sky','渋谷スカイ','渋谷スカイ','スクランブルスクエアの展望台','tower','sky',340,138,354.75,170.25,.79,.625],
 ['parco','渋谷PARKO','PARKO','公園通りとオルガン坂の角','bag','rose',26,-265,36.75,-236.25,.425,.31],
 ['hikarie','渋谷ヒカリエ','ヒカリエ','渋谷駅東口の高層ビル','tower','sky',459,65,467.25,93.75,.862,.452],
 ['tower','タワーレコード渋谷店','タワレコ','神南の音楽スポット','music','honey',227,-260,216.75,-260.25,.646,.265],
 ['stream','渋谷ストリーム','ストリーム','渋谷川沿いの複合施設','wave','sky',397,256,380.25,272.25,.759,.728],
 ['bunka','Bunkamura','Bunkamura','文化村通りの先の文化施設','music','lilac',-311,-132,-320.25,-146.25,.208,.363],
 ['nabeshima','鍋島松濤公園','鍋島松濤公園','池と水車のある公園','tree','mint',-660,-13,-638.25,-27.75,.17,.445],
 ['konno','金王八幡宮','金王八幡宮','渋谷駅の東にある神社','shrine','coral',701,224,684,251,.857,.688],
 ['shoto','松濤美術館','松濤美術館','松濤の住宅街の美術館','art','lilac',-608,101,-624.75,111.75,.16,.563],
 ['yoyogi','代々木第一体育館','代々木第一体育館','吊り屋根が目印の競技場','arena','sky',182,-847,212.25,-783.75,.723,.107],
 ['nhk','NHKホール','NHKホール','代々木公園に面した音楽ホール','music','lilac',-145,-781,-206.25,-776.25,.276,.121],
 ['sakura','渋谷サクラステージ','サクラステージ','桜丘町の高層ビル群','flower','rose',302,274,282.75,306.75,.703,.79],
 ['cerulean','セルリアンタワー','セルリアン','国道246号沿いの高層ホテル','tower','sky',80,358,71.25,327.75,.415,.708],
 ['cosmo','コスモプラネタリウム渋谷','プラネタリウム','さくら坂近くの星空シアター','star','lilac',132,459,98.25,450.75,.414,.825],
 ['plants','ふれあい植物センター','植物センター','渋谷川の近くの植物園','leaf','mint',840,696,831.75,702.75,.838,.905],
 ['east','Spotify O-EAST','O-EAST','道玄坂のライブハウス','music','honey',-255,107,-260.25,119.25,.331,.59]
];
const colors={rose:'#ff96bd',mint:'#86f0bd',honey:'#ffda80',sky:'#8cdaff',lilac:'#cfb4ff',coral:'#ffac8e'};
export const sights=list.map(([id,name,short,hint,icon,tint,x,z,rx,rz,lx,lz])=>({
 id,name,short,hint,icon,color:colors[tint],x,z,lx,lz,
 target:{x:rx,z:rz,label:name,spot:id}
}));
// The same original line icons are used on the map and in the directory.
export const symbols={
 bag:'M5 8H19L20 21H4ZM9 10V6A3 3 0 0 1 15 6V10',
 tree:'M12 15V22M8 21H16M12 18L8 14M12 16L15 13M7 17C1 17 1 9 6 9C6 1 18 1 18 9C23 9 23 17 17 17',
 dog:'M4 11L3 3L10 7H14L21 3L20 11Q23 19 12 21Q1 19 4 11ZM8 12V13M16 12V13M11 16H13L12 17Z',
 cross:'M4 4L20 20M20 4L4 20M9 3L12 6L15 3M3 9L6 12L3 15M21 9L18 12L21 15M9 21L12 18L15 21',
 tower:'M3 21H21M6 21V6L16 3V20M16 10H20V21M10 9H12M10 13H12M10 17H12',
 music:'M9 17V6L20 3V15M9 10L20 7M9 17A3.1 2.5 0 1 1 3 17A3.1 2.5 0 1 1 9 17M20 15A3 2.5 0 1 1 14 15A3 2.5 0 1 1 20 15',
 wave:'M3 14Q7 11 12 14T21 14M3 19Q7 16 12 19T21 19M8 10V4H16V10',
 shrine:'M2 4Q12 7 22 4M4 10H20M7 6L6 21M17 6L18 21M12 6V10M4 21H8M16 21H20',
 art:'M3 5H21V20H3ZM3 17L9 11L14 16L17 13L21 17M16 9A1.3 1.3 0 1 1 13.4 9A1.3 1.3 0 1 1 16 9',
 arena:'M2 18Q10 14 13 3Q14 12 22 18H2ZM8 18L13 9L17 18',
 flower:'M12 6C15 0 24 6 17 11C25 11 21 22 14 17C16 24 6 24 8 17C1 21 0 10 7 11C0 6 9 0 12 6ZM14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
 star:'M12 2L14.9 8.5L22 9.3L16.7 14.3L18.2 21L12 17.5L5.8 21L7.3 14.3L2 9.3L9.1 8.5Z',
 leaf:'M6 18C-1 5 13 7 20 3Q21 22 6 18ZM3 21L15 10'
};
