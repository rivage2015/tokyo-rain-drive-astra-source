// North is always up. PLATEAU coordinates are metres, +x east and +z south.
import { buildings, roads } from './geo.js';
import {sights,symbols} from './sights.js';

const INK='#071124', ICE='#7cefff', GOLD='#ffcb57';
const TAU=2*Math.PI, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const styles='"Hiragino Sans","Noto Sans CJK JP","Yu Gothic",Meiryo,sans-serif';
const west=-1024,north=-1024,mpp=1.2,worldWidth=2048,worldHeight=2048;
const edge=930;
const memories=new WeakMap(), frames=new WeakMap();
let paper;
function ring(c,ps) {
  if(!ps?.length)return;
  c.moveTo(...ps[0]);for(let j=1;j<ps.length;j++)c.lineTo(...ps[j]);
  c.closePath();
}
function bake() {
  // Cache the whole city once. Moving the mini-map only samples one crop.
  const page=document.createElement('canvas');
  page.width=Math.ceil(worldWidth*mpp);page.height=Math.ceil(worldHeight*mpp);
  const c=page.getContext('2d',{alpha:false});
  c.scale(mpp,mpp);c.translate(-west,-north);
  c.fillStyle='#374c60';c.fillRect(west,north,worldWidth,worldHeight);
  c.lineJoin='round';
  for(const r of roads)if(r.type!=='road'){
    c.beginPath();ring(c,r.p);for(const h of r.holes||[])ring(c,h);
    c.fillStyle=r.type==='walk'?'#536d81':'#425c72';c.fill('evenodd');
  }
  for(const b of buildings){
    c.beginPath();ring(c,b.p);
    const shop=b.key==='109',station=b.n==='渋谷駅'||b.n==='神泉駅';
    c.fillStyle=shop?'#af356a':station?'#237378':b.h>56?'#273858':b.h>22?'#192941':'#102039';
    c.fill();c.lineWidth=shop?1.6:.65;c.strokeStyle=shop?'#ff88af':station?'#5fbba7':'#122337';c.stroke();
  }
  // Road polygons may contain city blocks as holes.
  for(const r of roads)if(r.type==='road'){
    c.beginPath();ring(c,r.p);for(const h of r.holes||[])ring(c,h);
    c.fillStyle='#8aa1b5';c.fill('evenodd');
    c.strokeStyle='#a6bbcc';c.lineWidth=.8;c.stroke();
  }
  c.beginPath();c.rect(west,north,worldWidth,worldHeight);c.rect(-edge,-edge,edge*2,edge*2);
  c.fillStyle='#06101db8';c.fill('evenodd');
  c.setLineDash([5,5]);c.lineWidth=1.6;c.strokeStyle='#abc6d89c';c.strokeRect(-edge,-edge,edge*2,edge*2);
  return page;
}
function box(c,x,y,w,h,r,fill,stroke,lw=1) {
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
function dot(c,x,y,r,fill,stroke,lw=1.7) {
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
  if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
// Small, fixed set of place names. Keep expensive glyph outlines off the hot path.
const glyphs=new Map();
function label(c,t,x,y,size,color,sans=styles,halo=true){
  const key=t+'|'+color+'|'+sans+'|'+halo;
  let bitmap=glyphs.get(key);
  if(!bitmap){
    bitmap=document.createElement('canvas');
    const ink=bitmap.getContext('2d');
    ink.font='800 40px '+sans;
    bitmap.width=Math.ceil(ink.measureText(t).width+24);bitmap.height=68;
    ink.font='800 40px '+sans;ink.textAlign='center';ink.textBaseline='middle';ink.lineJoin='round';
    const mid=bitmap.width*.5;
    if(halo){ink.strokeStyle='#061024';ink.lineWidth=12;ink.strokeText(t,mid,34);}
    ink.fillStyle=color;ink.fillText(t,mid,34);glyphs.set(key,bitmap);
  }
  const w=bitmap.width*size/40,h=bitmap.height*size/40;
  c.drawImage(bitmap,x-w/2,y-h/2,w,h);
}
// Each destination has an exact anchor and a separately laid-out caption.
// Protect the approaching junction, route, player and map controls.
const featured=['109','miyashita','hachi','parco','nhk','yoyogi','nabeshima','konno','cosmo','plants','hikarie','bunka','sakura','shoto','tower','east','stream'];
const overview=featured.map(id=>sights.find(p=>p.id===id));
const icons=new Map();
function markSights(c,S,project,busy,large,hits,goal,p){
  const picks=[],f=large?clamp(S*.036,12.5,15):clamp(S*.057,11,14);
  let choices=large?overview:sights.filter(l=>Math.hypot(l.x-p.x,l.z-p.z)<390)
    .sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
  const focus=sights.find(a=>a.id===goal?.spot);
  if(focus)choices=[focus,...choices.filter(a=>a!==focus)];
  const limit=large?(S<358?9:S<421?11:13):(S<213?2:3);
  c.font='800 40px '+styles;
  for(const a of choices){
    if(picks.length>=limit)break;
    const [u,v]=project(a.x,a.z),selected=a===focus;
    if(u<3||v<3||u>S-3||v>S-3)continue;
    const size=f*(a.id==='109'?1.12:1),title=a.short;
    const h=Math.round(size*1.7),w=Math.ceil(c.measureText(title).width*size/40+h+8);
    const color=selected?'#ffe783':a.color;
    const positions=large?[[S*a.lx,S*a.lz]]:[];
    const side=u>S/2?-1:1,above=v>S/2?1:-1;
    // On small maps, prefer placing the label away from the centre.
    for(const dy of [0,1,-1,1.64,-1.64,2.32,-2.32]){
      if(dy)positions.push([u,v+dy*h*above]);
      for(const dir of [side,-side])positions.push([u+dir*(w*.5+6),v+dy*h*above]);
    }
    let pick;
    for(const [x,y] of positions){
      const cx=clamp(x,w/2+5,S-w/2-5),cy=clamp(y,h/2+6,S-h/2-6);
      const x0=cx-w/2,y0=cy-h/2,x1=cx+w/2,y1=cy+h/2;
      const tx=clamp(u,x0+2,x1-2),ty=clamp(v,y0+2,y1-2);
      if(Math.hypot(tx-u,ty-v)>(large?S*.14:S*.23))continue;
      if(busy.some(b=>x0<b[2]+2&&x1>b[0]-2&&y0<b[3]+2&&y1>b[1]-2))continue;
      pick={cx,cy,tx,ty,u,v,w,h,size,title,color,a,x0,y0,selected};
      busy.push([x0-1,y0-1,x1+1,y1+1]);
      break;
    }
    if(!pick)continue;
    picks.push(pick);
    hits.push({cx:pick.cx/S,cy:pick.cy/S,rx:(w/2+1)/S,ry:(h/2+1)/S,target:a.target,sight:true});
  }
  for(const {tx,ty,u,v,color,a} of picks){
    if(Math.hypot(u-tx,v-ty)<3)continue;
    c.beginPath();c.moveTo(u,v);c.lineTo(tx,ty);
    c.strokeStyle=INK;c.lineWidth=3.1;c.stroke();c.strokeStyle=color;c.lineWidth=1.25;c.stroke();
    dot(c,u,v,2.6,color,INK,1.15);
    hits.push({cx:u/S,cy:v/S,rx:4/S,ry:4/S,target:a.target});
  }
  for(const {cx,cy,w,h,size,title,color,a,x0,y0,selected} of picks){
    const bg=selected?'#4c3719':a.id==='109'?'#842046':'#081426f7';
    box(c,x0,y0,w,h,6,bg,INK,3);
    box(c,x0,y0,w,h,6,bg,color,selected?1.75:1);
    const k=(h-4)/24;
    if(!icons.has(a.icon))icons.set(a.icon,new Path2D(symbols[a.icon]));
    c.save();c.translate(x0+3,y0+2);c.scale(k,k);
    c.strokeStyle=color;c.lineWidth=2.25;c.stroke(icons.get(a.icon));c.restore();
    label(c,title,cx+h/2-1,cy,size,'#ffffff',styles,false);
  }
}
// The point is the actual footprint or road location. Labels can move around the point to avoid the cursor.
const labels=[
  ['道玄坂',-75,76,'dogen'],['文化村通り',-48,-61,'bunka'],
  ['渋谷駅',273,136,'train'],['さくら坂',194,388,'slope'],
  ['坂上',172,469,'top'],['スクランブル',181,11,'cross'],['神泉駅',-446,259,'train'],
  ['センター街',48,-72],
  ['松濤',-523,-153,'area'],
  ['神宮前',600,-785,'area'],['鉢山町',-31,744,'area'],['富ヶ谷',-917,-576,'area'],
  ['渋谷桜丘郵便局',239,588],['代々木公園交番',-579,-900],['菅刈小学校',-537,878],
  ['東交番',846,635],['青山学院大学',985,-66],['大橋交番',-965,782],
  ['公園通り',94,-262],['神宮通り',211,-225],
  ['神南',192,-382,'area'],['宇田川町',-164,-295,'area'],
  ['宮益坂',446,-11],['桜丘町',143,366,'area'],['円山町',-360,145,'area'],
  ['玉川通り',86,309],['明治通り',337,-340],['渋谷区役所',-58,-464],
  ['井ノ頭通り',-184,-348],['美竹通り',463,-208],['宇田川通り',-204,-236],
  ['松濤郵便局',-307,-66],['道玄坂上',-218,233],
  ['マークシティ',23,152],['裏渋谷通り',-464,425],
  ['渋谷消防署',238,-528],['キャットストリート',381,-449],['渋谷警察署',488,199]
];
function markNames(c,S,project,busy,large,hits) {
  const f=large?clamp(S*.032,12,14.5):clamp(S*.053,11.3,13);
  let count=0;
  for(const [name,x,z,kind] of labels){
    if(kind==='cross'&&hits.some(h=>h.target.spot==='cross'))continue;
    const [u,v]=project(x,z);
    if(u<4||v<5||u>S-4||v>S-5)continue;
    const train=kind==='train', cross=kind==='cross', hill=kind==='top';
    const branch=kind==='dogen'||kind==='bunka'||kind==='slope';
    const key=train, size=f*(key?1.02:cross ? .92 : 1);
    const w=size*name.length+(train?size*1.9:4),h=size*(key?1.52:1.25);
    let chosen;
    const offset=train?[[0,0],[-.48,-.87],[.46,.92],[.45,-.87],[0,-1.3],[0,1.25],[.92,0],[.9,1.1],[.84,-1.15]]:
      hill?[[-1.1,0],[-1,1.33],[1.08,0],[.14,1.72],[-1.45,0]]:
      kind==='slope'?[[.73,-.26],[-.77,0],[.87,-1],[-.87,-1],[.87,1.1],[-.87,1.1]]:
      cross?[[.13,-1.55],[.26,1.55],[-.18,-2],[.4,-2.2]]:
      [[0,0],[0,-1.1],[0,1.1],[.28,-.88],[-.28,.88]];
    // At 109 keep the signs on their own side of the fork and off the
    // active route, even when the return trip runs through the same junction.
    if(!large&&kind==='dogen')offset.unshift([.17,1.52],[.30,1.79],[.51,1.72],[-.08,2.2],[.75,2.1]);
    if(!large&&kind==='bunka')offset.unshift([.12,-1.58],[.18,-1.68],[.36,-1.72],[0,-2.42],[.7,-2.1]);
    if(large&&name==='道玄坂')offset.unshift([.48,1.68],[-.54,2.7],[.30,2.72]);
    if(large&&name==='文化村通り')offset.unshift([-.67,-.9],[-.99,-2.23],[-.93,-.7]);
    for(const [dx,dy] of offset){
      const cx=clamp(u+w*dx,w/2+6,S-w/2-6),cy=clamp(v+h*dy,h/2+6,S-h/2-6);
      const rect=[cx-w/2-2,cy-h/2-2,cx+w/2+2,cy+h/2+2];
      if(busy.some(b=>rect[0]<b[2]&&rect[2]>b[0]&&rect[1]<b[3]&&rect[3]>b[1]))continue;
      chosen=[cx,cy];busy.push(rect);break;
    }
    if(!chosen)continue;
    const [cx,cy]=chosen;
    // A tap on a displaced caption follows its leader, never a parallel
    // street underneath the text.
    if(kind!=='area'){
      const target=cross?sights.find(s=>s.id==='cross').target:hill?{x,z,label:'さくら坂上'}:
        {x,z,label:name};
      hits.push({cx:cx/S,cy:cy/S,rx:w/(2*S),ry:h/(2*S),target});
    }
    if(key) {
      const edge='#70f7c0', bg='#0c5046';
      if(Math.abs(cx-u)>w/2||Math.abs(cy-v)>h/2){
        c.beginPath();c.moveTo(u,v);c.lineTo(cx,cy);
        c.strokeStyle=INK;c.lineWidth=3.8;c.stroke();c.strokeStyle=edge;c.lineWidth=1.6;c.stroke();
        dot(c,u,v,2.7,edge,INK,1.2);
      }
      box(c,cx-w/2,cy-h/2,w,h,4,bg,INK,3);
      box(c,cx-w/2,cy-h/2,w,h,4,bg,edge,1.2);
      if(train){
        c.save();c.translate(cx-w/2+.76*size,cy);c.scale(size/12,size/12);
        box(c,-4.6,-5.65,9.2,9.5,2,'#dcfff0');box(c,-3.35,-4.25,6.7,4,1,'#0c5046');
        dot(c,-2.4,1.8,1,'#0c5046');dot(c,2.4,1.8,1,'#0c5046');
        c.strokeStyle='#dcfff0';c.lineWidth=1.3;c.beginPath();c.moveTo(-2,3);c.lineTo(-4,5.4);c.moveTo(2,3);c.lineTo(4,5.4);c.stroke();
        c.restore();
      }
      label(c,name,cx+(train ? .54*size : 0),cy+.04*size,size,'white',styles,false);
    } else {
      // Point to the actual street, so a displaced label cannot be read as
      // the name of the parallel street behind it. Keep the centre free.
      if(branch&&!large&&Math.hypot(cx-u,cy-v)>size&&Math.hypot(u-S/2,v-S/2)>13){
        const dx=cx-u,dy=cy-v;
        const t=1-Math.min(.88,Math.abs(w/(2*dx)),Math.abs(h/(2*dy)));
        if(t>.16){
          const color=kind==='slope'?'#ffcadf':'#f3f9ff';
          c.beginPath();c.moveTo(u,v);c.lineTo(u+dx*t,v+dy*t);
          c.strokeStyle=INK;c.lineWidth=2.5;c.stroke();
          c.strokeStyle=color;c.lineWidth=1;c.stroke();
          dot(c,u,v,1.9,color,INK,1.15);
        }
      }
      if(hill){
        c.beginPath();c.moveTo(u,v);c.lineTo(cx,cy);c.lineWidth=3;c.strokeStyle=INK;c.stroke();
        c.lineWidth=1.2;c.strokeStyle='#ffb9d0';c.stroke();dot(c,u,v,3,'#ffd2e2',INK,1.5);
      }
      if(cross){
        c.save();c.translate(u,v);c.rotate(Math.PI/4);
        c.beginPath();c.moveTo(-4.3,0);c.lineTo(4.3,0);c.moveTo(0,-4.3);c.lineTo(0,4.3);
        c.strokeStyle=INK;c.lineWidth=5;c.stroke();c.strokeStyle='#ffffff';c.lineWidth=2;c.stroke();c.restore();
      }
      label(c,name,cx,cy,size,hill||kind==='slope'?'#ffcadf':kind==='park'?'#91ffc8':kind==='area'?'#d8dfed':'#f3f9ff');
    }
    if(++count>=(large?(S<390?6:8):S<210?3:4))break;
  }
}
function mapKey(c,S,scale,large){
  const u=large?1.12:1, d=large?200:50, len=d*scale;
  c.save();c.translate(S-18*u,21*u);c.scale(u,u);
  dot(c,0,0,14,'#071326e6','#94a9be',.9);
  label(c,'N',0,-5,10,'white','Arial,sans-serif',false);
  c.fillStyle='#fff';
  c.beginPath();c.moveTo(0,.3);c.lineTo(5.3,9);c.lineTo(0,7);c.lineTo(-5.3,9);c.closePath();c.fill();
  c.restore();
  const x=11,y=large?S-10:24, end=x+len;
  c.beginPath();c.moveTo(x,y-4);c.lineTo(x,y);c.lineTo(end,y);c.lineTo(end,y-4);
  c.strokeStyle=INK;c.lineWidth=4;c.stroke();c.strokeStyle='white';c.lineWidth=1.8;c.stroke();
  label(c,d+' m',Math.max(x+len/2,23),y-11,large?12:10,'white','Arial,sans-serif');
}
// Draw only the section still to travel. All chevrons are fixed to road distance.
function route(c,nav,S,scale,project,busy,large,pinned) {
  const path=nav?.path;if(!path?.length)return;
  const i0=clamp(nav.start|0,0,path.length-1);
  const last=path.at(-1), [fx,fy]=project(last.x,last.z);
  // The loop returns on the opposite side of 109. Never put guidance
  // arrows for the return leg over the next junction on the driving map.
  const horizon=large||pinned?Infinity:(path[i0].d||0)+Math.max(295,.68*S/scale);
  const line=new Path2D(),later=new Path2D();
  let prevX,prevY,padX=-100,padY=-100;
  let nextArrow=Math.ceil(((path[i0].d||0)*scale+16)/51)*51;
  const arrows=[];
  for(let i=i0;i<path.length;i++){
    const pt=path[i],[x,y]=project(pt.x,pt.z);
    if(pt.d>horizon){
      if(path[i-1].d<=horizon)later.moveTo(prevX,prevY);
      later.lineTo(x,y);continue;
    }
    if(i===i0)line.moveTo(x,y);
    else if(i===path.length-1||Math.abs(prevX-x)+Math.abs(prevY-y)>1.45)line.lineTo(x,y);
    else continue;
    // A straight segment can cross the whole map without any intermediate
    // waypoints. Reserve its interior too, so labels don't hide the route.
    if(pinned&&i>i0){
      const dx=x-prevX,dy=y-prevY,n=Math.ceil(Math.hypot(dx,dy)/7);
      for(let j=1;j<n;j++){
        const px=prevX+dx*j/n,py=prevY+dy*j/n;
        if(px>=0&&px<=S&&py>=0&&py<=S)busy.push([px-4,py-4,px+4,py+4]);
      }
    }
    prevX=x;prevY=y;
    if(x<0||x>S||y<0||y>S)continue;
    if((padX-x)**2+(padY-y)**2>64) {
      busy.push([x-4,y-4,x+4,y+4]);padX=x;padY=y;
    }
    if(!pinned&&pt.d*scale>=nextArrow&&(last.d-pt.d)*scale>13&&(large||Math.hypot(x-S/2,y-S/2)>20)){
      arrows.push([x,y,pt.a]);nextArrow=(Math.floor(pt.d*scale/51)+1)*51;
    }
  }
  if(pinned){
    // A thin pale-yellow line is always continuous, including on the full map.
    c.strokeStyle='#211907cf';c.lineWidth=large?4.1:4.5;c.stroke(line);
    c.strokeStyle='#ffef9b';c.lineWidth=large?2.2:2.55;c.stroke(line);
    return;
  }
  if(last.d>horizon){
    c.strokeStyle='#67d9ec98';c.lineWidth=1.45;c.stroke(later);
  }
  const w=large?3.3:3.4;
  for(const [extra,color] of [[9,'#00dafa2f'],[5.7,'#00dafa5b'],[3.1,'#03182c'],[0,'#00e6f8'],[-2,'#b5ffff']]){
    c.strokeStyle=color;c.lineWidth=w+extra;c.stroke(line);
  }
  for(const [x,y,a]of arrows) {
    c.save();c.translate(x,y);c.rotate(a||0);
    c.beginPath();c.moveTo(-3.4,2);c.lineTo(0,-2);c.lineTo(3.4,2);
    c.lineWidth=4;c.strokeStyle='#002237';c.stroke();c.lineWidth=1.65;c.strokeStyle='#ffffff';c.stroke();c.restore();
  }
  if(last.d>horizon||fx<3||fy<3||fx>S-3||fy>S-3)return;
  const side=fx>S-24?-1:1,above=fy>=25;
  busy.push([fx+(side>0?-5:-20),fy-(above?25:4),fx+(side>0?20:5),fy+(above?4:25)]);
  return [fx,fy,side,above];
}
function pinLocation(goal,S,project,busy,large,u,v){
  const [gx,gy]=project(goal.x,goal.z),C=S/2;
  const dx=gx-u,dy=gy-v,angle=Math.atan2(dx,-dy);
  // Keep the indicator clear of the compass, scale bar and expand control.
  if(gx<0||gy<0||gx>S||gy>S||(!large&&gx>S-37&&gy>S-37)){
    const t=(C-13)/Math.max(Math.abs(gx-C),Math.abs(gy-C));
    let x=C+(gx-C)*t,y=C+(gy-C)*t;
    if(x>S-48&&y<51){if(y<14)x=S-49;else y=52}
    if(x>S-49&&y>S-49){if(y>S-14)x=S-50;else y=S-50}
    if(x<68&&y>S-43){if(y>S-14)x=69;else y=S-44}
    busy.push([x-11,y-11,x+11,y+11]);
    return [x,y,angle,true];
  }
  // The pin tip stays at the exact goal. Tilt its head away from the player
  // as they arrive, or away from a map edge that would cut it off.
  const near=Math.hypot(dx,dy)<22;
  let a=near?angle:0;
  for(const candidate of [a,0,Math.PI,Math.PI/2,-Math.PI/2]){
    const x=gx+Math.sin(candidate)*11,y=gy-Math.cos(candidate)*11;
    if(x>=8&&y>=8&&x<=S-8&&y<=S-8&&Math.hypot(x-u,y-v)>=10){
      a=candidate;break;
    }
  }
  const x=gx+Math.sin(a)*11,y=gy-Math.cos(a)*11;
  busy.push([Math.min(x-9,gx-2),Math.min(y-9,gy-2),Math.max(x+9,gx+2),Math.max(y+9,gy+2)]);
  return [gx,gy,a,false];
}
function goalPin(c,x,y,a,outside){
  c.save();c.translate(x,y);c.rotate(a);
  if(outside){
    dot(c,0,0,9,INK,GOLD,1.5);
    c.beginPath();c.moveTo(0,-6.5);c.lineTo(5.5,4.5);c.lineTo(0,2.1);c.lineTo(-5.5,4.5);
    c.closePath();c.fillStyle=GOLD;c.fill();
  }else{
    c.beginPath();c.moveTo(0,0);c.arc(0,-11,6.5,.82*Math.PI,2.18*Math.PI);c.closePath();
    c.fillStyle=GOLD;c.fill();c.lineWidth=2;c.strokeStyle=INK;c.stroke();
    dot(c,0,-11,2.35,INK);
  }
  c.restore();
}
function flag(c,x,y,side,above){
  c.save();c.translate(x,y);c.scale(side,above?1:-1);
  c.beginPath();c.moveTo(0,0);c.lineTo(0,-21);c.lineWidth=4.7;c.strokeStyle=INK;c.stroke();
  c.lineWidth=1.9;c.strokeStyle='white';c.stroke();
  box(c,0,-21,16,12,1.3,INK,INK,3);
  c.fillStyle='#fcffff';
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)if((i+j)%2===0)c.fillRect(i*4,j*4-21,4,4);
  c.strokeStyle='#73ffff';c.lineWidth=1;c.strokeRect(0,-21,16,12);
  dot(c,0,0,3.25,'#6bffff',INK,2);
  c.restore();
}
function retain(s,p) {
  let mem=memories.get(s);
  if(!mem){mem={trail:[],time:s.clock||0,span:s.car?494:420};memories.set(s,mem);}
  const pts=mem.trail,prev=pts.at(-1),now=s.clock||0,dt=clamp(now-mem.time,0,.25);
  const dist=prev?Math.hypot(p.x-prev[0],p.z-prev[1]):0;
  if(dist>26||now<mem.time)pts.length=0;
  if(!pts.length||dist>3.5){
    pts.push([p.x,p.z]);if(pts.length>110)pts.shift();
  }
  const span=s.car ? 494+clamp(Math.abs(p.speed||0)-10,0,28)*2.5:420;
  mem.span+=(span-mem.span)*(1-Math.exp(-4*dt));mem.time=now;
  return mem;
}
// Use the transform actually painted, not a later vehicle position or zoom.
export function mapPoint(canvas,clientX,clientY,snapLabel=false){
  const frame=frames.get(canvas);
  if(!frame)return null;
  const rect=canvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return null;
  const {mx,mz,span}=frame;
  if(snapLabel){
    const u=(clientX-rect.left)/rect.width,v=(clientY-rect.top)/rect.height;
    for(const m of frame.hits)if(Math.abs(m.cx-u)<=m.rx&&Math.abs(m.cy-v)<=m.ry)return m.target;
    // Pad the small chip targets for a fingertip, without stealing a tap on
    // another caption or the route through the middle of the map.
    let closest=6,target=null;
    for(const m of frame.hits)if(m.sight){
      const d=Math.hypot(Math.max(0,Math.abs(m.cx-u)-m.rx)*rect.width,Math.max(0,Math.abs(m.cy-v)-m.ry)*rect.height);
      if(d<closest){closest=d;target=m.target}
    }
    if(target)return target;
  }
  return {x:mx+((clientX-rect.left)/rect.width-.5)*span,
          z:mz+((clientY-rect.top)/rect.height-.5)*span};
}
export function drawMap(canvas,s,large=false) {
  const p=s.car||s.man,c=canvas.getContext('2d');
  const S=large?clamp(canvas.clientWidth||440,330,540):clamp(canvas.clientWidth||245,170,320);
  const mem=retain(s,p), scale=S/(large?2048:mem.span),C=S/2;
  const mx=large?0:p.x,mz=large?0:p.z;
  const project=(x,z)=>[C+(x-mx)*scale,C+(z-mz)*scale];
  const [u,v]=project(p.x,p.z),a=p.a||0,R=large?14:11;
  const goal=s.destination,nav=goal||s.nav;
  // Fixed north-up orientation means a parked car or idle pedestrian needs no redraw.
  let stamp;
  if(!large) {
    stamp=[canvas.width,canvas.height,S,p.x,p.z,a,mem.span.toFixed(1),!!s.car,
      nav?.start,!!goal,goal?.x,goal?.z,s.mission&&s.target?.x,s.mission&&s.target?.z,
      ...(s.cars||[]).flatMap(car=>[car.x,car.z])].join('|');
    const last=frames.get(canvas);
    if(last?.state===s&&last.path===nav?.path&&last.stamp===stamp)return;
  }
  const hits=[];
  frames.set(canvas,{state:s,path:nav?.path,stamp,mx,mz,span:S/scale,hits});
  c.save();c.setTransform(canvas.width/S,0,0,canvas.height/S,0,0);c.lineJoin=c.lineCap='round';
  c.fillStyle='#0a1424';c.fillRect(0,0,S,S);
  if(!paper)paper=bake();
  const src=S/scale*mpp;c.drawImage(paper,(mx-west)*mpp-src*.5,(mz-north)*mpp-src*.5,src,src,0,0,S,S);
  const reserved=[[S-38,0,S,42],[0,large?S-32:0,Math.max(50,20+(large?200:50)*scale),large?S:31],[u-R-3,v-R-3,u+R+3,v+R+3]];
  if(!large)reserved.push([S-37,S-37,S,S],[0,S-46,102,S]);
  if(!large) {
    const r=S*.28,g=c.createRadialGradient(u,v,5,u,v,r);
    g.addColorStop(0,'#62f8ff8a');g.addColorStop(1,'#50d6ff00');
    c.fillStyle=g;c.beginPath();c.moveTo(u,v);c.arc(u,v,r,a-Math.PI/2-.56,a-Math.PI/2+.56);c.closePath();c.fill();
  }
  const pts=mem.trail;
  if(pts.length>1){
    c.beginPath();for(let i=large?0:Math.max(0,pts.length-48);i<pts.length;i++)c.lineTo(...project(...pts[i]));
    c.lineTo(u,v);c.strokeStyle='#042939ba';c.lineWidth=4;c.stroke();c.strokeStyle=nav?'#bed5ed99':'#42e0ed';c.lineWidth=1.8;c.stroke();
  }
  const cars=[];
  for(const car of s.cars||[])if(car!==s.car){
    const [x,y]=project(car.x,car.z);
    if(x<1||x>S-1||y<1||y>S-1)continue;
    if(Math.hypot(x-u,y-v)<R*.95)continue;
    cars.push([x,y]);reserved.push([x-5,y-5,x+5,y+5]);
  }
  let target;
  if(s.mission&&s.target) {
    const [tx,ty]=project(s.target.x,s.target.z);
    const d=Math.max(1,Math.max(Math.abs(tx-C),Math.abs(ty-C))/(C-15));
    let x=C+(tx-C)/d,y=C+(ty-C)/d;
    if(!large&&d>1){
      if(x>S-38&&y>S-38)y=S-41;
      if(x>S-38&&y<38)y=43;
      if(y>S-32&&x<50)x=54;
    }
    // When nearly caught, a diamond directly beneath the location marker would disappear.
    const heading=Math.atan2(tx-u,v-ty),near=Math.hypot(x-u,y-v)<R+8;
    if(near){x=u+Math.sin(heading)*(R+9);y=v-Math.cos(heading)*(R+9)}
    target=[x,y,d>1,heading,near];reserved.push([x-8,y-8,x+8,y+8]);
  }
  const pin=goal&&pinLocation(goal,S,project,reserved,large,u,v);
  const end=route(c,nav,S,scale,project,reserved,large,!!goal);
  markSights(c,S,project,reserved,large,hits,goal,p);
  markNames(c,S,project,reserved,large,hits);
  for(const [x,y]of cars)dot(c,x,y,large?4.5:3.8,ICE,INK,1.65);
  if(end)flag(c,...end);
  mapKey(c,S,scale,large);
  if(target){
    const [x,y,out,heading,near]=target;c.save();c.translate(x,y);c.rotate(heading);
    if(near){c.beginPath();c.moveTo(0,0);c.lineTo(0,R+9);c.strokeStyle=INK;c.lineWidth=3;c.stroke();c.strokeStyle=GOLD;c.lineWidth=1.5;c.stroke()}
    if(out){
      c.beginPath();c.moveTo(0,-12);c.lineTo(-5,-7);c.lineTo(5,-7);c.closePath();c.strokeStyle=INK;c.lineWidth=3;c.stroke();c.fillStyle=GOLD;c.fill();
    }
    c.rotate(Math.PI*.25-heading);box(c,-5.5,-5.5,11,11,1.4,GOLD,INK,2.5);
    c.restore();
  }
  if(pin)goalPin(c,...pin);
  c.save();c.translate(u,v);c.rotate(a);
  const halo=c.createRadialGradient(0,0,0,0,0,R*1.78);
  halo.addColorStop(0,'#17dcffca');halo.addColorStop(1,'#17dcff00');dot(c,0,0,1.78*R,halo);
  // The centre of the white dot is exactly the car's position. The
  // detached chevron shows its heading, independently of the map scale.
  const size=large?1.18:1;
  c.scale(size,size);
  c.beginPath();c.moveTo(-5.3,-7.2);c.lineTo(0,-10.6);c.lineTo(5.3,-7.2);
  c.strokeStyle=INK;c.lineWidth=4.5;c.stroke();
  c.strokeStyle='#ffffff';c.lineWidth=2.1;c.stroke();
  dot(c,0,0,4.4,'#fff',INK,2);
  c.restore();c.restore();
}
