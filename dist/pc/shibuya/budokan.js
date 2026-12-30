// Nippon Budokan, Kitanomaru Park. Ground-centred, +X east, +Z south.
// 42 m elevation and octagonal plan from Tokyo 2020 environmental drawings.
// The curved copper eaves, west doors and louvres are original night studies.
export function budokan({quad,texture,glow}){
 const {PI,cos,sin,tan,pow,round}=Math,A=PI/4,K=tan(PI/8),white=0xffffff;
 function paint(name,w,h,draw){
   texture(name,w,h,g=>{
     const fill=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
     function ramp(x,y,xx,yy,...colors){
       const c=g.createLinearGradient(x,y,xx,yy);
       colors.forEach((s,i)=>c.addColorStop(i/(colors.length-1),s));return c
     }
     const vert=(...colors)=>ramp(0,0,0,h,...colors);
     const letters=(word,y,size,step,color)=>{
       g.font='bold '+size+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
       g.textBaseline='middle';g.textAlign='center';g.fillStyle=color;
       [...word].forEach((ch,i)=>g.fillText(ch,w/2+(i-(word.length-1)/2)*step,y))
     };
     const wash=(x,y,r,c)=>{
       const light=g.createRadialGradient(x,y,0,x,y,r);
       light.addColorStop(0,c);light.addColorStop(1,'rgba(255,205,134,0)');
       fill(x-r,y-r,2*r,2*r,light)
     };
     fill(0,0,w,h,'#132135');
     draw({fill,ramp,vert,letters,wash},w,h)
   })
 }
 // Copper standing seams converge at the lantern. The curved geometry uses
 // subregions of a single texture, so the welds stay continuous across rings.
 paint('budoCopper',1024,512,({fill,vert,wash},w,h)=>{
   fill(0,0,w,h,vert('#426f72','#8dcbc1','#74adae','#618e99','#7cb9b3','#b3e2d7'));
   for(let i=0;i<96;i++){
     const x=i*w/96;
     fill(x,0,1.7,h,'#305d697e');fill(x+2,0,1,h,'#dafdf6a3');
     if(i%3===0)fill(x+3,0,6,h,'#122e4112');
     for(let y=31+(i%2)*18;y<h;y+=40)fill(x,y,10,.9,'#28516366');
   }
   for(let x=0;x<=w;x+=256)wash(x,h+30,265,'rgba(210,248,250,.45)');
   for(let x of [0,w-11]){
     fill(x,0,11,h,'#305363');fill(x+2,0,6,h,'#98d0c8');fill(x+3,0,2,h,'#edffe8')
   }
 });
 paint('budoFascia',1024,64,({fill,vert,wash},w,h)=>{
   fill(0,0,w,h,vert('#553631','#b45e3a','#da8452','#c47443','#e59c64'));
   for(let i=0;i<w;i+=4){fill(i,1,1,58,'#371e1b4a');if(i%32===0)fill(i,1,1.35,58,'#55272694')}
   for(let x=0;x<=w;x+=128)wash(x,h+8,79,'#ffd79c7c');
   fill(0,0,w,5,'#39525a');fill(0,5,w,1,'#ebc996');fill(0,h-5,w,2,'#ffe8b4');fill(0,h-3,w,3,'#5c3425')
 });
 paint('budoLouvre',1024,128,({fill,vert,ramp,wash},w,h)=>{
   fill(0,0,w,h,vert('#131821','#22273a','#534c4e','#a78d74'));
   for(let x=0;x<w;x+=16){
     fill(x,4,6,h-9,ramp(0,0,0,h,'#68616b','#bcb3aa','#e5dbcb','#f7e5ba'));
     fill(x+6,3,5,h-8,'#36404c');
     fill(x,10,1.6,h-14,'#f3ede0');
   }
   for(let x=64;x<w;x+=128)wash(x,h+14,114,'#ffe3ac90');
   fill(0,0,w,6,'#252837');fill(0,h-8,w,5,'#fddeb3');fill(0,h-3,w,3,'#655653')
 });
 for(const entry of [false,true])paint(entry?'budoDoor':'budoHall',1024,256,({fill,ramp,vert,letters,wash},w,h)=>{
   fill(0,0,w,h,vert('#101624','#2d3445','#6a6661','#514f54'));
   for(let x=0;x<w;x+=32){
     let k=x/32;
     const door=entry&&x>=256&&x<768;
     const glass=door?vert('#745332','#ffecb8','#ddb177','#67472c'):
       k%5===2?vert('#2f3145','#d1ab77','#f5d696','#543f38'):vert('#172334','#314760','#415169','#141e31');
     fill(x+1,24,30,208,glass);
     fill(x+2,29,3,201,door?'#ffecbb':'#b3ccdb67');
     fill(x+4,69,24,2,'#ffdd8d7c');
     fill(x+6,104,18,96,'#0d17242a');
     if(door){
       fill(x+23,162,4,20,'#604626');fill(x+23,162,2,19,'#ffe295');
       fill(x,22,3,213,'#ce985b');
     }else for(let z=9;z<32;z+=6)fill(x+z,86,2,144,'#0915286e')
   }
   for(let x=0;x<=w;x+=128){
     fill(x-8,17,16,224,ramp(x-8,0,x+8,0,'#524e52','#9d9084','#635c53','#393742'));
     fill(x+32,40,64,3,'#faf3d7');wash(x+64,41,65,'#ffd89454')
   }
   fill(0,0,w,20,'#1b202c');fill(0,19,w,2,'#d7bf98');
   for(const y of [79,83,145,218,236])fill(0,y,w,4,'#242938');
   if(entry){
     fill(249,20,526,66,'#483121');fill(254,24,516,56,'#966132');fill(259,27,506,50,'#283039');
     letters('日本武道館',54,38,75,'#ffdfa2')
   }else{
     for(let x=0;x<=w;x+=12)fill(x,180,2,56,'#a7a8aa');
     for(const y of [180,228])fill(0,y,w,4,'#d1c8b8')
   }
   fill(0,h-16,w,16,'#343440');fill(0,h-16,w,2,'#907c6a');
 });
 paint('budoKan',512,160,({fill,vert,letters,ramp},w,h)=>{
   fill(0,0,w,h,vert('#ffdf96','#7e492b','#f9ce72'));
   fill(6,6,w-12,h-12,'#521b18');fill(10,10,w-20,h-20,'#f6c059');
   fill(13,13,w-26,h-26,vert('#71171b','#ab2327','#74141c'));
   letters('武道館',86,109,145,'#44120b');letters('武道館',81,109,145,ramp(0,20,0,144,'#ffd266','#fff0b1','#d99b40'));
 });
 // a describes the outward normal, u the position along an octagon side.
 const p=(a,d,y,u=0)=>[d*sin(a)+u*cos(a),y,d*cos(a)-u*sin(a)];
 function wall(a,d,b,t,c,tex=null,u=d*K){
   quad(p(a,d,b,-u),p(a,d,b,u),p(a,d,t,u),p(a,d,t,-u),c,tex)
 }
 function ledge(a,d1,y1,d2,y2,c){
   quad(p(a,d1,y1,-d1*K),p(a,d1,y1,d1*K),p(a,d2,y2,d2*K),p(a,d2,y2,-d2*K),c,null)
 }
 const uv=(l,r,b=1,t=0)=>[[l,b],[r,b],[r,t],[l,t]];
 const roof=(a,t,f)=>p(a,51-46*t,21.85+13.45*pow(t,1.87)+1.32*f*f*(1-t),f*K*(51-46*t));
 for(let i=0;i<8;i++){
   const a=i*A,main=i===6,tint=[0xdce6fa,0xf4f5ff,0xc3d8ed,0x98b5d2,0xcad7eb,0xe1eef8,white,0xf6ede2][i];
   // Poured-concrete podium, recessed glazed doors and stepped balconies.
   wall(a,42,-4,1.2,0x434556);wall(a,42,1.2,7.65,tint,main?'budoDoor':'budoHall');
   ledge(a,42,7.65,47.9,6.65,0x584b46);wall(a,47.9,6.65,6.77,0xffdb9b);
   wall(a,47.9,6.77,7.66,0x898079);ledge(a,47.9,7.66,44,7.66,0x2b2f45);
   wall(a,44,7.66,12.6,tint,'budoHall');
   ledge(a,44,12.6,48.7,11.7,0x50494a);wall(a,48.7,11.7,11.85,0xffdfaa);
   wall(a,48.7,11.85,12.62,0x95877e);ledge(a,48.7,12.62,45,12.62,0x222837);
   wall(a,45,12.62,14.72,0x242e40);
   ledge(a,45,14.72,47.2,14.32,0x504951);wall(a,47.2,14.32,14.82,0xb6a495);
   wall(a,47.2,14.82,20.6,tint,'budoLouvre');
   // Inclined paired structural struts flare towards each overhang.
   function beam(u,d1,y1,d2,y2,w){
     for(const sign of [-1,1]){
       const x=u+sign*w;
       quad(p(a,d1-1.4,y1,x),p(a,d1,y1,x),p(a,d2,y2,x),p(a,d2-1.4,y2,x),sign<0?0x5b5356:0x443f47,null)
     }
     quad(p(a,d1,y1,u-w),p(a,d1,y1,u+w),p(a,d2,y2,u+w),p(a,d2,y2,u-w),0xb8a99a,null)
   }
   for(const u of [-15.6,-9.7,9.7,15.6]){
     beam(u,43,.1,47.1,6.75,.57);beam(u,45.7,7.66,48.1,11.77,.57);
     beam(u,46,12.62,47,14.34,.44)
   }
   for(let j=0;j<4;j++){
     const l=j*.5-1,r=l+.5,L=j*.25,R=L+.25;
     for(let t=0;t<5;t++){
       const b=t/5,h=(t+1)/5;
       quad(roof(a,b,l),roof(a,b,r),roof(a,h,r),roof(a,h,l),tint,'budoCopper',uv(L,R,1-b,1-h))
     }
     const bl=roof(a,0,l),br=roof(a,0,r);
     const fl=p(a,51,bl[1]-2.13,l*K*51),fr=p(a,51,br[1]-2.13,r*K*51);
     quad(fl,fr,br,bl,tint,'budoFascia',uv(L,R));
     quad(fl,fr,p(a,47.2,20.6,r*K*47.2),p(a,47.2,20.6,l*K*47.2),0x5a4138,null)
   }
   if(main){
     wall(a,48.84,11.54,14.38,white,'budoKan',4.58);
     for(let j=0;j<8;j++){
       const d=48.5-.49*j,y=.15*j;
       wall(a,d,y,y+.15,0x766d61,null,9.5);
       quad(p(a,d,y+.15,-9.5),p(a,d,y+.15,9.5),p(a,d-.49,y+.15,9.5),p(a,d-.49,y+.15,-9.5),0xaa9d8d,null)
     }
     quad(p(a,44.58,1.2,-9.5),p(a,44.58,1.2,9.5),p(a,42,1.2,9.5),p(a,42,1.2,-9.5),0x736b69,null);
     for(const u of [-9.27,0,9.27]){
       for(let k=0;k<=4;k++){
         const d=48.45-.96*k,y=.12+.30*k;
         quad(p(a,d,y,u-.041),p(a,d,y,u+.041),p(a,d,y+.9,u+.041),p(a,d,y+.9,u-.041),0xc1a682,null)
       }
       quad(p(a,48.55,.96,u-.048),p(a,48.55,.96,u+.048),p(a,44.5,2.23,u+.048),p(a,44.5,2.23,u-.048),0xffdfa1,null);
       quad(p(a,48.55,.88,u+.048),p(a,48.55,.96,u+.048),p(a,44.5,2.23,u+.048),p(a,44.5,2.15,u+.048),0xb6a692,null)
     }
     for(const u of [-8.25,8.25])glow(...p(a,46.2,6.14,u),0xffce78,2.6)
   }
   ledge(a,5,35.3,3.55,35.55,0x96c5b5);wall(a,3.55,35.55,37.05,0x37565e);
   wall(a,3.55,37.05,37.37,0xf7ce84);ledge(a,3.55,37.37,1.65,38.65,0x59736d)
 }
 // Gilded giboshi. Wide shoulders taper into a sharp curved onion tip.
 const profile=[[1.7,38.65],[2.28,38.75],[2.575,39.32],[2.39,39.99],[1.68,40.55],[.84,40.91],[.33,41.34],[.02,42]];
 for(let i=0;i<16;i++){
   const a=i*PI/8,b=a+PI/8;
   for(let j=1;j<profile.length;j++){
     const lo=profile[j-1],hi=profile[j];
     const k=.58+.27*cos(2*a+.5)+.13*sin(a+.37)+.17*(j===3||j===4);
     const c=(Math.min(255,round(255*(k+.33)))<<16)+(round(213*k)<<8)+round(118*k);
     quad(p(a,...lo),p(b,...lo),p(b,...hi),p(a,...hi),c,null)
   }
 }
 glow(0,40.8,0,0xffcd68,3.6)
}
