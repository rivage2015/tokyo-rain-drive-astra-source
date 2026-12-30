import {northWorld} from './north-lines.js'
// JR East 2017 Marunouchi plaza plan: central pedestrian square, granite
// continuous with Gyoko-dori, zelkova rows, three-lamp poles, and separate
// north/south transport plazas. Coordinates follow the existing road graph.
export function stationSquare({quad,texture,glow,ground,net,anchored}){
 const {cos,sin,hypot,max,min,PI}=Math;
 const p=(u,d,h=0)=>[6109-.258*u-.966*d,h,-2415+.966*u-.258*d];
 const at=(u,d)=>{const [x,,z]=p(u,d);return ground(x,z)};
 const edges=net.near(6010,-2440,280).filter(r=>!r.tunnel);
 const distance=(u,d,e)=>{
   const [x,,z]=p(u,d),a=e.X-e.x,b=e.Z-e.z,t=min(1,max(0,((x-e.x)*a+(z-e.z)*b)/(a*a+b*b||1)));
   return hypot(e.x+a*t-x,e.z+b*t-z)-e.width*.5;
 };
 function clear(u,d,r){return edges.every(e=>distance(u,d,e)>r)}
 // All above-ground furnishings are checked against the complete road graph.
 // Paving is terrain-following, subdivided near the perimeter of carriageways.
 let seed=130;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 texture('maruGranite',512,512,(g,w,h)=>{
   g.fillStyle='#7a7d83';g.fillRect(0,0,w,h);
   // Eight metres per repeat, laid with a fine staggered granite joint.
   const W=64,H=32;
   for(let j=0;j<16;j++)for(let i=-1;i<9;i++){
     const x=(i+(j%2)*.5)*W,y=j*H,c=82+Math.floor(R()*14);
     const grad=g.createLinearGradient(x,y,x,y+H);grad.addColorStop(0,'rgb('+c+','+(c+2)+','+(c+6)+')');grad.addColorStop(1,'rgb('+(c-9)+','+(c-6)+','+(c-3)+')');
     g.fillStyle=grad;g.fillRect(x+.65,y+.7,W-1.3,H-1.4);
     g.fillStyle='#afaead70';g.fillRect(x+1,y+1,W-2,.65);
     g.fillStyle='#3d404c80';g.fillRect(x+1,y+H-1.2,W-2,.65);
   }
   for(let i=0;i<34000;i++){g.fillStyle=i%3?'#a5a7ae18':'#353a4b30';g.fillRect(R()*w,R()*h,.65+R()*1.4,.65+R()*1.2)}
 });
 texture('maruGrass',256,256,(g,w,h)=>{
   g.fillStyle='#3e5135';g.fillRect(0,0,w,h);
   for(let i=0;i<24000;i++){g.fillStyle=['#63744666','#162c2c88','#a4975b44','#3e5a4377'][i%4];g.fillRect(R()*w,R()*h,.3+R()*1.8,.6+R()*4)}
 });
 texture('maruLouver',256,128,(g,w,h)=>{
   g.fillStyle='#51565e';g.fillRect(0,0,w,h);
   for(let y=4;y<h;y+=7){g.fillStyle='#1b2430';g.fillRect(3,y,w-6,3);g.fillStyle='#89949c';g.fillRect(3,y+3,w-6,1)}
 });
 texture('maruStop',192,256,(g,w,h)=>{
   g.fillStyle='#1d3a37';g.fillRect(0,0,w,h);g.fillStyle='#dde7de';g.fillRect(8,8,w-16,h-16);
   g.fillStyle='#314943';g.font='bold 44px sans-serif';g.textAlign='center';g.fillText('BUS',w/2,63);
   g.font='bold 18px sans-serif';g.fillText('丸の内',w/2,99);g.font='13px sans-serif';g.fillText('MARUNOUCHI',w/2,122);
   for(let y=137;y<235;y+=14){g.fillStyle='#868d89';g.fillRect(24,y,w-48,1.5)}
 });
 const G=(u,d,z=.045)=>p(u,d,at(u,d)+z);
 function slab(a,b,l,r,tex='maruGranite',offset=.045){
   const uv=[[a/8,l/8],[b/8,l/8],[b/8,r/8],[a/8,r/8]];
   quad(G(a,l,offset),G(b,l,offset),G(b,r,offset),G(a,r,offset),0xbfbfbf,tex,uv);
 }
 function pave(a,b,l,r){
   const u=(a+b)/2,d=(l+r)/2,rad=hypot(b-a,r-l)*.5;
   // A tile is either completely outside the road or split into fine tiles.
   // No furniture or raised stone can protrude into an approach lane.
   let n=Infinity;for(const e of edges)n=min(n,distance(u,d,e));
   if(n>rad+.11){slab(a,b,l,r);return}
   if(n< -rad)return;
   if(b-a>1.25&&r-l>1.25){pave(a,u,l,d);pave(u,b,l,d);pave(a,u,d,r);pave(u,b,d,r)}
 }
 // Broad rectangular pedestrian foreground, separated from public roads.
 for(let u=-136;u<136;u+=8)for(let d=19;d<119;d+=8){
   // Underlay flush with the terrain, below the road top, fills the
   // micro gaps next to the curved curbs without changing the road mesh.
   slab(u,min(u+8,136),d,min(d+8,119),'maruGranite',-.145);
   pave(u,min(u+8,136),d,min(d+8,119));
 }
 // Continue the centreline of the imperial vista between the two travel lanes.
 for(let u=-14;u<10;u+=8)for(let d=132;d<244;d+=8)pave(u,u+8,d,d+8);
 const shine=(u,d,y,k)=>glow(...p(u,d,y),0xffd7a0,k);
 function box(u,d,w,l,b,t,c,side=0x4a4c53,top=0x9b9c9d,tex=null){
   const r=[[-w,-l],[w,-l],[w,l],[-w,l]].map(([x,z])=>p(u+x,d+z,b)),s=r.map(([x,,z])=>[x,t,z]);
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(r[i],r[j],s[j],s[i],i%2?side:c,tex)}
   quad(...s,top)
 }
 function branch(u,d,y,U,D,Y,w,col){
   quad(p(u-w,d,y),p(u+w,d,y),p(U+w*.6,D,Y),p(U-w*.6,D,Y),col);
   quad(p(u,d-w,y),p(u,d+w,y),p(U,D+w*.6,Y),p(U,D-w*.6,Y),col)
 }
 function tree(u,d,j,small=false){
   if(!clear(u,d,1.6))return;
   const y=at(u,d),h=(small?5.7:8.9)+sin(j*4.1)*.7;
   // Flush cast-iron tree grating, fine radial seams and a flared trunk.
   box(u,d,.88,.88,y-.12,y+.068,0x52565a,0x535559,0x575a58);
   for(let k=0;k<8;k++){
     const a=k*PI/4,b=(k+1)*PI/4;
     quad(p(u+.11*cos(a),d+.11*sin(a),y+.07),p(u+.86*cos(a),d+.86*sin(a),y+.07),
          p(u+.86*cos(a+.07),d+.86*sin(a+.07),y+.07),p(u+.11*cos(a+.07),d+.11*sin(a+.07),y+.07),0x343b3d);
     const P=(k,r,H)=>p(u+r*cos(k*PI/4),d+r*sin(k*PI/4),y+H);
     quad(P(k,.24,0),P(k+1,.24,0),P(k+1,.15,h*.54),P(k,.15,h*.54),k%2?0x655444:0x51453d)
   }
   // Zelkova's fan-shaped branching canopy, crossed alpha foliage cards.
   for(let k=0;k<7;k++){
     const a=k*2.39+j*4.76,x=u+cos(a)*(small?1.3:2.1),z=d+sin(a)*(small?1.3:2.1),b=y+h*(.54+.041*k);
     branch(u,d,y+h*.29,x,z,b,.085,k%2?0x715a45:0x4c4037);
     for(let t of [0,1.57]){
       const dx=cos(a+t)*(small?1.45:2.1),dz=sin(a+t)*(small?1.45:2.1);
       quad(p(x-dx,z-dz,b-1.35),p(x+dx,z+dz,b-1.35),p(x+dx,z+dz,b+1.98),p(x-dx,z-dz,b+1.98),
        small?[0xb6a16f,0x8c835c,0x8e8c65][k%3]:[0x9caa83,0x899f76,0x798c68,0x6f855e][k%4],'gardenLeaves');
     }
   }
 }
 function pole(u,d){
   if(!clear(u,d,1.4))return;
   const y=at(u,d);
   box(u,d,.088,.088,y-.2,y+6.85,0x5d6268,0x393f49,0x81898f);
   box(u,d,.16,.16,y-.2,y+.48,0x626970);
   // Three discrete lantern heads, subdued downward lighting as specified.
   for(let j of [-1,0,1]){
     const x=u+j*.56,H=y+7.45-Math.abs(j)*.64;
     branch(u,d,y+6.02,x,d,H-.37,.04,0x7f8589);
     box(x,d,.15,.13,H-.39,H-.12,0xd8d9cf,0xb9c4c6,0x747c85);
     box(x,d,.17,.16,H-.12,H+.035,0x626c74,0x444e58,0x9ea6aa);
     shine(x,d,H-.31,1.2);
   }
 }
 function bench(u,d){
   if(!clear(u,d,2.4))return;
   const h=at(u,d);
   for(const s of [-1,1])box(u,d+s*1.26,.29,.12,h-.04,h+.47,0x697079,0x434950);
   box(u,d,.44,1.65,h+.44,h+.58,0x918f8b,0x68696d,0xb4b0a7);
   for(const s of [-1,1])box(u+s*.35,d,.013,1.51,h+.409,h+.445,0xcaab78);
   shine(u,d,h+.39,.67);
 }
 function lawn(a,b,l,r){
   // Discrete lawn strips flank the open plaza; no artificial fences.
   if(![a,b,(a+b)/2].every(u=>[l,r,(l+r)/2].every(d=>clear(u,d,.65))))return;
   for(let u=a;u<b;u+=4)for(let d=l;d<r;d+=4)slab(u,min(u+4,b),d,min(d+4,r),'maruGrass',.13);
   for(const u of [a,b])for(let d=l;d<r;d+=3){
     const D=min(d+3,r);
     quad(G(u-.10,d,.04),G(u+.10,d,.04),G(u+.10,D,.04),G(u-.10,D,.04),0x73777a);
     quad(G(u-.08,d,.15),G(u+.08,d,.15),G(u+.08,D,.15),G(u-.08,D,.15),0xa5a49e);
   }
   for(const d of [l,r])quad(G(a,d-.085,.15),G(b,d-.085,.15),G(b,d+.085,.15),G(a,d+.085,.15),0xa5a49e);
 }
 for(const s of [-1,1]){
   const a=s*27,b=s*35;
   // Preserve the axial sightline. Landscaping remains at both sides.
   for(let d=37;d<106;d+=17)lawn(min(a,b),max(a,b),d,min(d+15,107));
   for(let j=0;j<7;j++){
     const d=31+j*12;
     tree(s*39,d,j+10*s);
     if(j%2===0){
       const options=[s*45,s*41,s*37,s*35];
       for(const u of options)if(clear(u,d+5.7,1.45)){pole(u,d+5.7);break}
     }
     if(j%2===1){for(const u of [s*35,s*32,s*29])if(clear(u,d+3.7,2.4)){bench(u,d+3.7);break}}
   }
   // More subdued seasonal planting in the peripheral traffic squares.
   for(const [u,d] of [[67,32],[79,32],[91,32],[112,32],[109,86],[119,96],[64,108],[80,108]])tree(u*s,d,u+d*s,true);
   // Grey vent towers, glass bus shelter with a discreet route board,
   // and passenger-space benches only where all corners clear roads.
   for(const [u,d] of [[57,78],[92,55],[116,80]]){
     const x=u*s;if(!clear(x,d,3.2))continue;
     const h=at(x,d);
     box(x,d,1.15,.78,h-.16,h+1.66,0xd2d7db,0xa3adb2,0x717c85,'maruLouver');
     box(x,d,1.22,.88,h+1.6,h+1.76,0x8c969d,0x646f79,0xa7b0b7);
   }
   for(const [u,d] of [[79,56],[111,61],[64,96],[95,97]]){
     const x=u*s;if(!clear(x,d,4.9))continue;const h=at(x,d);
     for(const k of [-1,1])for(const w of [-1,1])box(x+k*.72,d+w*3.15,.052,.052,h,h+2.78,0x858e97);
     box(x,d,.95,3.43,h+2.75,h+2.84,0x7c8894,0x535e6b,0x929da8);
     box(x,d,.83,3.30,h+2.65,h+2.71,0xe6e7d9,0x797f80,0x909690);
     // Glazing divided by the support frames, not a solid billboard.
     for(let k=-2;k<=2;k++)box(x+s*.78,d+k*1.26,.018,.02,h+.59,h+2.62,0xaab2b8);
     bench(x,d);
     box(x-s*1.32,d+2.4,.04,.04,h,h+2.27,0x8b939a);
     box(x-s*1.32,d+2.4,.22,.30,h+1.6,h+2.3,0xffffff,0xffffff,0x6d7c83,'maruStop');
     shine(x,d,h+2.62,1.15);break;
   }
 }
 // Short boundary bollards only at the edge, no lights or barriers through
 // the open central walking area. No decorative driving cues.
 for(const u of [-46,-42,-38,38,42,46]){
   if(!clear(u,113,.8))continue;const h=at(u,113);
   box(u,113,.09,.09,h-.05,h+.73,0x707780,0x505661,0xa0a4a5)
 }
 // Keep the canopy, paving and trees together on the north pavement.
 if(anchored)quad=anchored(6069,-2570)
 northForecourt({ground,quad,texture},tree)
}

