import {linkOfficeLights,officeReflection} from './building-light.js';
// One shared atlas. 8 upper elevations, 16 entrances. Generated once per load.
export function fronts(c){
 let seed=6429;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 const grad=(y,h,...colors)=>{
   const g=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((color,k)=>g.addColorStop(k/(colors.length-1),color));return g;
 };
 function pane(x,y,w,h,{lit:on,desks,blind},warm){
   const light=warm?'#ffe0ad':'#cff1ff';
   box(x-2,y-2,w+4,h+4,'#0c111e');
   box(x,y,w,h,on?grad(y,h,light,warm?'#99735b':'#597895','#342f39','#141b2c'):grad(y,h,'#374762','#182437','#0c172b'));
   if(on){
     box(x+w*.17,y+3,w*.63,2.2,'#fffce6');
     const sill=y+h*.78;
     box(x,sill,w,2,'#453c48');
     for(const [offset,height,width] of desks){
       const a=x+offset*(w-10),H=h*(.12+height*.26);
       box(a,sill-H,6+width*4,H,'#121a29a6');
     }
   }
   if(blind){
     const down=h*blind;
     box(x,y,w,down,on?'#ceb99b6b':'#66748c3d');
     for(let a=1;a<down;a+=3.4)box(x,y+a,w,1,'#0d1d2f86');
   }
   box(x+2,y,1.3,h,'#b7deff57');box(x+w*.69,y,w*.21,h,'#8abfff17');
   box(x,y+h-2,w,2,'#050e1a');box(x,y+h,w,1,'#abc3da9b');
 }
 for(let i=0;i<8;i++){
   c.save();c.translate(i%4*512,i>>2?512:0);
   const stone=i===1||i===3||i===6,flat=i===4||i===5;
   const base=['#142844','#756861','#213c50','#494659','#484153','#5c5354','#666671','#243043'][i];
   box(0,0,512,512,base);
   for(let j=0;j<8;j++){
     const y=j*64,working=r()<.42,tungsten=flat||i===3||r()<.29;
     if(stone||flat){
       box(0,y,512,7,'#0c142655');box(0,y+60,512,2,'#131726b8');
       box(0,y+62,512,1,'#c4deff66');
     }
     // Sample in the original order so later floors and stores never reshuffle.
     const row=[];
     for(let k=0;k<8;k++){
       const lit=r()<(working?.78:.13),shade=r()<.53;
       const desks=lit?[[r(),r(),r()],[r(),r(),r()],[r(),r(),r()]]:null;
       row.push({lit,desks,blind:shade?.3+r()*.66:0});
     }
     if(!stone&&!flat)linkOfficeLights(row,(i+j)%2);
     for(let k=0;k<8;k++){
       const x=k*64,w=stone?40:flat?48:60,h=stone?39:flat?44:52;
       pane(x+(64-w)/2,y+(60-h)/2+2,w,h,row[k],tungsten);
       if(stone){
         box(x,y,4,64,'#1a162549');box(x+4,y,1.5,64,'#fff4df63');
         for(let f=15;f<64;f+=16)box(x+1,y+f,10,1,'#13192d88');
       }else{
         box(x+31,y+3,2,55,'#111929');box(x+33,y+3,1,55,'#a0bcc87a');
       }
       if(flat){
         box(x,y+40,64,21,i===4?'#1e273bd9':'#353146b8');
         box(x,y+39,64,2,'#ada9a5');box(x,y+57,64,4,'#151b28');
         if(i===4)for(let a=1;a<64;a+=6)box(x+a,y+41,2,16,'#091522');
       }
     }
     if(!stone&&!flat){
       // One projecting floor edge, entirely in the existing spandrel.
       box(0,y,512,5,'#060e1fc7');
       box(0,y+58,512,3,'#adc9e78a');
       box(0,y+61,512,3,'#060d1df2');
     }
   }
   if(!stone&&!flat)officeReflection(c,512,512,i,{cols:8,rows:8,inset:4,top:7,bottom:8,split:true});
   for(let k=0;k<4;k++)box(k*128+12,0,34,512,'#6abdeb0c');
   c.restore();
 }
 const names=['','RECEPTION','GALLERIA','茶 房','珈 琲','地 酒 と 肴','FLEURS','洋 菓 子','RESIDENCE','','','PARKING','','和 菓 子','HOTEL',''];
 for(let i=0;i<16;i++){
   c.save();c.translate(i%4*512,1024+(i>>2)*256);
   const warm=![0,1,6,10,11].includes(i),shop=i>=2&&i<=7||i===13;
   const stone=i===2||i===3||i===7||i===13||i===14;
   const metal=stone?'#c0a17b':'#889aaf',light=warm?'#ffdf9d':'#d7f3ff';
   box(0,0,512,256,grad(0,256,'#0a0f20',stone?'#504138':'#283345','#0d1527'));
   box(5,51,502,184,grad(51,182,light,warm?'#986242':'#4f627a','#181d2d','#69606a'));
   for(let j=0;j<8;j++){
     const x=8+62*j;
     box(x,56,61,3,'#302128');box(x+12,66,37,3,'#fff5d9');
     box(x+12,70,37,17,grad(70,17,'#ffe8b475','#ffe8b400'));
     if(shop){
       for(let y=116;y<219;y+=35){
         box(x,y,62,6,'#231f29');box(x,y+5,62,2,light);
         for(let a=3;a<55;a+=10){
           const H=r()*13+10;
           box(x+a,y-H,8,H,['#6e3840','#bd9a67','#575465','#f1d4af','#39434c'][Math.floor(r()*5)]);
           box(x+a,y-H+3,8,3,'#fff1e49e');
         }
       }
     }else{
       box(x+5,90,51,100,'#10182753');box(x+17,181,43,19,'#161725');
       box(x+17,180,43,2,'#eadebe');
     }
     box(x,53,5,185,'#0c1321');box(x+5,53,1.5,185,metal);
     box(x+8,76,13,146,'#82d5ff1a');
   }
   if(i===9||i===10||i===11||i===15){
     box(8,48,496,192,grad(48,192,'#0b1723','#485267','#252735'));
     for(let y=51;y<239;y+=6){box(8,y,496,2,'#0d1524ac');box(8,y+2,496,1,'#cee3ff48')}
     if(i===11){box(20,59,472,166,'#0a111e');box(69,103,376,4,'#778692');box(135,134,248,2,light)}
     if(i===15)for(let j=0;j<3;j++){
       const x=36+j*99;
       box(x,155,89,68,'#91949c');box(x+2,158,85,61,'#383949');
       for(let y=160;y<219;y+=4)box(x+3,y,83,2,'#707888');
     }
   }else{
     box(195,53,126,185,'#121d28');box(199,56,118,177,grad(56,178,light,'#62565a','#192236','#464151'));
     box(205,71,104,3,'#fff9ee');box(212,95,91,86,'#0a102938');
     box(257,56,3,178,'#1e202b');for(let x of [246,268])box(x,133,3,40,metal);
     box(200,156,116,3,'#e7f3ff9c');
   }
   for(const x of [0,483]){
     box(x,0,29,254,stone?'#827360':'#353e51');box(x+2,0,3,254,metal);
     for(let y=5;y<253;y+=32)box(x,y,29,1,'#151729');
   }
   box(0,237,512,19,'#121a2d');box(0,237,512,2,metal);
   box(25,3,462,46,i===5?'#64252c':'#151b29');box(25,46,462,2,metal);
   c.fillStyle=light;c.textAlign='center';c.font='500 23px serif';c.fillText(names[i],256,34);
   for(let x=54;x<482;x+=84)box(x,50,21,2,light);
   c.restore();
 }
}
