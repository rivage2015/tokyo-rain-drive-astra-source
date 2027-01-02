import {shibuyaPortals} from './shibuya-portals.js';
import {bases,spans} from './shibuya-clearance.js';
import {glazing} from './garden-night.js';
// Night district. Build a single texture atlas for all the street fronts at load time.
// Sign faces and window banks are geometry, batched together by district.
import * as T from './three.js';
import {lightProbe} from './finish.js';
import {buildings,ground,isRoad,isWalk} from './geo.js';

const S = 3072, tau = Math.PI*2;
const glowColors = [0x41e8ff,0xff338e,0x7d7bff,0xff6930,0x39f4c9,0xff4050,0xc154ff,0xffcb62];
const hex = n => '#'+n.toString(16).padStart(6,'0');
function random(seed){
  return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function atlas(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=S;
  const dest=canvas.getContext('2d',{alpha:false}),stamp=document.createElement('canvas'),r=random(52721),I=n=>Math.floor(r()*n);
  let c;
  const pick=a => a[I(a.length)];
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
  const line=(x,y,X,Y,col,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()};
  const grad=(cols,x,y,X,Y)=>{
    let g=c.createLinearGradient(x,y,X,Y); cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
  };
  const text=(s,x,y,size,col,width=1000,weight='900',align='center')=>{
    c.fillStyle=col;c.font=weight+' '+size+'px "Helvetica Neue","Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Yu Gothic",Arial,sans-serif';
    c.textBaseline='middle';c.textAlign=align;c.fillText(s,x,y,width);
  };
  function tile(x,y,w,h,paint){
    // Keep all self-draw operations off the full atlas to avoid large GPU copies.
    stamp.width=w-6; stamp.height=h-6;c=stamp.getContext('2d',{alpha:false});
    c.save();c.scale((w-6)/w,(h-6)/h);paint(w,h);c.restore();
    dest.drawImage(stamp,x+3,y+3);
    dest.drawImage(stamp,0,0,w-6,1,x+3,y,w-6,3);
    dest.drawImage(stamp,0,h-7,w-6,1,x+3,y+h-3,w-6,3);
    dest.drawImage(stamp,0,0,1,h-6,x,y+3,3,h-6);
    dest.drawImage(stamp,w-7,0,1,h-6,x+w-3,y+3,3,h-6);
    return [(x+3.5)/S,1-(y+h-3.5)/S,(w-7)/S,(h-7)/S];
  }
  function windowBank(i){
    const steel=i%4>1, n=[6,8,10,7][i%4], gap=[11,4,1,2][i%4], w=384/n;
    const end=pick(['#28213e','#1c3045','#382841','#172b40','#201c39','#153340']);
    const tint=[['#a14c9d','#313654'],['#456e9e','#313056'],['#577baa','#18314b'],['#9672bd','#303961']][i%4];
    box(0,0,384,512,grad([end,steel?'#222337':'#30324c',end],0,0,384,0));
    const weather=random(71285+3467*i),room=random(52097+417*i);
    // The far side of the street, mirrored in a run of dark windows. Bake
    // once per bank. The reflection is continuous across the mullions, with
    // a tiny offset between panes; the view-dependent glint is added later.
    const reflection=document.createElement('canvas');
    reflection.width=192;reflection.height=128;
    const mirror=random(843+829*i),base=c;
    c=reflection.getContext('2d',{alpha:false});
    box(0,0,192,128,grad(['#586996','#18233e','#3a4572'],0,0,0,128));
    for(let x=-3;x<192;){
      const w=12+Math.floor(25*mirror()),y=13+mirror()*73;
      const dim=mirror()<.53?'#1b223a':'#0b1123';
      const neon=['#ed6084','#4fd1f9','#a89afd','#d9b591'][Math.floor(mirror()*4)];
      box(x,y,w,128,dim);box(x+2,y-2,w*.42,3,dim);
      if(mirror()<.57)box(x+2,y,w-3,1,neon);
      for(let row=y+3;row<120;row+=6){
        const lit=mirror()<.09;
        if(lit)box(x+2,row,w-4,2,'#bbd3ea7a');
        else for(let k=x+2;k<x+w-2;k+=5)if(mirror()<.21)
          box(k,row,3,2,mirror()<.5?'#a9dff48a':'#f2d3aa84');
      }
      box(x+1,111,w-2,4,neon);box(x+3,112,w-7,1,'#f1f7ff');
      box(x+1,116,w-1,6,'#7492be');
      if(mirror()<.65){
        box(x+w-4,87,5,26,neon);
        for(let k=0;k<5;k++)box(x+w-3,90+4*k,3,2,'#fff4df');
      }
      x+=w;
    }
    c=base;
    // The built-in perspective of the floor slab and suspended ceiling
    // remains readable when a window bank is seen close to the pavement.
    function interior(X,Y,W,H){
      const L=X+3.5,R=X+W-3.5,far=Y+H*.29;
      const cx=X+W*(.28+.44*room());
      box(X,Y,W,H*.31,grad(['#e0d9e393','#ffecba40','#3427392e'],0,Y,0,far));
      for(let k=0;k<4;k++){
        const x=L+(R-L)*k/3;
        line(x,Y,cx+(x-cx)*.55,far,'#19214160',.85);
      }
      box(L,far-3,R-L,1.4,'#fffecc9a');
      const sill=Y+H-5;
      if(room()<.51){
        // Monitors, stands and a narrow strip of light on the desk edge.
        const x=X+4+room()*(W-22);
        box(x+5,sill-8,2,6,'#192039');
        box(x,sill-14,13,8,'#171c31');
        box(x+1,sill-13,11,6,room()<.58?'#84bdeb':'#27334c');
        box(x+1,sill-13,7,1,'#e0f6ff66');
        box(X+2,sill-4,W-4,2,'#15182b');
        box(X+2,sill-5,W-4,1,'#efddd582');
      }else if(room()<.62){
        const x=room()<.5?X+7:X+W-8;
        box(x-3,sill-5,6,6,'#393040');
        for(let a=0;a<5;a++)line(x,sill-5,x+3*a-6,sill-11-room()*11,'#16373fb5',2);
      }
      if(room()<.4){
        const edge=room()<.5?L:R-10;
        box(edge,Y+1,10,H-1,grad(['#e4d8c333','#675e7381','#dbcbc23a','#372f4670'],edge,0,edge+10,0));
      }
      box(X,Y+H-4,W,4,'#0d162b70');
    }
    if(!steel){
      // Grout, alternating glaze and tiny vertical runs below the joints.
      for(let y=2;y<512;y+=8){
        box(0,y,384,.82,'#080e264b');
        for(let x=0;x<384;x+=16){
          box(x,y+1,15,6.75,weather()<.5?'#05091b24':'#c5bdc30b');
          box(x,y,.8,8,'#0c112556');
        }
      }
      for(let j=0;j<190;j++){
        const y=weather()*512;
        box(384*weather(),y,1+3*weather(),2+26*weather(),'#110c2722');
      }
    }
    for(let j=0;j<8;j++){
      const y=j*64;
      box(0,y+1,384,2,'#4c506b');
      box(0,y+62,384,2,'#0b0d22');
      const continuous=(i%4===2&&j%3===1)||(i>11&&r()<.27);
      for(let a=0;a<n;a++){
        const x=a*w;
        const lit=continuous||r()<[.32,.13,.24,.18][i%4];
        const col=lit?pick(i<8?['#8aaace','#abbee5','#ac81b9','#f2c98b','#516e97','#70b2c3']:['#d2ac82','#d49e88','#cca685','#e7c997','#819aba']):null;
        const h=steel?55:39,Y=y+(steel?4:10),X=x+gap/2,W=w-gap;
        box(X-1,Y-2,W+2,h+4,'#0a0b19');
        box(X,Y,W,h,lit?grad([col,'#43455c'],0,Y,0,Y+h):grad([tint[1],'#0e1024',end],0,Y,0,Y+h));
        if(lit){
          interior(X,Y,W,h);
          const fixture=.44+room()*.33;
          box(X+W*(1-fixture)*.5,Y+4,W*fixture,2.6,'#ffffefe3');
          if(r()<.55) for(let k=1;k<(h-10)/4;k++) box(X,Y+4*k,W,1,'#27203e59');
          if(r()<.75) box(X+2,Y+h-4-I(10),W*.38,10,'#13182e99');
          if(r()<.6) box(X+W*.6,Y+.35*h,W*.12,.65*h,'#09112667');
        }else if(r()<.4){
          box(X,Y,W,2,'#5e72a23d');
          box(X+I(3),Y+I(h/2),W*.5,1,'#ad408147');
        }
        // Interior light remains visible through the skyline at night.
        // A narrow bronze spandrel or a deeper balcony changes the profile
        // from one building family to another without new wall polygons.
        const srcY=9+j*13;
        c.globalAlpha=lit?.092:steel?.54:.33;
        c.drawImage(reflection,1+X*.4876+mirror(),srcY,W*.483,19,X,Y,W,h);
        c.globalAlpha=1;
        if(i===3||i===8||i===11){
          box(X,Y,W,4,'#050b1987');
          const k=Y+h-13;
          box(X,k,W,11,'#14203d80');
          box(X,k,W,1.7,'#9f9079');
          box(X,k+1.7,W,1.4,'#091424');
          box(X,k+9,W,4,'#1b2034');
          for(let t=0;t<3;t++)box(X+t*W/3,k,1,10,'#a5b5c96d');
          if(mirror()<.27){
            const side=mirror()<.5?X+2:X+W-15;
            box(side,k+2,13,8,'#575d6e');
            circle(side+5,k+6,3,'#23283b');box(side+10,k+3,1.5,6,'#262733');
          }
        }else if(i===4||i===13||i===14){
          box(X,Y+1,W,1.2,'#dae4ff3f');
          box(X,Y+h*.22,W,2,'#091126da');
          if(i===13)box(X+W*.76,Y,1.2,h,'#1d1d2b');
          if(lit){
            const k=X+W*(.28+.34*mirror());
            line(k,Y,k,Y+h*.39,'#181c33',1.3);
            circle(k,Y+h*.39,3,'#ffe5a2');
            circle(k,Y+h*.39,1.7,'#fffcda');
          }
        }
        if(!lit && steel)glazing(c,X,Y,W,h,false,i*712+Math.round(X+Y*10));
        // Different widths of the reflected street across neighbouring panes.
        const glint=(a+i)%4===1;
        const tx=X+1.5+weather()*3;
        box(tx,Y+2,glint?W*.24:W*.095,h-3,glint?'#9bcbea25':'#b0dafa17');
        box(X,Y,W,3.4,'#070d235c');box(X,Y+3,W,1.2,'#06091b36');
        box(X,Y,1.5,h,'#0a0d195d');box(X+W-1.7,Y+1,1.2,h-1,'#afc5e422');
        if(steel||!gap) box(X-2,y+3,1,61,'#779ab74a');
        if(!steel){
          box(X-1,Y+h,W+2,2,'#515473');
          box(X-1,Y+h+2,W+2,3,'#0d112650');
        }
        if(i%4===0) box(X+W/2-1,Y,2,h,'#1a2035');
      }
    }
    box(0,0,384,512,grad(['#343b722c','#5aeaff04','#3affee13','#25335504','#ff419822'],0,0,384,16));
  }
  const shops=[
    ['レコード  音庭','VINYL • 2F'],['鈴蘭書房','BOOKS'],['月光茶寮','TEA HOUSE'],['油そば  紅','BENI'],['MINT / 24','マート'],['焼鳥  巴','炭火焼'],['喫茶モーブ','珈琲'],['DINER 9','ダイナー'],['BLUE  CITY','FASHION'],['夜空薬局','くすり'],['光彩堂','写真館'],['らーめん 暁','濃厚醤油'],['ソラ電器','免税店'],['珈琲  港','COFFEE'],['深夜堂','古本'],['夜鳴き横丁','居酒屋'],['SPIN +','SPORTS'],['カラオケ 花','受付 2F']
  ];
  // A full-width scene behind each shop's glass. Interior perspective,
  // reflected street lamps and fine trim all occupy the same brick of
  // the original facade atlas, so there is no per-display render pass.
  function shop(i){
    const hue=hex(glowColors[i%8]);
    const rng=random(2717+i*1589),range=(a,b)=>a+rng()*(b-a),one=arr=>arr[Math.floor(rng()*arr.length)];
    const diner=[2,3,5,6,7,11,13,15].includes(i), boutique=[8,16].includes(i);
    const warm=diner||i===1||i===14;
    const cream=warm?'#ffedbf':'#e6faff';
    const bright=warm?'#ffcd8a':'#c1dcf9';
    const metal=['#272745','#2e3239','#412f31','#1a2538'][i%4];
    const head=warm?'#966045':'#6e8eaf';
    const polygon=(col,...pts)=>{
      c.fillStyle=col;c.beginPath();
      pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
    };
    const light=(x,y,w,h,col)=>{
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
      c.save();c.translate(x,y);c.scale(w,h);box(-1,-1,2,2,g);c.restore();
    };
    const stock=['#ecb592','#e14a52','#364575','#fea941','#fcf4d5','#298482','#4a2d46','#fafceb'];
    const vp=206+(i%4)*32;
    box(0,0,512,192,metal);
    box(8,56,496,130,grad(warm?['#3b2232','#95634f','#e7a768','#704047','#271928']:['#1d2136','#5079a1','#b3cfe9','#5885a0','#222340'],0,55,0,189));
    // Plaster return at either end, fitted ceiling and tiled floor, receding
    // towards a common vanishing point behind the entrance.
    polygon('#09112572',[9,57],[74,88],[74,145],[9,179]);
    polygon('#12223772',[503,57],[438,88],[438,145],[503,179]);
    for(let j=-5;j<=5;j++){
      const x=256+j*51;
      line(x,57,vp+(x-vp)*.72,87,'#2318257d',1.1);
      line(x,177,vp+(x-vp)*.72,145,'#282543bd');
      if(j%2){
        const u=vp+(x-vp)*.92;
        line(u,67,vp+(x-vp)*.82,79,cream,3);
        light(u,68,24,15,cream+'59')
      }
    }
    for(const y of [151,159,172])box(12,y,488,1,'#e8e4e840');
    box(60,83,392,3,head);box(60,86,392,2,cream);
    // Back wall niches, menu light boxes and merchandise shelves.
    for(let j=0;j<7;j++){
      const x=51+j*59;
      box(x,89,58,56,metal);
      box(x+3,90,51,50,grad([head,'#362137'],0,89,0,145));
      if(diner){
        for(let k=0;k<4;k++){
          const l=x+4+k*12;
          box(l,91,10,17,one(['#ddab73','#eed9c4','#f8dfba']));
          box(l+3,93,5,2,'#6b2520');
          for(let m=0;m<3;m++)box(l+2,98+m*2,6,1,'#56332092');
        }
        for(let k=0;k<7;k++){
          const l=x+5+k*7;
          box(l+1,110+range(0,4),2,12,one(stock));
          box(l,116,5,9,one(stock));box(l,119,5,3,cream)
        }
        box(x+2,125,53,2,'#eaac67');
      }else{
        for(let k=0;k<3;k++){
          const y=93+k*15;
          for(let m=0;m<8;m++){
            const a=x+5+m*6;
            box(a,y+range(0,4),5,10,one(stock));box(a,y+5,4,2,cream+'cd');
          }
          box(x+2,y+11,54,3,'#2a2737');box(x+3,y+11,52,1,bright);
        }
      }
    }
    if(diner){
      // Distinct silhouettes of stools, table legs, menus and hanging lamps.
      for(let j=0;j<6;j++){
        const x=45+j*81+range(-5,6);
        box(x-23,133,11,10,'#ead3a4');box(x-22,134,9,2,'#9b3a25');
        box(x-30,142,60,5,'#38212a');box(x-28,142,57,1.5,'#e1a473');
        box(x-2,147,5,22,'#302132');box(x-11,167,22,2,'#191524');
        for(const d of [-1,1]){
          const a=x+22*d;
          box(a-9,151,18,5,metal);box(a-8,155,2,17,'#251a29');box(a+6,155,2,17,'#251a29');
          box(a+7*d,134,2,19,'#301e2a');box(a+7*d-6,132,15,8,head);
        }
        const y=90+range(-2,8);
        line(x,62,x,y,'#271c2b',1.5);
        light(x,y+9,39,43,'#ffbe5ca9');
        if(i===15||i===5||i===3){
          circle(x,y,9,'#b33629');circle(x,y+1,7,'#ff7643');
          box(x-4,y-10,8,2,metal);box(x-4,y+8,8,2,metal);
          text('酒',x,y,10,'#511c1b',10)
        }else{
          polygon(metal,[x-9,y+1],[x-4,y-5],[x+4,y-5],[x+9,y+1]);
          box(x-9,y+1,18,2,cream);light(x,y+2,12,9,'#fff9b7aa')
        }
      }
    }else if(boutique){
      // Garment rail with a varied hemline and spot-lit alcoves.
      for(let j=0;j<3;j++){
        const x=54+j*149;
        light(x+35,102,61,59,'#fff6dbb9');
        box(x,103,92,3,metal);
        for(let q=0;q<7;q++){
          const u=x+7+q*12;
          line(u,104,u,109,'#21182c');
          const h=range(137,155);
          polygon(one(stock),[u,108],[u+10,115],[u+6,h],[u-9,h],[u-10,115]);
          box(u+2,114,2,h-114,'#26162948')
        }
        box(x-3,162,96,4,metal);box(x-2,161,94,1,bright);
      }
    }else{
      for(let j=0;j<4;j++){
        const x=27+119*j;
        box(x,115,98,50,metal);box(x+2,115,94,4,bright);
        for(let k=0;k<3;k++){
          const y=121+k*13;
          for(let m=0;m<10;m++){
            const b=x+4+m*9;
            box(b,y+range(0,2),8,9,one(stock));box(b,y+3,7,2,'#ffffff9c');
            box(b,y+10,4,2,'#fff9d8');
            if(i===0||i===10)circle(b+3.5,y+4,2.9,'#19213b')
          }
          box(x+3,y+9,92,1,'#081331');
        }
      }
    }
    // Occupied tables and shop counters, seen behind the outer glass.
    // Shadows belong in the texture, so no extra pedestrians or draws.
    const guests=random(5006+1261*i);
    if(diner||guests()<.52){
      const n=diner?2+Math.floor(guests()*3):1;
      for(let j=0;j<n;j++){
        const x=50+Math.floor((j+guests()*.83)*410/n),y=(diner?119:105)+guests()*6;
        const coat=guests()<.6?'#272338':'#54354b';
        const side=guests()<.5?1:-1;
        c.save();c.translate(x,y);c.scale(side*(.8+guests()*.25),1);
        circle(0,0,6.4,'#d39b78');circle(-1,-2,6.1,'#201b2b');
        box(-7,-2,7,7,'#211b2d');box(-3,4,5,5,'#af775d');
        polygon(coat,[-7,8],[0,6],[6,9],[9,21],[6,27],[-9,27],[-10,14]);
        line(-4,10,-2,19,'#443c51',5);line(-2,19,11,23,'#443c51',4);
        circle(11,23,1.9,'#e0aa85');
        line(4,8,8,16,'#fec58a80',1.5);
        c.restore();
      }
    }
    if(i===3||i===5||i===11||i===15){
      // Split noren curtain carrying the kitchen's name.
      const label=['炭','火','焼','鳥'],noodle=['ら','あ','め','ん'],bar=['大','衆','酒','場'];
      for(let j=0;j<4;j++){
        const x=130+62*j, y=96+(j%2)*1.5;
        const cloth=grad(['#351a27','#962b29','#601927','#b53d30','#641d28'],x,0,x+60,0);
        polygon(cloth,[x,65],[x+60,65],[x+60,y],[x+1,y+2]);
        text((i===5?label:i===15?bar:noodle)[j],x+30,83,21,'#ffebca',38,700);
      }
    }
    // Foreground shop fittings, silhouettes and displays. Leave two clear
    // panes for the actual entry and place objects in the side returns.
    const entry=[1,3,4,5][i%4]*64;
    const display=diner?(entry<200?352:160):entry<200?355:106;
    for(const dir of [-1,1]){
      const x=dir<0?29:482;
      box(x-6,159,12,14,'#261e2e');box(x-7,158,14,3,'#786953');
      for(let j=0;j<8;j++){
        const tx=x+range(-10,10),ty=range(122,151);
        line(x,159,tx,ty,'#263533',1.6);
        polygon(j%2?'#35605a':'#5c826b',[tx,ty-5],[tx+3,ty+5],[tx,ty+12],[tx-3,ty+6]);
      }
    }
    if(diner){
      // Wash the plaster in amber. One or two large paper lanterns hang
      // outside the row of much smaller pendants over the counter.
      const q=i===3||i===5||i===11||i===15;
      const wood=q?'#5b2f29':'#322331';
      for(let j=0;j<5;j++){
        const x=display+5*j-10;
        box(x,65,4,108,wood);box(x,65,1,108,'#ffda8f64')
      }
      for(const s of [-1,1]){
        const x=display+s*16,y=102+(q?s*6:0);
        line(x,57,x,y,'#321f2c',2);
        light(x,y+6,50,70,q?'#fe582bb1':'#ffe7ac9e');
        c.save();c.translate(x,y);c.scale(.81,1.3);
        circle(0,0,15,q?'#ab2319':'#ae7d43');
        circle(0,0,13,q?'#f85023':'#ffc668');
        circle(0,0,10,q?'#ff8539':'#ffe28a');
        for(let y=-12;y<=12;y+=3){
          const w=Math.sqrt(208-y*y);
          line(-w,y,w,y,'#96341c88',.8);
        }
        for(const y of [-16,13])box(-7,y,14,3.2,'#2e1d28');
        text(q?i===5?'鳥':i===15?'酒':'麺':i===2?'茶':i===7?'9':'珈',0,0,16,'#501b14',17);
        c.restore();
      }
    }else if(i===0||i===1||i===14||i===10){
      box(display-48,152,95,12,'#59454a');box(display-48,152,95,1.6,'#f4c889');
      for(let j=0;j<3;j++){
        const x=display-44+j*30,y=115+4*(j%2);
        box(x,y,28,151-y,stock[(i+j*3)%8]);
        if(i===0){
          circle(x+14,y+15,11,'#0d0d20');circle(x+14,y+15,4,'#ffcf8c');
        }else{
          circle(x+14,y+13,8,'#d8e3e4');box(x+4,y+26,20,2,'#1e2444');
          box(x+4,y+30,14,1,'#1e2444');
        }
      }
      light(display,107,59,72,'#fff5cb5e');
    }
    // Irregular reflected lights from the next block sit on the glazing.
    box(9,56,494,123,grad(['#171835dd','#0d203837','#16243a15','#1013269e'],0,61,0,179));
    box(9,56,494,123,grad(['#11192b72','#51b6f226','#3144631b',hue+'21','#1d253510','#bbdcff26','#11203790'],0,92,470,145));
    for(let k=0;k<8;k++){
      const x=range(12,454);
      box(x,74,range(2,16),96,'#cef4ff0c');
      box(x,range(90,147),range(7,42),1.5,k%2?hue+'4f':'#f3faef66');
    }
    // Faint reverse lettering and traffic highlights through the glazing.
    c.save();c.translate(512,0);c.scale(-1,1);c.globalAlpha=.17;
    const other=shops[(i+7)%shops.length];
    const spill=warm?'#6dcfff':'#ff95b3';
    const reflectAt=entry<200?138:311;
    box(reflectAt-76,83,152,27,'#0f1b37');box(reflectAt-76,85,152,2,spill);
    text(other[0],reflectAt,97,15,spill,138);
    for(let j=0;j<4;j++){
      const x=39+119*j;
      box(x,143,27,2,'#f7f6ff');
      light(x,144,46,12,'#73ceffc9');
      for(const k of [0,16])circle(x+k,144,3.6,'#eefaff');
    }
    c.restore();
    // Wet brushed aluminium frame; door pulls and safety decals.
    const door=[1,3,4,5][i%4]*64;
    box(door+4,84,123,95,'#0c172963');
    for(let j=0;j<=8;j++){
      const x=j*64;
      box(x,61,5,119,'#131421');box(x+5,62,1.2,116,'#afc4d3');
      box(x+7,62,2,118,'#0f172682');
      if(j<8){
        box(x+5,81,59,3,'#161a2a');box(x+5,84,59,1,'#d3e8ff8f');
        box(x+6,129,57,2,j%2===0?hue+'a2':'#f4f3e6a2');
        box(x+12,86,1,87,'#eefbff56')
      }
    }
    for(const d of [-1,1]){
      const x=door+66+d*8;
      box(x,119,3,27,'#161423');box(x,119,1.4,26,'#eaf6ff');
      box(x+8*d-6,132,12,4,'#e4f6ff');box(x+8*d-5,133,10,2,'#4799bc')
    }
    const ad=entry<=192?402:73;
    // Tiny illuminated product frame with a shadowed return.
    box(ad-2,93,42,53,'#1c1729b0');
    box(ad,94,38,49,cream);box(ad+1,95,36,33,hue);
    if(diner){
      circle(ad+19,111,14,'#ffe7c6');
      circle(ad+19,111,11,one(['#ba542a','#b97331','#854a34']));
      for(let j=0;j<6;j++)circle(ad+12+guests()*13,105+guests()*13,2,j%2?'#f6cd71':'#44814c');
      circle(ad+15,107,4.5,'#fff2d5');circle(ad+15,107,2.8,'#ffbd3a');
    }else text(['新','旬','春','祭'][i%4],ad+19,112,25,'#fffdee',30);
    box(ad+5,132,28,3,'#661735');box(ad+5,137,20,1,'#584558');
    box(0,174,512,18,metal);box(0,175,512,2,'#818194');
    box(0,54,512,12,metal);box(0,62,512,2,cream);
    // Glazed tile jambs and light spilling onto the soffit.
    for(const x of [0,493]){
      box(x,54,19,131,grad([metal,'#51424e',metal],x,0,x+19,0));
      for(let y=57;y<183;y+=8)box(x,y,19,.85,'#131a29af');
      box(x+4,56,1,123,'#b5cde14b')
    }
    for(let x=45;x<512;x+=83)light(x,65,36,22,bright+'68');
    const timber=[2,3,5,11,15].includes(i),pale=i%3===2;
    const ink=timber?'#fff6cd':pale||i===0?'#142034':i%3===1?hue:'#fff7e4';
    const bg=timber?(i%2?'#451f22':'#123332'):pale?'#f3ebdc':i%3===1?'#131d35':hue;
    box(0,0,512,54,bg);
    if(timber){
      for(let x=0;x<512;x+=7){
        box(x,2,4,49,'#d6925b39');box(x+4,2,1,49,'#2907109e');
      }
      for(let j=0;j<4;j++){
        const x=49+j*121;
        light(x,8,75,59,'#ffbf6f67');box(x-10,3,20,3,'#fff1c8')
      }
    }else{
      box(0,0,512,4,hue);box(0,48,512,5,hue);
      box(0,0,512,53,grad(['#10122166','#ffffff21','#ffffff06','#16133342'],0,0,0,53));
    }
    box(0,51,512,3,'#0a0d1a8e');
    if(i===0){
      circle(46,26,19,ink);circle(46,26,8,'#f2887c');circle(46,26,2,ink);
      for(let j=0;j<4;j++)box(68+j*4,15+j*2,1.5,24-j*4,ink)
    }else if(timber){
      box(22,9,37,35,'#bf3022');c.strokeStyle='#ffdd92';c.lineWidth=1;c.strokeRect(25,12,31,29);
      text(shops[i][0].slice(-1),40,26,25,ink,27,700);
    }else if(i===1||i===14){
      for(let j=0;j<3;j++){
        box(20+11*j,12+j*2,9,29-j*2,ink);
        box(21+11*j,31,7,2,bg)
      }
    }else if(i===4||i===9){
      box(17,22,39,9,ink);box(32,7,9,39,ink)
    }else{
      circle(42,26,16,ink);circle(42,26,13,bg);circle(42,26,9,ink)
    }
    c.shadowColor=timber?'#ffba66':hue;c.shadowBlur=i%3===1||timber?8:0;
    text(shops[i][0],227,26,timber?34:36,ink,291);
    c.shadowBlur=0;
    box(403,9,1.2,32,ink);
    text(shops[i][1],459,26,17,ink,86);
    for(const x of [7,505])for(const y of [7,45])circle(x,y,1.5,'#0913238a');
  }
  const signs=['蒼月館','ネオン横丁','シネマ','大衆酒場','みどり薬局','焼肉坂','夜桜','回転寿司','天の川','純喫茶','星雲座','餃子小路','本と旅','ラーメン','カラオケ','楽器店','ゲーム館','花火堂','青写真','串焼き','百貨店','牛丼','パーラー','やきとり'];
  function blade(i){
    let col=hex(glowColors[i%8]),s=signs[i], dark=i%5===1||i%5===3, pale=i%5===2;
    box(0,0,128,512,dark?'#111329':pale?'#fff1d1':col);
    box(0,0,128,512,grad(['#030b2185','#3e3e6508','#e0faff12','#09112417','#03132e8e'],0,0,128,0));
    for(let j=0;j<5;j++)box(6,30+108*j,116,7,'#fffbd509');
    c.strokeStyle=dark?col:pale?'#db4c66':'#fff1d5';c.lineWidth=3;c.strokeRect(7,7,114,498);
    c.shadowColor=col;c.shadowBlur=dark?18:0;
    const ink=dark?col:pale?'#b11945':'#fff7df';
    if(i%4){text(['','◆','●','◎'][i%4],64,45,38,ink,80)}
    else {box(43,40,42,10,ink);box(59,24,10,42,ink)}
    for(let j=0;j<s.length;j++)text(s[j],64,77+356*(j+.5)/s.length,Math.min(85,340/s.length),ink,97);
    text(1+i%6+'F',64,469,41,ink);
    c.shadowBlur=0;
  }
  const adHues=[0x667dff,0xff4279,0x2bdff4,0xff8c3a,0x716aff,0xc23eef,0x31cfae,0xff4765,0x4c7bff,0xf771bd,0x32d4de,0xff8849];
  function poster(i){
    const accent=hex(adHues[i]);
    const star=(x,y,s,col='#ffffff')=>{
      c.fillStyle=col;c.beginPath();c.moveTo(x,y-s*1.35);
      c.quadraticCurveTo(x,y,x+s,y);c.quadraticCurveTo(x,y,x,y+s*1.35);
      c.quadraticCurveTo(x,y,x-s,y);c.quadraticCurveTo(x,y,x,y-s*1.35);c.fill();
    };
    function path(a,col){c.fillStyle=col;c.fill(new Path2D(a))}
    box(0,0,512,480,grad([accent,'#27164d','#090f28'],0,0,470,480));
    for(let a=0;a<38;a++) circle(I(512),I(480),r()*3,'#ffffff55');
    if(i===0||i===9){
      // A stylised original portrait on the corner screen
      const hair=i===0?'#171a49':'#521b54',hi=i===0?'#6553ff':'#f043a8';
      box(0,0,512,480,grad([accent,'#b391ff','#ff95be'],0,0,160,480));
      circle(343,202,237,'#f7c9dc');circle(329,181,205,hair);
      path('M150 112Q275 -66 477 43Q526 96 458 265Q382 370 509 480L-20 480Q113 376 150 112',hair);
      path('M277 247Q288 347 202 369L335 477L448 327Q356 350 383 209Z','#f8a39d');
      path('M312 193L383 239L353 323L280 351Z','#d36192');
      path('M156 141Q156 223 124 249L150 263Q159 295 175 327Q194 360 312 298Q412 252 421 132Q364 -39 156 141','#ffe1d6');
      path('M139 210Q254 191 312 135L341 227Q352 230 391 210L407 114L275 51L141 122Z','#eb8fad');
      path('M164 216Q207 174 267 199Q223 239 174 221Z','#fff8ed');
      circle(202,206,21,'#352764');circle(204,210,14,hi);circle(201,203,8,'#141842');circle(212,201,6,'#fffaff');
      path('M151 194L171 197Q206 164 273 200Q202 181 172 209Z',hair);
      path('M163 282L207 278L173 289Z','#a8456e');
      for(let b=0;b<5;b++)line(202+b*7,238,194+b*7,251,'#ffada7',2);
      path('M110 185Q99 31 295 -13Q446 -38 478 88Q412 139 350 264Q302 195 340 103Q317 144 244 170L264 119Q152 214 104 213Q141 195 154 154Z',hair);
      path('M106 168Q199 22 364 22Q206 37 106 168M218 155Q301 43 379 38Q262 95 218 155M348 223Q353 73 481 77Q388 91 348 223',hi);
      path('M179 383L269 332L318 422L386 324L511 364L548 499L109 507Z','#24284e');
      path('M290 410Q450 358 409 216Q512 363 290 410M314 444Q486 384 444 256Q493 393 314 444',hi);
      circle(394,199,58,'#22193c');circle(401,199,48,hi);circle(406,199,41,'#17193b');circle(407,202,27,accent);circle(408,202,21,'#24165c');
      c.strokeStyle='#1d173c';c.lineWidth=20;c.beginPath();c.arc(258,160,155,-1.3,.17);c.stroke();
      star(410,199,20);star(67,221,12);star(134,75,21);star(289,353,12);star(471,132,20);
      const msg=i===0?'藍の夜':'夢心地';
      for(let j=0;j<3;j++){text(msg[j],56,66+j*105,84,'#201636',84);text(msg[j],52,62+j*105,84,'#fff',84)}
      text(i===0?'AOI / BLUE HOUR':'MIRAI / DREAM',26,414,49,'#fff',443,900,'left');
      text('N E W   S I N G L E   •   O U T   N O W',29,455,17,'#f2e5ff',439,800,'left');
    }else if(i===1||i===6||i===10){
      const flavor=i===1?'桃':i===6?'翠':'碧';
      box(0,0,512,480,grad([accent,'#fff5b1',accent],0,0,390,480));
      for(let k=0;k<72;k++){
        let x=I(512),y=I(480),s=I(11)+2;
        circle(x,y,s,'#ffffff55');circle(x+s/3,y-s/2,s/4,'#fff');
      }
      c.save();c.translate(332,236);c.rotate(.29);
      box(-93,-170,186,340,'#edf9ff');
      box(-102,-150,204,300,grad(['#8a8aab',accent,'#fffdf4',accent,'#49274f'],-102,0,102,0));
      box(-96,-160,192,5,'#76727d');box(-99,150,198,14,'#969ba4');
      circle(0,0,81,'#ffffee');text(flavor,0,-4,132,accent,152);
      text('S O D A',0,112,31,'#ffffff');text('東京天然水',0,-111,24,'#1a2251');
      c.restore();
      text(flavor,92,103,151,'#fff',155);
      text('ソーダ',110,211,52,'#161333',187);
      text('TOKYO',109,262,53,'#161333',188);
      text('SPARKLING',110,307,29,'#161333',183);
      box(0,428,512,52,accent);
      text('一瞬で、はじける。',256,454,31,'#fff',445);
      star(428,165,28);star(164,347,16);
    }else if(i===2||i===7){
      const col=i===2?'#093459':'#66082d';
      box(0,0,512,480,col);
      for(let j=0;j<19;j++)box(0,74+j*17,512,1,accent);
      for(let j=0;j<9;j++) {circle(253,228,185-j*18,accent);circle(253,228,181-j*18,'#161332')}
      circle(253,228,84,accent);circle(253,228,14,'#fff');
      c.save();c.translate(257,221);c.rotate(-.16);
      text(i===2?'NIGHT':'ECHO',3,4,132,'#000426',444);
      text(i===2?'NIGHT':'ECHO',0,0,132,'#fff',444);
      text('T O K Y O  •  0 3',0,81,31,accent);
      c.restore();
      text(i===2?'レコードの街':'ミュージックホール',256,441,39,'#fff',452);
      star(91,91,27);star(419,365,26);
    }else if(i===3||i===8){
      box(0,0,512,480,grad(['#161545',accent,'#a64d76'],0,0,0,428));
      circle(310,233,134,i===3?'#ffe88c':'#bdeaff');
      for(let j=0;j<12;j++)box(152,224+j*12,307,1+j/2,accent);
      for(let j=0;j<38;j++){
        let x=I(512),h=I(137)+86;box(x,475-h,38,h+9,'#10102b');
        for(let y=490-h;y<433;y+=11) if(r()<.65)box(x+4,y,24,2,accent);
      }
      text(i===3?'夕凪':'月影',31,108,164,'#fff',345,900,'left');
      text(i===3?'海へ、出かけよう。':'街に、灯りを。',29,217,36,'#fff',425,700,'left');
      text('C I T Y   E X P R E S S',255,431,40,accent,448);
    }else{
      for(let j=0;j<4;j++){
        c.strokeStyle=accent;c.lineWidth=6;
        c.beginPath();c.arc(260,225,179-j*24,-1+j*.87,2+j*1.6);c.stroke();
      }
      star(255,217,139,accent);
      text(i===4?'宙':i===5?'閃':'光',259,220,201,'#fff',228);
      text(i===4?'S O R A':i===5?'FLASH':'L A M P',256,398,74,'#fff',451);
      text('S H I B U Y A    T O K Y O',256,455,19,accent);
    }
    for(let y=0;y<480;y+=4) box(0,y,512,1,'#120a251f');
  }
  const windows=[],fronts=[],blades=[],ads=[];
  for(let i=0;i<16;i++) windows.push(tile(i%8*384,Math.floor(i/8)*512,384,512,()=>windowBank(i)));
  for(let i=0;i<18;i++) fronts.push(tile(i%6*512,1024+Math.floor(i/6)*192,512,192,()=>shop(i)));
  for(let i=0;i<24;i++) blades.push(tile(i*128,1600,128,512,()=>blade(i)));
  for(let i=0;i<12;i++){
    const wide=i===5||i===11;
    ads.push(tile(i%6*512,2112+Math.floor(i/6)*480,512,wide?340:480,()=>{if(wide)c.scale(1,340/480);poster(i)}));
  }
  const strips=[
    tile(2560,2452,512,78,()=>{
      box(0,0,512,78,'#061731');
      box(0,72,512,4,'#18cdfc');
      c.shadowBlur=12;c.shadowColor='#09cafd';
      text('渋 谷 駅 前',256,37,52,'#adffff',444);c.shadowBlur=0;
    }),
    tile(2560,2530,512,62,()=>{
      box(0,0,512,62,'#090f21');
      text('S H I B U Y A   /   T O K Y O',256,32,31,'#fffcf5',440);
    }),
    tile(2560,2932,352,74,()=>{
      box(0,0,352,74,'#190e2b');box(0,69,352,4,'#ff5e94');
      text('海 月 劇 場',176,35,49,'#ffea95',314);
    }),
    tile(2560,3006,352,66,()=>{
      box(0,0,352,66,'#090d23');text('K U R A G E',176,33,36,'#fff',286);
    })
  ];
  // The small panels, vending fronts, and the eight roof signs share one atlas.
  const machines = tile(2912,2932,128,140,()=>{
    box(0,0,128,140,'#dedce6');box(3,0,122,94,'#14243f');
    box(6,3,116,88,grad(['#cbefff','#ffffff','#bfe6ed'],0,1,0,91));
    for(let i=0;i<4;i++){
      let y=5+i*21;
      for(let k=0;k<11;k++){
        const x=8+10.4*k;
        let col=pick(['#da2b29','#2271df','#971e44','#ffa820','#1a986e','#a9a5a1']);
        box(x+1,y+1,5,3,'#628188');box(x,y+3,7,10,col);
        box(x+1,y+5,5,3,'#fff3e7');box(x,y+13,7,1,'#2d315b');
        box(x-2,y+14,11,5,'#46619b');box(x,y+15,7,2,'#ffffff');box(x+1,y+18,5,2, i<3?'#2e8bff':'#f9432b');
      }
    }
    box(4,95,86,10,'#f1f8ff');text('TOKYO WATER',46,101,8,'#2361a3',69);
    box(91,97,31,25,'#3b5067');box(94,101,24,7,'#162039');text('120',113,105,6,'#6beff2',20);
    box(5,117,79,17,'#495b78');box(9,119,71,10,'#16223d');box(97,113,17,3,'#ef5037');
  });
  const headers=['道 玄 坂','Q N I G H T','SHIBUYA','シ ネ マ 通 り','渋 谷 有 線','サ ウ ナ 東 京','新 星 電 機','空 色 書 店'];
  const logos=headers.map((label,j)=>tile(2048,2112+j*60,512,60,()=>{
    const hue=hex(glowColors[(j+3)%8]);
    box(0,0,512,60,'#161327');box(3,3,506,2,hue);box(3,55,506,2,hue);
    c.shadowColor=hue;c.shadowBlur=10;text(label,256,31,42,'#f5f3ff',428);
    c.shadowBlur=0;
  }));
  // Split the existing 32x48 solid swatch. No larger texture, extra
  // texture allocation, material, dynamic reflection or compositing pass.
  // Opaque glazed bays with subtle edge reflections.
  const bridgePane=tile(3040,3020,32,24,()=>{
    box(0,0,32,24,grad(['#527087','#2b465f','#21364c'],0,0,0,24));
    box(0,0,32,1.8,'#718597');box(0,22,32,2,'#394c60');
    // Four narrow bays baked into the same tile; only vertex-colour
    // tone may vary between stretches. Frames require no extra triangles.
    for(let i=0;i<4;i++){
      const x=i*8;
      if(i%2)box(x,1.8,8,20.2,'#718ba520');
      box(x,0,1,24,'#8195a8');
    }
    box(0,11.8,32,.65,'#566c80');
  });
  const solid=tile(3040,3044,32,24,()=>box(0,0,32,24,'#ffffff'));
  solid[0]+=solid[2]*.5;solid[1]+=solid[3]*.5;solid[2]=solid[3]=0;
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  adHues[5]=0xff3451;adHues[11]=0xf649d1;
  if(false){
    for(let n=0;n<2;n++){
      const img=new Image();
      img.onload=()=>{
        tile(2560,2112+n*480,512,340,()=>{
          c.drawImage(img,0,0,512,340);
          for(let y=0;y<340;y+=3)box(0,y,512,1,'#1007251a');
        });
        map.needsUpdate=true;if(typeof window!=="undefined")window.dispatchEvent(new Event("billboards-ready"));
      };
      img.src=new URL('./ad'+(n+1)+'.webp',import.meta.url).href;
    }
  }
  return {map,windows,fronts,blades,ads,adHues,solid,bridgePane,strips,machines,logos};
}

// Share the cars' filtered night skyline. Only office windows and the
// lower pane of each shop respond to view angle, leaving signs and masonry
// intact. The world-space eye vector is interpolated before normalization.
function facadeMaterial(map){
  const mat=new T.MeshBasicMaterial({map,vertexColors:true});
  mat.userData.facade=true;
  mat.customProgramCacheKey=()=> 'district-glass-2';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.districtSky={value:lightProbe};
    const vary='varying vec3 districtRay; varying vec3 districtEye;\n';
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      districtEye=position-cameraPosition;
      districtRay=reflect(districtEye,normal);
    `);
    shader.fragmentShader=vary+'uniform sampler2D districtSky;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 px=vec2(vMapUv.x,1.-vMapUv.y)*${S}.;
      if(px.y<1600.){
        float office=1.-step(1024.,px.y);
        float bank=mod(floor(px.x/384.),4.);
        float wide=step(2.,bank);
        float rows=mix(192.,512.,office);
        vec2 unit=vec2(mix(512.,384.,office),rows);
        vec2 local=(mod(px-vec2(0.,1024.),unit)-3.5)/(unit-7.);
        float columns=mix(8.,bank<.5?6.:bank<1.5?8.:bank<2.5?10.:7.,office);
        float x=fract(local.x*columns);
        float y=mix(local.y,fract(local.y*8.),office);
        float wall=mix(.1,bank<.5?.10:bank<1.5?.055:.033,office);
        float top=mix(.34,mix(.16,.07,wide),office);
        float bottom=mix(.90,mix(.76,.92,wide),office);
        float glass=smoothstep(0.,.055,min(min(x-wall,1.-x-.03),min(y-top,bottom-y)));
        vec3 ray=normalize(districtRay);
        vec3 dir=normalize(districtEye);
        float edge=clamp(1.-.5*length(dir-ray),0.,1.);
        // Same street-scale parallax as the paint. Blend away pane
        // edges as they shrink below a pixel on a distant facade.
        vec3 block=districtEye+cameraPosition;
        float distant=smoothstep(37.,105.,length(districtEye));
        glass=mix(glass,.46,distant);
        vec2 uvCity=vec2(.5+atan(ray.x,ray.z)*.159155+.006*block.x+.004*block.z,
                         clamp(.505+.48*ray.y,.01,.99));
        vec3 sky=texture2D(districtSky,uvCity,.5).rgb;
        // Fresnel glints move along each frame. Reduce the reflected
        // contribution on the illuminated interiors and near the skyline.
        float litPane=smoothstep(.08,.49,dot(diffuseColor.rgb,vec3(.21,.72,.07)));
        float spec=(mix(.16,.24,office)+.42*edge*edge)*(1.-.80*distant)*(1.-.57*litPane);
        float trim=1.-smoothstep(.008,.033,abs(x-wall));
        diffuseColor.rgb+=vec3(.064,.091,.123)*trim*edge*(1.-distant)*smoothstep(top,top+.07,y)*(1.-smoothstep(bottom-.06,bottom,y));
        diffuseColor.rgb+=glass*spec*sky*(1.-diffuseColor.rgb);
      }
    `);
  };
  return mat;
}

