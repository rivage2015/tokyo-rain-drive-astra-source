import * as T from './three.js';
import {ground,buildings} from './geo.js';

// The cylinder sits on the east end of the triangular eight-storey block.
// Primary dimensions are in metres, local origin at the pavement in front.
// Floor count: https://www.tokyu.co.jp/history/chapter04_9_2/
// The advertising skin uses an original portrait campaign, not an existing ad.
const PI=Math.PI, {sin,cos}=Math;
const radius=5.865, exposed=1.86, cx=48.95,cz=4.94, face=-.047;
const N=2048, CYL=[4,4,1260,1692], WING=[1276,4,764,1234],
  WINDOW=[1276,1253,764,390], POSTER=[1276,1660,381,188], DIRECTORY=[1276,1860,380,175], LOBBY=[1668,1660,372,376], CANOPY=[4,1710,1260,328];

// Letter outlines in an 893 × 397 design grid. The front letters are raised
// channels, with returns on their exposed edges and a baked halo on the metal.
function numerals(){
  function arc(x,y,r,a,b,n=42){
    return Array.from({length:n+1},(_,i)=>[x+cos(a+(b-a)*i/n)*r,y+sin(a+(b-a)*i/n)*r]);
  }
  const dot=arc(350,198.5,198.5,0,PI*2,54).slice(0,-1);
  // The 6 has an open rising stroke above the lower bowl.
  const end=2.2, begin=.59;
  const outline=[...arc(722,226,171,PI+end,PI*3+begin,52),[666,0],[789,0],[751,61]];
  return [
    [[[0,0],[104,0],[104,397],[0,397]]],
    [dot,arc(350,198.5,93.5,0,PI*2,42).slice(0,-1)],
    [outline,arc(722,226,70,0,PI*2,38).slice(0,-1)]
  ];
}
function lettering(ctx,x,y,w,fill){
  ctx.save();ctx.translate(x,y);ctx.scale(w/893,w/893);
  ctx.fillStyle=fill;
  for(const shape of numerals()){
    ctx.beginPath();
    for(const loop of shape){
      loop.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v));ctx.closePath();
    }
    ctx.fill('evenodd');
  }
  ctx.restore();
}
function atlas(){
  const c=document.createElement('canvas');c.width=c.height=N;
  const ctx=c.getContext('2d',{alpha:false});
  let seed=18739;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const fill=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  const grad=(x0,y0,x1,y1,cols)=>{
    const g=ctx.createLinearGradient(x0,y0,x1,y1);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;
  };
  const glow=(x,y,w,h,tint)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,tint);g.addColorStop(1,'transparent');
    fill(-1,-1,2,2,g);ctx.restore();
  };
  const text=(value,x,y,size,col,width,weight='900',font='Arial, "Noto Sans CJK JP", sans-serif')=>{
    ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=weight+' '+size+'px '+font;ctx.fillText(value,x,y,width);
  };
  const at=(region,fn)=>{
    const [x,y,w,h]=region;
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();fn(w,h);ctx.restore();
    // Pad the atlas gutter against mip bleeding.
    for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1]]){
      const u=x+(i===1?w-1:0),v=y+(j===1?h-1:0);
      ctx.drawImage(c,u,v,i?1:w,j?1:h,u-(i<0?4:0),v-(j<0?4:0),i?5:w,j?5:h);
    }
  };
  fill(0,0,N,N,'#665d80');
  const logoWidth=9.25/(exposed*2*radius)*CYL[2];
  const worldY=y=>(33.6-y)/(33.6-8.15)*CYL[3];
  at(CYL,(w,h)=>{
    const silver=grad(0,0,w,0,['#302d52','#67659a','#838dc6','#b2c2eb','#7e79bb','#7d6aaa','#9584c0','#726ca5','#b0b7e0','#818dbb','#514974','#303150']);
    fill(0,0,w,h,silver);
    fill(0,0,w,h,'#d8d8e423');
    fill(0,0,w,h,grad(0,0,0,h,['#1c1d5277','#584a9420','#edd7ff2f','#3f286035','#ff76aa64','#25173281']));
    // A vertically brushed anodised finish with narrow stagger-free joints.
    for(let k=0;k<720;k++)fill(rand()*w,0,.35+rand()*.9,h,rand()<.5?'#1310350d':'#fffffb0f');
    for(let k=0;k<68;k++){
      const u=Math.round((k-33.5)*w/22+w/2)+.1;
      fill(u,0,1.15,h,'#15162977');fill(u+1.35,0,1,h,'#f6ffff60');
    }
    for(let k=0;k<21;k++){
      let v=Math.floor(h*k/20);
      fill(0,v,w,1.8,'#111a375b');fill(0,v+1.8,w,1,'#ffffff38');
      for(let j=0;j<22;j++)fill(j*w/22,v+2,w/22,h/20-2,rand()<.5?'#ffffff08':'#10033907');
    }
    // Four broad floods and the smaller spotlights around the lower gallery.
    glow(w*.19,h*.35,w*.19,h*.53,'#75daff56');
    glow(w*.785,h*.405,w*.23,h*.65,'#cfaaff99');
    glow(w*.48,h*.03,w*.48,h*.375,'#ffa5d48a');
    glow(w*.5,h*.695,w*.36,h*.30,'#ef225477');
    // Reflected colour from the rim lights, under the gallery's ten white spots.
    fill(0,0,w,h,grad(0,0,0,h,['#ed489934','#ff46a539','#dd16cd68','#7226f180','#1437fa93','#244eeeb0']));
    for(const u of [.234,.767]){
      glow(w*u,h*.53,106,h*.66,'#ffe7ff44');
      glow(w*u,h*.65,18,h*.65,'#ecf6ff40');
    }
    for(let n=0;n<10;n++){
      let x=w*(n+.5)/10;
      glow(x,h*.95,82,700,n%2?'#987dff86':'#45b6ffc2');
      glow(x,h,102,480,n%2?'#fff1f38a':'#a6caff8e');
      glow(x,h-6,30,158,'#fffaeac9');
    }
    const y=worldY(32.05);
    ctx.save();ctx.shadowColor='#ffe5fb';ctx.shadowBlur=39;
    lettering(ctx,(w-logoWidth)/2,y,logoWidth,'#ffe1fe');
    ctx.shadowColor='#ff1291';ctx.shadowBlur=21;
    lettering(ctx,(w-logoWidth)/2,y,logoWidth,'#fa74c0');ctx.restore();
    const by=worldY(26.66);
    ctx.save();ctx.shadowColor='#ffffff';ctx.shadowBlur=21;
    for(let i=0;i<3;i++)text('S H I B U Y A',w/2,by,87,'#ffffff',logoWidth*.893);
    ctx.shadowBlur=4;ctx.shadowColor='#21102d';
    text('S H I B U Y A',w/2,by+3,87,'#644a70',logoWidth*.893);
    text('S H I B U Y A',w/2,by,87,'#1c1533',logoWidth*.893);ctx.restore();
  });
  const campaign=(image)=>{
    at(CYL,(w,h)=>{
      const width=8.3*w/(exposed*2*radius),height=worldY(11.74)-worldY(23.74);
      const x=(w-width)/2,y=worldY(23.74);
      ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();
      fill(0,0,width,height,grad(0,0,width,height,['#ff3679','#9a1d8e','#130737']));
      if(image){
        // Portrait-only original asset. Center-crop to the cylindrical
        // campaign window and bake into the existing texture atlas.
        const scale=Math.max(width/image.width,height/image.height);
        const iw=image.width*scale,ih=image.height*scale;
        ctx.drawImage(image,(width-iw)/2,(height-ih)/2,iw,ih);
      }
      fill(0,0,width,height,grad(0,height*.58,0,height,['#26003700','#20042c50','#110618de']));
      fill(0,0,width,height,grad(0,0,width,0,['#1f102f59','#f9f4ff00','#dfdcf708','#08214e29']));
      text('夜  光',width/2,height*.764,127,'#fff7f1',width*.78,'600','"Hiragino Mincho ProN", "Noto Serif CJK JP", serif');
      text('Y  A  K  O  U',width/2,height*.878,38,'#fff8ed',width*.7,'500','Georgia, serif');
      text('AFTER  HOURS    /    TOKYO',width/2,height*.952,18,'#ffdded',width*.78,'700');
      ctx.restore();
    });
  };
  campaign(null);
  at(WING,(w,h)=>{
    fill(0,0,w,h,grad(0,0,w,0,['#605775','#9484a7','#625e89','#4d5379','#807aa4','#505271']));
    fill(0,0,w,h,grad(0,0,0,h,['#10142d77','#52176822','#4f3e865d','#6166a350','#30245f11','#c67eb788']));
    for(let i=0;i<13;i++)for(let j=0;j<22;j++){
      const x=w*i/13,y=h*j/22;
      fill(x,y,w/13,h/22,rand()<.5?'#ffffff0a':'#09152111');
      fill(x,y,1.9,h/22,'#0c193766');fill(x,y,w/13,1.4,'#090d3677');
      fill(x+2,y+1,1,h/22,'#ffffff42');fill(x+1,y+2,w/13,1,'#ffffff42');
    }
    for(const v of [.055,.45,.899]){
      const y=h*v; fill(0,y-5,w,56,'#151a34');
      for(let i=0;i<13;i++){
        let x=(i+.045)*w/13;
        fill(x,y,.924*w/13,41,grad(0,y,0,y+41,rand()>.74?['#fae0bd','#987982','#3e304d']:['#485275','#1b294c','#0c172e']));
        fill(x,y+4,.73*w/13,3,'#ffe6be53');
      }
      fill(0,y+52,w,3,'#888ebb');
    }
  });
  at(WINDOW,(w,h)=>{
    fill(0,0,w,h,grad(0,0,0,h,['#c38d7e','#ffeccd','#80455e','#eb9b8c','#3c3251']));
    // Warm interior rafters, display rails, folded garments and reflections.
    for(let i=0;i<15;i++){
      const x=i*54-20;
      fill(x,0,9,h*.89,'#29234658');
      fill(x+12,25,32,6,'#fff7d3');fill(x+12,25,32,3,'#ffffff');
      glow(x+28,33,51,58,'#ffffd299');
    }
    for(let j=0;j<4;j++){
      const x=j*w/4;
      fill(x+12,75,w/4-25,215,grad(x,0,x+w/4,0,['#5e395a','#f9b9aa','#584867']));
      for(let i=0;i<3;i++){
        let y=110+i*66;
        fill(x+22,y+33,144,6,'#4d2c3d');fill(x+22,y+39,144,3,'#ffe6c4');
        for(let p=0;p<7;p++)fill(x+24+p*20,y+2+rand()*8,16,27,['#fff1db','#543344','#b62c67','#89759e'][Math.floor(rand()*4)]);
      }
      fill(x+3,117,6,214,'#ccbdaf');fill(x+3,122,174,4,'#402732');
      for(let p=0;p<9;p++){
        const u=x+8+17*p;
        fill(u+11,124,1.5,23,'#332b2f');
        fill(u,149,19,76+rand()*71,['#241d32','#eccecd','#b77f70','#985477','#857e9e'][Math.floor(rand()*5)]);
      }
    }
    fill(0,0,w,h,grad(0,0,w,h,['#25256193','#7c94de59','#2e305578','#ff6ab350','#393662ab']));
    for(let i=0;i<12;i++){
      const x=i*w/12;
      fill(x,0,4,h,'#182541');fill(x+4,0,2,h,'#d5e3fc');
      fill(x+11,0,9,h,'#fef7ed18');fill(x,84,w/12,4,'#3f384a');
    }
    fill(0,h-14,w,14,'#161425');
  });
  at(POSTER,()=>{
    const w=762,h=376; ctx.scale(.5,.5);
    fill(0,0,w,h,grad(0,h,w,0,['#2410b1','#e008ab','#ff557f','#ff8863']));
    for(let i=0;i<17;i++){
      ctx.beginPath();ctx.ellipse(.60*w,.79*h,340-i*8,98-i*3,-.62,0,PI*2);
      ctx.strokeStyle='#ffccee7f';ctx.lineWidth=2;ctx.stroke();
    }
    text('TOKYO',w/2,h*.38,163,'#fff5f8',w*.85);
    text('N I G H T     S E S S I O N',w/2,h*.74,40,'#fff7fb',w*.87);
  });
  at(LOBBY,(w,h)=>{
    // Two sliding glass doors. The arcade recedes beyond them towards a warm
    // ceiling, with suspended rails and the first flight of the escalator.
    fill(0,0,w,h,grad(0,0,0,h,['#ffe3ca','#ffba97','#765674','#eab19e']));
    function panel(points,color){
      ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
    }
    panel([[0,0],[132,138],[132,253],[0,376]],'#b36377');
    panel([[w,0],[235,138],[235,253],[w,376]],'#b88b9a');
    for(let i=0;i<8;i++){
      const t=1-i/8;
      const y=138-118*t*t;
      fill(130-114*t,y,112+228*t,1+3*t,'#42283f');
      for(let j=-1;j<=1;j++)fill(186+j*125*t-19*t,y+6,44*t,5*t,'#fffde8');
    }
    for(let i=0;i<5;i++){
      let u=121-i*24;
      for(let x of [u,w-u])fill(x,54+u*.57,7,235-u*.9,'#583551');
    }
    panel([[137,254],[246,254],[210,136],[154,136]],'#362c47');
    for(let i=0;i<15;i++){
      const t=i/14;
      fill(154-17*t,141+111*t,55+52*t,2,'#d7c7c6');
    }
    for(let s of [-1,1]){
      panel([[184+s*30,136],[184+s*35,136],[186+s*68,258],[183+s*57,258]],'#fffce1');
      panel([[184+s*35,136],[184+s*37,136],[186+s*72,258],[186+s*66,258]],'#6e345b');
    }
    fill(0,0,w,h,grad(0,0,w,h,['#ed8caf4f','#365b9353','#fed8b53f','#0f335950']));
    for(let k=0;k<4;k++){
      fill(k*w/4+6,0,21,h,'#fffffc1c');
      fill(k*w/4,0,4,h,'#d4d8e7');fill(k*w/4+4,0,2,h,'#363754');
    }
    for(const x of [0,w])glow(x,h*.4,93,h,'#ff208ca8');
    fill(0,0,w,48,grad(0,0,w,0,['#ff2684','#ad1258','#fc2984']));text('S H I B U Y A  1 0 6',w/2,25,23,'#fff5e0',w*.84);
    fill(0,201,w,4,'#ffffffdd');fill(0,208,w,3,'#ffffffdd');
    for(let i=0;i<2;i++){const x=w*(i+.5)/2;fill(x-19,177,38,19,'#e6436d');text('IN',x,186,13,'white',36);}
    fill(0,h-6,w,6,'#555572');
  });
  // A pair of backlit directories, packed sideways into the last atlas slot.
  at(DIRECTORY,(w,h)=>{
    ctx.translate(w,0);ctx.rotate(PI/2);
    fill(0,0,h,w,'#fff2ee');
    fill(0,0,h,65,grad(0,0,h,0,['#fa1462','#ee3597','#bb52ca']));
    lettering(ctx,54,9,67,'#fff');
    text('S H I B U Y A',h/2,51,12,'#fff',110);
    text('FLOOR GUIDE',h/2,86,17,'#382041',150);
    for(let j=0;j<8;j++){
      const y=104+32*j;
      fill(11,y,153,1,'#ce9db9');
      fill(11,y+3,34,26,j===7?'#ef2471':'#51364d');
      text((8-j)+'F',28,y+17,15,'#fff',30);
      // Schematic tenant zones around a central aisle, with a lift marker.
      const tint=j===7?'#ec2167':'#9d7e95';
      for(let n=0;n<4;n++){
        fill(54+n*20,y+6,17,6,(j+n)%3?tint:'#f090bc');
        fill(54+n*20,y+18,17,7,(j+n)%4?'#e6bccb':tint);
      }
      text('↕',150,y+16,17,tint,18);
    }
    fill(0,w-15,h,15,'#f73882');
  });
  at(CANOPY,(w,h)=>{
    fill(0,0,w,h,grad(0,0,w,h,['#721c91','#ee2f6a','#f21872','#dc1a99','#7348c8','#31aad5']));
    for(let i=0;i<15;i++)fill(w*i/15,0,2,h,'#ffd7fc35');
    glow(w/2,h*.31,w*.28,h*.96,'#ff79edbd');
    fill(0,0,w,h,grad(0,0,0,h,['#a2195e65','#ef22840d','#ff86da66','#ff2485c9']));
    for(const u of [.22,.78])glow(u*w,h*.37,58,390,'#ffe8f344');
    const size=237;
    ctx.save();ctx.shadowBlur=15;ctx.shadowColor='#fff0ff';
    ctx.save();ctx.translate((w-size)/2,33);ctx.scale(1,1.66);lettering(ctx,0,0,size,'#ffffff');ctx.restore();
    text('S H I B U Y A',w/2,258,61,'#fffaff',size*.94);ctx.restore();
    fill(0,h-11,w,7,'#ffbacb');fill(0,1,w,5,'#ffc1e6');
  });
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  if(typeof Image!=='undefined'){
    const img=new Image();
    // A one-time atlas refresh, not an extra live texture, material or pass.
    img.onload=()=>{campaign(img);tex.needsUpdate=true;if(typeof window!=="undefined")window.dispatchEvent(new Event("billboards-ready"))};
    img.src=new URL('./106-yakou-fashion-v104.webp',import.meta.url).href;
  }
  return tex;
}

