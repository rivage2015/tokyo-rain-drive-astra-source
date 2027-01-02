import * as T from './three.js';
import {at,tourRoad,shibaTour,branchStart,GINZA_START,SHIBA_START,SHIBA_END,entryLength,loopLength,sections} from './c1-path.js?v=ramp78';

// Free driving keeps the continuous loop. Each itinerary has its own ramp signs.
const W=1024,H=224;
export const specialGates=[36,GINZA_START-400,GINZA_START,13188,13400]
const shibaGates=[36,SHIBA_START-400,SHIBA_START,SHIBA_START+248,SHIBA_END-100]
export function gateAt(d){
  if(d===36)return 'shibuya'
  if(shibaTour)return ['','shiba-ahead','shiba-exit','shiba-ramp','shiba-street'][shibaGates.indexOf(d)]||''
  if(!tourRoad&&d>GINZA_START)return ''
  return ['','ahead','exit','ginza','street'][specialGates.indexOf(d)]||''
}
// One bilingual layout for physical gantries and the perspective canvas.
export function paintGate(c,type){
  const shiba=type.startsWith('shiba-')
  if(shiba)type=type.slice(6)
  const entry=type==='shibuya',crossing=type==='street'
  const tint=c.createLinearGradient(0,0,0,H)
  tint.addColorStop(0,crossing?'#164a77':'#006142')
  tint.addColorStop(.58,crossing?'#155590':'#008561')
  tint.addColorStop(1,crossing?'#12385d':'#005545')
  c.fillStyle=tint;c.fillRect(0,0,W,H)
  c.fillStyle=c.strokeStyle='#f2fff8';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16)
  c.textAlign='center';c.textBaseline='middle'
  function title(t,x,y,h,w){c.font='bold '+h+'px Arial, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';c.fillText(t,x,y,w)}
  if(entry||crossing){
    c.beginPath();c.arc(112,108,70,0,Math.PI*2);c.stroke()
    title(entry?'3':'都',112,115,92,85)
  }else{
    c.fillRect(44,42,151,140);c.fillStyle='#006343'
    title(shiba?'19':'15',119,119,99,115);c.fillStyle='#f2fff8'
  }
  c.fillRect(226,26,4,172);c.fillRect(648,26,4,172)
  title(entry?'渋谷入口':shiba?(crossing?'桜田通り':'芝公園出口'):crossing?'晴海通り':'銀座出口',442,86,89,370)
  title(entry?'Shibuya':shiba?(crossing?'Sakurada-dori':'Shibakoen  EXIT'):crossing?'Harumi-dori':'Ginza   EXIT',442,166,47,362)
  if(entry){
    c.fillStyle='#7043ac';c.fillRect(683,33,203,89);c.fillStyle='#ffffff'
    title('ETC',784,82,72,172)
    title('都心方面',785,164,46,205)
  }else if(type==='ahead'){
    title('出口まで',774,68,43,205)
    title('400 m',777,147,61,210)
  }else if(shiba){
    title(crossing?'東京タワー':'赤羽橋',778,78,46,213)
    title(crossing?'Tokyo Tower':'Akabanebashi',778,148,39,201)
  }else{
    title(crossing?'銀座四丁目':'築地・銀座',778,78,46,213)
    title(crossing?'Ginza 4':'Tsukiji',778,148,39,201)
  }
  c.save();c.translate(952,112)
  if(type==='exit'||crossing)c.rotate(type==='exit'?-.63:.88)
  c.beginPath();c.moveTo(0,-72);c.lineTo(42,-4);c.lineTo(13,-14);c.lineTo(13,67)
  c.lineTo(-13,67);c.lineTo(-13,-14);c.lineTo(-42,-4);c.closePath();c.fill()
  c.restore();c.fillStyle='#fff';c.fillRect(0,0,8,8)
}
function paint(canvas,approach,targets,gate){
  if(gate)return paintGate(canvas.getContext('2d'),gate)
  const c=canvas.getContext('2d'), white='#effffb';
  const ink=c.createLinearGradient(0,0,0,H);
  ink.addColorStop(0,'#00433d'); ink.addColorStop(.6,'#007554'); ink.addColorStop(1,'#005443');
  c.fillStyle=ink;c.fillRect(0,0,W,H);
  c.strokeStyle=white;c.lineWidth=5;c.lineJoin='round';
  c.strokeRect(8,8,W-16,H-16);
  c.fillStyle=white;c.textAlign='center';c.textBaseline='middle';
  function text(str,x,y,h,w){
    c.font='700 '+h+'px Arial, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
    c.fillText(str,x,y,w);
  }
  // Through arrows, Shuto route roundel and bilingual legends.
  for(const x of [65,959]){
    c.beginPath(); c.moveTo(x,44); c.lineTo(x+37,106); c.lineTo(x+11,96);
    c.lineTo(x+11,174); c.lineTo(x-11,174); c.lineTo(x-11,96);
    c.lineTo(x-37,106); c.closePath();c.fill();
  }
  c.beginPath(); c.arc(184,89,56,0,Math.PI*2);c.stroke();
  text(approach?'3':'C1',184,93,66,94);
  text(approach?'渋谷線':'外回り',184,176,33,122);
  c.fillRect(265,27,3,170);c.fillRect(588,27,3,170);
  targets.forEach(({name,en,dist},i)=>{
    const x=428+i*323, jct=/JCT/i.test(name);
    const jp=name.replace(/\s*JCT/i,'').trim();
    text(jp,x-(jct?32:0),64,65,jct?212:280);
    if(jct)text('JCT',x+106,78,31,65);
    text(en.replace(/\s*JCT/i,''),x,121,32,282);
    text(dist<1000?Math.round(dist/50)*50+' m':(dist/1000).toFixed(1)+' km',x,174,44,278);
  });
  for(const x of [141,395,640,882]){
    const g=c.createRadialGradient(x,H,1,x,H,146);
    g.addColorStop(0,'rgba(185,255,243,.34)');g.addColorStop(1,'rgba(112,222,202,0)');
    c.fillStyle=g;c.fillRect(x-146,H-146,292,146);
  }
  // Solid white swatch for the gantry vertex colours.
  c.fillStyle='#fff'; c.fillRect(0,0,8,8);
}

