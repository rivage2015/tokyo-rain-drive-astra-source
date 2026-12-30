import * as T from './three.js';
import {Skin} from './coachwork.js';
import {makeCar,sample} from './cars.js';
import {carFinish} from './finish.js';

// 雨景交通 RD-026. The saloon shares the traffic fleet's moving chassis.
// Navigation coordinates correspond to the centre of the wheelbase.
const cream=0xffefcf,ink=0x102433,silver=0xa8b5c2;
const navy=0x1a3052,navyLower=0x15243a,champagne=0xe1bd7a,champagneDark=0x9b8257;
const {PI,sin,cos}=Math;
const labels=new Map();
function label(id,w,h,paint){
  if(typeof document==='undefined')return null;
  if(!labels.has(id)){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');
    function type(str,x,y,size,colour,maxW){
      g.textBaseline='middle';g.textAlign='center';
      g.font='900 '+size+'px Arial,"Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
      g.fillStyle=colour;g.fillText(str,x,y,maxW);
    }
    function gradient(...stops){
      const b=g.createLinearGradient(0,0,0,h);
      stops.forEach((p,i)=>b.addColorStop(i/(stops.length-1),p));
      g.fillStyle=b;g.fillRect(0,0,w,h)
    }
    paint(g,type,gradient);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    labels.set(id,t)
  }
  return labels.get(id)
}
function plaque(parent,texture,x,y,z,w,h,angle=0,tint=cream){
  const m=new T.MeshBasicMaterial(texture?{map:texture}:{color:tint});
  const obj=new T.Mesh(new T.PlaneGeometry(w,h),m);
  obj.position.set(x,y,z);obj.rotation.y=angle;parent.add(obj);return obj
}
// Batch fine metal trim and luminous filaments into a few draw calls.
function detail(parent){
  const p=[],c=[];
  function tri(a,b,d,color){
    const rgb=new T.Color(color);
    for(const v of [a,b,d]){p.push(...v);c.push(rgb.r,rgb.g,rgb.b)}
  }
  function quad(a,b,d,e,color){
    const rgb=new T.Color(color);
    for(const v of [a,b,d,d,e,a]){p.push(...v);c.push(rgb.r,rgb.g,rgb.b)}
  }
  function bar(x,y,z,w,h,l,col){
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-l/2,z1=z+l/2;
    const a=[x0,y0,z0],b=[x1,y0,z0],d=[x1,y1,z0],e=[x0,y1,z0],
      f=[x0,y0,z1],g=[x1,y0,z1],i=[x1,y1,z1],j=[x0,y1,z1];
    quad(a,b,d,e,col);quad(f,g,i,j,col);quad(a,f,j,e,col);quad(b,g,i,d,col);
    quad(d,i,j,e,col);quad(a,f,g,b,col)
  }
  function bake(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.computeVertexNormals();
    const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
    const mesh=new T.Mesh(g,m);parent.add(mesh);return mesh
  }
  return {tri,quad,bar,bake}
}
function roof(root,d){
  const sign=label('lantern',512,152,(g,type,gradient)=>{
    gradient('#f9e8c5','#fff9e7','#f8dfb4','#e1b878');
    g.fillStyle='#10202a';
    // Wide lettering keeps the I visible even when the sign is only 45 px.
    type('TAXI',256,79,121,'#293343',440);

  });
  d.bar(0,1.575,0,.843,.078,.322,ink);
  d.bar(0,1.613,0,.819,.013,.31,silver);
  // Moulded amber acrylic enclosure with rounded corners and taper.
  const shape=new T.Shape();
  shape.moveTo(-.384,0);shape.lineTo(.384,0);
  shape.quadraticCurveTo(.413,0,.409,.045);
  shape.bezierCurveTo(.385,.191,.235,.281,0,.281);
  shape.bezierCurveTo(-.235,.281,-.385,.191,-.409,.045);
  shape.quadraticCurveTo(-.413,0,-.384,0);
  const lens=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.236,bevelThickness:.015,bevelSize:.013,bevelSegments:3,curveSegments:5}),
    new T.MeshBasicMaterial({color:0xffebc5}));
  lens.position.set(0,1.635,-.118);root.add(lens);
  for(const s of [-1,1]){
    plaque(root,sign,0,1.737,s*.136,.54,.128,s===1?0:PI);
    d.bar(s*.365,1.66,0,.014,.035,.248,champagne);
    d.bar(s*.341,1.555,0,.051,.064,.254,0x151e25)
  }
  const map=label('aura',128,128,g=>{
    const radial=g.createRadialGradient(64,64,0,64,64,64);
    radial.addColorStop(0,'#ffebc5');radial.addColorStop(.45,'#ffc988');
    radial.addColorStop(1,'rgba(255,141,25,0)');
    g.fillStyle=radial;g.fillRect(0,0,128,128)
  });
  if(map){
    const glow=new T.Sprite(new T.SpriteMaterial({
      map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.18
    }));
    glow.position.set(0,1.83,0);glow.scale.set(1.36,.64,1);root.add(glow)
  }
}
// In model coordinates the nose points toward -Z. Keep the factory wheelbase,
// steering, lamp spill and passenger door pivot used by the transfer sequence.
// Original hollow raindrop with two road strokes, no animal or manufacturer badge.
function rainMark(batch,s){
  const point=([z,y])=>[s*(skinX(z,y)+.010),y,z];
  function stroke(points,w){
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i],dz=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dz,dy);
      const n=[-dy/length*w/2,dz/length*w/2],offset=(r,k)=>[r[0]+n[0]*k,r[1]+n[1]*k];
      batch.quad(point(offset(p,1)),point(offset(q,1)),point(offset(q,-1)),point(offset(p,-1)),champagne);
    }
  }
  const z=-.39,y=.628,drop=[[0,.175],[-.023,.122],[-.055,.055],[-.054,.020],[-.035,-.006],[0,-.016],[.035,-.006],[.054,.020],[.055,.055],[.023,.122],[0,.175]];
  stroke(drop.map(([a,b])=>[z+a,y+b]),.010);
  stroke([[-.543,.554],[-.512,.574],[-.461,.579],[-.399,.574],[-.34,.588],[-.299,.614]],.010);
  stroke([[-.489,.518],[-.445,.540],[-.386,.541],[-.332,.558],[-.278,.584]],.008);
}
const mix=(a,b,t)=>a+(b-a)*t,lerp=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t));
const chrome=t=>new T.Color(0xadc1da).multiplyScalar(.22+1.12*Math.pow(Math.cos(2*PI*t+.18),8)+.31*(1+sin(2*PI*t))).getHex();
const body=navy,seal=0x18202b,glass=0x263b52;
const widths=[[-2.3,.884],[-2.25,.918],[-2.09,.941],[-1.365,.953],[-.89,.936],[.16,.934],[1.415,.955],[2.13,.944],[2.25,.924],[2.3,.881]];
const shoulders=[[-2.3,.902],[-2.21,.939],[-1.5,.957],[-.89,.965],[.16,.961],[1.415,.988],[2.16,.989],[2.3,.95]];
const waist=z=>sample(shoulders,z),width=z=>sample(widths,z);
const arch=z=>.34+Math.sqrt(Math.max(0,.378**2-(z-(z<0?-1.365:1.415))**2));
const skinX=(z,y)=>width(z)-.088*(y-.675)**2-.047*Math.max(0,(.446-y)/.2)**2;
function coach(root,hinge,d,moving){
  const paint=new Skin('paint'),windows=new Skin('glass'),metal=new Skin('trim');
  const panel=new Skin('paint'),lite=new Skin('glass'),trim=new Skin('trim');
  // The left rear passenger door has its own pivot at the B pillar.
  const rear=new T.Group(),back=new Skin('paint'),paneRear=new Skin('glass'),railRear=new Skin('trim');
  rear.name='左後席ドア';rear.position.set(-.932,.42,.16);root.add(rear);
  root.userData.passengerDoor=(fraction=0)=>{rear.rotation.y=-1.19*Math.min(1,Math.max(0,fraction))};
  // The roof rolls down into the rain gutters, and wraps over both windscreens.
  const roofPt=(x,t)=>[x*(.744-.022*(2*t-1)**4),
    1.572-.034*x*x-.047*x**10-.039*(2*t-1)**4,
    mix(-.532,.958,t)+.052*(1-2*t)*x**6];
  paint.sheet(20,14,(u,v)=>roofPt(2*u-1,v),body);
  const sill=(s,z)=>[s*(width(z)-.072),waist(z),z];
  for(const s of [-1,1]){
    const end=s*2.3,base=s<0?-.89:1.49,top=s<0?0:1;
    const deck=(x,z)=>[x*(width(z)-.072),waist(z)+(.034+.008*sin((z-base)*PI))*(1-x*x)+.013*sin(PI*x)**4,z];
    paint.sheet(20,12,(u,v)=>deck(u*2-1,mix(base,end,v)),body);
    for(const side of [-1,1]){
      metal.tube(t=>deck(side*.82,mix(base,end,t)),.004,0x646877,12,4);
      metal.tube(t=>deck(side*.955,mix(base,end,t)),.005,silver,12,4);
    }
    // Bowed glazing flush with the hood, framed by rubber and polished steel.
    const screen=(x,h)=>{
      const p=lerp(deck(x,base),roofPt(x,top),h);
      p[2]+=s*.061*(1-x*x)*sin(PI*h);
      p[1]+=.013*sin(PI*h);
      return p;
    };
    windows.sheet(16,6,(u,v)=>screen(2*u-1,v),glass);
    for(const h of [0,1]){
      metal.tube(t=>screen(t*2-1,h),.019,seal,20,6);
      metal.tube(t=>screen(t*2-1,h).map((v,j)=>v+(j===2?s*.016:0)),.009,(_,v)=>chrome(v),20,6);
    }
    for(const side of [-1,1]){
      paint.sheet(3,8,(u,h)=>screen(side*(1-u*(.051+.038*h**6)),h),body);
      metal.tube(h=>screen(side*(.949-.038*h**6),h),.012,seal,9,5);
      metal.tube(h=>screen(side*(.965-.038*h**6),h),.009,(_,v)=>chrome(v),9,6);
    }
    if(s<0)for(const side of [-1,1])metal.tube(t=>screen(.45*side-.36+.75*t,.064+.069*t),.011,seal,8,5);

    // Form the sides in sections split at the hinges and at the wheel arches.
    const cuts=[-2.3,-2.18,-1.743,-.987,-.89,.16,1.037,1.793,2.18,2.3];
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i],wheel=i===3||i===7,open=s>0&&a===-.89;
      const backLeft=s<0&&a===.16;
      const shell=backLeft?back:open?panel:paint,edge=backLeft?railRear:open?trim:metal,n=wheel?24:Math.max(4,Math.ceil((b-a)*10));
      const station=u=>wheel?mix(a,b,.5-.5*cos(PI*u)):mix(a,b,u);
      const flank=(u,v)=>{
        const z=station(u),y=mix(wheel?arch(z):.246,waist(z)-.074,v);
        return [s*(skinX(z,y)+(wheel?.014*(1-v)**4:0)),y,z];
      };
      shell.sheet(n,7,flank,(u,v)=>v<.12?navyLower:body);
      const roll=(u,v)=>{
        const z=station(u),p=flank(u,1),q=sill(s,z);
        return [mix(p[0],q[0],1-cos(v*PI/2)),mix(p[1],q[1],sin(v*PI/2)),z]
      };
      shell.sheet(n,5,roll,body);
      // A continuous champagne line rises gently along the rear doors.
      edge.sheet(n,2,(u,v)=>{
        const z=station(u),t=Math.max(0,Math.min(1,(z+.95)/3.0));
        const base=waist(z)-.245+.123*t*t*(3-2*t);
        const y=wheel?Math.max(arch(z)+.015,base+(v-.5)*.022):base+(v-.5)*.022;
        return [s*(skinX(z,y)+.006),y,z]
      },champagne);
      edge.tube(u=>roll(u,.06),.006,silver,n,4);
      if(wheel){
        edge.tube(u=>flank(u,0),.013,(_,v)=>chrome(v),n,6);
        edge.sheet(n,1,(u,v)=>{const p=flank(u,0);p[0]-=s*v*.18;return p},seal);
        for(const z of [a,b]){
          shell.strip(v=>[s*skinX(z,mix(.246,waist(z)-.074,v)),mix(.246,waist(z)-.074,v),z],
            v=>flank(z===a?0:1,v),7,body);
        }
      }else edge.tube(u=>flank(u,.07),.014,(_,v)=>chrome(v),n,5);
    }
    const opening=s>0?trim:metal;
    rainMark(s>0?moving:d,s);
    for(const z of [-.89,.16,1.037])metal.tube(u=>{
      const y=mix(.29,waist(z)-.078,u);return [s*(skinX(z,y)+.004),y,z]
    },.005,0x53535b,9,4);
    for(const z of [-.01,.891]){
      const hardware=z<0?opening:s<0?railRear:metal;
      hardware.ell(s*width(z),.713,z,.012,.024,.095,seal,10,5);
      hardware.ell(s*(width(z)+.016),.727,z,.021,.016,.102,(_,v)=>chrome(v),12,6);
    }
    const gutter=t=>roofPt(s,t);
    metal.tube(gutter,.015,(_,v)=>chrome(v),16,6);
    // A slim front post, quarter light and broad painted rear sail panel.
    function sideGlass(batch,ed,a,b,l,r){
      const pane=(u,v)=>{
        const p=lerp(sill(s,mix(a,b,u)),gutter(mix(l,r,u)),v);
        p[0]+=s*.016*sin(PI*v);return p
      };
      batch.sheet(9,5,pane,glass);
      for(const u of [0,1]){
        ed.tube(v=>pane(u,v),.026,seal,9,6);
        ed.tube(v=>{const p=pane(u,v);p[0]+=s*.023;return p},.012,(_,v)=>chrome(v),9,6);
      }
      ed.tube(u=>pane(u,0),.018,(_,v)=>chrome(v),10,6);
      ed.tube(u=>pane(u,.969),.012,seal,10,5);
      if(a<0)ed.tube(v=>pane(.245-.145*v,v),.011,silver,7,5);
    }
    sideGlass(s>0?lite:windows,opening,-.89,.16,0,.463);
    sideGlass(s<0?paneRear:windows,s<0?railRear:metal,.16,1.102,.463,.87);
    paint.sheet(7,8,(u,v)=>{
      const p=lerp(sill(s,mix(1.102,1.49,u)),gutter(.87+.13*u),v);
      p[0]+=s*.016*sin(PI*v)*(1-u*u);p[1]+=.013*u*sin(PI*v);return p;
    },body);
    // Low-profile door-mounted body-colour mirrors.
    metal.tube(t=>[s*(.907+.133*t),1.004+.038*t,-.721-.025*t],.021,seal,8,6);
    paint.ell(s*1.028,1.053,-.747,.116,.057,.087,body,18,9);
    metal.ell(s*1.028,1.053,-.685,.092,.044,.020,0x7d91a2,18,8);

    // Curved front and rear returns, rolled bumper and chromed overriders.
    // Reuse the exact cross-section samples of the flanks along the end caps.
    paint.sheet(20,12,(u,v)=>{
      const x=2*u-1,p=deck(x,end),i=v*12;
      const angle=Math.max(0,i-7)*PI/10;
      const h=mix(.246,waist(end)-.074,Math.min(i/7,1));
      return [x*mix(skinX(end,h),width(end)-.072,1-cos(angle)),mix(h,p[1],sin(angle)),end]
    },body);
    const cushion=(x,y,z,w,h,l)=>{
      const curve=t=>Math.sign(t)*Math.pow(Math.abs(t),.48);
      metal.sheet(20,10,(u,v)=>{
        const a=2*PI*u,b=PI*(v-.5);
        return [x+w*curve(cos(a)*cos(b)),y+h*curve(sin(b)),z+l*curve(sin(a)*cos(b))];
      },(u,v)=>v<.31?0x8e8880:v<.51?0xc1b9ae:0xeee8da);
    };
    cushion(s*.423,1.085,.25,.15,.099,.097);
    cushion(s*.43,1.025,1.114,.184,.083,.089);
    // The rounded brightwork follows the lens rather than a square box.
    const surround=(t,r)=>{
      const a=t*PI*2,f=x=>Math.sign(x)*Math.abs(x)**.34;
      return [s*.654+(.211+r)*f(cos(a)),.68+(.086+r)*f(sin(a)),2.347]
    };
    metal.tube(t=>surround(t,.005),.012,(_,v)=>chrome(v),40,8);
    metal.tube(t=>surround(t,.019),.005,seal,40,5);
    // Wide compound front lights are shaped independently of the old round lamps.
    const bumper=(u,v)=>{
      const t=2*u-1,a=PI*2*v;
      return [t*(.956+.013*cos(a)),.349+.071*sin(a),s*(2.356+.046*cos(a)-.294*t**16)]
    };
    paint.sheet(40,12,bumper,navyLower);
    metal.tube(t=>[(t-.5)*1.56,.384,s*2.399],.007,champagneDark,30,4);
  }
  d.bar(0,.335,0,1.46,.19,4.51,seal);
  d.bar(0,.908,1.237,1.72,.096,.55,seal);
  for(const b of [paint,windows,metal,panel,lite,trim]){
    const obj=b.mesh([panel,lite,trim].includes(b)?hinge:root);
    if(obj.parent===hinge)obj.position.copy(hinge.position).multiplyScalar(-1);
  }
  for(const part of [back,paneRear,railRear])part.mesh(rear).position.copy(rear.position).multiplyScalar(-1);
  d.bar(0,.478,.921,1.54,.118,.47,0x2c3848);
  d.bar(-.837,.283,.601,.154,.071,.864,0x65727b);
  for(const hub of root.children.filter(o=>o.isGroup&&o!==hinge&&o!==rear)){
    // Keep the reflection upright while the tire spins.
    const cap=detail(hub);
    const at=(i,r,x)=>[Math.sign(hub.position.x)*x,r*cos(i*PI/12),r*sin(i*PI/12)];
    // Satin disc and six recessed vents; deliberately restrained retro detailing.
    for(let i=0;i<24;i++)for(const [r,R,x,X] of [[.225,.205,.134,.14],[.205,.178,.14,.142],[.178,.139,.142,.151],[.139,.115,.151,.172],[.115,.044,.172,.179],[.044,0,.179,.183]]){
      const vent=(i%4===1)&&(r===.205||r===.178);
      const tone=r===.225?0x8998a7:vent?0x26313e:r===.044?0x7d8591:new T.Color(0xabb7c4).multiplyScalar(.78+.13*cos((i+.5)*PI/12));
      cap.quad(at(i,r,x),at(i+1,r,x),at(i+1,R,X),at(i,R,X),tone);
    }
    cap.bake();
  }
  carFinish(root);
  root.traverse(o=>{if(o.material?.userData.surface==='glass'){o.material.opacity=.36;o.material.depthWrite=false}});
}
export function makeTaxi(){
  const root=makeCar(body,2,true);
  root.name='雨景交通 RD-026';
  for(const lamp of root.children.filter(o=>o.isSprite)){
    if(lamp.position.z>0){lamp.position.x=Math.sign(lamp.position.x)*.654;lamp.position.y=.68;lamp.position.z=2.38}
    else{lamp.position.z=-2.411;lamp.position.y=.732;lamp.material.color.setHex(0xffdc91)}
  }
  const hinge=root.children.find(o=>o.isGroup&&o.children.some(m=>m.material?.userData.surface==='glass'));
  // Remove stock panels but keep the contact shadow and light pools on the ground.
  hinge.clear();
  root.remove(...root.children.filter(o=>o.isMesh&&o.rotation.x!==-PI/2));
  const d=detail(root),moving=detail(hinge),brakes=detail(root);
  coach(root,hinge,d,moving);
  const lantern=new T.Group(),frame=detail(lantern);
  roof(lantern,frame);frame.bake();
  lantern.scale.set(.56,.7,.91);lantern.position.y=.492;root.add(lantern);
  moving.bake().position.copy(hinge.position).multiplyScalar(-1);
  const plate=label('moonlit-fleet-id',384,192,(g,type,gradient)=>{
    gradient('#182c32','#244348','#182f34');
    g.strokeStyle='#cbe0cf';g.lineWidth=4;g.strokeRect(5,5,374,182);
    type('RD-026',192,97,100,'#f8f2e4',336);
    for(const x of [39,345]){g.fillStyle='#92a5a7';g.beginPath();g.arc(x,36,9,0,PI*2);g.fill()}
  });
  plaque(root,plate,0,.64,2.315,.411,.205,0,0x244348);
  plaque(root,plate,0,.35,-2.41,.398,.199,PI,0x244348);
  const lock=new Skin('trim');
  lock.ell(0,.835,2.311,.026,.026,.012,(_,v)=>chrome(v),12,6);
  lock.mesh(root);
  d.bar(0,.835,2.325,.004,.021,.003,ink);
  d.bar(0,.776,2.315,.23,.018,.048,silver);
  d.bar(0,.754,2.319,.35,.012,.017,cream);
  for(const side of [-1,1]){
    d.bar(side*.777,.838,2.304,.008,.14,.01,0x717482);
    d.bar(side*.652,.841,2.31,.178,.021,.012,0x657687);
    d.bar(side*.65,.848,2.32,.175,.006,.009,0xdfe9f8);
  }
  d.bar(0,.708,2.352,.79,.024,.012,0x771e2c);
  d.bar(0,.708,2.360,.76,.008,.006,0xf5644f);
  d.bar(0,.908,2.306,1.552,.011,.014,champagneDark);
  d.bar(0,.925,2.308,1.558,.012,.013,silver);
  // Rounded grille and long lamps are independent elements.
  const face=(x,y,z,w,h,r,col)=>{
    const q=[];
    for(const [cx,cy,a0] of [[x+w/2-r,y+h/2-r,0],[x-w/2+r,y+h/2-r,PI/2],[x-w/2+r,y-h/2+r,PI],[x+w/2-r,y-h/2+r,PI*1.5]])
      for(let k=0;k<=5;k++){const a=a0+k*PI/10;q.push([cx+r*cos(a),cy+r*sin(a),z])}
    for(let i=0;i<q.length;i++)d.tri([x,y,z],q[i],q[(i+1)%q.length],col);
  };
  face(0,.731,-2.327,.82,.216,.036,champagneDark);
  face(0,.731,-2.337,.788,.190,.029,ink);
  for(let j=0;j<3;j++)d.bar(0,.679+j*.051,-2.348,.71,.010,.010,0x78889a);
  const badge=[[0,.790],[-.025,.748],[-.023,.724],[0,.712],[.023,.724],[.025,.748]];
  for(let i=0;i<badge.length;i++)d.tri([0,.746,-2.36],[...badge[i],-2.36],[...badge[(i+1)%badge.length],-2.36],champagne);
  for(const side of [-1,1]){
    const x=.654*side;

    d.bar(x,.68,2.331,.408,.159,.017,0x561222);
    for(let i=-1;i<=1;i++){
      const u=x+i*.134;
      brakes.bar(u,.68,2.347,.129,.146,.01,0xff2737);
      for(let j=0;j<6;j++)brakes.bar(u,.622+.023*j,2.354,.127,.004,.002,0xff6a52);
    }
    d.bar(x,.68,2.359,.408,.01,.005,0x732336);
    d.bar(x-side*.137,.648,2.358,.122,.044,.003,0xffead2);
    d.bar(x,.495,-2.314,.223,.089,.028,silver);
    d.bar(x,.495,-2.335,.204,.073,.021,0xff9325);
    // Compound lens, old lower indicator and its reflections stay intact.
    face(side*.648,.732,-2.344,.449,.174,.026,0x8796a6);
    face(side*.648,.732,-2.354,.423,.152,.019,0x18232d);
    face(side*.648,.732,-2.366,.395,.124,.016,0xffedcb);
    for(let j=0;j<3;j++)d.bar(side*.648,.701+j*.029,-2.373,.344,.010,.008,0xfff5dc);
    d.bar(side*.648,.805,-2.369,.382,.011,.008,champagne);
    d.bar(side*.423,.757,.247,.494,.567,.158,0x364152);


    for(let j=-7;j<=7;j++)d.bar(side*.43+.022*j,1.025,1.203,.004,.089,.004,0xf7f3e5);
  }
  d.bar(0,.829,-.719,1.49,.132,.273,0x1c2936);
  d.bar(0,.928,-.659,.21,.095,.127,0x13242b);
  d.bar(0,.931,-.591,.18,.057,.012,0x78ddd3);
  d.bar(0,1.348,-.579,.252,.085,.047,0x22303b);
  d.bar(0,1.35,-.55,.23,.068,.013,0x94bac0);
  d.bar(0,1.43,-.57,.024,.143,.023,0x162238);
  d.bake();
  const stop=brakes.bake();
  stop.name='Taxi • stop lenses';
  // A narrow high-mounted stop lamp at the base of the rear window.
  const high=new T.Mesh(new T.BoxGeometry(.39,.034,.028),new T.MeshBasicMaterial({color:0xff2820}));
  high.name='High stop lamp';
  high.position.set(0,1.085,1.45);
  root.add(high);
  const steering=new T.Group();steering.position.set(.423,.948,-.53);steering.rotation.order='XYZ';steering.rotation.x=-.36;
  const rim=new T.Mesh(new T.TorusGeometry(.175,.017,6,32),new T.MeshBasicMaterial({color:0x17232d}));
  steering.add(rim);root.add(steering);
  const spokes=detail(steering);spokes.bar(0,0,0,.336,.034,.024,0x182933);spokes.bar(0,-.085,0,.026,.156,.024,0x536067);
  spokes.bar(0,0,.016,.147,.094,.031,0x1b2a36);spokes.bake();
  const drive=root.userData.drive;
  root.userData.drive=(speed=0,steer=0,brake=false,dt=0)=>{
    drive(speed,steer,brake,dt);
    steering.rotation.z=-steer*1.75;
    stop.material.color.setRGB(brake?1.85:.31,brake?1.75:.17,brake?1.12:.23);
    high.visible=!!brake;
  };
  root.userData.drive();
  return root
}
