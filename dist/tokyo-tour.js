import {spots} from './tokyo-spots.js';
// The introductory tour must never inherit a different stop when a shop
// is removed from the map. Reserve the two carriageway-specific positions.
const nightStops=[
 ['銀座四丁目',6020.9,-1282.1],['GINZA 0'],
 // Come back up Chuo-dori to the other side of the crossing for the left turn.
 ['銀座四丁目',6015.4,-1287],['東京国際フォーラム'],
 ['東京駅・丸の内'],['日本橋'],['四越 日本橋本店'],['雨夜坂銀行'],
 ['日本橋 四井タワー'],['雨織 庭'],['雨の夜のカフェ',7003.4,-3305.1]
].map(([name,x,z])=>{
 if(x!==undefined)return {name,x,z};
 const point=spots.find(p=>p[0]===name);
 return {name,x:point?.[1],z:point?.[2]}
});
export const courses=[
 {title:'東京夜景めぐり',subtitle:'銀座 夜光の時計塔・GINZA 0・四越 銀座店・東京駅・日本橋・雨の夜のカフェ',minutes:9,
  origin:[6045,-1260,-.84],panorama:true,ids:nightStops},
 {title:"渋谷発・首都高の夜",minutes:21,highway:true,ids:[{name:"東京タワー",x:4316.8,z:121.4}]},
 {title:"東京タワーと芝公園",tower:true,ids:[6,1,8,9,5,"hotel"]},
];
