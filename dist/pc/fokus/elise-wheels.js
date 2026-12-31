// Elise 1.6, MY2011 standard 12-spoke cast wheels. All dimensions in these profiles are millimetres.
// The cast wheel, tyre and brake disc turn as one. The caliper only steers.
import * as T from '../three.js';
const {sin,cos,PI}=Math,TAU=2*PI;
const cache=new Map();
const radial=(a,r,x)=>[x,r*cos(a),r*sin(a)];
const offset=(a,r,x,w)=>[x,r*cos(a)-w*sin(a),r*sin(a)+w*cos(a)];

// Gold F on a midnight-blue disc, facing the viewer at the front of the car.
export function noseBadge(dark,top){
  const face=(x,z,h)=>[x,top(x,z)+h,z];
  const edge=t=>face(.041*sin(TAU*t),-1.786+.039*cos(TAU*t),.009);
  dark.sheet(36,4,(t,r)=>face(.041*r*sin(TAU*t),-1.786+.039*r*cos(TAU*t),.009),0x10233a);
  dark.tube(edge,.003,0xffdb80,25);
  for(const [x,z,w,h] of [[-15,-21,9,42],[-6,-21,23,8],[-6,-4,18,7]]){
    dark.sheet(2,2,(u,v)=>{
      const y=z+h*v;
      return face((.18*y-x-w*u)*.001,-1.786-y*.001,.012);
    },0xffdb80);
  }
}

// One atlas for the sidewall markings, brake lettering and enamel cap.
// All solid faces sample the blank white patch in the corner.
function marks(front){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=768;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,768,768);
  ctx.save();ctx.translate(384,384);ctx.textAlign='center';ctx.textBaseline='middle';
  const arc=(text,start,step,size,r)=>{
    ctx.save();ctx.rotate(start-(text.length-1)*step/2);
    ctx.font='italic 800 '+size+'px Arial,sans-serif';
    for(const ch of text){
      ctx.fillStyle='#414247';ctx.fillText(ch,0,-r+2);
      ctx.fillStyle='#abafb8';ctx.fillText(ch,0,-r);ctx.rotate(step);
    }
    ctx.restore();
  };
  ctx.fillStyle='#757981';ctx.beginPath();ctx.arc(0,0,384,0,TAU);ctx.fill();
  arc('SPORT RADIAL',0,.072,29,315);arc(front?'RD16':'RD17',.59,.047,18,315);
  arc('RAIN DRIVE',PI,.073,30,315);
  arc(front?'175 / 55 R16  80W':'225 / 45 R17  91W',-1.43,.033,15,316);
  arc('RADIAL   TUBELESS',1.53,.037,14,316);
  ctx.fillStyle='#ffda47';ctx.beginPath();ctx.arc(0,0,110,0,TAU);ctx.fill();
  ctx.fillStyle='#10233a';ctx.beginPath();ctx.arc(0,0,101,0,TAU);ctx.fill();
  ctx.fillStyle='#fff0b4';ctx.font='bold 43px Arial,sans-serif';ctx.fillText('FoKus',0,45);
  ctx.font='italic bold 84px Arial,sans-serif';ctx.fillText('F',-4,-8);
  ctx.restore();
  ctx.fillStyle='#313d51';ctx.fillRect(12,15,160,45);
  ctx.fillStyle='#dde4ec';ctx.font='bold 34px Arial,sans-serif';ctx.fillText('F o K u s',19,50,146);
  const m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
  return m;
}