// North gate. Share a small opaque sheet between the fluted glass and
// the cabs in the off-street waiting bay. No glass pass or animated NPCs.
function northForecourt({ground,quad,texture},tree){
 const pt=(u,v,y)=>{const [x,z]=northWorld(u,v);return [x,ground(x,z)+y,z]}
 const face=(a,b,c,d,color,id,uv)=>quad(pt(...a),pt(...b),pt(...c),pt(...d),color,id,uv,0,true)
 const level=(a,b,l,r,y,c,id,uv)=>face([a,l,y],[b,l,y],[b,r,y],[a,r,y],c,id,uv)
 const wall=(a,b,v,h,H,c,id,uv)=>face([a,v,h],[b,v,h],[b,v,H],[a,v,H],c,id,uv)
 const crop=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/384,v/256])
 const sheet='northGate'
 texture(sheet,384,256,g=>{
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const gradient=(a,b,...colors)=>{
   const fill=g.createLinearGradient(0,a,0,b)
   colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c))
   return fill
  }
  // Weather cap, backlit opal glass, vertical fins and ashlar plinth.
  rect(0,0,384,46,gradient(0,46,'#577783','#94baba','#b6d7c8','#6a939a'))
  rect(0,46,384,79,gradient(46,125,'#47505d','#939ca1','#b0bec0','#697883'))
  const glow=g.createLinearGradient(0,0,384,0)
  for(const [f,c] of [[0,'#d5e1ec12'],[.2,'#fff4cf30'],[.5,'#453d4212'],[.8,'#648ba31c'],[1,'#fffcee45']])glow.addColorStop(f,c)
  rect(0,4,384,119,glow)
  for(let i=0;i<384;i+=6){
   rect(i,48,1,77,'#1d2b3719');rect(i+1,48,1,77,'#fff9dc22')
  }
  for(let x=0;x<384;x+=96){
   rect(x,0,3,126,'#394d5a');rect(x+3,0,2,126,'#e1e7db')
   rect(x+5,48,84,72,'#ede8cb12');rect(x+5,48,2,72,'#182a3740')
  }
  for(const y of [1,41,121]){
   rect(0,y,384,5,'#4c606c');rect(0,y,384,2,'#dde3db')
  }
  rect(0,126,384,44,gradient(126,170,'#898c91','#c5c3ba','#969da2','#5e6870'))
  for(let x=0;x<384;x+=64)rect(x,127,1,43,'#545964')
  // Side glazing, recessed door panels, lights and wheel hubs.
  rect(0,170,384,86,gradient(170,256,'#64738b','#13253a','#273b54','#0a1423','#182435','#080e1a'))
  rect(0,171,384,2,'#b0b9c5')
  for(const [x,w] of [[4,60],[72,75],[154,82],[248,134]]){
   rect(x,176,w,32,gradient(176,208,'#1a2f47','#405164','#97a2a7','#475a72','#131e33'))
   rect(x+6,191,w-9,17,'#15243988');rect(x,209,w,1,'#bbc4be')
   rect(x+4,216,12,2,'#b6b6ba')
  }
  for(const x of [68,151])rect(x,210,1,38,'#060a10')
  rect(0,250,384,2,'#89959b')
  rect(0,206,6,25,'#e34a42');rect(224,217,16,7,'#fff1cb')
  rect(248,219,134,4,'#66788a');rect(299,229,31,13,'#266354')
  for(const x of [248,365])rect(x,217,17,9,'#ffe8c3')
  rect(123,223,34,13,'#c1c8ce')
  g.textAlign='center';g.font='bold 11px sans-serif';g.fillStyle='#102739';g.fillText('TAXI',140,234)
 })
 // The left kerb curves away after the stop bar. Keep the walkway and
 // its railing parallel to the kerb, behind the existing tactile strip.
 const edge=u=>-2.35-Math.max(0,Math.min(u,72)-44)*.115
 for(let a=20;a<84;a+=8){
  face([a,-12,.066],[a+8,-12,.066],[a+8,edge(a+8),.066],[a,edge(a),.066],0xd3d4da,'maruGranite',[[0,0],[1,0],[1,1],[0,1]])
 }
 for(const [u,v,seed] of [[37,-5,11],[73.5,-6.4,5],[83.5,-6.8,8],[60,31,7]]){
  const [x,z]=northWorld(u,v)
  tree((z+2415)*.966-(x-6109)*.258,-(x-6109)*.966-(z+2415)*.258,seed)
 }
 for(const [a,b,l,r] of [[27,43,.25,.48],[48,68,.23,-2.18]]){
  for(const h of [.36,.75]){
   face([a,l,h],[b,r,h],[b,r,h+.04],[a,l,h+.04],h>.5?0xb3c0c7:0x6b7b86)
  }
  for(let i=0;i<=5;i++){
   const u=a+(b-a)*i/5,v=l+(r-l)*i/5
   face([u,v-.04,.03],[u,v+.04,.03],[u,v+.04,.805],[u,v-.04,.805],0x687a85)
   wall(u-.035,u+.035,v,.03,.805,0x9faebc)
  }
 }
 // Short glass pavilion, shallow pitched roof, masonry sill and eaves.
 const a=46,b=54,l=-7.5,r=-3.8,m=(l+r)*.5
 for(const [h,H,y,Y] of [[-.06,1.07,127,169],[1.07,2.86,46,125]]){
  for(const [u,v,w,z,c,n] of [[a,r,b,r,0xffffff,382],[b,l,a,l,0x889bad,382],[a,l,a,r,0xdbd8cf,190],[b,r,b,l,0xadbccd,190]])
   face([u,v,h],[w,z,h],[w,z,H],[u,v,H],c,sheet,crop(1,y,n,Y-y))
 }
 for(const s of [l,r]){
  face([a-.065,s,2.86],[b+.065,s,2.86],[b+.065,m,3.72],[a-.065,m,3.72],s===r?0xffffff:0x99adbe,sheet,crop(1,1,382,44))
  wall(a-.065,b+.065,s,2.77,2.87,0xbac5c6)
 }
 for(const u of [a,b])face([u,l,2.86],[u,r,2.86],[u,m+.015,3.72],[u,m-.015,3.72],0x84a6ac)
 // Waiting area beyond the return carriageway. Use one silhouette per
 // visible face, tapering from shoulder to roof and insetting the wheels.
 level(43,67,24.6,29,.092,0x242933)
 for(const u of [44,50,56,62,66.8])level(u,u+.1,25.55,28.92,.11,0x909491)
 for(const u of [47,53,59]){
  const v=27
  level(u-2.26,u+2.26,v-1,v+1,.125,0x0b1016)
  for(const s of [-1,1]){
   const z=v+s*.89,t=v+s*.77
   face([u+2.25,z,.31],[u-2.25,z,.31],[u-1.44,t,1.92],[u+2.08,t,1.92],0xffffff,sheet,crop(1,171,236,84))
   for(const x of [u-1.48,u+1.47]){
    const V=z+s*.05
    for(const [w,h,c] of [[.31,.315,0x0a101a],[.19,.205,0x647381]]){
     const Z=V+(w<.3?s*.012:0)
     face([x-w,Z,.46-h],[x+w,Z,.46-h],[x+w,Z,.46+h],[x-w,Z,.46+h],c)
    }
   }
  }
  for(const s of [-1,1]){
   const x=u+s*2.25,X=u+(s<0?-1.44:2.08)
   face([x,v-.89,.31],[x,v+.89,.31],[X,v+.77,1.92],[X,v-.77,1.92],s<0?0xffffff:0x986e6c,sheet,crop(249,171,132,84))
  }
  level(u-1.44,u+2.08,v-.77,v+.77,1.92,0x586675)
  wall(u-.3,u+.05,v-.15,1.92,2.12,0xffe1a2)
  face([u-.3,v-.15,1.92],[u-.3,v+.15,1.92],[u-.3,v+.15,2.12],[u-.3,v-.15,2.12],0xffe1a2)
 }
}