function diffuse(){
  const q=document.createElement('canvas');q.width=q.height=128;
  const ctx=q.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [s,a] of [[0,.62],[.32,.49],[.53,.31],[.75,.09],[1,0]])g.addColorStop(s,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(q);
}
const idUV=[0,0,1,1];
const sub=(uv,a,b,c=0,d=1)=>[uv[0]+a*uv[2],uv[1]+c*uv[3],(b-a)*uv[2],(d-c)*uv[3]];
const point=(f,t,offset=0)=>[f.x+f.nz*t+f.nx*offset,f.z-f.nx*t+f.nz*offset];
function face(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
  return {x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,nx:-dz/w,nz:dx/w,w};
}
function geo(){
  return {v:[],u:[],c:[],i:[]};
}
const color=new T.Color();
function quad(g,a,b,c,d,uv,col=0xffffff){
  const n=g.v.length/3;
  g.v.push(...a,...b,...c,...d);
  let [u,v,w,h]=uv;g.u.push(u,v,u+w,v,u+w,v+h,u,v+h);
  color.setHex(col);for(let i=0;i<4;i++)g.c.push(color.r,color.g,color.b);
  g.i.push(n,n+1,n+2,n,n+2,n+3);
}
function batch(scene,g,material,name){
  if(!g.i.length)return;
  const buf=new T.BufferGeometry();
  buf.setAttribute('position',new T.Float32BufferAttribute(g.v,3));
  buf.setAttribute('uv',new T.Float32BufferAttribute(g.u,2));
  buf.setAttribute('color',new T.Float32BufferAttribute(g.c,3));
  buf.setIndex(g.i);buf.computeBoundingSphere();
  if(material.userData.facade)buf.computeVertexNormals();
  const mesh=new T.Mesh(buf,material);mesh.name=name;scene.add(mesh);return mesh;
}
const at=(a,y)=>[a[0],y,a[1]];
// PLATEAU's outlines use map axes (east, south). With Y up, clockwise rings in
// this coordinate plane give a positive roof normal and outward-facing walls.
const {min,max,abs,floor,hypot}=Math;
const SECTOR=55;
const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
const range=(x,a,b)=>max(a,min(b,x));
const hubs=[[186,9],[80,7],[210,-93],[209,-172]];
const radius=(x,z)=>min(...hubs.map(([u,v])=>hypot(x-u,z-v)));
function prepare(b){
  const p=[];
  for(const a of b.p){
    const last=p[p.length-1];
    if(!last||hypot(a[0]-last[0],a[1]-last[1])>.045)p.push(a);
  }
  if(p.length<3)return null;
  if(hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.045)p.pop();
  if(p.length<3)return null;
  let area=0,l=Infinity,r=-Infinity,t=Infinity,u=-Infinity;
  for(let i=0;i<p.length;i++){
    const a=p[i],q=p[(i+1)%p.length];
    area+=a[0]*q[1]-a[1]*q[0];l=min(l,a[0]);r=max(r,a[0]);t=min(t,a[1]);u=max(u,a[1]);
  }
  if(abs(area)<.55)return null;
  if(area>0)p.reverse();
  const x=(l+r)/2,z=(t+u)/2;
  return {p,x,z,l,r,t,u,area:abs(area)*.5,b};
}