// Position, baked light and UV batches. A single material draw for the atlas
// and a second one for the ribs, projecting signs, frames and roof equipment.
function batch(textured){
  const positions=[],colors=[],uv=[];
  const color=new T.Color();
  function vert(p,c,u,v){
    positions.push(...p);color.set(c);colors.push(color.r,color.g,color.b);
    if(textured)uv.push(u/N,1-v/N);
  }
  function quad(a,b,c,d,col,region){
    const [u,v,w,h]=region||[0,0,0,0], colors=Array.isArray(col)?col:[col,col,col,col];
    vert(a,colors[0],u,v+h);vert(b,colors[1],u+w,v+h);vert(c,colors[2],u+w,v);
    vert(c,colors[2],u+w,v);vert(d,colors[3],u,v);vert(a,colors[0],u,v+h);
  }
  function tri(a,b,c,col){
    const colors=Array.isArray(col)?col:[col,col,col];
    vert(a,colors[0]);vert(b,colors[1]);vert(c,colors[2]);
  }
  function box(x,y,z,sx,sy,sz,col,angle=0){
    const co=cos(angle),si=sin(angle);
    const p=(u,v,w)=>[x+.5*(co*sx*u-si*sz*w),y+.5*v*sy,z+.5*(co*sz*w+si*sx*u)];
    let a=p(-1,-1,-1),b=p(1,-1,-1),c=p(1,1,-1),d=p(-1,1,-1);
    let e=p(-1,-1,1),f=p(1,-1,1),g=p(1,1,1),h=p(-1,1,1);
    const side=new T.Color(col).multiplyScalar(.6),lower=side.clone().multiplyScalar(.53);
    quad(a,b,c,d,side);quad(b,f,g,c,col);quad(f,e,h,g,side);quad(e,a,d,h,col);
    quad(a,e,f,b,lower);quad(d,c,g,h,col);
  }
  function mesh(name,texture=null){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    if(textured)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,vertexColors:true,side:T.DoubleSide,toneMapped:false}));
    m.name=name;return m;
  }
  return {quad,tri,box,mesh};
}

