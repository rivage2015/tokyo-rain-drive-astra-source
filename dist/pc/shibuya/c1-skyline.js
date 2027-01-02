// Identical seeded atlas for the worker and the incremental main-thread path.
// No renderer, road or DOM dependencies in this drawing program.
import {glazing,treeArt,masonry} from './garden-night.js?v=327';
const {floor}=Math;
const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
export const W=1536,H=1024;
export function* paintSkyline(canvas,high=true){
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
     if(high){
       // Dark soffit and bevel, broad concrete spandrel rather than a glowing grid.
       rect(0,Y+.9,384,1.5,'#060a17aa');
       rect(0,Y+30.2,384,.8,'#bed0dd37');
     }
     for(let k=0;k<n;k++){
       const a=k*w,dx=warm?5:high?2.5:1.3,dh=warm?7:i===3?4:high?3.5:2;
       const b=a+dx,h=32-2*dh,v=w-2*dx;
       const lit=band||(!dark&&r()<(warm?.36:.24)),tint=band?fluorescent:warm?ink(['#ffbc7e','#ffcc93','#f6dfbb']):ink(colors);
       if(high){
         // Deep inset reveal, one light edge; works at the existing texel density.
         rect(b-1,Y+dh-1,v+2,h+2,'#080f20cf');
         rect(b-1,Y+dh-1,v+2,.8,'#b0bed43b');
         rect(a+w-.9,Y+.7,.75,30.4,'#080e1d8c');
       }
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
       if(high){
         const off=((i*31+j*13+k*7)%11)/10;
         // Glass recess and uneven interior occupancy; no independent light source.
         rect(b,Y+dh+1,v,Math.min(3,h*.19),'#06102178');
         rect(b,Y+dh+h*.84,v,h*.16,'#071021a0');
         rect(b+.3,Y+dh+.4,.8,h-.8,'#030b1cb0');
         rect(b+v-.8,Y+dh+.4,.6,h-.8,'#c0d5e450');
         if(!lit&&off>.42)rect(b+v*.08,Y+dh+h*.15,v*.29,h*.67,'#8db6d71b');
         if(lit&&off>.58)rect(b+v*.55,Y+dh+h*.52,v*.42,h*.23,'#0d172f8c');
       }
       if(warm||i===3)rect(b+v/2,Y+dh,1,h,base);
       if(i===6){
         rect(a,Y+21,w,9,'#212a45b0');rect(a,Y+21,w,1,'#cabda4');rect(a,Y+28,w,3,'#353645');
       }
       if(i===5||i===7)rect(a,Y,1.6,32,'#7c9ab96b');
     }
   }
   if(high){
     // Paint rooms in shared office zones, not independently twinkling pixels.
     // Use a fresh stream to leave the signs, land, water and foliage identical.
     const rr=seed(71253+i*63013),group=[3,2,4,4,3,4,2,3][i];
     for(let j=0;j<12;j++){
       const y=j*32,mode=rr(),dark=mode<.34,whole=mode>.90;
       const col=warm||rr()<.42?'#a69479':'#8daaba';
       const width=whole?n:group,start=floor(rr()*group);
       for(let k=0;k<n;){
         const span=Math.min(k===0&&start?start:width,n-k);
         const on=!dark&&(whole||rr()<.37);
         const light=on?col: '#15253a',shadow=on?'#1e293e35':'#08132355';
         const g2=c.createLinearGradient(0,y+2,0,y+29);
         g2.addColorStop(0,on?'#34445a':'#17263b');g2.addColorStop(.24,light);g2.addColorStop(.76,light);g2.addColorStop(1,on?'#526274':'#091729');
         for(let t=k;t<k+span;t++){
           const dx=warm?5:2.5,dh=warm?7:i===3?4:3.5,b=t*w+dx,h=32-2*dh,v=w-2*dx;
           // Cover the previous isolated lights; keep their window reveals and large piers.
           rect(b,y+dh,v,h,g2);
           rect(b,y+dh,v,1.2,'#0b14266b');rect(b,y+dh+h*.77,v,h*.23,shadow);
           rect(b+.3,y+dh+.4,.65,h-.8,'#0712229b');
           rect(b+v-.8,y+dh+.4,.55,h-.8,'#d1e0ed35');
           if(warm||i===3)rect(b+v/2,y+dh,.7,h,'#2432479c');
         }
         k+=span;
       }
     }
   }
   const g2=c.createLinearGradient(0,0,384,0);
   ['#23538921','#070e293c','#83ddff12','#19245234','#ef7b9f21'].forEach((color,k)=>g2.addColorStop(k/4,color));
   rect(0,0,384,384,g2);
   if(high){
     // Broad, continuous facade reflection: deliberately wider than a window.
     const field=c.createLinearGradient(0,0,384,0);
     [[0,'#080e1a90'],[.09,'#14233830'],[.19,'#7eabc617'],[.41,'#9acfe422'],[.58,'#09142630'],[.8,'#699dc51b'],[1,'#040b1960']].forEach(([k,t])=>field.addColorStop(k,t));
     rect(0,0,384,384,field);
     for(let a=0;a<384;a+=96){rect(a,0,1.2,384,'#0c162d9e');rect(a+1.2,0,.8,384,'#7f93b240');}
     // At speed, macro structure survives when individual glazing is too small.
     // Use the existing bay grid so pillars don't drift across illuminated rooms.
     const solid=warm||i===3, stride=n===8?2:i===2||i===5?4:3;
     for(let k=stride;k<n;k+=stride){
       const a=k*w, width=solid?5.6:3.8;
       rect(a-width*.5,0,width,384,solid?'#444652d0':'#172436c0');
       rect(a-width*.5,0,1.05,384,solid?'#b1b2b960':'#9fbbd267');
       rect(a+width*.5-.9,0,.9,384,'#070e1cbd');
     }
     const floorsBand=i===0||i===3||i===6?3:i===5?6:4;
     for(let j=floorsBand;j<12;j+=floorsBand){
       const Y=j*32;
       rect(0,Y-2.4,384,4.8,solid?'#4b4d59dd':'#172937a4');
       rect(0,Y-2.2,384,1.0,solid?'#a5a7b16b':'#87b7d26b');
       rect(0,Y+1.4,384,1.0,'#080d1cbe');
     }
   }
   c.restore();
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
   }else{
     // The old 4x4 light grid was enlarged to 92m x 20m city terrain
     // on each quad, turning tiny windows into bright stripes under C1.
     // Keep the original atlas footprint; use subdued irregular dark lots.
     rect(x,768,192,256,'#1a202b');
     c.save();c.beginPath();c.rect(x,768,192,256);c.clip();
     const landR=seed(99103),landInk=a=>a[floor(landR()*a.length)];
     // Preserve the original shared RNG advance, including the water atlas.
     for(let j=0;j<496;j++)r();
     for(let j=0;j<12;j++){
       const X=x+7+landR()*166,Z=772+landR()*235,W=8+landR()*28,H=6+landR()*23;
       rect(X,Z,W,H,landInk(['#1c222b','#202631','#171e28','#222933']));
     }
     for(let j=0;j<90;j++)rect(x+landR()*190,768+landR()*254,1+landR()*2,1+landR()*2,landInk(['#202732','#242b33','#171d27']));
     c.restore();
     // Existing ground ribbon now samples a dedicated low contrast two-way
     // urban street: markings and soft amber pavement glow baked once.
     const X=x+192;
     rect(X,768,64,256,'#242a31');
     rect(X+1,768,3,256,'#55524d');
     rect(X+51,768,13,256,'#45464a');rect(X+50,768,2,256,'#66615b');
     for(let j=0;j<4;j++){
       const z=768+j*64;
       rect(X+27,z+13,1.4,31,'#aaa397');
       const glow=c.createRadialGradient(X+7,z+12,1,X+7,z+12,19);
       glow.addColorStop(0,'#e2ab6652');glow.addColorStop(1,'#e2ab6600');
       c.fillStyle=glow;c.fillRect(X+3,z,32,38);
       const glow2=c.createRadialGradient(X+48,z+46,1,X+48,z+46,19);
       glow2.addColorStop(0,'#e2ab6646');glow2.addColorStop(1,'#e2ab6600');
       c.fillStyle=glow2;c.fillRect(X+30,z+24,20,40);
     }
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
 return {fronts,signs,crowns,stone:uv(680,934,240,88),vent:uv(937,936,72,72),land:uv(1024,768,192,256),street:uv(1216,768,64,256),water:uv(1280,768,256,256),white:uv(7,1013,6,6)};
}
