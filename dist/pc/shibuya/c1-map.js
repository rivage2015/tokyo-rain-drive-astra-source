// One alignment feeds both maps, the vehicles, signs and the road mesh.
import {at,loopAt,tourRoad,shibaTour,branchStart,branchEnd,GINZA_START,GINZA_END,SHIBA_START,SHIBA_END,sections,entryLength,loopLength} from './c1-path.js?v=ramp78';
const end=entryLength+loopLength;
const plan=Array.from({length:end/20+1},(_,i)=>({...loopAt(i*20),d:i*20}));
const marks=sections.slice(0,-1).map(p=>({...loopAt(p.d),...p}));
const shiba={
  off:{d:SHIBA_START,name:'芝公園出口',en:'Shibakoen Exit'},
  street:{d:SHIBA_END,name:'桜田通り',en:'Sakurada-dori'},number:'19'
}
const ginza={
  off:{d:GINZA_START,name:'銀座出口',en:'Ginza Exit'},
  street:{d:GINZA_END,name:'晴海通り',en:'Harumi-dori'},number:'15'
}
let tourPlan,markSet,markEnd,through;
const recent=new WeakMap();
const font='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
export function nextSection(h){
  const {off,street}=shibaTour?shiba:ginza;
  const d=h.d<entryLength?h.d:entryLength+(h.d-entryLength)%loopLength;
  let i=1;
  while(i<sections.length-1&&sections[i].d<=d)i++;
  if(tourRoad&&d>=branchStart)return {current:off,next:street,left:Math.max(0,branchEnd-d),d}
  if(tourRoad&&sections[i].d>=branchStart)return {current:sections[i-1],next:off,left:branchStart-d,d}
  return {current:sections[i-1],next:sections[i],left:sections[i].d-d,d};
}
export function expressMap(canvas,h,large=false){
  const {off,number}=shibaTour?shiba:ginza,exitName=off.name+' '+number;
  const g=canvas.getContext('2d'),size=large?400:220;
  const d=h?.d||0,side=h?.side||0,endKey=tourRoad?branchEnd:0;
  const last=recent.get(canvas);
  if(!large&&h&&last?.h===h&&last.d===d&&last.side===side&&last.lap===h.lap&&
     last.endKey===endKey&&last.width===canvas.width&&last.height===canvas.height)return;
  if(large||!h)recent.delete(canvas);
  else recent.set(canvas,{h,d,side,lap:h.lap,endKey,width:canvas.width,height:canvas.height});
  const p=at(d,side),data=nextSection({d});
  g.save();g.setTransform(canvas.width/size,0,0,canvas.height/size,0,0);
  const bg=g.createLinearGradient(0,0,size,size);
  bg.addColorStop(0,'#14253d');bg.addColorStop(1,'#081122');
  g.fillStyle=bg;g.fillRect(0,0,size,size);
  const mx=large?3300:p.x,mz=large?-1440:p.z;
  const scale=large?.043:.17,C=size*.5,cy=large?207:C;
  const X=x=>C+(x-mx)*scale,Y=z=>cy+(z-mz)*scale;
  function box(x,y,w,h,r,color){
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
  }
  function text(t,x,y,sz,color,align='center',weight=700){
    g.font=weight+' '+sz+'px '+font;g.textAlign=align;g.textBaseline='middle';
    g.fillStyle=color;g.fillText(t,x,y);
  }
  function line(arr,width,c){
    g.lineWidth=width;g.strokeStyle=c;g.beginPath();
    for(const [x,z] of arr)g.lineTo(X(x),Y(z));
    g.stroke()
  }
  g.lineJoin='round';g.lineCap='round';
  const step=large?500:200;
  g.beginPath();
  for(let x=0;x<=9500;x+=step){g.moveTo(X(x),0);g.lineTo(X(x),size)}
  for(let z=-6000;z<=2700;z+=step){g.moveTo(0,Y(z));g.lineTo(size,Y(z))}
  g.lineWidth=.65;g.strokeStyle='#93c6ff19';g.stroke();
  // Geographical hints for orientation, no routing on the background layer.
  g.fillStyle='#143735';g.beginPath();g.ellipse(X(5210),Y(-2350),scale*886,scale*759,-.55,0,2*Math.PI);g.fill();
  g.fillStyle='#163645';g.beginPath();
  for(const q of [[6300,1600],[6980,145],[7750,-1110],[8670,-690],[9400,2700],[6500,2700]])g.lineTo(X(q[0]),Y(q[1]));
  g.fill();
  line([[9020,-4500],[8300,-3070],[8300,-2000],[7570,-1285],[7220,-410],[6890,460]],large?6:19,'#1b4255');
  if(large)text('皇居',X(5210),Y(-2350),13,'#85b9ae');
  if(tourRoad&&large&&tourPlan?.at(-1).d!==branchEnd)tourPlan=Array.from({length:branchEnd/20+1},(_,i)=>({...at(i*20),d:i*20}))
  if(markEnd!==endKey){
    markEnd=endKey;
    markSet=tourRoad?marks.filter(q=>q.d<branchStart).concat([{...at(branchEnd),...off}]):marks;
    through=tourRoad?plan.filter(q=>q.d>=branchStart).map(q=>[q.x,q.z]):[];
  }
  const showMarks=markSet;
  const dots=large?(tourRoad?tourPlan:plan):Array.from({length:164},(_,i)=>({...at(Math.max(0,d-1050+13*i)),d:d-1050+13*i}));
  function road(width,color,sel){
    g.lineWidth=width;g.strokeStyle=color;g.beginPath();
    let start=true;
    for(const q of dots){
      if((tourRoad&&q.d>branchEnd)||!sel(q)){start=true;continue}
      if(start)g.moveTo(X(q.x),Y(q.z));else g.lineTo(X(q.x),Y(q.z));start=false;
    }
    g.stroke()
  }
  if(tourRoad&&(large||d>branchStart-1040))line(through,large?4:6,'#426676')
  road(large?11:15,'#030c19',()=>true);
  road(large?7:11,'#389ba5',()=>true);
  road(large?4:6,'#9effed',q=>!q.tunnel);
  road(large?4.5:4,'#ffdc78',q=>large?q.d<=data.d:q.d>d);
  if(large){
    for(const q of showMarks){
      g.beginPath();g.arc(X(q.x),Y(q.z),q.name.includes('JCT')?4.2:2.8,0,Math.PI*2);
      g.fillStyle=q.d<=data.d?'#ffde86':'#b6fff6';g.fill();
      g.strokeStyle='#0b1c2a';g.lineWidth=1.6;g.stroke();
    }
    const labels=[
      [0,'渋谷入口',62,309],[3510,'六本木',119,224],[4500,'谷町',142,283],
      [6710,'三宅坂',154,160],[8950,'竹橋',249,80],[11240,'江戸橋',349,114],
      [12950,'銀座',362,226],[15400,'浜崎橋',306,333],[16600,'芝公園',194,333]
    ];
    for(const [where,t,x,y] of labels){
      if(tourRoad&&where>branchEnd)continue
      const a=at(tourRoad&&where===(shibaTour?16600:12950)?branchEnd:where);
      const width=16+t.length*14;
      g.strokeStyle='#a1cfdeac';g.lineWidth=1;g.beginPath();g.moveTo(X(a.x),Y(a.z));g.lineTo(x,y);g.stroke();
      box(x-width/2,y-11,width,22,5,'#0b1829');
      text(t,x,y+.2,14,where===0?'#ffdf86':'#e0f9ff');
    }
    if(shibaTour){
      // Landmark pins are independent of road stations and never route via them.
      for(const [name,x,z,u,v] of [['日本武道館',4649,-3745,171,108],['東京タワー',4247,113,148,309]]){
        g.strokeStyle='#ffdb86';g.lineWidth=1;g.beginPath();g.moveTo(u,v);g.lineTo(X(x),Y(z));g.stroke();
        g.fillStyle='#ffdb86';g.beginPath();g.arc(X(x),Y(z),3.6,0,2*Math.PI);g.fill();
        box(u-40,v-11,80,22,5,'#221e23');text(name,u,v+.2,13,'#ffdb86')
      }
    }
    for(const d0 of [2460,6170,10140,12100,14600,17300]){
      if(tourRoad&&d0>branchEnd)continue;const q=at(d0);g.save();g.translate(X(q.x),Y(q.z));g.rotate(q.a);
      g.beginPath();g.moveTo(-4,3);g.lineTo(0,-4);g.lineTo(4,3);g.lineWidth=2.8;g.strokeStyle='#102635';g.stroke();g.restore()
    }
    box(16,15,43,31,9,'#8ef6e2');text('C1',37.5,31,20,'#09232d');
    text('都心環状線  外回り',71,31,18,'#ecfaff','left',800);
    text(tourRoad?exitName:'1周 14.8 km',381,31,15,'#b0d9e0','right');
    if(h){
      text(tourRoad?'渋谷入口 ～ '+off.name:h.lap?h.lap+' 周目':'3号渋谷線',18,375,17,'#ffdf87','left');
      text('走行距離　'+(d/1000).toFixed(2)+' km',382,375,16,'#effbff','right');
    }else{
      text('3号渋谷線  4.5 km',19,375,15,'#ffdd85','left');
      text(tourRoad?off.name+'へ':'谷町JCTから周回',381,375,15,'#a8f2e9','right');
    }
  }else{
    for(const q of showMarks){
      const x=X(q.x),y=Y(q.z);if(x<0||x>size||y<42||y>190||Math.hypot(x-C,y-C)<42)continue;
      g.beginPath();g.arc(x,y,3,0,Math.PI*2);g.fillStyle='#fff';g.fill();
      const tx=Math.min(size-42,Math.max(x,42));box(tx-41,y-29,82,21,6,'#071326ec');
      text(q.name,tx,y-18,13,'#d5f5ff')
    }
    box(9,9,100,28,7,'#061727ed');text(tourRoad&&h.lap?(d>branchStart-960?exitName:'C1 外回り'):h.lap?'C1　'+h.lap+' 周目':'3号 渋谷線',59,24,15,'#bcfff4');
    box(187,8,24,24,12,'#071325df');text('N',199,21,13,'#ffffff');
    const kmX=tourRoad?9:106;box(kmX,184,105,27,7,'#061728e8');text(tourRoad&&d>branchStart-960?'残り '+Math.max(0,Math.round(branchEnd-d))+' m':(d/1000).toFixed(2)+' km',kmX+52,199,16,'#ffdf83');
  }
  g.translate(X(p.x),Y(p.z));g.rotate(p.a);g.shadowColor='#5fffee';g.shadowBlur=11;
  g.beginPath();g.moveTo(0,-13);g.lineTo(-9,10);g.lineTo(0,6);g.lineTo(9,10);g.closePath();
  g.strokeStyle='#020e22';g.lineWidth=4;g.stroke();g.fillStyle='#fff';g.fill();g.restore();
}
