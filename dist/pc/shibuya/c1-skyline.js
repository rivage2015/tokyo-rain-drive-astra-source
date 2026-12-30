// Identical seeded atlas for the worker and the incremental main-thread path.
// No renderer, road or DOM dependencies in this drawing program.
import {glazing,treeArt,masonry} from './garden-night.js?v=327';
const {floor}=Math;
const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
export const W=1536,H=1024;
export function* paintSkyline(canvas){
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d'),r=seed(13804);
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 const ink=(a)=>a[floor(r()*a.length)];
 const uv=(x,y,w,h)=>[(x+2)/W,1-(y+h-2)/H,(x+w-2)/W,1-(y+2)/H];
 const fronts=[],signs=[];
 rect(0,0,W,H,'#0d152a');
 const colors=['#f5deaf','#bfe1ff','#ff9899','#edfdff','#ffcb85','#89d8ff'];
 for(let i=0;i<8;i++){
   const x=i%4*384,y=floor(i/4)*384;
   c.save();c.translate(x,y);
   const warm=i===1||i===6;
   const base=['#1a273a','#443745','#172339','#343549','#131f38','#253446','#3b3540','#1e2134'][i];
   const g=c.createLinearGradient(0,0,0,384);
   g.addColorStop(0,'#405572');g.addColorStop(.3,base);g.addColorStop(.84,'#11192f');g.addColorStop(1,'#403952');
   rect(0,0,384,384,g);
   const n=[12,8,12,16,10,14,8,12][i],w=384/n;
   for(let j=0;j<12;j++){
     yield;
     const Y=j*32, band=(i===2||i===5||i===7)&&r()<.30;
     const fluorescent=ink(colors), dark=r()<.16;
     rect(0,Y+31,384,1,'#020717a8');
     rect(0,Y,384,1,'#9cb0d435');
     for(let k=0;k<n;k++){
       const a=k*w,dx=warm?5:1.3,dh=warm?7:i===3?4:2;
       const b=a+dx,h=32-2*dh,v=w-2*dx;
       const lit=band||(!dark&&r()<(warm?.36:.24)),tint=band?fluorescent:warm?ink(['#ffbc7e','#ffcc93','#f6dfbb']):ink(colors);
       rect(b,Y+dh,v,h,lit?tint:'#0912278c');
       if(lit){
         rect(b,Y+dh+2,v,h-2,'#10091b63');
         rect(b,Y+dh+h*.55,v,.45*h,'#130f255d');
         if(r()<.78)rect(b+v*.2,Y+dh+2,v*.6,2,'#fffbea');
         if(r()<.56){
           const z=r()*v*.4;
           rect(b+z,Y+dh+h-7,v*.3,6,'#1c2441');
           rect(b+v*.1,Y+dh+h-3,v*.8,3,'#20223a');
         }
         if(r()<.27)for(let l=1;l<h;l+=3)rect(b,Y+dh+l,v,1,'#1a1b357d');
       }else if(r()<.7)rect(b+1,Y+dh+1,v*.36,h-2,'#6c92be21');
       glazing(c,b,Y+dh,v,h,lit,1024*i+32*j+k);
       if(warm||i===3)rect(b+v/2,Y+dh,1,h,base);
       if(i===6){
         rect(a,Y+21,w,9,'#212a45b0');rect(a,Y+21,w,1,'#cabda4');rect(a,Y+28,w,3,'#353645');
       }
       if(i===5||i===7)rect(a,Y,1.6,32,'#7c9ab96b');
     }
   }
   const g2=c.createLinearGradient(0,0,384,0);
   ['#23538921','#070e293c','#83ddff12','#19245234','#ef7b9f21'].forEach((color,k)=>g2.addColorStop(k/4,color));
   rect(0,0,384,384,g2);c.restore();
   fronts.push(uv(x,y,384,384));
 }
 const words=['東 都 電 機','CITY FM','首 都 銀 行','銀 座 光 彩','空 色 旅 行','ミナト運輸','ORBIT  24','赤 坂 書 房','TOKYO BAY','ひかり生命','新 星 百 貨 店','東 京 新 聞'];
 for(const [i,word] of words.entries()){
   yield;
   const x=(i%4)*256,y=768+floor(i/4)*80;
   const col=['#2bd7ff','#fd513e','#ffd978','#6ec8ff','#ff67c8','#60ffdd'][i%6];
   rect(x,y,256,80,'#0b0f21');
   rect(x+5,y+5,246,70,i%3===1?'#b11c33':i%3===2?'#073966':'#17152d');
   for(const v of [5,72])rect(x+5,y+v,246,3,col);
   c.font='900 37px "Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#fffaf1';c.shadowBlur=10;c.shadowColor=col;c.fillText(word,x+128,y+40,222);c.shadowBlur=0;
   signs.push(uv(x,y,256,80));
 }
 // The lower city grid, lights along the river banks, and a wet channel.
 for(const river of [false,true]){
   const x=1024+(river?256:0);
   rect(x,768,256,256,river?'#0c2233':'#091329');
   if(river){
     for(let j=0;j<1800;j++){
       if(j%100===0)yield;
       rect(x+r()*250,768+r()*255,1+r()*5,.8,ink(['#81cac523','#a4cced24','#49678e68']));
     }
     for(let j=0;j<9;j++){
       yield;
       const t=ink(colors)+'59',z=772+r()*244;
       for(let k=0;k<80;k++)rect(x+116+r()*125,z+r()*9-3,1+r()*4,.7,t);
     }
   }else for(let j=0;j<4;j++)for(let k=0;k<4;k++){
      const v=x+k*64,z=768+j*64;
      rect(v+2,z+2,54,54,ink(['#1c2133','#27263a','#172036']));
      rect(v+3,z+4,14,42,'#14172b');rect(v+21,z+4,30,31,'#0c1021');
      rect(v+1,z+59,62,2,'#795642');rect(v+57,z+2,2,55,'#514849');
      for(let b=0;b<10;b++)rect(v+r()*52,z+(b%2?57:62),1+r()*3,1.5,ink(colors));
   }
 }
 // Reuse the empty strip below the rooftop advertisements.
 c.clearRect(24,928,642,96);
 const crowns=[];
 for(let i=0;i<6;i++){
   yield;
   treeArt(c,26+i*106,929,104,94,i);
   crowns.push(uv(26+i*106,929,104,94));
 }
 yield;
 masonry(c,680,934,240,88);
 for(let j=0;j<12;j++){
   rect(937,936+6*j,72,6,'#27384b');
   rect(937,936+6*j,72,2,'#8193a2');
 }
 rect(4,1010,14,14,'#ffffff');
 return {fronts,signs,crowns,stone:uv(680,934,240,88),vent:uv(937,936,72,72),land:uv(1024,768,256,256),water:uv(1280,768,256,256),white:uv(7,1013,6,6)};
}