function model(front,paired){
  const radius=front?299.45:317.15, half=front?87.5:112.5;
  // 5.5J x 16 and 7.5J x 17, with a deeper recess in the wider rear wheel.
  const lip=front?203.2:215.9, face=half-7, offsetMM=front?31.3:38;
  const rotor=offsetMM-14, hub=face-(front?0:14);
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:marks(front)});
  material.userData.surface='wheel';
  // The moving metal picks up a soft highlight at the crown of each spoke.
  // Keep the rubber diffuse and shade the two ends near the arch and road.
  material.customProgramCacheKey=()=> 'elise-cast-alloy-v2';
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 wheelV=mat3(modelMatrix)*position;
      vec3 wheelN=normalize(mat3(modelMatrix)*normal+vec3(0.,.00001,0.));
      float wheelHeight=wheelV.y;
      float ao=1.-.54*smoothstep(.175,.307,wheelHeight)-.49*smoothstep(.18,.312,-wheelHeight);
      vec3 eye=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
      vec3 ref=reflect(-eye,wheelN);
      float strip=pow(max(0.,1.-abs(ref.y-.56)),10.);
      float edge=pow(max(0.,1.-abs(ref.y+.19)),22.);
      float shine=smoothstep(.02,.37,vColor.r);
      float rim=1.-smoothstep(0.,.69,abs(dot(eye,wheelN)));
      float disc=1.-smoothstep(.144,.16,length(position.yz));
      float lathe=abs(dot(eye,normalize(wheelV+vec3(0.,.00001,0.))));
      vec3 polish=vec3(.63,.79,1.)*(.007+.38*shine)*strip
          +vec3(1.,.77,.54)*.23*edge*shine;
      vColor.rgb=ao*(vColor.rgb*(.78+.23*abs(wheelN.y))+
        polish+vec3(.17,.22,.31)*(.06+shine)*rim+
        vec3(.24,.3,.36)*shine*disc*pow(lathe,8.));
    `);
  };
  const colors=new Map();
  function batch(){
    const xyz=[],rgb=[],uv=[],rightUV=[],idx=[];
    function poly(points,tint,map){
      if(!colors.has(tint))colors.set(tint,new T.Color(tint));
      const c=colors.get(tint),i=xyz.length/3;
      for(const p of points){
        xyz.push(p[0]*.001,p[1]*.001,p[2]*.001);
        // Radial occlusion at the bead, hub and barrel. Retain it under
        // diffuse CPU shading and as the base for the specular WebGL finish.
        const r=Math.hypot(p[1],p[2]);
        const ao=r>lip+10?1:
          .58+.42*Math.min(1,Math.max(0,(p[0]-rotor+32)/(face-rotor+29)));
        rgb.push(c.r*ao,c.g*ao,c.b*ao);
        if(map===1)uv.push(.5+p[2]/(2*radius),.5+p[1]/(2*radius));
        else if(map===2)uv.push(.5+p[2]/157,.5+p[1]/157);
        else if(map===3)uv.push(.12+p[1]/449,.951+(p[2]-(front?132:-132))/530);
        else uv.push(.035,.035);
        // Mirror only the decals. Axle mirroring must not reverse the type.
        const u=uv[uv.length-2],v=uv[uv.length-1];
        rightUV.push(map===1||map===2?1-u:u,map===3?1.902-v:v);
      }
      for(let j=1;j<points.length-1;j++)idx.push(i,i+j,i+j+1);
    }
    // A row is [radius, x, colour to next row, optional atlas region].
    function lathe(rows,N=48,start=0,span=TAU){
      for(let j=0;j<N;j++){
        const a=start+span*j/N,b=start+span*(j+1)/N;
        for(let k=1;k<rows.length;k++){
          const [r,x,t,m]=rows[k-1],[s,y]=rows[k];
          const p=radial(a,r,x),q=radial(b,r,x),u=radial(b,s,y),v=radial(a,s,y);
          poly(s?[p,q,u,v]:[p,q,u],t,m);
        }
      }
    }
    function mesh(){
      const g=new T.BufferGeometry();
      for(const [name,data,size] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
      g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
      const right=new T.BufferGeometry();
      right.setIndex(g.index);
      for(const k of ['position','color','normal'])right.setAttribute(k,g.attributes[k]);
      right.setAttribute('uv',new T.Float32BufferAttribute(rightUV,2));
      right.boundingSphere=g.boundingSphere;
      return [new T.Mesh(g,material),new T.Mesh(right,material)];
    }
    return {poly,lathe,mesh};
  }
  const rotating=batch(),fixed=batch(),{poly,lathe}=rotating;
  // Inboard bead, curved shoulders, traction ribs, rim protector and lettering.
  lathe([[lip,-half+5,0x191b25],[radius-26,-half,0x272a33],[radius-6,-half+12,0x191c24],
    [radius,-half+21,0x1d2027],[radius,half-21,0x272c34],[radius-4,half-14,0x303541],
    [radius-12,half-7,0x232734],[radius-19,half-3,0x343b46],[radius-21,half-2,0x171b24],
    [radius-24,half-1,0x323844],[radius-26,half,0x464a54,1],[radius-40,half+.4,0x535965,1],
    [radius-62,half+.1,0x444854,1],[lip+22,half,0x2d3441],[lip+20,half-1,0x111520],
    [lip+16,half-4,0x343a42],[lip+14,half-5,0x080c15],[lip+4,half-8]]);
  // Shallow circumferential cuts and curved sipes survive the rear chase view.
  for(const pos of [-.55,0,.55]){
    const x=pos*(half-20);
    lathe([[radius+.8,x-4.8,0x080c13],[radius+.9,x+3.3,0x333842],[radius+.9,x+4.8]]);
  }
  for(let i=0;i<48;i++)for(const s of [-1,1]){
    const a=TAU*i/48+(s>0?.022:0);
    const rows=[[radius+1,3,.064],[radius+1,(half-19)*.64,.035],[radius+1,half-21,0],[radius-5,half-11,-.018]];
    // Carry each cut over the outboard shoulder to the sidewall ridge.
    if(paired&&s>0)rows.push([radius-11,half-6,-.034],[radius-17,half-3,-.041]);
    for(let j=1;j<rows.length;j++){
      const v=(k,b)=>radial(a+rows[k][2]+b,rows[k][0],s*rows[k][1]);
      poly([v(j-1,0),v(j-1,.012),v(j,.012),v(j,0)],0x0c1019);
    }
  }
  // Cast silver lip, barrel and rolled inner return.
  lathe([[lip+8,face-2,0x838b9c],[lip+6,face+1,0xe1e8f7],[lip+3,face+2,0xb6c1d4],
    [lip-2,face+1,0x818ea5],[lip-6,face-3,0x4c5569],[lip-10,face-9,0x353948],
    [lip-13,rotor-15,0x1a1f2a],[lip-13,-face,0x4b505e],[lip,-face,0x171c27],[lip,-half+5]]);
  // Cross-drilled, curved-vane 288 mm discs.
  lathe([[20,rotor-22,0x222735],[144,rotor-22,0x50596a],
    [144,rotor-16,0x111621],[144,rotor-6,0x353b45],[144,rotor-1,0xa8b1bf],
    [141,rotor,0x525a6a],[139,rotor,0xa4a8af],[133,rotor,0x888b95],
    [129,rotor,0x696d7b],[126,rotor,0x92959f],[120,rotor,0x828692],
    [108,rotor,0xa4a7ac],[104,rotor,0x7d8291],[99,rotor,0x5c6475],
    [93,rotor,0x2a303c],[84,rotor+7,0x434b5b],[48,rotor+7,0x212633],[0,rotor+7]],40);
  function circle(x,y,z,r,n=8,phase=0){
    return Array.from({length:n},(_,i)=>[x,y+r*cos(phase+i*TAU/n),z+r*sin(phase+i*TAU/n)]);
  }
  for(let i=0;i<40;i++){
    const a=i*TAU/40;
    poly([radial(a,144.3,rotor-16),radial(a+.036,144.3,rotor-16),
      radial(a+.036,144.3,rotor-6),radial(a,144.3,rotor-6)],0x454d58);
  }
  for(let i=0;i<16;i++)for(let j=0;j<3;j++){
    const [,y,z]=radial(i*TAU/16+j*.086,105+14*j,0);
    poly(circle(rotor+.85,y,z,3.7,7),0x191e29);
  }
  // MY2011 silver cast wheels A120G0052F / A120G0053F.
  // Twelve slim crowned spokes, blended into the rolled outer edge.
  for(let i=0;i<12;i++){
    const a=paired?TAU*Math.floor(i/2)/6:TAU*(i+.5)/12;
    const spread=r=>paired?(i%2?1:-1)*(20+.05*(r-61)):0;
    // Paired spars stay nearly parallel at the hub, opening slightly at the lip.
    const sections=paired?[[61,14,hub-14],[78,10.5,hub-3],
      [104,8.5,face-(front?3:8)],[140,7.6,face-1],
      [lip-27,6.8,face],[lip-16,8,face-1],[lip-7,13,face-4]]:[[58,14.5,hub-18],[74,12.5,hub-11],
      [104,10.4,face-(front?4:10)],[140,9.7,face-(front?1:4)],
      [lip-25,9,face-1],[lip-14,11,face-2],[lip-6,16,face-4]];
    const rings=sections.map(([r,w,x])=>[
      [-w+2,x-22],[-w,x-8],[-w+1,x-3],[-w+4,x],
      [0,x+1],[w-4,x],[w-1,x-3],[w,x-8],[w-2,x-22]
    ].map(([u,b])=>offset(a,r,b,u+spread(r))));
    for(let j=1;j<rings.length;j++){
      const p=rings[j-1],q=rings[j];
      [0x43516a,0x7d8a9e,0xb6c5d9,0xe1e8f4,
        0xbdc9db,0x9bacbf,0x6b7e99,0x363f52].forEach((t,k)=>{
        poly([p[k],p[k+1],q[k+1],q[k]],t);
      });
      poly([p[0],p.at(-1),q.at(-1),q[0]],0x333e52);
    }
  }
  if(paired){
    lathe([[48,rotor+4,0x333a45],[69,hub-22,0x66748a],[76,hub-6,0xcad5e4],
      [67,hub-4,0xe4ebf4],[59,hub-9,0x707d90],[55,hub-17,0x4a5462],
      [35,hub-17,0x9daabb],[29,hub-13,0x242e3d],[26,hub-12,0xdbdce6],
      [22,hub-11,0xffef6c,2],[0,hub-10]],32);
  }else lathe([[48,rotor+4,0x333a45],[68,hub-25,0x6a7486],[65,hub-16,0xbac4d0],
    [38,hub-13,0x8f99aa],[30,hub-11,0x282f3d],[27,hub-11,0xdbdce6],
    [22,hub-9,0xffef6c,2],[0,hub-8]],32);
  for(let k=0;k<4;k++){
    const [,y,z]=radial(k*PI/2,paired?45:50,0);
    poly(circle(hub-(paired?16:11),y,z,paired?11:13.5,12),0x272e3b);
    const p=circle(hub-(paired?15:10),y,z,8.6,6,k*.8),q=circle(hub-(paired?9:4),y,z,8,6,k*.8);
    for(let i=0;i<6;i++)poly([p[i],p[(i+1)%6],q[(i+1)%6],q[i]],i<3?0x838fa3:0x555f71);
    poly(q,0xd9e0eb);
  }
  // Valve stem and dark knurled cap between adjacent spokes.
  const [,vy,vz]=radial(paired?PI/6:PI/3,lip-7,0);
  const stem=circle(face-6,vy,vz,4),cap=circle(face+7,vy*.94,vz*.94,3.4);
  for(let i=0;i<8;i++)poly([stem[i],stem[(i+1)%8],cap[(i+1)%8],cap[i]],i<4?0x323949:0x171e2b);
  poly(cap,0x5a6471);
  // Fixed AP front and smaller sliding rear calipers. The outer face sits
  // behind the spokes, on the opposite side of the axle at the rear.
  const center=front?PI/2:-PI/2,span=front?1.06:.84;
  const profile=[[98,rotor-32,0x262934],[100,rotor+20,0x545e6c],[108,rotor+26,0x282d39],
    [149,rotor+26,0x7d899b],[155,rotor+24,0x556070],[161,rotor+19,0x383d4b],[161,rotor-32,0x1b222f],[98,rotor-32]];
  fixed.lathe(profile,12,center-span/2,span);
  for(const end of [-1,1])fixed.poly(profile.slice(0,-1).map(([r,x])=>radial(center+end*span*.5,r,x)),0x343b48);
  const h=front?46:36,x=rotor+27,b=front?132:-132;
  fixed.poly([[x,-h,b-11],[x,h,b-11],[x,h,b+11],[x,-h,b+11]],0xe4e9f5,3);
  for(const sign of [-1,1]){
    const dz=sign*13,y=h*sign;
    fixed.poly(circle(x,y,b+dz,6.4,10),0x101420);
    fixed.poly(circle(x+1.2,y,b+dz,4.2,6),0xa8b1bf);
  }
  return {rim:rotating.mesh(),caliper:fixed.mesh(),radius:radius*.001};
}

export function eliseWheel(side,front,paired=false){
  const key=(front?1:0)+(paired?2:0);
  if(!cache.has(key))cache.set(key,model(front,paired));
  const {rim,caliper,radius}=cache.get(key);
  const which=side>0?1:0,knuckle=new T.Group(),tire=rim[which].clone();
  knuckle.name=front?'Liora • 16 inch front':'Liora • 17 inch rear';
  knuckle.scale.x=side;
  tire.name='Liora • 12 spoke cast alloy';
  knuckle.add(tire,caliper[which].clone());
  return {knuckle,tire,radius};
}
