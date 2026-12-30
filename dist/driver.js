// Occupants are visible only in near cars, behind the tinted cabin glazing.
// Merge the whole seated pose into a single draw, shared between vehicles.
import * as T from './three.js';
const cache=new Map(),material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const {sin,cos,PI}=Math;
function seated(kind,player){
  const p=[],rgb=[],ix=[],tint=new T.Color(),X=.423;
  const height=[0,.089,.077,.185][kind],Z=[.014,.015,-.045,-.178][kind];
  const skin=player?0xb37658:0x8e5b46,cloth=player?0x25273c:0x14182a,trim=player?0xee5b1d:0x2d364b;
  function part(g,col){
    const {position:v,normal:n}=g.attributes;
    tint.setHex(col);const offset=p.length/3;
    for(let j=0;j<v.count;j++){
      const y=v.getY(j);
      p.push(X+v.getX(j),y+height,Z+v.getZ(j));
      const b=.72+.24*n.getY(j)+.13*n.getX(j)-.1*n.getZ(j);
      rgb.push(tint.r*b,tint.g*b,tint.b*b)
    }
    for(const j of g.index.array)ix.push(offset+j);
    g.dispose()
  }
  const oval=(c,x,y,z,w,h,d,n=7,l=4)=>part(new T.SphereGeometry(1,n,l).scale(w,h,d).translate(x,y,z),c);
  const up=new T.Vector3(0,1,0);
  function link(c,P,Q,r,s=r,k=6){
    const a=new T.Vector3(...P),b=new T.Vector3(...Q),u=b.clone().sub(a),m=a.lerp(b,.5);
    const g=new T.CylinderGeometry(s,r,u.length(),k,1,true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,u.normalize())).translate(m.x,m.y,m.z);part(g,c);
  }
  oval(cloth,0,.778,0,.205,.333,.133,10,6);
  oval(trim,0,.979,-.014,.216,.073,.127,10,5);
  oval(cloth,0,1.023,-.014,.111,.047,.103);
  oval(skin,0,1.059,-.046,.057,.073,.058);
  oval(skin,0,1.147,-.067,.089,.119,.102,10,6);
  oval(0x161421,0,1.205,-.053,.099,.089,.119,10,5);
  oval(0x181726,0,1.154,.004,.086,.096,.072);
  oval(skin,0,1.132,-.165,.014,.022,.015,5,3);
  for(const s of [-1,1]){
    oval(0x21151e,s*.035,1.16,-.161,.016,.005,.005,5,3);
    oval(skin,s*.086,1.139,-.051,.014,.024,.017,6,3);
    oval(0x151521,s*.078,1.184,-.076,.017,.04,.049,6,3);
  }
  const y=.919,z=-.437,r=.165,tilt=-.32;
  const wheel=a=>[r*cos(a),y+r*sin(a)*cos(tilt),z+r*sin(a)*sin(tilt)];
  part(new T.TorusGeometry(r,.016,5,20).rotateX(tilt).translate(0,y,z),0x121425);
  link(0x252a38,[0,y,z],[0,y-.07,z-.29],.048,.065);
  oval(0x242941,0,y,z,.077,.06,.039);
  for(const a of [0,PI,PI*1.5])link(0x404351,[0,y,z],wheel(a),.023,.014);
  for(const s of [-1,1]){
    const elbow=[s*.226,.779,-.188],hand=wheel(s>0?.42:PI-.42);
    const shoulder=[s*.18,.969,-.024],sleeve=[s*.207,.868,-.108];
    oval(trim,...shoulder,.083,.08,.086);
    link(trim,shoulder,sleeve,.084,.069,8);
    link(cloth,sleeve,elbow,.071,.062,8);
    oval(cloth,...elbow,.068,.068,.068);
    link(cloth,elbow,hand,.065,.036,7);
    oval(skin,...hand,.037,.046,.038);
  }
  link(0x131625,[.174,1.002,-.098],[-.135,.625,-.137],.018);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g
}
export function makeDriver(kind=0,player=false){
  kind=Math.max(0,Math.min(3,kind|0));
  const key=2*kind+(player?1:0);
  if(!cache.has(key))cache.set(key,seated(kind,player));
  const mesh=new T.Mesh(cache.get(key),material);
  mesh.name=player?'東京雨景 | driver seated':'東京雨景 | motorist';
  return mesh
}