function boards(){
  const end=entryLength+loopLength;
  const route=sections.filter(s=>s.d<end-.1);
  const next=route.concat(route.filter(s=>s.d>=entryLength-.1).map(s=>({...s,d:s.d+loopLength})));
  const out=(shibaTour?shibaGates:specialGates).filter(d=>gateAt(d)).map(d=>({d,gate:gateAt(d)}));
  for(let d=36;d<end-265;d+=24){
    if(d===36){d+=408;continue}
    if(d>branchStart-600&&(tourRoad||d<branchStart+300))continue;
    if(at(d).tunnel||at(d+14).tunnel||at(d-14).tunnel)continue;
    const targets=next.filter(s=>s.d>d+105);
    const a=targets[0],b=targets.find(s=>s.d>a.d+145&&/JCT/i.test(s.name))||targets[1];
    if(!a||!b)continue;
    out.push({d,targets:[a,b].map(s=>({...s,dist:s.d-d}))});
    d+=408; // stay halfway between poles on a 24 m lighting grid
  }
  return out;
}

// One opaque draw per portal including its luminaires, bracing and markings.
function build(d,geo){
  const p=[],uv=[],rgb=[],indices=[],col=new T.Color();
  const center=at(d),c=Math.cos(center.a),s=Math.sin(center.a);
  function local([x,y,z]){return [c*x-s*z,y,s*x+c*z]}
  function quad(a,b,e,f,tint,plate=false){
    const n=p.length/3; p.push(...a,...b,...e,...f);
    col.setHex(tint);
    for(let i=0;i<4;i++)rgb.push(col.r,col.g,col.b);
    if(plate) uv.push(0,0,1,0,1,1,0,1);
    else for(let i=0;i<4;i++)uv.push(4/W,1-4/H);
    indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  const steel=0x647383, edge=0xa4b8c8, shade=0x2b3346;
  function box(x,y,z,w,h,l,front=steel,side=shade,top=edge,rot=0){
    const v=[],co=Math.cos(rot),si=Math.sin(rot);
    for(const dz of [-l/2,l/2])for(const dy of [-h/2,h/2])for(const dx of [-w/2,w/2])
      v.push(local([x+co*dx-si*dy,y+si*dx+co*dy,z+dz]));
    quad(v[4],v[5],v[7],v[6],front);quad(v[1],v[0],v[2],v[3],side);
    quad(v[0],v[4],v[6],v[2],side);quad(v[5],v[1],v[3],v[7],side);
    quad(v[6],v[7],v[3],v[2],top);quad(v[0],v[1],v[5],v[4],shade);
  }
  for(const k of [-1,1]){
    const x=k*4.56;
    box(x,3.53,0,.22,6.26,.28);
    box(x,1,0,.3,.56,.4);
    for(const y of [1.35,1.58,1.81])box(x,y,.144,.21,.115,.025,0xffba56);
    box(x,5.7,0,.32,1.63,.35);
    box(k*4.234,4.62,0,.115,.98,.15,steel,shade,edge,k*.7);
  }
  box(0,4.93,0,9.28,.18,.34);
  box(0,6.47,0,9.28,.14,.34);
  for(let i=-4;i<=4;i++)box(i,5.71,-.098,.07,1.86,.09,steel,shade,edge,i%2?.58:-.58);
  box(0,5.71,.249,7.94,1.758,.155,edge,steel);
  quad(...[[-3.94,4.85,.335],[3.94,4.85,.335],[3.94,6.57,.335],[-3.94,6.57,.335]].map(local),0xffffff,true);
  for(const x of [-2.85,-.9,.9,2.85]){
    box(x,4.775,.42,.068,.063,.9);
    box(x,4.805,.88,.45,.088,.17,shade);
    box(x,4.817,.97,.392,.042,.018,0xd9fff9);
  }
  for(const x of [-4.55,4.55])box(x,6.71,0,.113,.102,.112,0xff4b29,0xf04c28,0xff7364);

  // Reflective shoulder bars on approach, following the rise and curvature.
  function mark(offset,lane){
    const q=at(d+offset,lane);
    return [q.x-center.x,q.y-center.y+.028,q.z-center.z];
  }
  for(const k of [-1,1])for(let j=0;j<6;j++){
    const near=-2-j*4,far=near+1.2,x=k*4;
    quad(mark(near,x-.17),mark(near,x+.17),mark(far,x+.17),mark(far,x-.17),0x91a4ac);
  }
  for(const [name,array,n] of [['position',p,3],['color',rgb,3],['uv',uv,2]]){
    const a=geo.getAttribute(name);
    if(a){a.array.set(array);a.needsUpdate=true}
    else geo.setAttribute(name,new T.Float32BufferAttribute(array,n));
  }
  if(!geo.index)geo.setIndex(indices);
  geo.computeBoundingSphere();
  return center;
}

// One matching ETC gantry in the city scene. The normal streamed sign at
// d=36 is the same model after motorway handoff (no duplicate canopy).
export function makeEntrySign(){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  paintGate(canvas.getContext('2d'),'shibuya');
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geometry=new T.BufferGeometry(),center=build(36,geometry);
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,toneMapped:false}));
  mesh.name='渋谷入口・開放型ETC案内標識';mesh.position.set(center.x,center.y,center.z);
  return mesh;
}

