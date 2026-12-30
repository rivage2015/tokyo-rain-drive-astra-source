// Original painted surfaces, created on demand by both district renderers.
// Seed each canvas separately so streaming order cannot change the artwork.
export function paint(texture,id,w,h,draw){
 texture(id,w,h,g=>{
  let seed=26
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function line(x,y,u,v,c,width=1){
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=width;g.stroke()
  }
  function oval(x,y,r,s,c){
   g.beginPath();g.ellipse(x,y,r,s,0,0,Math.PI*2);g.fillStyle=c;g.fill()
  }
  function gradient(p,colors){colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));return p}
  function shade(...colors){return gradient(g.createLinearGradient(0,0,0,h),colors)}
  function light(x,y,r,c){
   const p=gradient(g.createRadialGradient(x,y,0,x,y,r),[c,c.slice(0,7)+'00'])
   rect(x-r,y-r,r*2,r*2,p)
  }
  function type(t,x,y,font,c){
   g.fillStyle=c;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)
  }
  draw({g,w,h,rand,rect,line,oval,shade,light,type})
 })
}

export function cafeArt(texture){
 paint(texture,'cafeMenu',384,560,({w,h,rect,shade,oval,type,line})=>{
  rect(0,0,w,h,shade('#193536','#0a2025'))
  for(const x of [12,w-14])rect(x,13,2,h-26,'#b59462')
  for(const y of [12,h-14])rect(12,y,w-24,2,'#b59462')
  oval(192,87,38,38,'#fbcc82');oval(207,76,36,36,'#173234')
  type('Tonight',192,179,'italic 64px Georgia,serif','#ffdfae')
  line(68,226,316,226,'#ae945d',2)
  ;['House blend','Café au lait','Black tea','Honey toast'].forEach((s,i)=>{
   type(s,192,276+60*i,'37px Georgia,serif','#fce8c6')
  })
 })
 // A moonlit river on a round lacquer panel. Every wave and window is drawn here.
 paint(texture,'cafeMoon',768,768,({g,w,h,rect,rand,shade,oval,line,light})=>{
  rect(0,0,w,h,shade('#0a1c22','#154040','#0c2d30'))
  for(let x=0;x<w;x+=16){rect(x,0,2,h,'#030e12a0');rect(x+2,0,2,h,'#b9bf8a35')}
  light(384,390,389,'#e78c3c99')
  const ring=(r,c)=>oval(384,384,r,r,c)
  ring(341,'#111721');ring(333,'#cf9255');ring(328,'#44312b');ring(322,'#f7d69b')
  g.save();g.beginPath();g.arc(384,384,319,0,Math.PI*2);g.clip()
  rect(0,0,w,h,shade('#08192c','#19526a','#ec9558','#173344'))
  for(let i=0;i<130;i++)oval(rand()*w,rand()*373,.4+rand(),1.2,'#fff4cc95')
  light(395,286,248,'#fcad6466')
  oval(395,286,108,108,'#ffebba')
  for(let i=0;i<60;i++){
   const x=rand()*w,y=150+rand()*240
   rect(x,y,30+rand()*154,rand()*3,'#f4c27f48')
  }
  for(let row=0;row<2;row++){
   for(let x=0;x<w;){
    const a=12+rand()*40,y=342+row*67+rand()*78,c=row?'#122738':'#425263'
    rect(x,y,a,496-y,c);rect(x+6,y-6,a*.43,7,c)
    if(rand()<.4)line(x+8,y,x+8,y-23,c,2)
    for(let u=x+5;u<x+a-4;u+=7)for(let v=y+7;v<485;v+=9)
     if(rand()<.35)rect(u,v,3.7,3,rand()<.6?'#f6c480':'#8bced3')
    x+=a+rand()*3
   }
  }
  // A slender double-deck tower and a low arched bridge.
  for(const sign of [-1,1]){
   for(const [a,b,y,Y] of [[0,8,207,283],[8,15,283,337],[15,37,337,443]]){
    line(243+sign*a,y,243+sign*b,Y,'#fbac66',5)
    for(let j=y;j<Y;j+=13)line(243+(a+(b-a)*(j-y)/(Y-y))*sign,j,243,j+10,'#f9c47d',2)
   }
  }
  rect(225,320,36,9,'#ffe4a3');rect(234,278,18,6,'#fff0bb');rect(242,195,2,85,'#fff4ce')
  rect(0,490,w,275,'#174756')
  for(let i=0;i<1100;i++){
   const y=490+rand()*250,x=rand()*w
   rect(x,y,rand()*39+2,rand()*3+1,Math.abs(x-380)<rand()*125?'#ffcb80bb':rand()<.6?'#78b1b87a':'#0f253bb0')
  }
  for(let j=0;j<3;j++){
   g.beginPath();g.arc(104+j*280,722,246,Math.PI*1.30,Math.PI*1.70)
   g.lineWidth=16;g.strokeStyle='#0d2332';g.stroke()
  }
  rect(0,455,w,17,'#0e2430');rect(0,454,w,3,'#f8ae60')
  for(let x=20;x<w;x+=48){rect(x,441,2,15,'#0b1d29');oval(x,440,3,3,'#ffdc84')}
  for(let i=0;i<210;i++){const x=rand()*w,y=rand()*h;line(x,y,x-5,y+17+rand()*23,'#b4eeff2d')}
  g.restore()
 })
 paint(texture,'cafeWalnut',2048,256,({g,w,h,rect,shade,rand,light})=>{
  rect(0,0,w,h,shade('#46221d','#945530','#6e3927','#35191a'))
  for(let i=0;i<2600;i++)rect(rand()*w,rand()*h,20+rand()*240,.26+rand(),rand()<.5?'#fab47032':'#22132647')
  for(const u of [-3.12,-1.17,1.17,3.12])light(w*.5+u*w/11.56,16,211,'#ffb15b91')
  const cast=(x,z,rx,rz,c)=>{
   g.save();g.translate(w*(.5+x/11.56),h*(1-z/.96));g.scale(rx*w/11.56,rz*h/.96)
   light(0,0,1,c);g.restore()
  }
  for(const x of [-.585,-.075]){
   cast(x,.29,.53,.48,'#150c15ed');cast(x,.254,.44,.43,'#090512eb')
   cast(x,.185,.36,.28,'#0b0415e6')
  }
  cast(-.565,.056,.19,.061,'#ffba4457')
  cast(.383,.273,.236,.153,'#160515e6');cast(.408,.265,.151,.127,'#140b0be9')
  cast(3.83,.49,.36,.24,'#140812ed')
  for(const u of [-2.95,-3.24,-3.53])cast(u,.54,.214,.19,'#171320ec')
 })
 paint(texture,'cafeFlutes',512,224,({rect,shade,light})=>{
  rect(0,0,512,224,shade('#332122','#8d4d31','#432725','#2e1c21'))
  for(let x=0;x<512;x+=16){
   rect(x,0,6,224,'#1f0f157d');rect(x+7,0,2,224,'#efad7377')
  }
  light(256,0,278,'#ffb25f70')
 })
 paint(texture,'cafeGlass',384,512,({w,h,rect,line,shade,rand,oval})=>{
  rect(0,0,w,h,shade('#74abd842','#94cbe30e','#d4edff16','#41364846'))
  for(let i=0;i<180;i++){
   const x=rand()*w,y=rand()*h,r=.5+rand()*1.5
   oval(x,y,r,r*1.43,'#062d424d');oval(x,y+.7,r*.77,r*.51,'#d6f2ff99')
   if(i%7===0)line(x,y,x+rand(),y-43*rand(),'#b5e3ff40')
  }
  for(let j=0;j<5;j++)line(j*137,0,j*137-153,512,'#c4eaff0e',j%2?52:9)
 })
 paint(texture,'cafePaving',768,512,({g,w,h,rect,rand,shade,light})=>{
  rect(0,0,w,h,shade('#333849','#2e3040','#202334'))
  for(let y=0;y<h;y+=32)for(let x=y%64?-32:0;x<w;x+=64){
   rect(x,y,63,31,rand()>.4?'#b4c8d01a':'#080f1899')
   rect(x,y,63,1,'#c2d5f024')
  }
  for(const x of [250,384,518])light(x,0,142,'#e9994c66')
  // The wet pavement shares the geometry's trapezoidal UV mapping.
  const paveX=x=>768*(x+8.2)/14.16
  for(const x of [-5.19,-3.27,-1.39,1.39,3.27,5.19]){
   const u=paveX(x),k=Math.min(9.4,10.54-x*.706,13+x*.69)
   g.save();g.translate(u,0);g.scale(.235,1)
   light(0,46,153,'#fb9f463a');g.restore()
   for(let i=0;i<246;i++){
    const d=rand(),b=u+(rand()+rand()-1)*(11+48*d)
    rect(b,540*d*3.6/k,rand()*9+1,.27+rand()*1.1,'rgba(255,198,115,'+(.23*rand()*(1-d))+')')
   }
  }
  for(const [x,z,r] of [[2.47,.382,.986],[-2.47,.382,.986],[1.733,.865,.732]]){
   g.save();g.translate(paveX(x),512*z/9.4);g.scale(1,.51)
   light(0,0,76*r,'#0b0b18d9');light(0,0,54*r,'#090819bb');g.restore()
  }
  rect(0,0,w,7,'#140e1977')
  for(let i=0;i<2200;i++)rect(rand()*w,rand()*h,rand()*11,1,'#a8cee929')
 })
 paint(texture,'cafeUpstairs',768,512,({rect,shade,rand})=>{
  rect(0,0,768,512,shade('#121b2c','#273541','#282433'))
  for(let x=0;x<768;x+=96)for(let y=0;y<512;y+=128){
   rect(x+14,y+18,70,84,'#080f1d');rect(x+16,y+20,66,80,rand()<.32?'#997256':'#1f3549')
   for(let j=0;j<4;j++)rect(x+18,y+22+j*6,62,3,'#fff1ce34')
   rect(x+47,y+20,4,82,'#0a1422');rect(x+10,y+104,78,4,'#636974')
   rect(x,y+126,96,2,'#090f19')
  }
 })
}
