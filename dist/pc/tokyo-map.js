import {translate,language,onLanguageChange} from './ui-locale.js?v=resume3';
import {boundary} from './ringpoly.js';
import {spots} from './tokyo-spots.js';
const by=id=>document.getElementById(id);
const {max,min,abs,hypot}=Math;
const cap=(a,l,h)=>max(l,min(h,a));
export const metres=d=>d>=1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m';
export function nearestSpot(x,z){
 let cost=Infinity,name='';
 for(const [text,x0,z0] of spots){
  const d=hypot(x0-x,z0-z);
  if(d<cost){name=text;cost=d}
 }
 return name
}
export function makeMaps(net,s,pick){
 const big=by('big'),small=by('mini'),target=by('spots');
 const box={x:5250,z:-1500,r:2580};let chosen=null,preview=null,labels=[],pins=[];
 const ox=2300,oz=-5180,size=6800,extent=850;
 const land=document.createElement('canvas');land.width=land.height=extent;
 const paint=land.getContext('2d');const img=paint.createImageData(extent,extent);
 const colors=[[11,44,69],[22,37,58],[18,61,59]];
 for(let j=0,i=0;j<extent;j++)for(let k=0;k<extent;k++,i+=4){
  const c=colors[net.land(ox+k*8,oz+j*8)];
  img.data[i]=c[0];img.data[i+1]=c[1];img.data[i+2]=c[2];img.data[i+3]=255
 }
 paint.putImageData(img,0,0);
 const ring=new Path2D();for(const [x,z] of boundary)ring.lineTo(x,z);ring.closePath();ring.rect(5970,-5100,1190,1120);
 const roads=Array.from({length:5},()=>new Path2D());
 for(let i=0;i<net.edges;i++){
  const {x,z,X,Z,rank}=net.edge(i);
  roads[rank].moveTo(x,z);roads[rank].lineTo(X,Z)
 }
 // Keep local vector paths in world coordinates. Zoom and pan still run
 // at native resolution. Only roads of identical rank and width share ink.
 let patch=null,previous=null;
 function streets(p){
   if(!patch||max(abs(p.x-patch.x),abs(p.z-patch.z))+p.r+18>patch.radius){
     const layers=Array.from({length:5},()=>new Map()),radius=p.r+82;
     net.scan(p.x,p.z,radius,(id,x,z,X,Z)=>{
       const f=net.e[3*id+2],layer=layers[f&7],width=((f>>8)&255)*.1;
       let lines=layer.get(width);
       if(!lines){lines=new Path2D();layer.set(width,lines)}
       lines.moveTo(x,z);lines.lineTo(X,Z);
     });
     patch={x:p.x,z:p.z,radius,layers};
   }
   return patch.layers;
 }
 function draw(full,force=false){
  const canvas=full?big:small,c=canvas.getContext('2d'),w=canvas.width,h=w/2;
  const passenger=!full&&small.closest('#hud.scenery')!==null;
  const scalePx=w/(canvas.clientWidth||w/2);
  const routeSpace=[];
  const car=s.car,p=full?box:{x:car.x,z:car.z,r:(passenger?248:205)+min(190,abs(car.speed)*5.65)};
  if(!full){
    const route=s.laneRoute||s.route,index=s.laneRoute?s.laneIndex:s.routeIndex;
    const old=previous;
    if(!force&&old&&old.route===route&&old.index===index&&old.passenger===passenger&&
       old.x===car.x&&old.z===car.z&&old.a===car.a&&old.r===p.r&&old.language===language&&
       old.w===w&&old.scalePx===scalePx)return;
    previous={route,index,passenger,x:car.x,z:car.z,a:car.a,r:p.r,language,w,scalePx};
  }
  const scale=h/p.r,u=x=>h+(x-p.x)*scale,v=z=>h+(z-p.z)*scale;
  c.fillStyle='#08152a';c.fillRect(0,0,w,w);
  c.save();c.translate(h,h);c.scale(scale,scale);c.translate(-p.x,-p.z);
  c.save();c.clip(ring);c.drawImage(land,ox,oz,size,size);c.lineCap='round';
  if(p.r>515){
   for(let j=0;j<5;j++){
    c.lineWidth=max([2.2,3,5.5,8,10][j],scalePx/scale*[.47,.62,.92,1.25,1.65][j]);
    c.strokeStyle=['#30465e','#415976','#536982','#6e89a2','#8ba4bb'][j];c.stroke(roads[j]);
   }
  }else{
   const layers=streets(p);
   for(let j=0;j<5;j++){
    c.strokeStyle=['#3d5772','#4b6580','#617e98','#7b96b0','#8ba4bb'][j];
    for(const [width,lines] of layers[j]){
      c.lineWidth=max(width,2.1/scale);c.stroke(lines);
    }
   }
  }
  c.restore();
  c.strokeStyle='#0b202b';c.lineWidth=4.25*scalePx/scale;c.stroke(ring);
  c.strokeStyle='#52c9c4';c.lineWidth=2*scalePx/scale;c.stroke(ring);c.restore();
  const path=full&&chosen?preview:s.laneRoute||s.route;
  if(path?.length){
   c.beginPath();c.lineJoin=c.lineCap='round';c.moveTo(u(car.x),v(car.z));
   // Sub-pixel samples belong to the road view. Skip them here, and
   // avoid sending kilometres of off-screen route to the canvas.
   const start=path===s.laneRoute?s.laneIndex+1:path===s.route?s.routeIndex:0;
   const spacing=scalePx/scale,rad=p.r+spacing*5;
   let last=car,pen=true;
   for(let i=start;i<path.length;i++){
    const next=path[i];
    if(i+1<path.length&&abs(next.x-last.x)<spacing&&abs(next.z-last.z)<spacing)continue;
    if((abs(next.x-p.x)>rad&&abs(last.x-p.x)>rad&&(next.x-p.x)*(last.x-p.x)>0)||
       (abs(next.z-p.z)>rad&&abs(last.z-p.z)>rad&&(next.z-p.z)*(last.z-p.z)>0)){
     pen=false;
    }else{
     if(!pen)c.moveTo(u(last.x),v(last.z));
     if(passenger){
      // Keep labels off both short curves and long straight route segments.
      const x0=u(last.x)/scalePx,y0=v(last.z)/scalePx;
      const dx=(next.x-last.x)/spacing,dy=(next.z-last.z)/spacing;
      const steps=Math.ceil(hypot(dx,dy)/7);
      for(let j=0;j<steps;j++){
       const x=x0+j*dx/steps,y=y0+j*dy/steps;
       if(x>=0&&x<=w/scalePx&&y>=0&&y<=w/scalePx)routeSpace.push([x-4,y-4,8,8]);
      }
     }
     c.lineTo(u(next.x),v(next.z));pen=true;
    }
    last=next;
   }
   c.strokeStyle='#101829ec';c.lineWidth=6*scalePx;c.stroke();
   c.strokeStyle=passenger?'#ffdf70':'#ffdf87';c.lineWidth=(passenger?4:3)*scalePx;c.stroke();
  }
  c.save();c.scale(scalePx,scalePx);
  const side=w/scalePx,used=[],a=u(car.x)/scalePx,b=v(car.z)/scalePx;
  used.push([a-13,b-15,26,30]);
  if(full)labels=[];
  else if(passenger)used.push([0,0,69,26],[side-29,0,29,25],...routeSpace);
  else used.push([0,side-45,101,45],[0,0,53,23],[side-62,side-33,62,33]);
  function pin(name,x,y){
   const hi=chosen?.name===name&&full;
   if(x<4||x>side-3||y<5||y>side-5)return;
   c.font='700 '+(full?12:passenger?13:11)+'px sans-serif';const label=translate(name==='銀座四丁目'?'銀座 夜光':name);
   const len=c.measureText(label).width+12;
   let q=cap(x-len/2,4,side-len-4);
   let top=cap(y-25,3,side-22);
   if(hi&&q<a+14&&q+len>a-14&&top<b+16&&top+20>b-16)
    top=y+25<side?y+6:max(3,b-38);
   const collides=(left,up)=>used.some(([l,t,m,n])=>left<l+m+3&&left+len>l-3&&up<t+n+2&&up+20>t-2);
   if(passenger){
    const options=[[q,y-27],[q,y+8],[x+10,y-10],[x-len-10,y-10],
      [q,y-43],[q,y+24],[x+21,y-10],[x-len-21,y-10]];
    const best=options.find(([l,t])=>l>=4&&l+len<=side-4&&t>=3&&t+19<=side-3&&!collides(l,t));
    if(!best)return;
    [q,top]=best;
    c.beginPath();c.moveTo(x,y);c.lineTo(cap(x,q+4,q+len-4),cap(y,top+3,top+16));
    c.strokeStyle='#aae8ec';c.lineWidth=1.3;c.stroke();
   }else if(!hi&&collides(q,top))return;
   used.push([q,top,len,21]);
   if(full)labels.push({q,top,len,name});
   c.fillStyle=hi?'#ffdf89':passenger?'#020d20':'#071224e0';c.beginPath();c.roundRect(q,top,len,19,5);c.fill();
   c.fillStyle=hi?'#0a1928':'#f2f7ff';c.textAlign='center';c.fillText(label,q+len/2,top+(passenger?14.5:13.5));
   c.fillStyle=hi?'#ffe27e':'#aadfdc';c.beginPath();c.arc(x,y,hi?4:2.4,0,7);c.fill()
  }
  const order=full?[22,36,2,0,3,...spots.keys()]:[...spots.keys()];
  if(passenger){
   const dist=i=>(spots[i][1]-car.x)**2+(spots[i][2]-car.z)**2;
   order.sort((i,j)=>dist(i)-dist(j));
  }
  for(const i of new Set(order)){
   const [name,x,z]=spots[i];if(!full||name!==chosen?.name)pin(name,u(x)/scalePx,v(z)/scalePx)
  }
  if(full&&chosen&&spots.some(p=>p[0]===chosen.name))pin(chosen.name,u(chosen.x)/scalePx,v(chosen.z)/scalePx);
  const aim=full&&chosen?chosen:path?.at(-1);
  if(aim){
   c.fillStyle='#ffe28a';c.strokeStyle='#0c1a2f';c.lineWidth=2;c.beginPath();
   c.arc(u(aim.x)/scalePx,v(aim.z)/scalePx,5.8,0,7);c.fill();c.stroke()
  }
  c.save();c.translate(a,b);c.rotate(car.a);c.beginPath();c.moveTo(0,-11);c.lineTo(8,9);c.lineTo(0,5);c.lineTo(-8,9);c.closePath();
  c.fillStyle='#6dffef';c.strokeStyle='#071222';c.lineWidth=3;c.stroke();c.fill();c.restore();
  c.font=passenger?'700 12px Arial':'700 10px Arial';c.fillStyle='#f6fcff';c.textAlign='center';c.fillText('N',side-14,16);
  const m=[10,20,50,100,200,500,1000].filter(n=>n*scale/scalePx<side*.22).at(-1)||10;
  if(!full)c.translate(0,25-side);
  c.textAlign='left';c.fillStyle='#061224bb';c.fillRect(4,side-23,8+max(34,m*scale/scalePx),21);
  c.fillStyle='#deeeff';c.fillText(metres(m),8,side-11);c.fillRect(8,side-8,m*scale/scalePx,2);c.restore()
 }
 function world(e){
  const r=big.getBoundingClientRect(),u=e.clientX-r.left,v=e.clientY-r.top;
  return {u,v,x:box.x+(u/r.width*2-1)*box.r,z:box.z+(v/r.height*2-1)*box.r}
 }
 function zoom(f){box.r=cap(box.r*f,135,2580);if(box.r===2580)reset();draw(true)}
 function reset(){Object.assign(box,{x:5250,z:-1500,r:2580})}
 function selectSpot(i){
  const [name,x,z]=spots[i];target.value=String(i);
  if(box.r<2200){box.x=x;box.z=z}
  pick(x,z,name)
 }
 const options=spots.map(([name],i)=>{
  const option=new Option(translate(name),String(i));
  option.setAttribute?.('data-native','');
  target.add(option);return option
 });
 onLanguageChange(()=>options.forEach((option,i)=>{option.textContent=translate(spots[i][0])}));
 target.onchange=()=>{if(target.value!=='')selectSpot(Number(target.value))};
 by('plus').onclick=()=>{if(box.r===2580){box.x=chosen?.x??s.car.x;box.z=chosen?.z??s.car.z}zoom(.58)};
 by('minus').onclick=()=>zoom(1.72);
 by('center').onclick=()=>{reset();draw(true)};
 big.onwheel=e=>{e.preventDefault();const p=world(e);if(e.deltaY<0){box.x=(p.x+box.x)*.5;box.z=(p.z+box.z)*.5}zoom(e.deltaY<0?.74:1.35)};
 let touch=null;
 big.onpointerdown=e=>{
  big.setPointerCapture(e.pointerId);const p=world(e);
  pins.push({id:e.pointerId,...p});
  if(pins.length===1)touch={...p,x0:box.x,z0:box.z,moved:false};
  if(pins.length===2){touch.moved=true;touch.span=hypot(pins[0].u-p.u,pins[0].v-p.v);touch.scale=box.r}
 };
 big.onpointermove=e=>{
  if(!touch||!pins.some(q=>q.id===e.pointerId))return;
  const p=world(e);Object.assign(pins.find(q=>q.id===e.pointerId),p);
  if(pins.length>1){zoom(touch.scale*max(touch.span,3)/max(3,hypot(pins[0].u-pins[1].u,pins[0].v-pins[1].v))/box.r);return}
  if(touch.span||hypot(p.u-touch.u,p.v-touch.v)<4)return;
  touch.moved=true;const factor=box.r*2/big.clientWidth;
  box.x=cap(touch.x0-(p.u-touch.u)*factor,3420,7240);box.z=cap(touch.z0-(p.v-touch.v)*factor,-5010,782);draw(true)
 };
 big.onpointerup=big.onpointercancel=e=>{
  pins=pins.filter(q=>q.id!==e.pointerId);
  if(touch&&!touch.moved&&e.type==='pointerup'){
   const p=world(e),match=labels.slice().reverse().find(q=>p.u>=q.q-2&&p.u<=q.q+q.len+2&&p.v>=q.top-2&&p.v<=q.top+22);
   if(match)selectSpot(spots.findIndex(a=>a[0]===match.name));
   else {target.value='';pick(p.x,p.z,'')}
  }
  if(!pins.length)touch=null
 };
 return {selectSpot,mini:force=>draw(false,force),full:()=>draw(true),show(){chosen=preview=null;target.value='';reset();draw(true)},pin(p,r){chosen=p;preview=r;draw(true)}}
}