function outerShell(points,maxX){
  const poly=[];
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    if(a[0]<=maxX)poly.push(a);
    if((a[0]<=maxX)!==(b[0]<=maxX)){
      const t=(maxX-a[0])/(b[0]-a[0]);poly.push([maxX,a[1]+t*(b[1]-a[1])]);
    }
  }
  return poly.filter((p,i)=>{const a=poly[(i+1)%poly.length];return Math.hypot(p[0]-a[0],p[1]-a[1])>.02});
}

export function make109(scene){
  const lot=buildings.find(b=>b.key==='109');
  const footprint=lot?.p||[[3,-25],[27,-14],[37.6,.3],[45.6,-6],[51,-3],[51,11],[8,25],[-7,-4]];
  const model=new T.Group();model.name='SHIBUYA109';
  const y0=ground(cx+radius,cz)+.075;
  model.position.y=y0;
  const fac=batch(true),m=batch(false),box=m.box;
  const front=(theta,y,r=radius)=>[cx+cos(face-theta)*r,y,cz+sin(face-theta)*r];
  const arc=(r,y0,y1,color,area=null,angle=PI,segments=64,start=-angle)=>{
    const part=area?fac:m;
    for(let i=0;i<segments;i++){
      const a=start+angle*2*i/segments,b=start+angle*2*(i+1)/segments;
      const tex=area?[area[0]+area[2]*i/segments,area[1],area[2]/segments,area[3]]:null;
      part.quad(front(a,y0,r),front(b,y0,r),front(b,y1,r),front(a,y1,r),color,tex);
    }
  };
  const ring=(inner,outer,y,color,n=64)=>{
    for(let i=0;i<n;i++){
      const a=2*PI*i/n,b=2*PI*(i+1)/n;
      m.quad(front(a,y,inner),front(b,y,inner),front(b,y,outer),front(a,y,outer),color);
    }
  };
  const crown=(r,y,h,color,ledge)=>{
    arc(r,y,y+h,color);ring(radius-.08,r,y,ledge);ring(radius-.08,r,y+h,color);
  };
  const radialBox=(a,r,y,d,h,w,col)=>{
    const p=front(a,y,r);box(...p,d,h,w,col,face-a);
  };
  // Upper plate follows the mapped perimeter. The 106 cylinder projects out
  // from this wall, leaving a dark reveal on each side of the steel panels.
  const p=outerShell(footprint,cx-.96);
  const poly=p.map(([x,z])=>new T.Vector2(x,z));
  const topY=Math.min(30.3,(lot?.h||33.6)*.89);
  const edge=poly.reduce((a,v,i)=>a+v.x*poly[(i+1)%poly.length].y-v.y*poly[(i+1)%poly.length].x,0)>0?1:-1;
  T.ShapeUtils.triangulateShape(poly,[]).forEach(idx=>m.tri(...idx.map(i=>[p[i][0],topY,p[i][1]]),0x252640));
  for(let i=0;i<p.length;i++){
    const [ax,az]=p[i],[bx,bz]=p[(i+1)%p.length];
    const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),nx=edge*dz/len,nz=-edge*dx/len;
    if(len<.02)continue;
    const plane=(t,y,d=0)=>[ax+t*dx+nx*d,y,az+t*dz+nz*d];
    const wall=(start,end,low,high,offset,tint,area=null)=>{
      let u=start,v=end;
      if(edge>0)[u,v]=[v,u];
      (area?fac:m).quad(plane(u,low,offset),plane(v,low,offset),plane(v,high,offset),plane(u,high,offset),tint,area);
    };
    const sideColor=nx<-.2?0x8f95be:nz<-.4?0xabb6fe:0xe9dbff;
    const num=Math.max(1,Math.round(len/12.6));
    wall(0,1,-3.5,topY-.01,-.1,0x181932);
    for(let j=0;j<num;j++){
      const lo=j/num,hi=(j+1)/num;
      const q=plane((lo+hi)/2,0);
      const floor=Math.min(3.7,ground(q[0],q[2])-y0);
      if(len>3){
        wall(lo,hi,7.94,topY,0,sideColor,WING);
        wall(lo,hi,floor+.07,4.39,.014,0xffead8,WINDOW);
        wall(lo,hi,4.48,7.97,.014,0xb6b2ed,WINDOW);
        for(let k=0;k<6;k++){
          const t=lo+(hi-lo)*k/6;
          const sun=plane(t,4.12,.05);
          box(...sun,.107,7.69,.17,0x59617b,Math.atan2(nz,nx));
        }
        wall(lo,hi,floor-2.95,floor+.07,.023,0x313349);
      }else wall(lo,hi,-2.95,topY,0,0x484366);
    }
    if(len>2){
      for(const [a,b,c] of [[4.33,4.48,0x504967],[4.44,4.5,0xffdfb2],[7.88,8.09,0x2c304f],[8.08,8.15,0xa6bafa],[topY-.15,topY+.06,0x9b9fba]]){
        wall(0,1,a,b,.12,c);
      }
    }
    if(len>17&&nz>.52){
      const a=nx>0?.2:.12,b=Math.min(.94,a+14.6/len);
      wall(a-.013,b+.013,11.25,19.08,.117,0x19192a);
      wall(a,b,11.54,18.79,.133,0xf9f3fd,POSTER);
      wall(a,b,18.83,18.96,.162,0xffc4d8);
      for(let j=0;j<9;j++){
        const t=a+(j+.5)/9*(b-a);
        box(...plane(t,11.4,.37),.65,.16,.24,0x323143,Math.atan2(nz,nx));
      }
    }
  }
  // Upper silhouette: service penthouses, vents and the parapet at the rear.
  for(let j=0;j<3;j++){
    const x=8.8+8*j;
    box(x,topY+1.04,3.2,7.2,2.1,8,0x424663,.17);
    for(let i=0;i<4;i++)box(x+.1,topY+1.2+i*.22,7.3,6.8,.154,.69,0x22263e,.17);
    box(x,topY+2.16,3.2,7.5,.15,8.3,0x737593,.17);
  }
  arc(radius,8.15,33.6,0xffffff,CYL,exposed,64);
  arc(radius,8.15,33.6,0x575678,null,PI-exposed,28,exposed);
  crown(radius+.042,33.47,.133,0xbec2db,0x33394f);
  crown(radius+.013,33.61,.076,0x4c5075,0x2a2e43);
  ring(.001,radius,33.61,0x282e45);
  // The projecting 106 characters are bent around the cladding, including
  // their inner contours. No rectangular signboard hides the metallic skin.
  const signColors=[0xff3750,0xff3183,0xff39a5,0xe956e7,0xcf72fe];
  function hue(u){
    const t=Math.min(3.999,Math.max(0,u/893*4));
    return new T.Color(signColors[Math.floor(t)]).lerp(new T.Color(signColors[Math.floor(t)+1]),t%1);
  }
  const channel=(p,d)=>front((p.x/893-.5)*9.25/radius,32.05-p.y*9.25/893,radius+d);
  for(const shape of numerals()){
    const loops=shape.map(loop=>loop.map(([u,v])=>new T.Vector2(u,v)));
    const vertices=loops.flat();
    const tris=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1));
    function channelFace(a,b,c){
      // Limit the chord length so wide triangles cannot sink into the shell.
      const v=[a,b,c].sort((a,b)=>a.x-b.x);
      if(v[2].x-v[0].x>130){
        const mid=v[0].clone().lerp(v[2],.5);
        channelFace(v[0],mid,v[1]);channelFace(v[1],mid,v[2]);
      }else m.tri(...v.map(p=>channel(p,.208)),v.map(p=>hue(p.x)));
    }
    for(const tri of tris)channelFace(...tri.map(i=>vertices[i]));
    for(const loop of loops)for(let j=0;j<loop.length;j++){
      const a=loop[j],b=loop[(j+1)%loop.length];
      m.quad(channel(a,.016),channel(b,.016),channel(b,.205),channel(a,.205),[0x8c5980,0x794772,0xffc4ed,0xffcdf0]);
      m.quad(channel(a,.205),channel(b,.205),channel(b,.216),channel(a,.216),0xffb1d7);
    }
  }
  // Metallic service catwalk behind the advertising skin, with small uplights.
  crown(radius+.216,8.12,.162,0x7f84a7,0x24233e);
  crown(radius+.08,8.28,.048,0xeff3ff,0xd0c6ff);
  for(let j=0;j<10;j++){
    const angle=exposed*((j+.5)*.2-1);
    radialBox(angle,radius+.16,8.291,.35,.124,.34,0x283252);
    radialBox(angle,radius+.115,8.363,.243,.041,.27,0xfff6de);
  }
  // Glazed upper gallery: polished mullions and dark reveals.
  arc(5.63,5.9,8.15,0x54446b);
  for(let i=0;i<3;i++)arc(5.69,5.92,8.11,i===1?0xfcdaca:0xb7bcf5,WINDOW,.587,18,-1.761+i*1.174);
  for(let i=0;i<=24;i++){
    const a=i*PI/20-1.885;
    radialBox(a,5.748,7.035,.118,2.2,.07,0x45516a);
    radialBox(a,5.813,7.035,.019,2.2,.017,0xffe3eb);
  }
  // The entrance is recessed below the rainbow canopy. The entrance and
  // courtyard use concentric slabs so the viewing angle can sweep both ways.
  const canopy=6.24;
  arc(canopy,3.98,6.09,0xffffff,CANOPY,1.697,48);
  arc(canopy,3.98,6.09,0x855ba2,null,PI-1.697,28,1.697);
  ring(.001,canopy,3.98,0x735766);
  ring(4.12,6.22,3.97,[0xff91b9,0xff91b9,0xad346e,0xad346e]);
  ring(5.07,5.14,3.96,0xffecdc);
  ring(5.95,6.06,3.96,0xffbfde);
  arc(4.26,3.806,3.98,0xff5797,null,1.825,40);
  arc(4.273,3.814,3.861,0xffe2d1,null,1.825,40);
  ring(5.6,canopy,6.09,0x6b536e);
  crown(canopy+.039,6.04,.089,0xaea6c6,0x472b5b);
  crown(canopy+.021,3.903,.09,0xffd0d8,0x58274c);
  // Lit soffit, inner glass screen, support columns and the shop threshold.
  arc(4.09,-2.5,4.01,0x191832);
  for(let i=0;i<2;i++)arc(4.16,.16,3.846,0xfff4df,WINDOW,.912,22,-1.824+i*1.824);
  arc(4.245,.18,3.822,0xffffff,LOBBY,.445,12);
  for(let i=-12;i<=12;i++){
    const a=i*.148;
    if(Math.abs(i)>=3){
      radialBox(a,4.233,2.025,.092,3.84,.051,0x293447);
      radialBox(a,4.283,2.023,.03,3.84,.017,0xc1d2e7);
    }
    for(const r of [4.67,5.68]){
      radialBox(a,r,3.928,.159,.102,.164,0x342a39);
      radialBox(a,r,3.86,.121,.056,.126,0xfff4ce);
    }
  }
  for(const a of [-1.48,-.86,.86,1.48]){
    radialBox(a,5.66,1.922,.317,4.06,.391,0x776980);
    radialBox(a,5.84,2.03,.08,3.82,.203,0xf9ecde);
    radialBox(a,5.891,2.02,.035,3.77,.029,0xffabf1);
    radialBox(a,5.695,.3,.51,.33,.612,0x333149);
  }
  for(const sign of [-1,1]){
    const a=.595*sign;
    radialBox(a,4.303,1.943,.228,3.354,1.14,0x5e4466);
    radialBox(a,4.43,1.926,.056,3.225,1.08,0xffaaca);
    const corner=(u,y)=>front(a+u,y,4.51);
    fac.quad(corner(.11,.38),corner(.11,3.46),corner(-.11,3.46),corner(-.11,.38),0xffffff,DIRECTORY);
  }
  ring(4.08,5.62,.18,[0xd68aab,0xd68aab,0x997189,0x997189]);
  ring(5.62,6.76,.18,[0x997189,0x997189,0x625b74,0x625b74]);arc(6.76,-2,.18,0x48334b);
  ring(6.74,7.15,.086,0x655a71);arc(7.15,-2,.086,0x3b3152);
  ring(6.663,6.73,.184,0xffdebd);ring(7.085,7.14,.089,0xecc5bf);
  model.add(fac.mesh('106 / brushed metal and illuminated retail',atlas()),m.mesh('106 / channels and entrance relief'));
  scene.add(model);
  return model;
}
