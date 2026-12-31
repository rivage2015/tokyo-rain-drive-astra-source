import {lattice} from './shiba-steel.js?v=109'
// World axes and origin match the city map. This landmark belongs to the
// skyline, not a piece of road mesh. Its bearing must survive the lap seam.
import * as T from './three.js';
import {at,entryLength,loopLength,shibaTour,branchEnd} from './c1-path.js?v=ramp78';
const {cos,sin,abs,hypot,min,max,atan2,PI}=Math;
export const towerSite={x:4247,z:113,y:18,height:333};
const {x:X,z:Z,y:Y,height:H}=towerSite;
const ease=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
const cycle=d=>d<entryLength?d:entryLength+(d-entryLength)%loopLength;
const fade=d=>ease((2070-d)/730);
const dist=p=>hypot(X-p.x,Z-p.z);
export function towerWindow(d){
  d=cycle(d);
  return ease((d-15300)/122)*ease((16800-d)/122)+ease((d-17820)/122)*ease((18530-d)/122);
}
// Use an unobtrusive rightward look through the two road bends in auto
// chase view. An orbit, the cockpit and free driving keep full control.
export function towerView(s,aspect){
  const h=s.highway;
  if(!h||s.view>1||!s.autoDrive||s.reduce||s.orbitLeft>0||h.tunnel)return 0;
  const d=cycle(h.d),blend=(a,b,c,e)=>ease((d-a)/(b-a))*ease((e-d)/(e-c));
  if(shibaTour&&s.taxi&&d>branchEnd-95&&d<=branchEnd){
    const weight=ease((d-branchEnd+95)/66)*ease(1-abs(s.orbit)*4);
    const a=atan2(X-s.car.x,s.car.z-Z)-s.camA;
    return {yaw:weight*min(.23,max(-.23,atan2(sin(a),cos(a)))),lift:weight*.34,fov:weight*11};
  }
  const pass=blend(15335,15495,15735,15890)+blend(15910,16070,16275,16435)+blend(17830,18005,18235,18380);
  const gain=pass*ease(1-abs(s.orbit)*4)*ease(1-abs(s.pitch)*6);
  if(!gain)return 0;
  const t=atan2(X-s.car.x,s.car.z-Z)-s.camA,angle=atan2(sin(t),cos(t));
  const portrait=aspect<.88;
  return {yaw:gain*min(portrait?.322:.165,max(0,angle-(portrait?.096:.226))),
    lift:gain*(portrait?.208:.111),fov:gain*(portrait?9:6)};
}
// Only shorten invented roadside buildings that would interrupt the view
// from the bend. Preserve the skyline between the two viewing corridors.
let rays;
function makeRays(){
  const list=[];
  for(const [a,b] of [[15430,15750],[16000,16770],[17950,18400]]){
    for(let d=a;d<=b;d+=14){
      const p=at(d),L=dist(p);
      list.push({x:p.x,z:p.z,y:p.y,u:(X-p.x)/L,v:(Z-p.z)/L,L});
    }
  }
  return list;
}
export function roofLimit(p,r){
  const distance=dist(p);
  if(distance>1610||p.z<-250)return Infinity;
  let top=Infinity;
  for(const ray of (rays??=makeRays())){
    const x=p.x-ray.x,z=p.z-ray.z;
    const along=x*ray.u+z*ray.v;
    if(along<0||along>ray.L)continue;
    if(abs(x*ray.v-z*ray.u)<r+9+along*.07)
      top=min(top,ray.y-.6+(along-r)*84/ray.L);
  }
  return top;
}
function lamps(dot){
  for(const y of [47,72,99,125,150,171,199,226,250,268,298,320]){
    const w=y<150?43-y*.18:y>265?7:17;
    for(const s of [-1,1])dot(s*w*.56,y,w*1.57,0xff7019,.23);
  }
  for(const y of [150,250,267])dot(0,y,y<200?51:27,0xffb448,.36);
  for(const y of [333,310,277,248,201,151])dot(0,y,y===333?12:7,0xff3017,.75);
}
export function makeTower(scene){
  const root=new T.Group();root.position.set(X,Y,Z);root.name='東京タワー ｜ 芝公園';scene.add(root);
  function mesh(mat,build){
    const pos=[],colors=[],ids=[],corner=[],col=new T.Color();
    function face(a,b,c,d,t,uv){
      const i=pos.length/3;pos.push(...a,...b,...c,...d);
      ids.push(i,i+1,i+2,i,i+2,i+3);col.setHex(t);
      for(let j=0;j<4;j++)colors.push(col.r,col.g,col.b);
      if(uv)corner.push(...uv);
    }
    build(face);
    const g=new T.BufferGeometry();
    for(const [name,arr,n] of [['position',pos,3],['color',colors,3],['corner',corner,4]])if(arr.length)g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
    g.setIndex(ids);g.computeBoundingSphere();
    root.add(new T.Mesh(g,mat));
  }
  const steel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false});
  mesh(steel,face=>lattice((a,b,w,t)=>{
    // A pair of narrow crossed ribbons for each lattice member.
    const along=new T.Vector3(...a).sub(new T.Vector3(...b));
    if(!along.lengthSq())return;
    const u=new T.Vector3().crossVectors(along,abs(along.y)<.7*along.length()?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize();
    const v=new T.Vector3().crossVectors(u,along).normalize();
    for(const d of [u,v]){
      const shift=(p,q)=>[p[0]+d.x*q*w,p[1]+d.y*q*w,p[2]+d.z*q*w];
      face(shift(a,-.52),shift(a,.52),shift(b,.52),shift(b,-.52),t);
    }
  },face));
  const mist=new T.ShaderMaterial({
    uniforms:{gain:{value:1}},vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec4 corner; varying vec3 tint; varying vec2 coord;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);coord=corner.xy;
      p.xy+=vec2(corner.z,0.)+coord*corner.w;
      tint=color;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec3 tint; varying vec2 coord; uniform float gain;
    void main(){float r=dot(coord,coord);gl_FragColor=vec4(tint,(exp(-5.*r)+.83*exp(-70.*r))*gain);
      #include <colorspace_fragment>
    }`
  });
  mesh(mist,face=>lamps((x,y,r,t)=>{
    const p=[0,y,0],a=(u,v)=>[u,v,x,r];
    face(p,p,p,p,t,[...a(-1,-1),...a(1,-1),...a(1,1),...a(-1,1)]);
  }));
  function update(s){
    const d=dist(s.car),raw=fade(d);
    root.visible=raw>0&&!s.highway.tunnel;
    if(!root.visible)return;
    const k=raw*(1-.38*ease((d-775)/740));
    steel.color.setRGB(k*1.17+.024,k*1.12+.029,k+.079);
    mist.uniforms.gain.value=.24*k;
  }
  update.dispose=()=>{for(const m of root.children){m.material.dispose();m.geometry.dispose()}scene.remove(root)};
  return update;
}
// Cache an orthographic raster of the same trusses for the fallback renderer.
// Project the actual foot and tip separately to preserve camera pitch.
function paint(g){
  const css=t=>'#'+t.toString(16).padStart(6,'0');
  const a=.2,bars=[],plot=p=>[p[0]*cos(a)+p[2]*sin(a),p[1]],depth=p=>p[2]*cos(a)-p[0]*sin(a);
  function draw(points,w,t){
    bars.push([depth(points[0])+depth(points[1]),points,w,css(t)]);
  }
  lattice((p,q,w,t)=>draw([p,q],w,t),(p,q,r,s,t)=>draw([p,q,r,s],0,t));
  bars.sort((a,b)=>a[0]-b[0]);
  g.translate(160,700);g.scale(2,-2);
  for(const [,p,w,c] of bars){
    g.beginPath();g.moveTo(...plot(p[0]));
    for(let i=1;i<p.length;i++)g.lineTo(...plot(p[i]));
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
  }
  g.globalCompositeOperation='lighter';
  lamps((x,y,r,t,gain)=>{
    const c=css(t),glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,c);glow.addColorStop(.34,c+'71');glow.addColorStop(1,c+'00');
    g.globalAlpha=gain;g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);
  });
}
export function drawTower(ctx,project,s,sprite,width){
  const alpha=fade(dist(s.car));
  if(!alpha||s.highway.tunnel)return;
  const a=project(X,Y,Z),b=project(X,Y+H,Z);
  if(min(a.depth,b.depth)<150||a.x<-a.q*120||a.x>width+a.q*120)return;
  ctx.save();ctx.globalAlpha=alpha;
  ctx.transform(a.q*.5,0,(a.x-b.x)/(2*H),(a.y-b.y)/(2*H),a.x,a.y);
  ctx.drawImage(sprite('shiba333',320,748,paint),-160,-700);
  ctx.restore();
}