export function makeCity(scene,omit=new Set()){
  const A=atlas();let r=random(819541);const I=n=>floor(n*r()),choose=a=>a[I(a.length)];
  const mat=new T.MeshBasicMaterial({map:A.map,vertexColors:true});
  const shellMat=facadeMaterial(A.map);
  const glow=new T.MeshBasicMaterial({map:diffuse(),vertexColors:true,blending:T.AdditiveBlending,
    opacity:.245,transparent:true,depthWrite:false,side:T.FrontSide,fog:false});
  const lit=[],solid=A.solid, districts=new Map(), view=[];
  const center=group=>[floor(group.x/SECTOR),floor(group.z/SECTOR)];
  for(let iLot=0;iLot<buildings.length;iLot++){
    const b=buildings[iLot];
    if(b.key==='109'||omit.has(iLot))continue;
    const elevated=spans.has(iLot);
    for(const p of elevated?[b.p]:bases[iLot]??[b.p]){
      const m=prepare({...b,p});if(!m)continue;
      if(elevated){m.supports=bases[iLot];m.lot=iLot}
      const [i,j]=center(m),key=i+' / '+j;
      if(!districts.has(key))districts.set(key,[]);
      districts.get(key).push(m);
    }
  }
  const cladding=[0x151b31,0x19172e,0x242a42,0x171d30,0x151d34,0x302744];
  const ads=[0,1,2,3,6,7,8,9,10];
  const surface=[0xdee4fb,0xaab3ce,0xb0c4d7,0xd6d5ea,0x9fa9c6,0xd6ddff];
  let shell,detail,h,g;
  const wall=(a,b,y,Y,uv,col)=>quad(g,at(a,y),at(b,y),at(b,Y),at(a,Y),uv,col);
  const panel=(f,l,w,y,Y,uv,d=0,col=0xffffff)=>wall(point(f,l,d),point(f,w,d),y,Y,uv,col);
  function aura(f,center,width,y,Y,depth,col){
    const a=point(f,center-width*.5,depth),b=point(f,center+width*.5,depth);
    quad(h,at(a,y),at(b,y),at(b,Y),at(a,Y),idUV,col);
  }
  function reflection(f,x,color,power=1){
    const a=point(f,x,1.1);
    lit.push({x:a[0],z:a[1],color,power});
  }
  function ledge(f,l,w,y,Y,d,tex,col=0x1c2036,flank=0x090c1a,start=0,back=false){
    const a=point(f,l,start),b=point(f,w,start),c=point(f,l,d),e=point(f,w,d);
    wall(c,e,y,Y,tex,col);wall(a,c,y,Y,solid,flank);wall(e,b,y,Y,solid,flank);
    if(back)wall(b,a,y,Y,solid,flank);
    quad(g,at(c,Y),at(e,Y),at(b,Y),at(a,Y),solid,0x313955);
    quad(g,at(a,y),at(b,y),at(e,y),at(c,y),solid,flank);
  }
  function blade(f,offset,y,size,i){
    const col=glowColors[i%8],d=range(size*.18,.77,1.3);
    ledge(f,offset-.148,offset+.148,y,y+size,d,solid,0x1d213f,0x252538);
    panel(f,offset-.076,offset+.076,y+.08,y+size-.08,solid,d+.016,col);
    const corners=[point(f,offset-.16,.04),point(f,offset-.16,d),point(f,offset+.16,d),point(f,offset+.16,.04)];
    for(let k=0;k<4;k+=2){
      let a=corners[k],b=corners[k+1];
      wall(a,b,y+.055,y+size-.055,A.blades[i]);aura(face(a,b),0,3.6,y-1.4,y+size+1.4,.04,col);
    }
  }
  function billboard(f,x,y,w,ht,i,header=0){
    const l=x-w*.5,r=x+w*.5,Y=y+ht,col=A.adHues[i];
    g=shell;
    ledge(f,l-.11,r+.11,y-.13,Y+.14,.30,solid,0x111427);
    panel(f,l,r,y,Y,A.ads[i],.345);
    panel(f,l,r,y-.11,y-.045,solid,.35,col);
    if(header){
      const h=min(2.34,w/8.3);
      ledge(f,l-.11,r+.11,Y+.16,Y+h+.16,.33,A.logos[header],0xffffff);
    }
    aura(f,x,w*1.45,y-ht*.27,Y+ht*.27,.385,col);reflection(f,x,col,.94);
  }
  function roofSign(f,y,logo){
    const w=min(15,f.w*.83),ht=w*.144,half=w*.5;
    // Place the support posts behind the parapet, down to the actual roof.
    for(const s of [-1,1]){
      const t=half*s*.78;
      ledge(f,t-.08,t+.08,y-.10,y+.58,-.71,solid,0x696c7b,0x25223a,-.88,true);
    }
    ledge(f,-half,half,y+.53,y+.53+ht,-.61,A.logos[logo],0xffffff,0x20253a,-.94,true);
    aura(f,0,w*1.27,y-.6,y+ht+1.38,-.58,glowColors[(logo+3)%8]);
  }
  function office(f,base,top,idx,tint){
    const rows=max(1,Math.round((top-base)/26)),cols=max(1,Math.round(f.w/19));
    const dx=f.w/cols,dy=(top-base)/rows;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      // Crop on pane boundaries. Different buildings no longer start
      // with the very same corner of the atlas, even on short walls.
      const seed=Math.abs(Math.floor(f.x*293+f.z*431+i*139+j*557));
      const family=idx%4,columns=[6,8,10,7][family];
      const bank=A.windows[(idx+((i*3+j+seed%3)%4)*4)%16];
      const count=range(Math.round(dx/2.38),1,columns);
      const floors=range(Math.round(dy/3.25),1,8);
      const start=seed%(columns-count+1),first=(seed>>>4)%(9-floors);
      const uv=sub(bank,start/columns,(start+count)/columns,first/8,(first+floors)/8);
      const n=shell.c.length;
      panel(f,-f.w*.5+i*dx,-f.w*.5+(i+1)*dx,base+j*dy,base+(j+1)*dy,uv,0,tint);
      // Grazing street lights wash the lower floors. Taper over the
      // full elevation, independent of how many atlas rows it covers.
      const key=.85+.11*f.nx-.08*f.nz;
      for(let k=0;k<4;k++){
        const u=(j+(k>1?1:0))/rows,feet=1-u;
        const shine=.92+.13*feet+.1*u*u;
        const v=n+k*3;
        shell.c[v]*=key*(shine+.12*feet*feet);
        shell.c[v+1]*=key*shine;
        shell.c[v+2]*=(key+.10)*shine;
      }
    }
  }
  function vending(f,t){
    const [x,z]=point(f,t,.32), y=ground(x,z);
    // Embedded into its shop wall; leave the actual road free.
    if(isRoad(x,z)||!isWalk(x,z))return;
    ledge(f,t-.58,t+.58,y-.11,y+1.819,.54,solid,0xe3dde6,0x717590);
    panel(f,t-.54,t+.54,y+.21,y+1.76,A.machines,.553);
    panel(f,t-.535,t+.535,y+.02,y+.14,solid,.556,0x24223b);
    aura(f,t,2.2,y+.3,y+2.45,.592,0xbbe6ff);
  }
  function shops(f,y,Y,level,tint,accent){
    const W=f.w*.5, n=max(1,Math.round(f.w/10.4)),w=f.w/n;
    const shop=I(18), street=level>=2;
    for(let i=0;i<n;i++){
      const a=-W+i*w,b=a+w,s=(shop+i*5)%18,col=glowColors[s%8];
      const p=point(f,a),q=point(f,b);
      const low=ground(...p),high=ground(...q),dy=max(low,high)+.1;
      const sill=min(Y-.85,(low+high)*.5-.02);
      g=shell;
      // The buried plinth absorbs local changes of grade without visibly
      // sloping the lintel, lettering or upper-floor windows.
      panel(f,a,b,y,sill,solid,0,0x1d1c2e);
      panel(f,a,b,sill,Y,A.fronts[s],0,street?0xffffff:tint);
      // Bake contact shading into existing vertices; no GPU work added.
      for(let i=shell.c.length-12;i<shell.c.length-6;i++)shell.c[i]*=.74;
      if(w<3.85||Y-dy<2.68)continue;
      g=detail;
      const sign=Y-min(1.14,(Y-dy)*.26);
      panel(f,a+.03,b-.03,sign,Y,sub(A.fronts[s],0,1,.72,1),.10);
      if(street){
        ledge(f,a+.015,b-.015,sign-.18,sign+.035,.67,solid,0x172038,0x25283e);
        panel(f,a+.19,b-.19,sign-.135,sign-.064,solid,.692,i%3===0?0xffeb92:col);
        panel(f,a,a+.16,y,Y,solid,.121,accent);
        // A shallow, shadowed glazing return at the doors makes depth
        // apparent from a moving car. It sits wholly under the existing hood.
        if(w>5.2){
          const t=a+w*[1,3,4,5][s%4]/8;
          wall(point(f,t,.03),point(f,t,.112),sill,sign-.18,solid,0x44526b);
          wall(point(f,t+w/4,.112),point(f,t+w/4,.03),sill,sign-.18,solid,0x53617b);
          const stripA=point(f,t,.42),stripB=point(f,t+w/4,.42);
          quad(g,at(point(f,t,.23),sign-.191),at(point(f,t+w/4,.23),sign-.191),at(stripB,sign-.191),at(stripA,sign-.191),solid,0xffecd1);
        }
        // Match the spill under the canopy to the colour of its light box.
        // A short, much softer bounce sits low over the entrance glass.
        const kitchen=s===2||s===3||s===5||s===11||s===15;
        const spill=kitchen?0xffac61:col;
        aura(f,(a+b)*.5,w*1.1,sign-1.22,Y+.87,.717,spill);
        if(w>5.2){
          const doorCenter=a+w*([1,3,4,5][s%4]+1)/8;
          aura(f,doorCenter,w*.57,sill+.18,sign+.3,.178,kitchen?0xb06634:0x45688d);
          panel(f,doorCenter-w/8-.1,doorCenter+w/8+.1,sill-.035,sill+.11,solid,.132,0x495266);
        }
        if(r()<.17&&w>6.1){
            const clear=[b-1.46,b-.87,b-.28].every(t=>!isRoad(...point(f,t,.62)));
            if(clear)vending(f,b-.87);
          }
      }else panel(f,a+.03,b-.03,sign-.12,sign-.04,solid,.14,col);
    }
    g=shell;
  }
  function roofBox(x,z,w,l,y,Y,col){
    const a=[x-w/2,z+l/2],b=[x+w/2,z+l/2],c=[x+w/2,z-l/2],d=[x-w/2,z-l/2];
    wall(a,b,y,Y,solid,col);wall(b,c,y,Y,solid,0x13172a);wall(c,d,y,Y,solid,col);wall(d,a,y,Y,solid,0x1f2440);
    quad(g,at(a,Y),at(b,Y),at(c,Y),at(d,Y),solid,0x282d49);
  }
  function roof(m,y,soffit=false){
    const p=m.p, vertices=p.map(a=>new T.Vector2(...a));
    const tris=T.ShapeUtils.triangulateShape(vertices,[]);
    const N=g.v.length/3;
    color.setHex(0x282942);
    for(const a of p){g.v.push(a[0],y,a[1]);g.u.push(solid[0],solid[1]);g.c.push(color.r,color.g,color.b)}
    let best=0,anchor;
    for(const [i,j,k] of tris){
      const a=p[i],b=p[j],c=p[k],area=cross(a,b,c);
      if((area<0)!==soffit)g.i.push(N+i,N+j,N+k);else g.i.push(N+i,N+k,N+j);
      if(soffit||m.area<=50)continue;
      const A=hypot(b[0]-c[0],b[1]-c[1]),B=hypot(a[0]-c[0],a[1]-c[1]),C=hypot(a[0]-b[0],a[1]-b[1]);
      const perimeter=A+B+C;
      const radius=abs(area)/perimeter;
      if(radius>best){
        best=radius;
        anchor=[(A*a[0]+B*b[0]+C*c[0])/perimeter,(A*a[1]+B*b[1]+C*c[1])/perimeter];
      }
    }
    // A roof plant room fits in the incircle of a roof triangle, even on
    // concave and stepped buildings. No box can overhang the street.
    if(best>1.12&&r()<.74){
      const [x,z]=anchor,w=min(best,5.4),top=y+min(3.2,w*.92);
      g=detail;
      roofBox(x,z,w*1.33,w,y,top,0x25273d);
      if(best>1.76&&m.b.h>15&&r()<.47){
        const H=top+min(6.3,w*1.7);
        roofBox(x,z,.145,.15,top,H,0x626376);
        roofBox(x,z,.264,.263,H,H+.34,0xff2640);
        roofBox(x,z,1.76,.08,H-.76,H-.66,0x505069);
      }
      g=shell;
    }
  }
  function classify(f){
    // A facade is commercial only when it opens onto the actual pavement or
    // street rather than a blank party wall across a short distance.
    if(f.w<2.12)return 0;
    let sidewalk=false, lane=false, across=false;
    for(const d of [.92,2.35,4.3,7.2,10.4,13.5]){
      const x=f.x+f.nx*d,z=f.z+f.nz*d;
      if(d<4.4&&isWalk(x,z))sidewalk=true;
      if(isRoad(x,z)){
        if(d<=7.2)lane=true;
        if(d>=10)across=true;
      }
      if(d===4.3&&!lane&&!sidewalk)return 0;
    }
    return lane?(across?3:2):sidewalk?1:0;
  }
  // Keep service openings flush with the original wall. Small relief
  // details are in the existing 93 m near batch, above the road clearance.
  function service(f,bottom,top,key){
    const W=f.w/2,Y=min(top,f.ground+3.48);
    const w=min(2.5,W*.61),left=-W+.32;
    g=shell;panel(f,-W,W,bottom,Y,solid,.006,0x333343);
    panel(f,left,left+2*w,f.ground-.32,Y-.4,solid,.017,0x141827);
    panel(f,left+.09,left+2*w-.09,f.ground-.18,Y-.52,solid,.028,0x505360);
    const a=W-min(1.68,W*.53),b=W-.23;
    panel(f,a,b,f.ground-.23,Y-.62,solid,.031,0x192438);
    panel(f,a+.08,b-.08,f.ground+.84,Y-.75,solid,.038,0x886a50);
    g=detail;
    for(let y=f.ground+.08;y<Y-.54;y+=.145){
      panel(f,left+.09,left+2*w-.09,y,y+.027,solid,.041,0x202536);
    }
    panel(f,a+.05,b-.05,Y-.49,Y-.414,solid,.052,key%2?0xffdc98:0xe0f4ff);
    panel(f,a+.1,a+.14,f.ground+.73,f.ground+1.32,solid,.05,0xe1ddcf);
    panel(f,-W,W,Y-.18,Y-.045,solid,.072,0x1a1d2e);
    g=shell;return Y;
  }
  function trimWall(f,Y,top,key){
    if(f.w<4.6||top-Y<2||f.level<1)return;
    g=detail;
    const W=f.w*.5,a=-W+.22;
    // Accordion louvres, pipework, framing and thin sill shadows.
    if(key%3===0){
      panel(f,a,a+.095,Y,top-.09,solid,.058,0x2a2a37);
      panel(f,a+.056,a+.08,Y,top-.09,solid,.065,0xa9adbc);
      for(let y=Y+.55;y<min(top-.8,Y+13);y+=3.3)
        panel(f,a-.03,a+.13,y,y+.067,solid,.07,0x747787);
    }
    if(key%4===0&&top>Y+3){
      const x=W-1.76,y=Y+.4;
      ledge(f,x,x+1.37,y,y+.86,.225,solid,0x858793,0x3a3a48);
      panel(f,x+.08,x+1.08,y+.08,y+.78,solid,.235,0x232939);
      for(let j=0;j<10;j++)panel(f,x+.09,x+1.07,y+.12+j*.064,y+.141+j*.064,solid,.24,0x888c99);
      panel(f,x+1.16,x+1.31,y+.54,y+.67,solid,.24,0x1b5069);
    }
    if(f.w>8&&key%2){
      const n=Math.round(f.w/4);
      for(let j=0;j<=n;j++){
        const x=-W+.12+(f.w-.24)*j/n;
        panel(f,x-.08,x+.08,Y,top,solid,.03,0x424253);
        panel(f,x-.04,x-.012,Y,top,solid,.04,0x8b93a2);
      }
    }
    g=shell;
  }
  function generate(m){
    const {p,b,x,z}=m, base=ground(x,z);
    let low=base,high=base;
    const heights=p.map(a=>{const y=ground(...a);low=min(low,y);high=max(high,y);return y;});
    // Separate overhead decks from street-level walls. Leave headroom
    // for the high chase camera on the steep Sakurazaka approach.
    const bridge=!!m.supports;
    const floorY=bridge?high+8.2:low-.56;
    const top=max(high+1.75,base+max(1.8,b.h),floorY+1.35);
    if(bridge){
      g=shell;
      for(const [ring,outline] of m.supports.entries()){
        const part=prepare({p:outline});if(!part)continue;
        const q=part.p;
        if(shibuyaPortals(m.lot,ring,q,floorY,ground,(a,b,c,d,col,small)=>quad(small?detail:shell,a,b,c,d,solid,col)))continue;
        for(let i=0;i<q.length;i++){
          const f=face(q[i],q[(i+1)%q.length]);
          panel(f,-f.w/2,f.w/2,low-.8,floorY,f.w<2?solid:A.fronts[i%18],0,0xb6bed1);
        }
      }
    }
    const tone=choose(surface),trim=choose(cladding),index=I(16);
    const sides=p.map((a,i)=>{
      const j=(i+1)%p.length, f=face(a,p[j]);
      f.hero=feature(f);
      f.level=f.hero?3:classify(f);
      f.ground=max(heights[i],heights[j],ground(f.x,f.z));
      f.near=radius(f.x,f.z);
      return f;
    });
    let best=-1,score=0;
    for(let i=0;i<sides.length;i++){
      const f=sides[i],q=f.w*(f.level+.05);
      if(q>score){score=q;best=i}
    }
    let blades=0, adverts=0;
    for(let i=0;i<sides.length;i++){
      const f=sides[i],W=f.w*.5,reach=top-f.ground;
      const central=f.near<79||abs(f.z)<40&&f.x>-117&&f.x<218;
      const busy=f.level===3||central&&f.level>=2;
      const retail=!bridge&&f.level>0&&reach>3.1&&f.w>2.55&&(f.level>1||central||r()<.38);
      const key=abs(floor(f.x*73+f.z*113));
      const quiet=!bridge&&!f.hero&&!central&&f.level>0&&f.w>6.5&&reach>5&&
        (key%11===0||(f.x< -260&&f.z< -60&&key%3===0));
      const upper=quiet?service(f,floorY,top,key):retail?min(top,f.ground+4.18):floorY;
      g=shell;
      if(top-upper>.04){
        if(bridge&&(m.lot===1437||m.lot===1450)&&top-upper>1.6){
          // Use precisely the original office tessellation. All frames,
          // top/bottom caps and reflected sheen are baked into the tile.
          // No extra vertex, material, draw call, texture area, or pass.
          const height=top-upper;
          const n=max(1,Math.round(f.w/19)),rows=max(1,Math.round(height/26));
          for(let j=0;j<n;j++)for(let row=0;row<rows;row++){
            const l=-W+f.w*j/n,r=-W+f.w*(j+1)/n;
            const lo=upper+height*row/rows,hi=upper+height*(row+1)/rows;
            panel(f,l,r,lo,hi,A.bridgePane,0,(j+row)%5===1?0xdbe9f8:0xb4c8de);
          }
        } else if(f.w<1.48||top-upper<1.12)panel(f,-W,W,upper,top,solid,0,trim);
        else office(f,upper,top,index,retail?0xe1edff:tone);
      }
      if(!bridge&&!f.hero)trimWall(f,max(upper,f.ground+3.6),top,key);
      if(!retail||quiet)continue;
      shops(f,floorY,upper,f.level,tone,trim);
      if(f.level<2||reach<8.4)continue;
      const hero=f.hero;
      const neon=choose(glowColors);
      if(f.w>5.5&&(busy||r()<.32)){
        panel(f,-W+.06,W-.06,top-.29,top-.095,solid,.043,neon);
        if(busy&&r()<.5)panel(f,W-.26,W-.128,upper,top-.31,solid,.047,neon);
      }
      if(!hero?.full&&f.w>3.5&&blades<3&&r()<(busy ? .79 : .28)){
        const y=upper+.14,ht=min(top-y-.35,5.0+I(3));
        if(ht>3.16){
          g=detail;blade(f,-W+.48,y,ht,I(24));
          if(busy&&f.w>14.25&&r()<.45)blade(f,W-.51,y,min(ht*1.3,top-y-.16),I(24));
          g=shell;blades++;
        }
      }
      if((hero||adverts<2&&f.w>6.8&&r()<(busy ? .55 : .135))&&top-upper>5.6){
        const banner=hero?.heading||0,ad=hero?.id??choose(ads);
        const y=upper+(hero?.rise ?? .65);
        const ratio=(ad===5||ad===11 ? .664 : .924),room=top-y-.63;
        const width=min(hero?.width ?? 15.8, f.w-(hero?.full ? .68 : 1.78),room/(ratio+(banner ? .142 : 0)));
        if(width>4.2){
          billboard(f,0,y,width,width*ratio,ad,banner);adverts++;
          if(hero)landmark(f,upper,top,y,width,width*ratio,hero);
        }
      }
      if(!hero&&i===best&&busy&&f.w>9.1&&r()<.36&&reach>12){
        roofSign(f,top,choose([3,4,5,6,7]));
      }
    }
    g=shell;roof(m,top);
    if(bridge)roof(m,floorY,true);
  }
  // Track significant street fronts by their face midpoint, independent of
  // feature order in the source file. Artwork is original night-time dressing.
  function feature(f){
    if(f.w<6.4||f.x<18||f.x>227||f.z< -52||f.z>47)return;
    const at=(x,z)=>abs(f.x-x)<.55&&abs(f.z-z)<.55;
    if(at(173.95,-18.2))return {id:11,rise:2.74,heading:1,full:true,width:18,name:'q'};
    if(at(158.3,-24.15))return {id:2,rise:2.74,full:true,width:20,name:'q-side'};
    if(at(184.4,-28.6))return {id:8,rise:2.74,full:true,width:20,name:'q-side'};
    if(at(211.65,-31.15))return {id:5,rise:2,heading:2,width:26,name:'east'};
    if(at(222.55,.5))return {id:0,rise:2,width:14,name:'east'};
    if(at(129.4,-12.05))return {id:0,rise:.54,width:15.2,name:'arc'};
    if(at(126.45,21.45))return {id:1,rise:1.03,width:13.5};
    if(at(97.5,-10.85))return {id:3,rise:.47,width:17.6};
    if(at(68.2,-18.1))return {id:6,rise:.83,width:15.6,heading:2};
    if(at(43.9,-29))return {id:9,rise:.82,width:14.62};
    if(at(34.25,40.6))return {id:8,rise:1.38,width:18.2,name:'arc'};
    if(at(51.65,34.8))return {id:7,rise:.62,width:6.08};
  }
  function landmark(f,upper,top,y,w,ht,spec){
    const isQ=spec.name==='q'||spec.name==='q-side';
    const W=f.w*.5-.09, accent=isQ?0xc2e7ff:A.adHues[spec.id];
    g=shell;
    if(isQ||spec.name==='east'){
      const left=-W+.03,right=W-.03;
      ledge(f,left,right,upper+.045,y-.19,.256,A.strips[isQ?1:0],0xffffff);
      // Aluminum mullions, a dark stone cornice and a lighter lit edge.
      for(const side of [-1,1]){
        const x=(W-.12)*side;
        ledge(f,x-.10,x+.10,upper+.05,top-.05,.22,solid,0x5d6b81);
        panel(f,x-.036,x+.036,upper+.09,top-.1,solid,.254,accent);
      }
      const lineY=y+ht+(spec.heading?min(2.34,w/8.3)+.36:.28);
      if(lineY<top-.64){
        ledge(f,left,right,lineY,lineY+.23,.335,solid,0x2d344a);
        panel(f,left,right,lineY+.06,lineY+.143,solid,.35,accent);
        const cols=Math.round(W*2/1.45);
        for(let j=1;j<cols;j++){
          const x=W*(2*j/cols-1);
          panel(f,x-.051,x+.051,lineY+.236,top-.24,solid,.106,0x636c87);
        }
        for(let h=lineY+3.6;h<top-.7;h+=3.4)panel(f,left,right,h,h+.075,solid,.125,0x668da4);
      }
      if(spec.name==='q')roofSign(f,top,1);
      return;
    }
    // Narrow inset LED ribbons at selected larger corner facades.
    if(spec.name==='arc'){
      const x=w*.5+.58,slot=W-x-.42;
      if(slot>1.62){
        for(const s of [-1,1]){
          const t=s*(x+.5*slot);
          ledge(f,t-.5*slot,t+.5*slot,upper+.55,upper+min(12.4,slot*4.65),.19,A.blades[I(24)],0xffffff);
        }
      }
    }
    if(w>8&&y+ht+3.44<top&&!spec.heading){
      const l=-w*.5,r=w*.5;
      ledge(f,l,r,y+ht+.28,y+ht+.28+min(2,w*.138),.21,A.logos[f.x<107?0:2],0xffffff);
    }
  }
  const districtRoot=new T.Group();districtRoot.name='渋谷 | PLATEAU';
  scene.add(districtRoot);
  // Precompute district bounds, build geometry only when in range. Keep
  // neighboring districts warm behind the car, release distant GPU buffers.
  const records=[...districts].map(([id,group],idx)=>{
    const box=new T.Box3();
    for(const m of group){box.expandByPoint(new T.Vector3(m.l,0,m.t));box.expandByPoint(new T.Vector3(m.r,300,m.u))}
    return {id,group,box,seed:819541+idx*9391}
  });
  function build(s){
    const {id,group}=s;
    r=random(s.seed);
    shell=geo();detail=geo();h=geo();
    for(const m of group)generate(m);
    const main=batch(districtRoot,shell,shellMat,'街並み '+id);
    const trim=batch(districtRoot,detail,mat,'軒先 '+id);
    const light=batch(districtRoot,h,glow,'ネオン '+id);
    if(!main)return;
    main.geometry.computeBoundingBox();
    const box=main.geometry.boundingBox.clone().expandByScalar(2.7);
    Object.assign(s,{main,trim,light,box});
  }
  // Use the same culling test in the primary, mirrored, and CPU render paths.
  // Roof signs and major video screens stay in the full-range shell geometry.
  const prior=scene.onBeforeRender, frustum=new T.Frustum(), vp=new T.Matrix4();
  scene.onBeforeRender=function(renderer,sc,camera,...rest){
    prior.call(this,renderer,sc,camera,...rest);
    const {x,z}=camera.position;
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const s of records){
      const b=s.box;
      const dx=max(0,b.min.x-x,x-b.max.x),dz=max(0,b.min.z-z,z-b.max.z);
      const d=dx*dx+dz*dz;
      if(d>360*360&&s.main){
        for(const k of ['main','trim','light']){
          const mesh=s[k];if(!mesh)continue;
          districtRoot.remove(mesh);mesh.geometry.dispose();s[k]=null
        }
      }
      if(!s.main&&d<199*199)build(s);
      if(!s.main)continue;
      const seen=d<170*170&&frustum.intersectsBox(b);
      s.main.visible=seen;
      if(s.trim)s.trim.visible=seen&&d<93*93;
      if(s.light)s.light.visible=seen&&d<73*73;
    }
  };
  return lit;
}