export function makeSigns(scene){
  let fixed=boards(),mode=tourRoad&&branchStart;const slots=[];
  function slot(){
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({map,vertexColors:true,toneMapped:false}));
    mesh.name='首都高 案内標識';scene.add(mesh);
    const record={mesh,canvas};slots.push(record);return record;
  }
  let last=-Infinity;
  function update(s){
    const d=s.highway.d;
    if(mode!==(tourRoad&&branchStart)){
      mode=tourRoad&&branchStart;fixed=boards();last=-Infinity
      for(const s of slots){s.mesh.visible=false;s.board=null}
    }
    if(Math.abs(d-last)<8)return;
    const work=place(d);
    while(!work.next().done){}
  }
  function* place(d){
    last=d;
    const visible=[];
    for(const b of fixed){
      let offset=d-b.d;
      if(b.d>=entryLength&&d>=entryLength)
        offset-=Math.round(offset/loopLength)*loopLength;
      if(offset>=-535&&offset<145) visible.push(b);
    }
    for(const v of slots)v.mesh.visible=visible.includes(v.board);
    for(const b of visible){
      if(slots.some(v=>v.board===b))continue;
      const v=slots.find(r=>!r.mesh.visible)||slot();
      v.board=b;v.mesh.visible=true;
      const q=build(b.d,v.mesh.geometry);
      v.mesh.position.set(q.x,q.y,q.z);
      paint(v.canvas,b.d<entryLength,b.targets,b.gate);
      v.mesh.material.map.needsUpdate=true;
      yield;
    }
  }
  update.prepareEntry=()=>place(0);
  return update;
}
