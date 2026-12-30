// Tokyo Rain Drive, street cast. Character-space origin is on the street, facing -Z.
import * as T from './three.js';
import {complexion,faceUV} from './faces.js';
import {isWalk,isRoad,isBuilding,ground} from './geo.js';

const TAU = Math.PI * 2, {sin, cos, sqrt, abs, min, max, atan2, acos} = Math;
const sat = n => max(0, min(1, n));
const blend = (a,b,t) => a + (b-a)*t;
const eased = t => t*t*(3-2*t);
const power = (n,p) => Math.sign(n)*Math.pow(abs(n),p);
const add = (p,o) => {p.add(o);return o;};
const group = (parent,x=0,y=0,z=0) => {
  const g = add(parent,new T.Group()); g.position.set(x,y,z);return g;
};

// Garment sections: y, half width, half depth, z shift, x shift, optional trim color.
// Combine each moving link into a single buffer with vertex-colored panels.
class Tailor {
  constructor(){this.p=[];this.i=[];this.c=[];}
  vertex(x,y,z,c,m=1){
    this.p.push(x,y,z);this.c.push(c.r*m,c.g*m,c.b*m);
    return this.p.length/3-1;
  }
  patch(a,b,c,d){
    this.i.push(a,b,d,b,c,d);
  }
  loft(color,rows,n=12,curve=.82){
    const start=this.p.length/3;
    for(let k=0;k<rows.length;k++){
      const [y,w,d,z=0,x=0,tint=color]=rows[k], paint=new T.Color(tint);
      for(let j=0;j<n;j++){
        const a=j*TAU/n, cx=cos(a), cz=sin(a);
        const v=this.vertex(x+w*power(cx,curve), y, z+d*power(cz,curve), paint, .92+.08*Math.cos(2*a));
        if(k){
          const next=(j===n-1? v-n+1:v+1);
          this.patch(v-n,v,next,next-n);
        }
      }
    }
    const top=start+(rows.length-1)*n;
    for(let j=1;j<n-1;j++){
      this.i.push(start,start+j,start+j+1, top,top+j+1,top+j);
    }
    return this;
  }
  oval(color,x,y,z,w,h,d,n=10,l=6){
    const rows=[];
    for(let i=0;i<=l;i++){
      const a=(i/l-.5)*3.105, f=cos(a);rows.push([y+h*sin(a),w*f,d*f,z,x]);
    }
    return this.loft(color,rows,n,1);
  }
  strip(color,pts){
    const c=new T.Color(color);
    for(let i=0;i<pts.length;i+=2){
      const a=this.vertex(...pts[i],c);this.vertex(...pts[i+1],c);
      if(i)this.patch(a-2,a-1,a+1,a);
    }
    return this;
  }
  line(color,x1,y1,z1,x2,y2,z2,r=.003,n=6){
    const d=new T.Vector3(x2-x1,y2-y1,z2-z1).normalize();
    const u=new T.Vector3(0,1,0);
    if(abs(d.y)>.98)u.set(1,0,0);
    u.cross(d).normalize().multiplyScalar(r);
    const w=new T.Vector3().crossVectors(u,d), c=new T.Color(color);
    for(let i=0;i<n;i++){
      const a=i*TAU/n, b=new T.Vector3().addScaledVector(u,cos(a)).addScaledVector(w,sin(a));
      const v=this.vertex(x1+b.x,y1+b.y,z1+b.z,c);
      this.vertex(x2+b.x,y2+b.y,z2+b.z,c);
      const k=i===n-1?v-(n-1)*2:v+2;
      this.patch(v,v+1,k+1,k);
    }
    return this;
  }
  geo(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.setIndex(this.i);g.computeVertexNormals();return g;
  }
  sew(parent,mat){return add(parent,new T.Mesh(this.geo(),mat));}
}

const shell = new T.MeshPhongMaterial({vertexColors:true,shininess:16,specular:0x32313b,side:T.DoubleSide});
const ink = new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const orange=0xff631c, flame=0xff8b32, coal=0x111524, nylon=0x252639, fabric=0x32374b,
      trim=0xe4f1f2, seam=0x596378, denim=0x1f2a40, rubber=0x0f121e, skin=0xb97956;

let flatShadow;
function contact(){
  if(flatShadow)return flatShadow;
  const n=64, bytes=new Uint8Array(n*n*4);
  for(let j=0;j<n*n;j++){
    const x=(j%n-31.5)/32, z=(Math.floor(j/n)-31.5)/32;
    const fall=sat(1-x*x-z*z);
    bytes[j*4+2]=15;
    bytes[j*4+3]=Math.round(137*fall**2+54*fall**6);
  }
  const map=new T.DataTexture(bytes,n,n);
  map.magFilter=T.LinearFilter;map.needsUpdate=true;
  flatShadow=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  return flatShadow;
}

// A lined windbreaker. Horizontal sections follow the body from the centre
// zip around to the back. The logo therefore wrinkles with the fabric.
function jacketMap(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d');if(!c)return null;
  const grad=c.createLinearGradient(0,0,1024,0);
  for(const [x,ink] of [[0,'#32344a'],[.09,'#393a4d'],[.22,'#151a27'],[.32,'#252839'],[.42,'#30374a'],[.62,'#2a3044'],[.7,'#1a1d2b'],[.76,'#181927'],[.9,'#313346'],[1,'#2f374a']])grad.addColorStop(x,ink);
  c.fillStyle=grad;c.fillRect(0,0,1024,512);
  function stroke(a,col,w=2,dash=[]){
    c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath();c.moveTo(a[0],a[1]);
    for(let k=2;k<a.length;k+=2)c.lineTo(a[k],a[k+1]);
    c.stroke();c.setLineDash([])
  }
  const hem=(a)=>{
    stroke(a,'#111322',6);stroke(a,'#647083',1.8,[4,3]);
    c.save();c.translate(3,3);stroke(a,'#727c9240',1.8);c.restore()
  };
  for(let j=0;j<2;j++){
    c.save();if(j){c.translate(1024,0);c.scale(-1,1)}
    const selvedge=[375,14,319,98,316,170,331,254,325,340,302,448,305,492];
    stroke(selvedge,'#162033',26);stroke(selvedge,'#e35920',9);stroke(selvedge,'#ff9745',2);
    hem([375,18,330,101,328,175,343,252,336,337,315,443,316,492]);
    hem([187,18,228,121,207,213,223,375,211,484]);
    stroke([.5,0,.5,512],'#0c111f',24);stroke([3,0,3,512],'#b9b9bb',3,[2,3]);
    for(let i=0;i<9;i++){
      const y=228+25*i;
      c.save();c.translate(321,y);c.rotate((.07*i-.33)*(j?1:-1));c.scale(1,.094);
      const shadow=c.createRadialGradient(0,0,0,0,0,130);
      shadow.addColorStop(0,'#08091a9a');shadow.addColorStop(.55,'#0d122333');shadow.addColorStop(1,'#05071800');
      c.fillStyle=shadow;c.fillRect(-130,-130,260,260);
      c.translate(3,-62);stroke([0,0,53,2,113,-15],'#a3c6f22a',14);c.restore()
    }
    stroke([371,70,420,80,506,84],'#e7f3ff',4);
    c.restore()
  }
  hem([0,69,100,92,251,62,364,91,512,103,660,91,773,62,920,92,1024,69]);
  hem([0,467,1024,467]);hem([0,479,1024,479]);
  for(let i=0;i<1024;i+=5)stroke([i,485,i,512],'#161a2f',2);
  c.save(); c.translate(512,95);c.scale(.365,.365);c.transform(1,0,-.095,1,23,0);
  function shape(color,...v){
    c.fillStyle=color;c.beginPath();c.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();c.fill();
  }
  const milk='#e4f6fa', fire='#ff752a';
  c.strokeStyle='#ff7127'; c.lineWidth=13;c.beginPath();c.arc(0,197,139,0,TAU);c.stroke();
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    shape(milk,29,163,327,86,273,146,53,192);
    shape(milk,55,208,245,168,208,205,69,232);
    shape(milk,77,248,178,226,145,260,95,268);
    c.restore();
  }
  shape(fire,-77,111,43,111,3,183,77,183,-48,328,-20,224,-84,224,-24,146);
  c.textAlign='center';c.fillStyle=milk;c.font='900 134px "Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif';
  c.fillText('東京雨景',0,485,550);
  c.font='900 41px sans-serif';c.fillStyle='#ff8238';c.fillText('T O K Y O   R A I N   D R I V E',0,558,614);
  c.restore();
  // Soft crease shadows across the lower back and a subtle ripstop weave.
  for(let k=0;k<4;k++){
    const y=356+28*k,sgn=k%2?1:-1;
    c.save();c.translate(512+sgn*16,y);c.rotate(.13*sgn);
    const g=c.createLinearGradient(0,-20,0,16);
    g.addColorStop(0,'#0b101d00');g.addColorStop(.46,'#0e102160');
    g.addColorStop(.72,'#b1d1ff23');g.addColorStop(1,'#cbe0ff00');
    c.fillStyle=g;c.beginPath();c.ellipse(0,0,148,20,0,0,TAU);c.fill();c.restore()
  }
  for(let j=-512;j<1024;j+=4)stroke([j,0,j+512,512],'#bcd0f30d',1);
  for(let j=0;j<1024;j+=12)stroke([j,0,j,512],'#0b0a2019',1);
  for(let j=0;j<512;j+=12)stroke([0,j,1024,j],'#0c09251a',1);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map
}

function wovenPanel(top){
  const map=jacketMap(),panel=new Tailor(),uv=[];
  const rows=[
    [.006,.169,.125,.015,.6],[.032,.184,.137,.017,.87],[.043,.192,.145,.019,1],
    [.065,.188,.141,.015,.8],[.081,.181,.134,.013,.62],[.101,.189,.144,.014,1.06],
    [.123,.185,.138,.012,.78],[.141,.186,.146,.015,1.16],[.173,.183,.138,.012,.8],
    [.211,.192,.141,.016,1.08],[.258,.198,.143,.016,.9],[.321,.207,.144,.016,.95],
    [.382,.211,.144,.014,1.06],[.419,.213,.144,.014,1],[.451,.217,.140,.013,.7],
    [.478,.22,.129,.014,.55],[.521,.205,.112,.007,.53],[.554,.143,.1,.007,.5]
  ];
  const shade=new T.Color(map?0xffffff:nylon),N=36;
  for(let k=0;k<rows.length;k++){
    const [y,w,d,z,light]=rows[k];
    for(let j=0;j<=N;j++){
      const u=j/N,a=TAU*(.75-u),cx=cos(a),cz=sin(a);
      const pressure=sin(4*a+y*13)+.65*sin(8*a-y*22);
      const sag=sat((.45-y)*3)*sat((y-.036)*28);
      const wrinkle=sag*(pressure*.0045+.003*sin(a*7+24*y));
      const high=sag*(.009*sin(2*a+11*y)+.005*sin(5*a+y*4));
      const i=panel.vertex((w+wrinkle)*power(cx,.76),y+high,z+(d+wrinkle)*power(cz,.76),
        shade,light*(1+.12*pressure*sag+.13*cx));
      uv.push(.002+u*.996,sat(y/.56));
      if(k&&j)panel.patch(i-N-2,i-N-1,i,i-1)
    }
  }
  const g=panel.geo();g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const mat=new T.MeshPhongMaterial({map,vertexColors:true,shininess:32,specular:0x242c35,side:T.DoubleSide});
  add(top,new T.Mesh(g,mat))
}

// A garment's sheen follows its curved folds. Keep these subtle variations
// in the vertices for both the WebGL and CPU renderers.
class Garment extends Tailor {
  sew(parent,mat){
    const mesh=super.sew(parent,mat),g=mesh.geometry;
    const {normal:n,color:c,position:p}=g.attributes;
    for(let i=0;i<c.count;i++){
      const a=n.getX(i),b=n.getY(i),d=n.getZ(i),y=p.getY(i),x=p.getX(i);
      const lift=sat(.5+.5*b+.17*d);
      const strength=.58+.58*lift+.14*a+.05*sin(y*178+x*26);
      const cyan=sat(.92*a+.35*b+.23*d),rose=sat(-.91*a+.38*b+.1*d);
      c.setXYZ(i,c.getX(i)*strength+.017*rose**3,c.getY(i)*strength+.013*cyan**3,c.getZ(i)*strength+.022*cyan**3+.011*rose**3)
    }
    return mesh;
  }
}
function torso(top){
  const b=new Garment(),t=new Tailor();
  b.loft(coal,[[-.046,.164,.115,.013],[.014,.173,.12,.014],[.028,.17,.118,.014]],20);
  wovenPanel(top);
  b.loft(orange,[[.467,.221,.136,.013],[.50,.219,.132,.01],[.533,.19,.116,.008],[.554,.135,.10,.007]],24,.74);
  b.loft(coal,[[.528,.113,.111,.004],[.555,.132,.126,.010],[.580,.127,.116,.013],[.597,.114,.104,.009]],20);
  b.loft(skin,[[.545,.077,.066,-.016],[.632,.071,.066,-.024]],14);
  b.line(coal,0,-.019,-.113,0,.508,-.132,.009);
  t.line(seam,0,.001,-.124,0,.479,-.139,.002);
  t.line(trim,.004,.423,-.146,.006,.454,-.144,.004);
  for(const s of [-1,1]){
    const h=s===1?0x94edfa:0xffb3a8;
    b.line(coal,s*.089,.089,-.118,s*.161,.208,-.092,.012);
    t.line(seam,s*.086,.088,-.128,s*.152,.192,-.105,.003);
    b.line(orange,s*.169,.105,.088,s*.18,.324,.103,.013);
    t.line(h,s*.178,.164,.088,s*.19,.328,.092,.003);
    t.line(orange,s*.030,.124,.159,s*.118,.145,.14,.004);
    t.line(seam,s*.034,.112,.156,s*.104,.126,.14,.002);
    t.line(trim,s*.10,.473,.152,s*.182,.477,.107,.005);
    b.line(rubber,s*.058,.528,-.109,s*.061,.380,-.134,.004);
    t.line(trim,s*.058,.389,-.134,s*.058,.372,-.135,.004);
  }
  t.strip(trim,[[.058,.401,-.136],[.149,.412,-.100],[.059,.423,-.134],[.151,.434,-.098]]);
  t.line(orange,.075,.391,-.132,.141,.398,-.110,.004);
  // Padded collar with piping, storm flap and ribbed waistband.
  b.loft(0x353d54,[[.548,.133,.126,.011],[.562,.138,.129,.011],[.583,.132,.121,.011],[.594,.121,.111,.011]],24);
  b.loft(0x12141f,[[.588,.126,.115,.011],[.595,.123,.112,.011],[.600,.113,.109,.011]],22);
  b.loft(0x1a2030,[[-.022,.17,.124,.013],[.002,.176,.133,.016],[.026,.18,.134,.015]],22);
  for(let j=0;j<22;j++){
    const a=j*Math.PI/21;
    b.line(0x394050,.174*cos(a),-.015,.016+.13*sin(a),.179*cos(a),.021,.016+.135*sin(a),.002,4);
  }
  for(const s of [-1,1]){
    b.line(0x131521,.132*s,.56,.04,.19*s,.493,.088,.004);
    t.line(trim,s*.091,.493,.137,s*.164,.493,.106,.0026);
    b.line(0x464a54,s*.055,.510,-.124,s*.05,.386,-.14,.0037);
    b.oval(0xadb8c4,.055*s,.506,-.122,.007,.007,.004,6,3);
  }
  b.sew(top,shell);t.sew(top,ink);
}
function head(top){
  const neck=group(top,0,.59,-.028),b=new Garment(),t=new Tailor();
  b.loft(skin,[
    [.006,.029,.036,-.050,0,0x815141],[.014,.051,.058,-.036,0,0xa7654b],[.032,.066,.077,-.021],
    [.054,.072,.082,-.016],[.077,.077,.087,-.011,0,0xbf7759],[.094,.080,.089,-.008,0,0xcd8662],
    [.110,.081,.087,-.007],[.127,.084,.092,-.005],[.15,.085,.094,-.002,0,0xbb7657],
    [.186,.080,.087],[.212,.067,.076],[.234,.039,.048]
  ],22,.88);
  for(const s of [-1,1]){
    b.oval(0xaf664e,.082*s,.086,.002,.015,.029,.016,9,4);
    b.oval(0x844134,.094*s,.09,.001,.003,.016,.010,7,3);
    b.line(0x382327,s*.014,.128,-.098,s*.042,.131,-.09,.005);
    b.line(0x302023,s*.042,.131,-.09,s*.060,.122,-.077,.0035);
    b.oval(0xeee0cf,s*.034,.108,-.091,.016,.005,.004,8,4);
    b.oval(0x23191a,s*.032,.108,-.095,.005,.005,.002,8,3);
    b.line(0x562e2a,s*.018,.111,-.096,s*.050,.113,-.089,.0022);
    b.line(0x6a3734,0,.045,-.101,s*.021,.046,-.096,.002);
    b.oval(0x723e36,s*.009,.073,-.106,.004,.0015,.004,6,3);
    t.oval(trim,s*.090,.067,-.004,.003,.003,.003,6,3);
  }
  b.loft(0xd18a64,[[.071,.015,.009,-.097],[.078,.014,.015,-.101],[.084,.011,.014,-.102],
      [.106,.009,.01,-.096],[.132,.006,.006,-.093]],10);
  b.oval(0xa66155,0,.041,-.098,.017,.004,.004,8,3);
  // Short layered hair. Tapered overlapping locks follow the crown and
  // continue down the nape, with a few longer sweeping temple strands.
  b.loft(0x15141d,[[.036,.063,.037,.042],[.081,.084,.058,.040],[.125,.092,.083,.022],
    [.16,.093,.108,.006],[.192,.088,.103,.007],[.221,.078,.089,.008],
    [.242,.055,.065,.009],[.251,.025,.038,.01]],20,.96);
  const shades=[0x211b24,0x2b232c,0x191825,0x29212a,0x292330,0x191a23];
  for(let j=0;j<32;j++){
    const a=TAU*j/32,front=max(0,-sin(a)),rear=max(0,sin(a));
    const end=.093+.055*front-.064*rear+.013*sin(j*7.1)+.012*cos(a*4);
    const sweep=.18+.08*sin(a*6);
    const w=.017+.007*cos(j*5.16),h=shades[j%shades.length];
    for(let k=0;k<5;k++){
      const f=k/4,q=a+sweep*(1-f)-.25*sin(Math.PI*f);
      const y=.257+sin(j*4.73)*.005;
      const yy=blend(y,end,f**1.43);
      const fullness=[.184,.702,.973,1.017,.954][k];
      const radius=fullness*(1+.047*sin(a*5))*(1-rear*.06*f);
      const x=.100*cos(q)*radius+.008*(1-f),z=.005+.111*sin(q)*radius+.009*rear*f;
      const width=w*[.45,1,1.16,.84,.06][k];
      for(let v=-1;v<=1;v++){
        const raised=(v===0?.008:0)*sin(Math.PI*f);
        const n=b.vertex(x-v*width*sin(q)+raised*cos(q),yy,z+v*width*cos(q)+raised*sin(q),new T.Color(h),v===0?1.45:.68);
        if(k&&v>-1)b.patch(n-4,n-3,n,n-1);
      }
    }
  }
  b.sew(neck,shell);t.sew(neck,ink);return neck;
}
function arm(top,s){
  const shoulder=group(top,.219*s,.460,.004), elbow=group(shoulder,0,-.304,0);
  const a=new Garment(),b=new Garment(),t=new Tailor();
  a.loft(coal,[[-.345,.047,.052],[-.306,.071,.079,.008],[-.281,.08,.081,.014],
    [-.267,.069,.074,.011],[-.25,.081,.083,.010],[-.19,.078,.082,.008],
    [-.116,.086,.091],[-.033,.089,.098],[.031,.083,.09],[.06,.059,.071],[.072,.035,.044]],16);
  a.loft(orange,[[-.165,.081,.086,.004],[-.118,.09,.094],[-.047,.095,.103],[.014,.091,.099],
    [.055,.075,.085],[.074,.049,.064],[.078,.025,.044]],16);
  a.loft(flame,[[-.178,.083,.088,.005],[-.169,.083,.088,.006]],16);
  a.loft(trim,[[-.214,.081,.085,.009],[-.20,.081,.086,.008]],16);
  a.oval(coal,s*.088,-.060,0,.013,.050,.047);
  t.line(trim,s*.103,-.076,-.022,s*.103,-.039,.0,.006);
  t.line(orange,s*.103,-.074,.001,s*.103,-.039,.024,.006);
  t.line(trim,s*.034,-.157,.087,s*.044,-.05,.097,.004);
  t.line(seam,s*.042,-.237,.080,s*.043,-.19,.082,.003);
  a.line(0xe8511c,s*.053,.054,.047,s*.073,-.044,.077,.006);
  a.line(0xcc4914,s*.073,-.044,.077,s*.068,-.143,.056,.005);
  a.line(0x4a4a61,-.035,-.252,.083,.035,-.272,.081,.005);
  a.sew(shoulder,shell);t.sew(shoulder,ink);
  b.loft(nylon,[[-.261,.044,.047],[-.223,.045,.051],[-.210,.056,.057],
    [-.167,.06,.064,.002],[-.155,.053,.059],[-.134,.062,.067,.004],
    [-.061,.071,.073,.007],[-.021,.071,.073,.007],[.036,.057,.064,.002]],14);
  b.loft(coal,[[-.266,.044,.045],[-.226,.048,.054]],14);
  b.loft(orange,[[-.23,.051,.053],[-.217,.053,.057]],14);
  b.line(orange,s*.06,-.18,.011,s*.075,-.053,.005,.005);
  b.loft(fabric,[[-.247,.047,.053],[-.242,.049,.055]],14);
  b.loft(0x0f111e,[[-.266,.042,.049],[-.259,.047,.05],[-.25,.047,.054]],14);
  // Bare hands and relaxed, curled fingers below the knit cuffs.
  b.loft(skin,[[-.347,.023,.039],[-.331,.025,.042],[-.301,.024,.042,-.003],
    [-.28,.021,.031,-.003],[-.26,.024,.034]],12);
  for(let j=0;j<4;j++){
    const z=-.028+j*.019,tip=[-.397,-.405,-.401,-.386][j];
    b.loft(j===3?0xa66451:skin,[[tip,.006,.007,z,-s*.013],[tip+.012,.009,.010,z,-s*.006],
      [tip+.03,.0105,.010,z,s*.004],[-.344,.012,.011,z,s*.006],[-.333,.013,.010,z,s*.003]],7,1)
  }
  b.line(skin,-s*.011,-.304,-.025,-s*.027,-.339,-.043,.014);
  b.oval(0xbc7654,-s*.026,-.345,-.041,.012,.022,.013,7,4);
  b.sew(elbow,shell);return {shoulder,elbow,s};
}
function leg(pelvis,s){
  const hip=group(pelvis,s*.098,0,0), knee=group(hip,0,-.431,0),ankle=group(knee,0,-.401,0);
  const a=new Garment(),b=new Garment(),c=new Garment();
  a.loft(denim,[[-.464,.055,.068,-.002],[-.437,.066,.076,-.009],[-.416,.070,.08,-.007],
    [-.394,.069,.071,.001],[-.380,.074,.079],[-.304,.075,.082,.005],
    [-.181,.086,.094,.01],[-.07,.098,.121,.016],[.02,.095,.123,.01],[.058,.077,.11,.012]],16);
  a.line(0x5b6071,s*.085,-.14,.043,s*.068,-.383,.055,.002);
  a.loft(0x273048,[[-.32,.021,.063,.01,.072*s],[-.30,.024,.071,.01,.072*s],
    [-.17,.024,.07,.011,.081*s],[-.15,.018,.052,.011,.081*s]],10,.44);
  a.line(coal,s*.105,-.206,-.054,s*.105,-.210,.07,.006);
  a.line(seam,s*.106,-.19,.036,s*.106,-.19,.065,.004);
  // Darts and creases where the fabric meets the seat and knee.
  a.strip(0x30405a,[[s*.061,-.161,.091],[-s*.04,-.158,.098],[s*.08,-.058,.11],[-s*.042,-.05,.134]]);
  a.line(0x6c6d78,s*.072,-.069,.115,-s*.04,-.067,.135,.0025);
  a.line(0x101928,s*.068,-.188,.07,-s*.033,-.21,.091,.004);
  a.line(0x48536a,s*.048,-.344,.069,-s*.05,-.369,.06,.004);
  a.line(0x151d2b,s*.059,-.356,.051,-s*.031,-.374,.07,.003);
  a.sew(hip,shell);
  b.loft(denim,[[-.39,.044,.05],[-.367,.055,.054,.003],[-.34,.054,.057,.007],[-.328,.046,.05,.003],
    [-.317,.054,.061,.009],[-.244,.059,.065,.016],[-.13,.071,.079,.017],
    [-.071,.067,.073,.014],[-.048,.062,.064,.009],[-.033,.066,.077,.009],[.010,.063,.068,-.004],[.04,.049,.059]],14);
  b.line(0x3e4b62,.060*s,-.203,.040,.049*s,-.338,.032,.003);
  b.line(0x3d4055,-.05,-.048,.057,.044,-.077,.079,.003);
  b.loft(coal,[[-.393,.048,.052],[-.371,.056,.055]],12);
  b.line(0x161d2a,-.049,-.314,.052,.039,-.334,.046,.005);
  b.line(0x4b5772,.047,-.334,.05,-.031,-.355,.056,.003);
  b.loft(0x39475f,[[-.381,.055,.056],[-.369,.056,.06],[-.357,.055,.057]],14);
  b.sew(knee,shell);
  c.loft(rubber,[[-.10,.051,.127,-.062],[-.095,.059,.141,-.062],[-.079,.064,.144,-.062]],16,.62);
  c.loft(trim,[[-.083,.065,.143,-.062],[-.062,.066,.147,-.062],[-.049,.060,.140,-.062]],16,.64);
  c.loft(coal,[[-.054,.062,.144,-.062],[-.034,.061,.141,-.06],[-.018,.059,.121,-.048],
    [.016,.055,.087,-.020],[.051,.052,.059,.003],[.064,.048,.056,.001]],16);
  c.loft(orange,[[-.066,.051,.032,.055],[-.036,.048,.028,.057],[-.024,.045,.021,.060]],12);
  for(const side of [-1,1]){
    c.line(trim,.059*side,-.033,-.072,.051*side,.017,.007,.007);
    c.line(orange,.062*side,-.034,-.044,.056*side,-.002,.011,.005);
  }
  for(let i=0;i<4;i++)c.line(seam,-.031,-.012+i*.01,-.123+i*.019,.031,-.012+i*.01,-.123+i*.019,.0035);
  c.loft(0x323b51,[[-.047,.046,.035,.057],[-.018,.051,.033,.062],[.028,.046,.022,.056]],12);
  c.line(orange,-.041,-.031,.09,.041,-.031,.09,.004);
  c.line(0x8998b2,-.028,-.021,.094,.028,-.021,.094,.003);
  c.loft(0xe7efe9,[[.020,.045,.011,.063],[.04,.046,.011,.059]],12);
  c.line(orange,0,.025,.075,0,.063,.071,.008);
  for(let k=0;k<7;k++){
    const z=-.153+k*.03;
    c.line(0x33343d,-.053,-.096,z,.05,-.096,z,.005,4)
  }
  c.sew(ankle,shell);
  return {hip,knee,ankle};
}

export function makePlayer(){
  const root=new T.Group();root.name='東京雨景 | driver';
  const sh=add(root,new T.Mesh(new T.PlaneGeometry(1.04,1.39).rotateX(-Math.PI/2),contact()));
  sh.position.set(0,.029,.015);sh.renderOrder=1;
  // A soft occlusion lobe follows the paving instead of hovering on slopes.
  const normal=new T.Vector3(),up=new T.Vector3(0,1,0);
  const pelvis=group(root),top=group(pelvis);torso(top);
  new Tailor().loft(denim,[[-.102,.122,.1,.012],[-.049,.184,.133,.018],[.044,.171,.12,.019]],18).sew(pelvis,shell);
  const neck=head(top),arms=[arm(top,-1),arm(top,1)],legs=[leg(pelvis,-1),leg(pelvis,1)];
  let cycle=0,time=0,v=0;
  root.userData.walk=(speedMps=0,dt=0)=>{
    dt=min(max(dt,0),.12);time+=dt;
    const {x:gx,z:gz}=root.position, cs=cos(root.rotation.y), sn=sin(root.rotation.y);
    const dx=ground(gx+.5,gz)-ground(gx-.5,gz), dz=ground(gx,gz+.5)-ground(gx,gz-.5);
    sh.quaternion.setFromUnitVectors(up,normal.set(-dx*cs+dz*sn,1,-dx*sn-dz*cs).normalize());
    v+= (abs(speedMps)-v)*(1-Math.exp(-16*dt));
    const run=eased(sat((v-1.85)/2.5)),active=eased(sat(v/.82));
    const stride=min(2.45,.94+.25*min(v,2.15)+run*.62+.105*max(0,v-2.15));
    cycle=(cycle+min(2.6,v/stride)*dt)%1;
    const a=cycle*TAU,duty=.575-.224*run,sway=sin(a), rhythm=cos(2*a);
    let y=.908-.018*active-.025*active*rhythm +run*(.042*rhythm-.019);
    for(let i=0;i<2;i++){
      const f=legs[i], phase=(cycle+i*.5)%1;
      const t=sat(phase/duty),s=sat((phase-duty)/(1-duty)), u=eased(s);
      const lift=sin(Math.PI*s),h=blend(.21,.105,run),k=blend(.42,.77,run);
      f.pitch=active*(h*(1-eased(sat(t*4)))-k*eased(sat((t-.70)/.30)) + u*(h+k) - lift*(.17+.44*run));
      f.z=active*(stride*(duty*(t-.5-u)+(1-duty)*s*(1-s)*(1-2*s)) - .015);
      f.ay=.103*cos(f.pitch)+sin(f.pitch)*(f.pitch>0?.086:-.202)+active*lift*(.075+.245*run)*(1.3-.7*s);
      y=min(y,f.ay+sqrt(max(.18,.83**2-f.z*f.z)));
    }
    const idle=1-active;
    const weight=sin(time*1.35)*.011*idle;
    pelvis.position.set(-sway*(.026-run*.012)*active+weight,y+.003*idle*sin(time*1.87),0);
    pelvis.rotation.y=-.043*cos(a)*active;
    pelvis.rotation.z=.018*sway*active+.006*idle*cos(time*1.35);
    for(const f of legs){
      const dy=y-f.ay, dist=sqrt(dy*dy+f.z*f.z);
      const thigh=atan2(-f.z,dy)+acos(sat((.431**2+dist**2-.401**2)/(2*.431*dist)));
      const knee=-acos(max(-1,min(1,(dist**2-.431**2-.401**2)/(2*.431*.401))));
      f.hip.rotation.x=thigh;f.knee.rotation.x=knee;f.ankle.rotation.x=f.pitch-thigh-knee;
    }
    top.rotation.x=-.048-.066*active-.181*run+.008*sin(time*2.2)+.025*rhythm*active;
    top.rotation.y=(.092+.079*run)*cos(a)*active;
    top.rotation.z=-.033*sway*active+.012*sin(time*1.29);
    neck.rotation.x=-top.rotation.x*.68-.045+.015*sin(time*1.95);
    neck.rotation.y=-.65*top.rotation.y+.17*sin(time*.95)*idle;
    neck.rotation.z=-.55*top.rotation.z+.017*sin(time*1.6)*idle;
    for(const {shoulder,elbow,s} of arms){
      const swing=s*cos(a-.11)*active;
      shoulder.rotation.set(-.16-.32*run+(.41+.43*run)*swing+.03*sin(time*1.55+s),s*(.08+.16*run),s*(.112+.036*run+.025*active));
      elbow.rotation.set(.235+active*.18+run*.86+swing*.112+.016*idle*sin(time*1.41+s),-s*.045,-s*.109);
    }
  };
  root.userData.walk(0,0);return root;
}

// Low-cost pedestrian cast. Inset loops follow the mapped sidewalks and avoid poles and trees.
// All bodies, umbrellas and moving legs share a small number of draw calls.
function streetCast(){
  const coat=new Tailor(), detail=new Tailor(), leg=new Tailor(), roof=new Tailor(), edge=new Tailor();
  coat.loft(0xe6e6ef,[[.68,.19,.15,.02],[.92,.177,.129],[1.20,.159,.123],[1.389,.218,.13],[1.46,.102,.09]],8);
  coat.line(0xe5e5f7,-.173,1.36,.002,-.256,.931,.04,.064,6);
  coat.line(0xe5e5f7,.181,1.36,.001,.224,1.097,-.041,.068,6);
  coat.line(0xf1f1ff,.224,1.097,-.041,.128,1.289,-.198,.052,6);
  detail.loft(0xc79981,[[1.41,.068,.065],[1.51,.09,.096,-.017],[1.593,.103,.101,-.023],[1.671,.094,.104]],8);
  detail.loft(0x201d32,[[1.504,.097,.070,.024],[1.62,.111,.126],[1.72,.087,.103],[1.75,.041,.058]],8);
  detail.oval(0xc09780,-.267,.899,.041,.036,.06,.036,6,3);
  detail.oval(0xc09780,.128,1.29,-.198,.041,.054,.038,6,3);

  detail.line(0x2b3848,-.18,1.35,-.056,.134,.87,-.162,.020,4);
  detail.loft(0x30354e,[[.77,.085,.067,-.093,.185],[.944,.084,.071,-.093,.185]],6,.52);
  leg.loft(0x232739,[[-.82,.046,.05],[-.58,.059,.065,.02],[-.40,.062,.067],[.03,.086,.082]],7);
  leg.loft(0x111420,[[-.872,.061,.122,-.054],[-.827,.061,.112,-.047],[-.762,.053,.058]],7);
  const N=10;
  const handle=new Tailor();
  handle.line(0xb2aec1,.129,1.239,-.203,.118,2.061,-.178,.008,5);
  handle.line(0x322632,.129,1.30,-.203,.129,1.182,-.206,.014,5);
  handle.line(0x372d3c,.129,1.182,-.206,.143,1.175,-.16,.012,5);
  for(let j=0;j<N;j++){
    const a=j*TAU/N, r=.674;
    const point=(t,w,y)=>[.118+r*w*cos(t),y,-.178+r*w*sin(t)];
    const surfaceColor=new T.Color(j%2===0?0xf9f6ff:0xe0ddef);
    const verts=[];
    for(const k of [0,.5,1]){
      const t=a+TAU*k/N, mid=+(k===.5);
      verts.push([roof.vertex(...point(t,.026,2.067),surfaceColor),
        roof.vertex(...point(t,.607,1.975+mid*.014),surfaceColor),
        roof.vertex(...point(t,1-mid*.038,1.752+mid*.034),surfaceColor,.7)]);
    }
    for(let k=1;k<3;k++)for(let p=0;p<2;p++)roof.patch(verts[k-1][p],verts[k][p],verts[k][p+1],verts[k-1][p+1]);
    const hem=new T.Color(0xcbd2ee),border=[];
    for(let u=0;u<=2;u++){
      const mid=u===1,t=a+TAU*u/(N*2),w=mid?.962:1,y=mid?1.786:1.752;
      border.push(edge.vertex(...point(t,w,y+.005),hem),edge.vertex(...point(t,w,y-.006),hem));
    }
    edge.patch(...[0,1,3,2].map(i=>border[i]));
    edge.patch(...[2,3,5,4].map(i=>border[i]));
    edge.line(0xc2c8e9,...point(a,.608,1.983),...point(a,1,1.752),.005,3);
    edge.line(0x7883af,...point(a,.02,2.074),...point(a,.609,1.978),.005,3);
  }
  edge.line(0x465579,.118,2.055,-.178,.118,2.119,-.178,.015,5);
  // At street-block distances the silhouette, gait and umbrella tint are the visible cues.
  const distant=new Tailor(), shoe=new Tailor(),shade=new Tailor();
  distant.loft(0xdadbe7,[[.689,.217,.159],[1.38,.265,.15],[1.44,.108,.094]],6,.66);
  distant.loft(0x8f8799,[[1.431,.085,.087],[1.68,.122,.119]],5);
  shoe.loft(0x252537,[[-.869,.061,.096,-.025],[.007,.086,.09]],5,.62);
  shade.loft(0xffffff,[[1.748,.675,.675,-.178,.118],[1.97,.414,.414,-.178,.118],[2.06,.012,.012,-.178,.118]],8,1);
  return {handle:handle.geo(),coat:coat.geo(),detail:detail.geo(),leg:leg.geo(),roof:roof.geo(),edge:edge.geo(),
    distant:distant.geo(),shoe:shoe.geo(),shade:shade.geo()};
}
// Cut the nearest characters into rigid links so one set of vertex buffers
// can serve the whole street. All lengths are in metres before actor scale.
const skinTints=[0xe1ad89,0xf2c8a7,0xba8064,0xeab697];
function walkers(){
  const white=0xf5f6ff, accent=0xbcc2d5, night=0x232336, shadow=0x141725;
  const head=(cut)=>{
    const b=new Tailor();
    const skin=skinTints[cut];
    const hair=[0x28202b,0x533334,0x171928,0x312532][cut];
    const hi=[0x443944,0x795047,0x323042,0x68444a][cut];
    // The pivot sits just above the collar. Separate jaw, neck and temple
    // sections stop the face from reading as a sphere when seen in profile.
    b.loft(skin,[[-.086,.051,.049,.012,0,new T.Color(skin).multiplyScalar(.41)],
      [.015,.052,.054,.01,0,new T.Color(skin).multiplyScalar(.66)],[.039,.052,.054,.01]],8);
    const portraitStart=b.p.length/3;
    const jaw=(cut===1||cut===3) ? .057 : .065;
    b.loft(skin,[[.012,.027,.04,-.047],[.023,.042,.053,-.038],[.045,jaw,.075,-.021],
      [.072,.074,.086,-.014],[.092,.081,.093,-.009],[.116,.082,.09,-.005],
      [.138,.083,.094,-.004],[.166,.082,.088],[.207,.052,.057]],16,.9);
    b.loft(skin,[[.072,.014,.01,-.097],[.082,.014,.019,-.101],[.093,.009,.014,-.098],[.123,.008,.009,-.094]],7);
    const portraitEnd=b.p.length/3;
    for(const sign of [-1,1]){
      b.oval(skin,.078*sign,.096,.003,.015,.028,.016,6,4);
      b.line(0xaa7061,.092*sign,.105,-.002,.092*sign,.091,-.005,.004,4);
      if(cut===1||cut===3)b.line(0xe1bc75,.087*sign,.078,-.005,.087*sign,.065,-.006,.0038,5);
      if(cut===2){
        b.line(0x201e32,0,.121,-.103,.063*sign,.122,-.091,.004,4);
        b.line(0x282237,.063*sign,.122,-.091,.083*sign,.108,-.011,.004,4);
        b.oval(0x403e52,.034*sign,.109,-.097,.026,.016,.004,8,3);
        b.line(0x89869e,.015*sign,.115,-.103,.044*sign,.118,-.102,.0018,4);
      }
    }
    // A cropped fade, bob, short curls and tied-back hair.
    const long=cut===1, pouf=cut===2?.011:0;
    b.loft(hair,[[long?-.026:.041,.074,long?.044:.036,long?.043:.055],
      [.126,.094,.084,.028],[.15,.097+pouf,.111,.006],[.202,.085+pouf,.102,.004],
      [.235+pouf,.043,.064,-.012],[.239+pouf,.01,.02,-.014]],11);
    for(const side of [-1,1]){
      if(long)b.loft(hair,[[-.018,.014,.034,.034,side*.084],[.124,.021,.064,.002,side*.082],[.181,.023,.043,.003,side*.072]],7);
      const h=side>0?.116:.14;
      b.strip(hair,[[side*.079,h,-.061],[side*.069,h-.018,-.064],
        [side*.086,.169,-.065],[side*.04,.138,-.104],
        [side*.046,.206,-.088],[-.016,.159,-.107]]);
      b.strip(hi,[[side*.084,.135,-.054],[side*.08,.142,-.059],[side*.072,.19,-.078],[side*.061,.196,-.084],[.017,.226,-.067],[.014,.226,-.068]]);
    }
    if(cut===3){
      b.oval(hair,0,.168,.121,.062,.057,.07,8,4);
      b.loft(hair,[[-.05,.026,.036,.166],[.02,.047,.052,.171],[.143,.044,.058,.138]],8);
      b.line(0xd39c67,-.041,.125,.154,.041,.125,.154,.012,5);
    }
    // Locks of unequal length break up the outline above the brow.
    for(let i=-6;i<=6;i++){
      const u=i/6, x=.077*u, z=-.106+.05*u*u;
      const y=.146-.021*u*u+.007*sin(i*4.7+cut)+.006*cut;
      b.strip(i%3?hair:hi,[[x,y,z],[x+.003,y+.002,z-.001],
        [x-.009,.17-.01*u*u,z-.003],[x+.005,.17-.01*u*u,z-.003],
        [x*.72-.017,.21,z+.02],[x*.72,.212,z+.02]]);
    }
    return faceUV(b.geo(),portraitStart,portraitEnd);

  };
  const coat=style=>{
    const b=new Tailor(),long=style===1,puffer=style===2,tail=long?.575:puffer?.837:.758;
    // Recessed quilt lines change the silhouette, even in a back view.
    const front=puffer ? [
      [.974,.202,.132,.003],[1.011,.193,.123,.008,0,0xa6acbe],
      [1.056,.207,.144,.012],[1.112,.202,.138,.012],
      [1.122,.197,.131,.012,0,0xa0a9b8],[1.17,.21,.147,.013],
      [1.223,.206,.142,.009],[1.235,.2,.134,.01,0,0x9ea3b0],
      [1.28,.213,.151,.006],[1.337,.209,.133,.009]
    ] : [[.974,.169,.126,.003],[1.013,.161,.115,.012,0,0xc9cbd7],
      [1.167,.172,.139,.013],[1.28,.194,.142]];
    b.loft(white,[[tail,long?.238:.187,long?.168:.128,.017,0,accent],
      [tail+.026,long?.235:.189,long?.169:.13,.017],[.91,.183,.123,.009],
      ...front,
      [1.369,.203,.117,.012],[1.414,.156,.1],[1.443,.076,.084]],12);
    // Top edge and centre seam, lapels, pockets, storm flap and hood.
    b.loft(white,[[1.391,.113,.117,.012],[1.459,.093,.096,.008],[1.469,.084,.081,.004,0,accent]],10);
    // Draw the opening along the chest profile, with a short seam below
    // it. Following the loft prevents a straight tie from crossing the cloth.
    b.strip(0x8890a5,[[-.003,tail+.022,long?-.156:-.119],[.003,tail+.022,long?-.156:-.119],
      [-.003,.914,-.119],[.003,.914,-.119],[-.003,1.01,-.109],[.003,1.01,-.109],
      [-.003,1.134,-.13],[.003,1.134,-.13]]);
    for(const side of [-1,1]){
      b.line(0x9ea3b8,side*.081,.867,-.114,side*.155,.97,-.064,.008,4);
      if(!puffer)b.strip(0xbac0cd,[[0,1.094,-.127],[side*.018,1.142,-.134],
        [side*.071,1.263,-.139],[side*.034,1.265,-.15],
        [side*.133,1.342,-.106],[side*.057,1.338,-.135],
        [side*.103,1.36,-.114],[side*.064,1.36,-.13],
        [side*.121,1.396,-.086],[side*.067,1.399,-.115],
        [side*.079,1.449,-.077],[side*.047,1.457,-.091]]);
    }
    if(puffer){
      b.loft(0xc0c5d4,[[1.235,.066,.02,.155],[1.336,.173,.073,.13],[1.447,.124,.076,.083]],10);
      b.strip(0x737d98,[[-.006,1,-.128],[.006,1,-.128],[-.006,1.197,-.142],[.006,1.197,-.142],
        [-.006,1.28,-.149],[.006,1.28,-.149],[-.006,1.39,-.119],[.006,1.39,-.119]]);
      b.line(0xd0d5dd,0,1.354,-.138,0,1.316,-.152,.006,4);
      for(const side of [-1,1])b.line(0xe0e3e8,.04*side,1.398,-.101,.059*side,1.274,-.145,.0035,4);
    }else{
      b.strip(0x37394d,[[-.008,1.136,-.13],[.008,1.136,-.13],
        [-.034,1.275,-.149],[.034,1.275,-.149],[-.058,1.338,-.134],[.058,1.338,-.134],
        [-.065,1.389,-.114],[.065,1.389,-.114],[-.048,1.44,-.107],[.048,1.44,-.107]]);
      if(!long)b.strip(0xb4b6ca,[[-.013,1.275,-.152],[.013,1.275,-.152],
        [-.01,1.338,-.137],[.01,1.338,-.137],[-.014,1.406,-.116],[.014,1.406,-.116]]);
      for(let k=0;k<3;k++){
        const h=.873+k*.095,depth=k===1?-.131:k===2?-.123:-.121;
        b.line(0x514b5a,.015,h,depth,.015,h,depth-.006,.009,6);
      }
      b.strip(0xb5b8c3,[[-.003,tail+.02,long?.194:.152],[.003,tail+.02,long?.194:.152],
        [-.003,.916,.137],[.003,.916,.137],[-.003,1.01,.132],[.003,1.01,.132],
        [-.003,1.167,.157],[.003,1.167,.157],[-.003,1.281,.147],[.003,1.281,.147]]);
      if(long){
        b.loft(accent,[[.99,.178,.13,.009],[1.031,.175,.13,.008]],12);
        b.strip(0x917457,[[-.032,.989,-.124],[.032,.989,-.124],[-.032,1.03,-.124],[.032,1.03,-.124]]);
        b.strip(0xbdc2ce,[[-.026,.995,-.127],[.026,.995,-.127],[-.026,1.024,-.127],[.026,1.024,-.127]]);
      }
    }
    return b.geo()
  };
  const bags=[];
  {
    const b=new Tailor();
    b.loft(0x584044,[[.786,.081,.094,-.016,.193],[.821,.078,.118,-.009,.193],[.996,.071,.11,-.02,.193]],7,.51);
    b.line(0x332639,-.122,1.411,-.084,.192,.956,-.134,.013,4);
    b.line(0x432637,-.124,1.396,.111,.195,.929,.122,.013,4);
    b.line(0xb58053,.271,.938,-.115,.271,.938,.069,.005,4);
    bags.push(b.geo());
  }
  {
    const b=new Tailor();
    for(const s of [-1,1])b.line(0x363547,.138*s,1.4,-.094,.162*s,1.043,-.066,.019,4);
    b.loft(0x23273c,[[.889,.138,.065,.185],[.937,.154,.094,.196],[1.274,.149,.101,.207],[1.379,.092,.065,.183]],9,.64);
    b.loft(0x414660,[[.961,.117,.031,.286],[1.117,.106,.04,.282]],7,.49);
    b.line(0xd5e6f3,-.065,1.09,.324,.065,1.09,.324,.007,4);
    bags.push(b.geo());
  }
  const thigh=new Tailor(),shin=new Tailor(),foot=new Tailor(),arm=new Tailor(),bent=new Tailor(),hand=new Tailor();
  thigh.loft(white,[[-.423,.055,.061],[-.385,.063,.074],[-.336,.062,.063,.003],[-.173,.083,.092,.01],[.041,.087,.108,.01]],8);
  shin.loft(white,[[-.369,.054,.065,-.003],[-.337,.059,.073,-.006],[-.315,.052,.058],[-.177,.063,.069,.013],[-.097,.069,.078,.012],[.024,.062,.064]],8);
  foot.loft(0x1c1e29,[[-.072,.055,.126,-.055],[-.051,.06,.132,-.06,0,0xb2b7c5],[-.028,.057,.117,-.048],[.034,.051,.063]],9,.78);
  for(let k=0;k<3;k++)foot.line(0xa8b4c2,-.031,-.011+.012*k,-.137+.026*k,.031,-.011+.012*k,-.137+.026*k,.0035,4);
  foot.line(0xb2b9d0,-.031,.002,.064,.031,.002,.064,.0045,4);
  foot.loft(0x141626,[[-.074,.055,.128,-.055],[-.067,.057,.129,-.055]],9,.78);
  const shoulder=[[-.126,.067,.07,.007],[-.029,.073,.079,.002],
    [.017,.07,.074],[.043,.055,.062],[.058,.029,.041],[.061,.013,.019]];
  arm.loft(white,[[-.51,.036,.038,-.063,0,accent],[-.481,.04,.044,-.057,0,accent],
    [-.474,.049,.052,-.055],[-.439,.048,.054,-.046],[-.338,.056,.06,-.004],
    [-.285,.06,.06,.013,0,0xe0deea],[-.25,.064,.064,.014],...shoulder],9,.98);
  bent.loft(white,[[-.298,.028,.029,.008,.037],[-.28,.053,.052,.012,.039],
    [-.233,.06,.064,.016,.039],[-.179,.066,.065,.011,.026],...shoulder],9,.98);
  bent.line(white,.039,-.242,.003,-.036,-.115,-.149,.055,9);
  bent.line(accent,-.033,-.12,-.145,-.048,-.093,-.177,.045,8);
  // Taper the wrist and curl the fingers inward. The umbrella hand uses
  // the same mesh held across the shaft rather than another instance batch.
  hand.loft(0xd5a486,[[-.047,.012,.023,.004,0,0xb97b61],[-.032,.02,.033,.003],
    [.009,.026,.039],[.032,.023,.031],[.058,.023,.025]],7,.95);
  hand.oval(0xdca885,.013,.006,-.033,.013,.03,.016,5,3);
  for(let j=0;j<4;j++){
    const tip=-.058+Math.abs(j-1)*.005,z=-.023+j*.015;
    hand.line(j%2?0xc38c71:0xcf997c,0,-.026,z,.011,tip,z+.004,.008,4);
  }
  return {heads:[0,1,2,3].map(head),coats:[0,1,2].map(coat),bags,
    thigh:thigh.geo(),shin:shin.geo(),foot:foot.geo(),arm:arm.geo(),bent:bent.geo(),hand:hand.geo()}
}
// One repeating fabric tile shared by jackets and sleeves. Keep the folds
// much wider than the weave so the mip chain still reads at street distance.
function raincloth(){
  const n=256,bytes=new Uint8Array(n*n*4);
  let seed=867345;
  for(let i=0;i<n*n;i++){
    seed=Math.imul(seed,1664525)+1013904223>>>0;
    const px=i%n,py=i>>8,u=TAU*px/n,v=TAU*py/n;
    const puckers=cos(v*4+1.5*sin(2*u+v)+1.2*cos(u*3));
    const soft=cos(3*u+sin(v*3))*4+sin(5*u-2*v)*3;
    const seam=sin(u+v*11+1.1*sin(u+3*v));
    const grain=(seed>>>24)/255*6+((px+py)%4===1?3:0);
    const c=min(252,226+grain+soft+4*seam+14*puckers-16*max(0,-puckers)**8);
    bytes[i*4]=c;bytes[i*4+1]=c+1;bytes[i*4+2]=c+3;bytes[i*4+3]=255;
  }
  const map=new T.DataTexture(bytes,n,n);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const mat=shell.clone();mat.map=map;mat.shininess=9;mat.specular.setHex(0x1d2134);
  return mat
}
function tailorUV(g){
  const p=g.attributes.position,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){
    uv[2*i]=1.29*p.getX(i)+.63*p.getZ(i)+.5;
    uv[2*i+1]=1.15*p.getY(i)+.14*p.getZ(i)
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  return g
}
// PLATEAU's walkable mask can include traffic islands. Reject such points
 // before drawing, including after the existing car-avoidance offset.
 export function crowdWalkable(x,z,tx,tz){
   if(!isWalk(x,z)||isRoad(x,z)||isBuilding(x,z))return false;
   let left=false,right=false;
   for(let d=.5;d<=4;d+=.5){
     if(!left&&isRoad(x-tz*d,z+tx*d))left=true;
     if(!right&&isRoad(x+tz*d,z-tx*d))right=true;
     if(left&&right)return false;
   }
   return true;
 }
 export function makeCrowd(scene){
  let seed=87427311;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(random()*arr.length)];
  const coats=[0x303246,0x293445,0x746576,0x29283f,0x314565,0x817998,0x9c805d,0x884058,0x4b506f,0xbababd];
  const shades=[0x334068,0x11192e,0xf74275,0x263144,0xd29035,0x37649f,0xa14166,0x293048,0x344f63,0x25193e];
  const glass=[0xacf8ff,0xcacadf,0xff9eca,0x88d5fa,0xa799fd,0xc4ddeb,0x9799b9];
  const paths=[];
  const trousers=[0x343a52,0x222331,0x444359,0x565057,0x334059,0x39334c].map(c=>new T.Color(c));
  let actorId=0;
  // A route is one connected loop. Store the arc-length prefix for seeking
  // by clock time, including if a street has been offscreen for a while.
  for(const coords of walkLoops){
    const segments=[];
    let xMin=Infinity,xMax=-Infinity,zMin=Infinity,zMax=-Infinity,perimeter=0;
    for(let j=0;j<coords.length;j+=2){
      const next=(j+2)%coords.length, x=coords[j]*.1, z=coords[j+1]*.1;
      const dx=coords[next]*.1-x,dz=coords[next+1]*.1-z;
      const len=Math.hypot(dx,dz);
      if(len<.01)continue;
      xMin=min(xMin,x); xMax=max(xMax,x); zMin=min(zMin,z); zMax=max(zMax,z);
      const tx=dx/len,tz=dz/len,n=Math.max(1,Math.ceil(len/.5)),safe=new Uint8Array(n);
      for(let k=0;k<n;k++){
        const a=k*len/n,b=(k+1)*len/n;
        safe[k]=Number([a,(a+b)*.5,b].every(t=>crowdWalkable(x+tx*t,z+tz*t,tx,tz)));
      }
      segments.push({x,z,tx,tz,len,s:perimeter,safe});
      perimeter+=len;
    }
    if(!perimeter)continue;
    const central=xMax>42&&xMin<231&&zMin<77&&zMax>-56;
    const near=xMax>-105&&xMin<323&&zMin<165&&zMax>-208;
    const spacing=(central?6.3:near?12.5:21)*(.88+.27*random());
    const actors=[], n=max(1,Math.round(perimeter/spacing)),offset=random();
    for(let k=0;k<n;k++){
      const clear=random()<.35;
      // Use independent variation so the walking routes keep their original timing.
      const bits=Math.imul(++actorId,0x9e3779b1)>>>0,hair=(bits>>>10)%4,jacket=(bits>>>15)%3;
      actors.push({hair,jacket,bag:(bits>>>8)%3,pants:trousers[(bits>>>17)%trousers.length],
        width:.88+(bits&255)*.00098,stride:1.071+.202*((bits>>>24)/255),canopy:.86+.17*((bits>>>9&255)/255),
        scale:.89+.17*random(),s:(offset+((k+random()*.47)/n))*perimeter,i:0,
        tint:new T.Color(pick(coats)), clear, roof:new T.Color(pick(clear?glass:shades)), p:random()*TAU});
    }
    paths.push({xMin,xMax,zMin,zMax,perimeter,segments,speed:.79+.62*random(),actors});
  }
  // The visible subset is bounded. Keep the mesh buffers independent of
  // the size of the world, with a lower triangle budget at long distances.
  const capacity=512;
  const cast=streetCast(),crowd=group(scene);crowd.name='東京雨景 | sidewalk cast';
  const batches=[];
  const batch=(geo,mat,n=capacity)=>{
    const mesh=new T.InstancedMesh(geo,mat,n);
    mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count=0;crowd.add(mesh);batches.push(mesh);return mesh;
  };
  // Only the hem changes for the mid-distance silhouettes. Match the
  // longer trench and short bomber as the detailed walkers recede.
  const midCoats=[.758,.575,.837].map(hem=>{
    const g=cast.coat.clone(),p=g.attributes.position;
    for(let i=0;i<p.count;i++)if(p.getY(i)<.69){
      p.setY(i,hem);if(hem<.6)p.setX(i,p.getX(i)*1.19);
    }
    g.computeVertexNormals();
    return batch(g,shell);
  });
  const detail=batch(cast.detail,shell),legs=batch(cast.leg,shell,2*capacity);
  const slick=shell.clone();slick.shininess=39;slick.specular.setHex(0x4d5775);
  const dark=batch(cast.roof,slick), clear=batch(cast.roof,new T.MeshPhongMaterial({
    vertexColors:true,transparent:true,opacity:.54,side:T.DoubleSide,depthWrite:false,shininess:45,specular:0x647191
  }));clear.material.forceSinglePass=true;
  const ribs=batch(cast.edge,ink),handles=batch(cast.handle,ink);
  const farBody=batch(cast.distant,shell),farLeg=batch(cast.shoe,shell,2*capacity),farRoof=batch(cast.shade,shell);
  const nearCapacity=36;
  // The shoe shadows reuse the existing instanced draw and its falloff map.
  const shadows=batch(new T.PlaneGeometry(.97,1.22).rotateX(-Math.PI/2),contact(),capacity+2*nearCapacity);
  shadows.renderOrder=1;
  const body=new T.Object3D(),child=new T.Object3D(), m=new T.Matrix4();
  const put=(mesh,matrix,tint)=>{
    if(tint)mesh.setColorAt(mesh.count,tint);
    mesh.setMatrixAt(mesh.count++,matrix);
  };
  // Compact pools for the several walkers closest to the player. Sharing
  // the pose across an outfit's pieces keeps bags, collars and sleeves aligned.
  const handTone=skinTints.map(t=>new T.Color(t).multiplyScalar(.88).multiply(new T.Color(1.38,2.45,3.45)));
  const walker=walkers(), one=g=>batch(g,shell,nearCapacity), pair=g=>batch(g,shell,2*nearCapacity);
  const cloth=raincloth();
  const heads=walker.heads.map((g,i)=>batch(g,complexion(shell,i),nearCapacity)), jackets=walker.coats.map(g=>batch(tailorUV(g),cloth,nearCapacity)), bags=walker.bags.map(one);
  const thigh=pair(walker.thigh), shin=pair(walker.shin), foot=pair(walker.foot);
  const arm=batch(tailorUV(walker.arm),cloth,2*nearCapacity);
  const bent=batch(tailorUV(walker.bent),cloth,nearCapacity), hand=pair(walker.hand);
  const upper=new T.Matrix4(),link=new T.Matrix4(),tmp=new T.Object3D();
  const local=(x,y,z,pitch=0,yaw=0,roll=0)=>{
    tmp.position.set(x,y,z);tmp.rotation.set(pitch,yaw,roll,'YXZ');tmp.updateMatrix();
    return tmp.matrix;
  };
  const attach=(slot,x,y,z,pitch=0,yaw=0,roll=0,tint)=>{
    link.multiplyMatrices(upper,local(x,y,z,pitch,yaw,roll));
    put(slot,link,tint);
  };
  const feet=[{},{}],grounding=new T.Matrix4();
  function pose(a,phase,x,z,y,heading,t,rain,contactDetail){
    const {width,scale,stride}=a;
    const c=cos(heading),s=sin(heading),theta=phase*TAU,swing=cos(theta),lean=sin(theta)*.022;
    let hip=.879-.017*cos(2*theta);
    // Place each planted foot on the DEM and move it backwards relative
    // to the pelvis at walking speed. The return arc lifts the toe first.
    for(let i=0;i<2;i++){
      const f=feet[i],tick=(phase+i*.5)%1,side=i*2-1;
      const planted=sat(tick/.56),u=sat((tick-.56)/.44),lift=sin(Math.PI*u);
      const easedU=eased(u);
      f.z=stride*(.56*(planted-.5-easedU)+.44*u*(1-u)*(1-2*u));
      f.pitch=.175*(1-eased(sat(planted*5)))-.43*eased(sat((planted-.76)/.24))+.605*easedU-.212*lift;
      f.x=side*.088;
      if(contactDetail){
        const spread=1+.28*lift;
        grounding.makeScale(.255*spread,1,.377*spread);
        grounding.setPosition(f.x,.004,f.z-.047);
        put(shadows,m.multiplyMatrices(body.matrix,grounding));
      }
      const lateral=f.x*width;
      const xx=x+scale*(c*lateral+s*f.z),zz=z+scale*(-s*lateral+c*f.z);
      f.y=(ground(xx,zz)-y)/scale+.074*cos(f.pitch)+sin(f.pitch)*(f.pitch>0?.066:-.18)+.093*lift;
      hip=min(hip,f.y+sqrt(max(.2,.803**2-f.z*f.z)));
    }
    const base=body.matrix;
    body.position.set(x,y+scale*(hip-.87),z);body.scale.set(scale*width,scale,scale);body.updateMatrix();
    for(const f of feet){
      const dy=hip-f.y,d=sqrt(f.z*f.z+dy*dy);
      const q=atan2(-f.z,dy)+acos(sat((.41**2+d*d-.397**2)/(.82*d)));
      const calf=atan2(-f.z-.41*sin(q),dy-.41*cos(q));
      put(thigh,m.multiplyMatrices(base,local(f.x,.87,0,q)),a.pants);
      put(shin,m.multiplyMatrices(base,local(f.x,.87-.41*cos(q),-.41*sin(q),calf)),a.pants);
      put(foot,m.multiplyMatrices(base,local(f.x,.87-dy,f.z,f.pitch,-f.x*.3)));
    }
    upper.multiplyMatrices(base,local(lean,.87,0,-.031,-.082*swing,.025*sin(theta))).multiply(local(0,-.87,0));
    put(jackets[a.jacket],upper,a.tint);
    if(a.bag<2)put(bags[a.bag],upper);
    attach(heads[a.hair],0,1.461,-.012,-.022+.021*sin(t*2+a.p),.093*sin(t*.84+a.p)+.064*swing);
    const tone=handTone[a.hair];
    for(let i=0;i<2;i++){
      const side=i*2-1;
      if(i===1&&rain){
        attach(bent,.184,1.344,.005,0,0,0,a.tint);
        attach(hand,.127,1.284,-.207,1.95,-.17,-.11,tone);
      }else{
        const pitch=side*.289*swing-.043;
        const roll=side*(a.bag===0&&i===1?.286:.148);
        link.multiplyMatrices(upper,local(side*.183,1.342,.007,pitch,0,roll));
        put(arm,link,a.tint);
        put(hand,link.multiply(local(0,-.547,-.077,.26,side===1?Math.PI:0)),tone);
      }
    }
    return upper;
  }
  const update=(t=0,camX=0,camZ=0,car=null,level=1,rain=true)=>{
    const fx=car?sin(car.a):0,fz=car?-cos(car.a):0;
    for(const b of batches)b.count=0;
    const range=[88,106,125,132][level];
    const detailRadius=[0,15,22,27][level];
    const midRadius=[28,37,46,53][level];
    const nearLimit=level===3?nearCapacity:28;
    let nearCount=0;
    let count=0;
    for(const path of paths){
      const {speed,actors,segments,perimeter,xMin,xMax,zMin,zMax}=path;
      if(camX<xMin-range||camX>xMax+range||camZ<zMin-range||camZ>zMax+range)continue;
      for(const a of actors){
        if(count>=capacity)break;
        const phase=(a.s+t*speed)%perimeter;
        let i=a.i;
        if(phase<segments[i].s)i=0;
        while(i+1<segments.length&&segments[i+1].s<=phase)i++;
        a.i=i;
        const s=segments[i],along=phase-s.s;
        let x=s.x+s.tx*along,z=s.z+s.tz*along,d2=(x-camX)**2+(z-camZ)**2;
        if(d2>range*range||!s.safe[Math.min(s.safe.length-1,Math.max(0,Math.floor(along/s.len*s.safe.length)))])continue;
        // Keep the sidewalk crowd clear of a passing car and its mirrors.
        if(car&&d2<196){
          const dx=x-camX,dz=z-camZ,lateral=dz*fx-dx*fz,alongCar=dx*fx+dz*fz;
          const front=3+min(9,abs(car.speed)*.58),forward=alongCar*(car.speed<0?-1:1);
          if(abs(lateral)<2.05&&forward>-5&&forward<front){
            const side=a.yieldSide??(lateral<0?-1:1);
            a.yieldSide=side;
            const away=eased(sat(forward>0?(front-forward)/max(.25,front-2.8):(forward+5)/2.2));
            const shift=(side*2.05-lateral)*away;
            const nx=x-fz*shift,nz=z+fx*shift;
            if(crowdWalkable(nx,nz,s.tx,s.tz)){x=nx;z=nz}
            else if(abs(forward)<2.85&&abs(lateral)<1.75)continue;
          }else a.yieldSide=null;
        }else a.yieldSide=null;
        count++;
        const cycle=(t*speed/(a.scale*a.stride)+a.p/TAU)%1,close=d2<midRadius*midRadius;
        const near=d2<detailRadius*detailRadius&&nearCount<nearLimit;
        // Blend facing across corners, without rounding the walking path
        // itself out into an adjacent lane of traffic.
        const ahead=along>s.len*.5;
        const adj=segments[(i+(ahead?1:segments.length-1))%segments.length];
        const w=.5*eased(sat(1-(ahead?s.len-along:along)/min(.52,s.len*.5)));
        const heading=atan2(-blend(s.tx,adj.tx,w),-blend(s.tz,adj.tz,w));
        const y=ground(x,z);
        body.position.set(x,y+.018,z);
        body.rotation.set(0,heading,0);
        body.scale.set(a.scale*a.width,a.scale,a.scale);
        if(close){
          body.updateMatrix();
          const e=body.matrix.elements;
          const sx=ground(x+.5,z)-ground(x-.5,z), sz=ground(x,z+.5)-ground(x,z-.5);
          e[1]=e[0]*sx+e[2]*sz; e[9]=e[8]*sx+e[10]*sz;
          put(shadows,body.matrix);
        }
        let chest;
        if(near){
          chest=pose(a,cycle,x,z,y,heading,t,rain,level>=2&&d2<19*19);
          nearCount++;
        }else{
          const swing=.33*cos(cycle*TAU);
          body.position.y=y+a.scale*(.001-.87*(1-cos(swing))+.067*abs(sin(swing)));
          body.updateMatrix();
          put(close?midCoats[a.jacket]:farBody,body.matrix,a.tint);if(close)put(detail,body.matrix);
          for(let i=0;i<2;i++){
            const sign=i*2-1;
            put(close?legs:farLeg,m.multiplyMatrices(body.matrix,local(sign*.087,.87,0,-sign*swing)));
          }
          chest=body.matrix;
        }
        if(rain){
          const pos=local(.128,1.29,-.203,-.063+sin(t+a.p)*.047,0,.093*sin(t*.77+a.p));
          m.multiplyMatrices(chest,pos).multiply(local(-.128,-1.29,.203));
          if(close)put(handles,m);
          const factor=a.canopy/a.width;
          m.multiply(local(.118,0,-.178)).multiply(child.matrix.makeScale(factor,1,a.canopy)).multiply(local(-.118,0,.178));
          put(close?(a.clear?clear:dark):farRoof,m,a.roof);
          if(d2<(level===3?36*36:29*29)&&level>0)put(ribs,m);
        }
      }
    }
    for(const b of batches){
      if(!b.count)continue;
      b.instanceMatrix.clearUpdateRanges();
      b.instanceMatrix.addUpdateRange(0,b.count*16);
      b.instanceMatrix.needsUpdate=true;
      if(b.instanceColor){
        b.instanceColor.clearUpdateRanges();
        b.instanceColor.addUpdateRange(0,b.count*3);
        b.instanceColor.needsUpdate=true;
      }
    }
  };
  update(0,104,10);return update;
}

// PLATEAU Shibuya 2025 sidewalk insets converted to closed pedestrian
// paths in local decimetres. Each row is [east, south, east, south, ...].
const walkLoops=[
[2906,46,2902,49,2900,54,2904,60,2909,61,3017,49,3029,42,3043,46,3205,24,3272,14,3284,7,3299,10,3359,3,3378,-6,3388,-14,3389,-36,3395,-43,3408,-48,3412,-60,3412,-94,3400,-195,3392,-207,3396,-221,3388,-297,3383,-304,3366,-306,3363,-314,3357,-425,3359,-433,3373,-437,3378,-444,3372,-538,3369,-542,3360,-550,3355,-561,3351,-634,3353,-642,3360,-647,3360,-658,3365,-668,3362,-713,3350,-720,3347,-727,3343,-799,3345,-807,3355,-812,3358,-817,3355,-899,3348,-912,3354,-926,3346,-1077,3343,-1082,3334,-1089,3330,-1098,3333,-1107,3342,-1116,3344,-1121,3342,-1157,3336,-1170,3341,-1184,3338,-1257,3335,-1261,3325,-1269,3322,-1278,3324,-1287,3333,-1295,3335,-1300,3330,-1415,3324,-1428,3329,-1441,3317,-1672,3311,-1685,3316,-1699,3311,-1796,3309,-1801,3299,-1808,3296,-1817,3298,-1826,3307,-1835,3309,-1840,3304,-1930,3298,-1943,3303,-1957,3302,-1976,3300,-1981,3290,-1988,3287,-1997,3289,-2006,3298,-2014,3300,-2019,3297,-2088,3292,-2106,3284,-2122,3274,-2132,3266,-2135,3259,-2133,3257,-2128,3257,-2077,3346,-287,3147,10],
[122,3578,129,3590,127,3604,280,3965,284,3969,294,3969,298,3965,298,3960,147,3588,146,3583,149,3576,2004,2838,2014,2838,2035,2863,2043,2865,2047,2862,2058,2840,2053,2816,2031,2784,2019,2775,2005,2772,1991,2778,1980,2773,1965,2779,1894,2808,1890,2812,1887,2823,1880,2829,1870,2831,1859,2825,1854,2825,1772,2859,1760,2872,1745,2873,1728,2882,1724,2896,1717,2903,1707,2904,1697,2899,1691,2900,1577,2961,1538,2977,1529,2987,1513,2987,1403,3032,1399,3035,1395,3047,1388,3053,1378,3054,1368,3048,1363,3048,1299,3074,1288,3084,1274,3083,1236,3098,1232,3102,1228,3114,1220,3120,1211,3120,1201,3114,1195,3114,1059,3168,1048,3178,1034,3177,900,3229,897,3233,893,3245,885,3251,875,3251,865,3245,860,3245,818,3261,808,3271,793,3271,733,3295,729,3298,725,3310,717,3316,708,3317,698,3311,692,3311,578,3356,568,3367,554,3366,398,3428,395,3432,391,3444,383,3449,373,3450,364,3444,358,3444,339,3452,328,3463,314,3462,231,3495,228,3499,224,3511,216,3516,206,3517,194,3511,160,3524,136,3541,128,3551],
[3756,2775,3750,2761,3734,2748,3723,2750,3719,2754,3721,2762,3834,2865,3936,2951,4008,3004,4110,3070,4159,3095,4165,3096,4174,3104,4350,3195,4401,3225,4484,3299,4488,3310,4568,3423,4573,3429,4585,3437,4629,3494,4759,3679,4762,3690,4807,3757,4952,3959,4960,3962,4974,3952,4973,3944,4880,3814,4868,3807,4865,3792,4732,3603,4720,3596,4717,3581,4584,3392,4572,3384,4569,3370,4541,3330,4493,3276,4462,3246,4420,3212,4410,3206,4398,3204,4392,3194,4379,3185,4217,3106,4184,3088,4169,3088,4161,3074,4093,3036,4023,2990,3967,2947,3953,2944,3946,2931,3851,2853,3770,2779],
[598,-3011,596,-3007,598,-3000,644,-2964,681,-2855,725,-2747,775,-2662,804,-2623,956,-2451,1281,-2132,1425,-2015,1486,-1958,1491,-1956,1496,-1958,1502,-1973,1499,-1985,1494,-1992,1489,-1994,1477,-1993,1469,-1997,1464,-2005,1465,-2017,1463,-2022,1329,-2141,1315,-2146,1309,-2159,1228,-2235,1223,-2237,1212,-2235,1203,-2239,1198,-2248,1199,-2260,1197,-2265,1141,-2318,1127,-2323,1121,-2336,1097,-2359,1092,-2361,1081,-2360,1073,-2364,1068,-2372,1069,-2385,1067,-2390,958,-2500,944,-2506,939,-2520,883,-2577,849,-2621,844,-2624,832,-2624,825,-2629,821,-2639,824,-2653,794,-2702,782,-2711,781,-2725,746,-2791,712,-2865,694,-2914,689,-2937,678,-2948,679,-2963,672,-2975,661,-2988,637,-3004,605,-3014],
[627,282,630,290,636,291,851,230,997,205,1178,196,1357,207,1440,315,1380,631,1383,639,1393,642,1448,630,1472,617,1481,608,1489,579,1481,567,1480,557,1485,549,1496,544,1499,540,1512,486,1509,472,1518,460,1531,407,1530,402,1523,392,1523,381,1528,373,1538,365,1552,316,1606,284,1609,277,1608,237,1600,214,1589,201,1551,183,1468,165,1455,179,1442,181,1433,174,1426,157,1409,158,1398,150,1381,146,1363,151,1350,144,1321,143,1316,144,1308,153,1299,155,1290,152,1282,142,1278,140,1195,137,1050,155,1038,163,1026,160,1014,161,993,165,981,175,964,171,844,197,648,258,635,267],
[1550,-1908,1546,-1902,1551,-1893,1958,-1508,1992,-1429,1997,-1214,1998,-1065,1931,-1017,1758,-1046,1753,-1045,1750,-1040,1748,-1022,1753,-1019,1852,-1001,1865,-1004,1878,-996,1954,-981,1976,-981,1996,-988,2006,-994,2019,-1010,2027,-1033,2022,-1046,2028,-1060,2026,-1193,2023,-1198,2014,-1205,2011,-1215,2014,-1223,2023,-1232,2025,-1237,2023,-1326,2017,-1339,2023,-1353,2023,-1373,2020,-1378,2011,-1385,2008,-1395,2011,-1403,2020,-1412,2022,-1417,2021,-1502,2013,-1531,2000,-1557,1988,-1572,1978,-1576,1975,-1587,1966,-1597,1928,-1624,1863,-1662,1848,-1664,1840,-1675,1787,-1724,1773,-1729,1767,-1742,1735,-1772,1730,-1774,1719,-1772,1710,-1776,1705,-1784,1706,-1797,1703,-1802,1598,-1899,1586,-1903,1580,-1912,1574,-1915,1561,-1914],
[4180,2011,4178,2024,4185,2029,4248,2031,4256,2035,4364,2151,4646,2431,5057,2887,5062,2888,5067,2886,5070,2880,5070,2848,5066,2841,5016,2787,5002,2781,4997,2767,4980,2748,4975,2746,4963,2747,4954,2742,4950,2733,4952,2721,4950,2716,4840,2598,4827,2592,4822,2578,4735,2485,4730,2482,4718,2483,4710,2478,4705,2469,4707,2458,4705,2453,4664,2409,4651,2403,4646,2390,4612,2353,4607,2351,4595,2351,4587,2347,4582,2338,4584,2323,4554,2291,4486,2223,4472,2217,4467,2204,4360,2096,4355,2094,4343,2094,4335,2089,4331,2081,4332,2069,4330,2064,4306,2038,4293,2032,4290,2020,4282,2011,4258,1993,4239,1988,4222,1988,4205,1992,4190,2001],
[1925,3825,1927,3819,1935,3811,1945,3785,1953,3759,1961,3714,1973,3679,2014,3593,2015,3579,2027,3570,2047,3526,2047,3521,2041,3511,2041,3503,2046,3494,2058,3489,2061,3485,2074,3429,2101,3353,2100,3339,2110,3328,2148,3254,2182,3176,2205,3117,2205,3103,2215,3092,2227,3062,2266,2939,2266,2924,2261,2908,2243,2893,2232,2892,2226,2889,2207,2849,2203,2846,2175,2854,2168,2851,2161,2839,2154,2838,2150,2842,2149,2849,2143,2860,2144,2866,2149,2869,2162,2868,2193,2879,2221,2924,2222,2935,2092,3263,1956,3630,1828,3960,1828,3965,1832,3969,1872,3970,1879,3965,1927,3837],
[3404,-4265,3399,-4251,3400,-4180,3402,-4175,3411,-4168,3414,-4159,3412,-4150,3403,-4142,3401,-4137,3407,-4021,3413,-4007,3408,-3994,3415,-3848,3424,-3763,3431,-3750,3426,-3737,3431,-3623,3442,-3601,3464,-3596,3487,-3606,3490,-3613,3487,-3620,3471,-3623,3468,-3630,3449,-3972,3440,-4192,3441,-4287,3443,-4352,3462,-4602,3473,-4651,3501,-4811,3499,-4817,3493,-4820,3464,-4820,3457,-4814,3452,-4788,3461,-4777,3462,-4768,3458,-4759,3447,-4753,3444,-4748,3434,-4692,3432,-4675,3435,-4661,3427,-4648,3423,-4614,3424,-4609,3432,-4600,3434,-4591,3430,-4582,3420,-4576,3418,-4571,3404,-4420,3409,-4406,3403,-4393,3400,-4351,3398,-4278],
[4547,1950,4551,1956,4561,1958,4564,1971,4575,1984,4629,2068,4641,2080,4657,2079,4666,2086,4669,2093,4668,2107,4679,2119,4712,2150,4726,2154,4732,2168,4769,2203,4774,2205,4785,2203,4794,2207,4799,2216,4798,2228,4800,2233,4900,2326,4914,2331,4920,2345,5031,2450,5036,2452,5049,2450,5062,2457,5068,2455,5070,2435,5067,2429,4707,2091,4656,2040,4653,2032,4705,1891,4710,1885,5063,1841,5068,1838,5070,1834,5070,1782,5067,1776,5062,1775,4958,1787,4945,1795,4931,1791,4827,1804,4822,1806,4816,1816,4807,1820,4798,1819,4789,1811,4784,1809,4702,1819,4689,1827,4675,1823,4651,1826,4646,1829,4640,1841,4631,1845,4621,1844,4611,1837,4601,1839,4587,1849,4552,1915,4547,1938],
[2282,1434,2293,1445,2293,1459,2324,1533,2328,1537,2340,1541,2346,1549,2347,1557,2341,1568,2341,1574,2383,1671,2393,1681,2393,1696,2474,1888,2481,1916,2488,1924,2484,1939,2483,1980,2472,2047,2473,2053,2480,2062,2481,2071,2476,2080,2462,2090,2445,2141,2446,2157,2449,2163,2456,2168,2463,2179,2471,2181,2484,2181,2674,2128,2686,2118,2700,2120,2741,2107,2816,2076,2817,2067,2809,2055,2803,2052,2741,2077,2533,2131,2523,2129,2516,2123,2514,2113,2516,2101,2558,2027,2468,1812,2468,1803,2483,1792,2485,1785,2311,1368,2307,1364,2300,1365,2267,1392,2265,1396],
[-1881,1804,-1882,1809,-1880,1813,-1873,1816,-1864,1815,-1847,1802,-1834,1787,-1791,1727,-1788,1713,-1775,1705,-1696,1594,-1695,1588,-1698,1577,-1695,1567,-1687,1562,-1675,1561,-1671,1558,-1642,1517,-1638,1502,-1626,1495,-1592,1447,-1591,1441,-1594,1429,-1591,1420,-1583,1415,-1571,1414,-1567,1411,-1492,1306,-1489,1292,-1477,1285,-1413,1195,-1375,1158,-1373,1153,-1375,1142,-1371,1133,-1362,1128,-1350,1129,-1345,1127,-1326,1108,-1321,1095,-1307,1089,-1248,1030,-1246,1025,-1247,1013,-1243,1005,-1235,1000,-1223,1001,-1218,999,-1165,945,-1160,930,-1169,918,-1174,916,-1179,918,-1435,1175],
[597,-198,591,-199,587,-195,586,-183,591,-177,703,-125,719,-124,729,-112,919,-23,939,-19,965,-18,1067,-35,1168,-47,1173,-50,1180,-61,1189,-64,1199,-62,1207,-52,1212,-50,1224,-51,1233,-61,1244,-64,1253,-61,1260,-52,1265,-50,1291,-49,1319,-45,1333,-49,1345,-41,1396,-34,1404,-42,1403,-55,1408,-62,1451,-70,1455,-70,1462,-65,1468,-27,1474,-22,1489,-21,1501,-26,1515,-18,1591,-11,1607,-17,1616,-33,1613,-55,1598,-89,1515,-175,1504,-179,1493,-187,1487,-183,1460,-130,1452,-124,970,-64,836,-86],
[3560,-788,3567,-775,3562,-761,3565,-688,3567,-683,3576,-676,3580,-667,3577,-658,3568,-649,3566,-644,3573,-530,3579,-517,3575,-504,3589,-277,3598,-261,3594,-247,3609,-152,3625,-135,3625,-126,3618,-112,3633,-83,3641,-74,3667,-55,3684,-50,3697,-50,3707,-56,3721,-51,3766,-58,3846,-78,3920,-92,3932,-100,3946,-96,4063,-118,4071,-134,4070,-139,4065,-143,3994,-129,3813,-100,3632,-274,3629,-282,3619,-482,3598,-820,3596,-825,3588,-826,3580,-820,3566,-817,3560,-806],
[-2504,3956,-2509,3962,-2504,3969,-2473,3969,-2459,3965,-2447,3956,-2433,3958,-2208,3893,-2196,3884,-2182,3886,-1960,3821,-1948,3812,-1934,3814,-1844,3788,-1840,3784,-1835,3773,-1826,3768,-1817,3768,-1807,3775,-1802,3775,-1712,3750,-1700,3741,-1686,3743,-1464,3678,-1453,3669,-1439,3671,-1418,3665,-1414,3661,-1413,3656,-1420,3636,-1427,3633],
[600,-3194,549,-3133,550,-3128,557,-3125,578,-3127,605,-3139,623,-3163,631,-3190,629,-3204,635,-3215,633,-3290,627,-3304,632,-3317,632,-3337,630,-3342,620,-3349,617,-3359,619,-3368,629,-3376,631,-3381,626,-3548,620,-3563,626,-3575,631,-3698,629,-3703,620,-3711,618,-3720,621,-3730,631,-3737,633,-3742,636,-3807,630,-3821,637,-3834,640,-3912,614,-3959,610,-4016,628,-4056,628,-4068,633,-4078,630,-4146,626,-4158,608,-4179,594,-4184,578,-4183,562,-4179,557,-4173,558,-4168,569,-4160,574,-4151,585,-3867,603,-3202],
[802,-2925,795,-2912,797,-2898,815,-2852,858,-2770,896,-2720,908,-2713,924,-2716,931,-2714,949,-2690,963,-2683,967,-2670,1038,-2581,1048,-2572,1062,-2573,1071,-2569,1076,-2561,1075,-2549,1078,-2544,1123,-2502,1136,-2497,1142,-2483,1177,-2451,1182,-2449,1194,-2450,1203,-2446,1207,-2438,1207,-2426,1209,-2421,1311,-2325,1325,-2320,1331,-2307,1369,-2272,1442,-2207,1465,-2206,1470,-2208,1472,-2214,1469,-2219,1181,-2489,1048,-2617,961,-2719,908,-2800,863,-2891,865,-2899,930,-2978,930,-2984,927,-2988,923,-2990,893,-2994,872,-2994,848,-2989,832,-2982,819,-2972,804,-2953,799,-2939],
[1634,-165,1627,-163,1625,-156,1656,-122,1698,-20,1709,-11,1721,-10,1757,-18,1782,-26,1802,-36,1823,-54,1840,-73,1849,-90,1857,-123,1854,-139,1864,-151,1894,-277,1893,-282,1886,-292,1885,-301,1890,-309,1901,-315,1904,-319,1922,-398,1920,-412,1929,-424,1935,-452,1934,-457,1927,-467,1926,-476,1931,-485,1942,-490,1945,-494,1979,-649,1976,-664,1984,-676,2008,-798,2013,-826,2011,-855,2003,-867,1991,-875,1955,-888,1940,-884,1935,-878,1936,-873,1973,-823,1974,-816,1885,-387,1834,-182,1827,-178,1668,-155],
[3444,-3425,3439,-3412,3447,-3270,3449,-3265,3459,-3258,3462,-3248,3460,-3239,3451,-3231,3449,-3226,3451,-3181,3458,-3168,3453,-3154,3456,-3090,3458,-3085,3468,-3078,3471,-3069,3469,-3060,3460,-3051,3458,-3046,3464,-2923,3471,-2910,3466,-2896,3474,-2730,3477,-2725,3486,-2718,3489,-2709,3487,-2699,3477,-2691,3474,-2686,3474,-2665,3479,-2651,3473,-2641,3472,-2627,3477,-2600,3489,-2572,3509,-2548,3537,-2532,3545,-2535,3548,-2542,3516,-2583,3514,-2590,3504,-2783,3507,-2885,3490,-3185,3514,-3258,3578,-3476,3577,-3482,3573,-3485,3557,-3486,3540,-3482,3477,-3478,3453,-3473,3444,-3466,3439,-3453,3438,-3438],
[-1731,-1500,-1729,-1484,-1725,-1477,-1720,-1474,-1707,-1474,-1699,-1467,-1696,-1444,-1627,-1374,-1613,-1368,-1608,-1355,-1490,-1234,-1445,-1192,-1431,-1187,-1425,-1173,-1353,-1109,-1270,-1052,-1255,-1051,-1245,-1039,-1173,-1006,-1011,-924,-997,-923,-990,-914,-981,-909,-947,-895,-935,-898,-926,-907,-922,-913,-925,-920,-941,-922,-1138,-1025,-1204,-1067,-1389,-1204,-1497,-1301,-1693,-1535,-1700,-1535,-1718,-1522,-1729,-1508],
[2353,2737,2363,2746,2364,2761,2375,2788,2398,2824,2426,2852,2446,2865,2451,2864,2455,2860,2455,2855,2400,2725,2433,2661,3086,2384,3091,2377,3081,2354,3074,2350,3039,2365,3031,2366,2998,2338,2990,2337,2952,2353,2942,2363,2927,2363,2827,2405,2823,2409,2820,2420,2813,2426,2805,2428,2793,2423,2787,2424,2723,2465,2714,2478,2701,2480,2672,2499,2666,2513,2659,2520,2649,2521,2638,2515,2633,2516,2489,2576,2479,2587,2464,2587,2376,2624,2358,2636,2350,2644,2337,2675,2338,2700],
[261,213,256,220,258,225,268,232,273,233,389,194,400,184,415,186,594,129,606,116,613,115,622,120,642,113,659,99,672,81,677,64,679,47,674,27,660,6,639,-12,339,-151,325,-151,315,-162,211,-209,206,-210,196,-202,197,-197,200,-193,630,9,636,16,653,66,649,74,631,87],
[-883,3934,-873,3950,-872,3961,-866,3966,-742,3928,3,3633,7,3629,7,3624,-4,3597,-12,3596,-59,3615,-63,3628,-72,3635,-82,3635,-92,3630,-97,3630,-132,3643,-142,3654,-157,3653,-224,3680,-228,3684,-232,3695,-239,3701,-249,3702,-259,3696,-264,3696,-371,3739,-382,3749,-396,3749,-611,3834,-622,3844,-636,3844,-726,3880,-729,3883,-733,3895,-741,3901,-751,3902,-766,3895,-877,3928],
[-2813,3412,-2812,3420,-2802,3422,-2787,3417,-2781,3411,-2768,3385,-2767,3370,-2756,3361,-2652,3154,-2651,3140,-2640,3130,-2595,3042,-2594,3036,-2599,3026,-2598,3016,-2591,3009,-2579,3006,-2575,3003,-2535,2924,-2534,2910,-2523,2900,-2514,2881,-2513,2876,-2518,2865,-2517,2856,-2510,2849,-2498,2846,-2494,2842,-2419,2694,-2418,2680,-2407,2670,-2399,2655,-2382,2612,-2380,2596,-2382,2586,-2388,2581,-2393,2581,-2397,2585],
[3830,2706,3826,2713,3828,2718,3895,2776,3908,2787,3921,2791,3929,2805,4002,2867,4103,2940,4248,3026,4414,3109,4465,3140,4543,3204,4549,3205,4560,3202,4572,3206,4588,3195,4587,3187,4565,3180,4493,3105,4141,2906,3903,2732,3864,2696,3857,2695],
[-27,3128,-32,3134,-33,3151,-28,3158,-9,3162,2,3155,13,3157,23,3154,84,3130,88,3126,92,3114,100,3109,110,3108,120,3114,125,3114,230,3072,241,3062,255,3062,470,2977,481,2967,495,2967,586,2931,590,2927,594,2916,602,2910,612,2909,621,2915,627,2915,694,2888,708,2872,710,2856,704,2845,696,2843],
[-208,567,-205,574,-200,575,536,328,540,325,541,320,536,313,528,309,513,308,389,346,361,355,351,365,336,364,184,415,180,419,176,429,168,435,158,436,148,429,143,429,117,437,106,447,91,446,13,471,9,475,5,486,-3,492,-12,492,-22,486,-28,486,-128,519,-139,529,-153,528,-188,539,-198,544,-203,550],
[2853,-4208,2852,-4200,2859,-4196,2933,-4225,3082,-4233,3092,-4228,3153,-4160,3158,-4157,3177,-3771,3179,-3767,3184,-3764,3197,-3772,3206,-3782,3213,-3801,3212,-3823,3206,-3836,3211,-3850,3206,-3976,3204,-3981,3194,-3988,3191,-3997,3193,-4006,3202,-4015,3204,-4020,3201,-4078,3192,-4091,3194,-4105,3180,-4154,3165,-4162,3164,-4180,3176,-4193,3175,-4223,3172,-4235,3159,-4255,3131,-4270,3117,-4272,3056,-4274,3030,-4271,3017,-4264,3006,-4267,2985,-4265,2969,-4262,2924,-4243,2859,-4215],
[3507,-2325,3499,-2313,3498,-2299,3502,-2203,3508,-2190,3503,-2176,3506,-2090,3508,-2085,3518,-2078,3521,-2069,3519,-2059,3509,-2051,3508,-2046,3512,-1945,3518,-1932,3513,-1921,3513,-1905,3528,-1688,3535,-1676,3531,-1661,3538,-1637,3546,-1629,3558,-1624,3564,-1626,3566,-1631,3532,-2338,3534,-2345,3556,-2376,3557,-2381,3554,-2386,3548,-2387,3538,-2381,3519,-2360,3507,-2340],
[4329,-3,4332,4,4337,5,4465,-22,4473,-25,4619,-53,4624,-57,4630,-55,4795,-89,4799,-92,4800,-97,4803,-93,4809,-92,5064,-141,5069,-146,5069,-166,5066,-169,5061,-170,4965,-150,4953,-142,4939,-145,4817,-121,4802,-103,4800,-98,4797,-102,4775,-113,4712,-100,4700,-92,4686,-95,4641,-86,4623,-66,4598,-77,4459,-49,4447,-41,4433,-44,4350,-27,4334,-16],
[2791,-4383,2787,-4377,2789,-4372,2804,-4369,2983,-4448,3023,-4457,3032,-4463,3047,-4458,3123,-4455,3153,-4464,3168,-4474,3182,-4494,3181,-4509,3188,-4521,3193,-4674,3191,-4679,3181,-4687,3179,-4696,3182,-4705,3191,-4712,3194,-4717,3196,-4771,3207,-4809,3205,-4816,3150,-4819,3145,-4817,3049,-4575,2942,-4452],
[-1833,-817,-1835,-809,-1831,-805,-1826,-805,-1609,-865,-1537,-880,-1483,-881,-1336,-862,-1215,-816,-1208,-818,-1206,-823,-1207,-832,-1211,-836,-1274,-862,-1344,-889,-1359,-888,-1370,-898,-1443,-922,-1484,-932,-1500,-933,-1533,-932,-1586,-917,-1597,-908,-1611,-910,-1632,-903,-1689,-882,-1826,-825],
[3193,-3670,3185,-3668,3182,-3663,3197,-3323,3203,-3222,3217,-3092,3219,-3049,3222,-3044,3228,-3042,3246,-3047,3251,-3051,3254,-3061,3253,-3067,3242,-3077,3239,-3086,3241,-3095,3250,-3103,3252,-3108,3250,-3169,3248,-3195,3242,-3208,3247,-3222,3245,-3244,3243,-3249,3233,-3256,3229,-3265,3232,-3274,3240,-3282,3239,-3287,3227,-3452,3223,-3465,3229,-3479,3224,-3603,3221,-3608,3212,-3615,3209,-3622,3210,-3632,3217,-3642,3216,-3647,3201,-3665],
[4454,1452,4459,1469,4464,1470,4634,1449,4646,1442,4660,1446,4757,1434,4761,1432,4767,1422,4776,1418,4786,1419,4795,1428,4800,1429,4864,1422,4890,1418,4902,1411,4916,1414,4935,1412,4940,1409,4946,1399,4954,1395,4964,1396,4975,1406,5009,1401,5065,1388,5070,1381,5070,1362,5067,1357,5061,1355,4688,1406,4535,1421,4455,1433,4448,1439],
[738,-3462,728,-3450,729,-3422,747,-3389,747,-3325,725,-3275,724,-3228,731,-3176,746,-3149,761,-3138,805,-3119,825,-3113,848,-3111,852,-3115,851,-3123,789,-3182,786,-3190,769,-3650,773,-3659,784,-3669,784,-3675,778,-3680,766,-3675,753,-3679,733,-3670,722,-3655,716,-3634,715,-3604,738,-3563,742,-3506,736,-3488,742,-3471],
[796,2803,792,2807,794,2814,805,2826,819,2831,824,2830,832,2819,840,2815,849,2816,860,2822,870,2818,904,2805,915,2794,929,2795,989,2770,993,2767,997,2755,1004,2749,1014,2748,1024,2754,1029,2754,1143,2708,1154,2697,1168,2697,1336,2629,1353,2617,1359,2606,1356,2588,1352,2583,1346,2583],
[1586,3403,1585,3421,1542,3494,1349,3755,1236,3874,1233,3879,1237,3886,1245,3885,1275,3858,1378,3748,1506,3603,1536,3562,1575,3496,1613,3393,1613,3387,1608,3384,1602,3385],
[4210,-184,4206,-181,4206,-173,4220,-162,4226,-161,4323,-182,4335,-190,4350,-187,4576,-233,4588,-241,4603,-238,4713,-259,4717,-262,4723,-273,4731,-277,4742,-276,4753,-268,4781,-273,4794,-280,4798,-289,4798,-299,4795,-303,4790,-304],
[474,-4804,467,-4819,454,-4820,428,-4814,425,-4806,552,-4283,548,-4267,551,-4262,556,-4261,579,-4277,584,-4284,586,-4297,595,-4308,595,-4330,590,-4351,563,-4406,559,-4410,546,-4412,540,-4420,538,-4429,543,-4444,522,-4494,517,-4515,508,-4527,510,-4541,459,-4767,459,-4772,463,-4779,485,-4784,488,-4788,485,-4795],
[1813,1085,1816,1089,1824,1092,1829,1099,1850,1176,1860,1198,1872,1207,1873,1219,1878,1227,1911,1258,1916,1259,1927,1255,1935,1256,1943,1263,1947,1277,1978,1289,2073,1299,2086,1294,2097,1301,2103,1301,2196,1261,2243,1204,2241,1198,2235,1196,1959,1241,1925,1209,1886,1156,1864,1116,1848,1079,1838,1019,1833,1013,1813,1015,1807,1021],
[3529,-1454,3535,-1441,3530,-1428,3532,-1383,3534,-1378,3544,-1371,3547,-1362,3545,-1353,3536,-1345,3534,-1340,3540,-1197,3547,-1184,3542,-1170,3549,-1023,3551,-1019,3561,-1011,3564,-1002,3561,-993,3551,-983,3551,-970,3559,-948,3571,-942,3578,-931,3586,-929,3590,-932,3592,-937,3565,-1508,3563,-1513,3557,-1515,3547,-1511,3537,-1511,3532,-1507,3527,-1486],
[1409,1249,1613,1645,1613,1654,1597,1700,1597,1705,1601,1709,1607,1709,1654,1686,1657,1682,1657,1677,1619,1590,1610,1580,1612,1565,1600,1519,1552,1439,1539,1430,1534,1422,1535,1411,1544,1400,1538,1363,1532,1349,1524,1341,1525,1327,1510,1286,1509,1278,1520,1231,1519,1225,1512,1222,1465,1231,1453,1240,1438,1237,1415,1243],
[3716,171,3724,200,3732,208,3731,222,3778,347,3788,358,3788,372,3820,456,3827,458,3873,442,3875,434,3788,209,3849,96,3964,73,3969,69,3968,61,3945,48,3811,73,3807,75,3801,86,3793,90,3784,90,3773,84,3764,87,3741,104,3736,115,3736,127,3727,134,3722,144],
[271,-1234,271,-1226,276,-1223,313,-1229,555,-1146,635,-1132,768,-1116,782,-1109,787,-1110,790,-1115,791,-1134,790,-1143,782,-1154,771,-1164,714,-1171,685,-1151,639,-1156,591,-1166,580,-1187,575,-1191,508,-1205,493,-1203,481,-1211,288,-1253,280,-1249],
[2077,-251,2058,-239,2009,-25,2008,-13,2013,18,2023,40,2031,50,2047,63,2068,73,2085,76,2202,85,2207,84,2215,75,2225,73,2233,76,2241,86,2246,88,2286,90,2293,87,2299,79,2296,64,2303,52,2303,34,2300,30,2142,12,2052,-79,2049,-90,2084,-245,2082,-250],
[-612,-763,-620,-762,-622,-757,-611,-733,-590,-723,-575,-723,-565,-712,-488,-676,-464,-681,-460,-684,-460,-679,-448,-657,-356,-614,-341,-613,-332,-603,-206,-543,-183,-536,-162,-538,-145,-546,-135,-557,-135,-567,-141,-572,-174,-563,-183,-564,-450,-688,-456,-688,-459,-685,-459,-690,-463,-694],
[889,-1153,885,-1148,875,-1118,875,-1113,879,-1109,905,-1114,955,-1102,1291,-1018,1303,-1009,1310,-1012,1317,-1028,1317,-1034,1314,-1037,1288,-1042,1273,-1040,1261,-1049,1213,-1063,1205,-1084,1200,-1087,1054,-1121,1040,-1119,1028,-1127,979,-1138,974,-1138,964,-1130,954,-1129,946,-1134,941,-1145,936,-1148],
[718,-4209,727,-3908,722,-3795,730,-3777,736,-3772,751,-3766,766,-3764,771,-3766,774,-3771,764,-3789,753,-4205,749,-4218,744,-4221,725,-4220],
[-874,-2888,-875,-2880,-866,-2877,-803,-2895,-634,-2914,-628,-2918,-622,-2915,-414,-2938,-409,-2940,-408,-2945,-414,-2952,-432,-2953,-616,-2935,-629,-2926,-643,-2932,-797,-2915,-868,-2894],
[-2989,-4749,-3001,-4745,-3001,-4738,-2951,-4652,-2943,-4649,-2944,-4641,-2840,-4458,-2797,-4349,-2793,-4345,-2787,-4345,-2781,-4357,-2779,-4381,-2784,-4405,-2790,-4416,-2795,-4424,-2805,-4431,-2807,-4445,-2870,-4553,-2882,-4561,-2884,-4575,-2923,-4644,-2939,-4651,-2938,-4667,-2984,-4746],
[2114,-491,2128,-472,2133,-473,2136,-478,2220,-874,2201,-914,2194,-920,2188,-919,2184,-913,2184,-853,2189,-839,2182,-826,2178,-793,2147,-646,2149,-631,2141,-619],
[-674,534,-678,542,-674,546,-664,551,-651,550,-588,528,-577,518,-562,519,-449,480,-445,477,-441,466,-433,460,-424,460,-413,466,-408,466,-344,444,-333,434,-318,435,-279,422,-267,402,-266,397,-270,392,-275,392,-542,480],
[-2168,2210,-2168,2217,-2162,2224,-2157,2226,-2136,2217,-2126,2205,-2092,2158,-2089,2143,-2077,2136,-2023,2061,-2020,2047,-2007,2039,-1912,1906,-1911,1900,-1919,1880,-1924,1878,-1929,1881],
[-2767,-655,-2776,-653,-2778,-648,-2775,-643,-2725,-603,-2699,-574,-2687,-568,-2667,-566,-2644,-576,-2634,-587,-2619,-587,-2482,-652,-2473,-663,-2458,-663,-2396,-693,-2392,-697,-2391,-705,-2394,-710,-2401,-711,-2604,-625,-2651,-624,-2729,-637],
[4249,1386,4168,1182,4162,1181,4150,1191,4145,1211,4145,1232,4155,1264,4170,1298,4174,1302,4185,1305,4192,1312,4193,1322,4188,1338,4201,1373,4211,1382,4211,1398,4225,1432,4238,1456,4242,1459,4254,1458,4262,1461,4268,1468,4271,1482,4298,1493,4369,1483,4373,1476,4373,1451,4370,1447,4357,1445],
[-2513,3180,-2511,3191,-2507,3198,-2499,3202,-2494,3200,-2388,2985,-2325,2866,-2325,2861,-2328,2856,-2333,2856,-2359,2871,-2402,2954,-2403,2959,-2398,2970,-2399,2980,-2406,2986,-2418,2989,-2422,2993,-2482,3115,-2483,3120,-2478,3131,-2479,3141,-2487,3148,-2500,3152],
[1996,-2162,1994,-2157,1994,-2030,1996,-2025,2001,-2023,2013,-2030,2015,-2035,2014,-2148,2007,-2162,2014,-2175,2012,-2406,2006,-2416,2001,-2417,1996,-2415,1994,-2410,1994,-2166],
[1926,-2993,1924,-2985,1932,-2981,1954,-2985,1968,-2991,1988,-3007,1997,-3018,2008,-3044,2005,-3058,2011,-3072,2012,-3240,2006,-3254,2012,-3266,2012,-3325,2010,-3330,1997,-3341,1990,-3339,1988,-3334,1985,-3052],
[3154,-2663,3161,-2657,3176,-2657,3188,-2646,3214,-2649,3237,-2663,3249,-2674,3259,-2690,3265,-2704,3265,-2711,3261,-2722,3267,-2732,3269,-2740,3261,-2900,3259,-2905,3249,-2911,3245,-2918,3246,-2926,3252,-2941,3244,-2949,3236,-2952,3225,-2953,3222,-2946,3230,-2733,3156,-2672],
[181,-384,183,-373,186,-370,294,-318,309,-318,319,-307,483,-229,498,-229,507,-236,507,-242,504,-246,216,-383,188,-394,182,-392],
[-258,386,-263,390,-261,398,-243,407,-238,407,-100,360,-89,351,-74,352,62,305,66,301,71,282,68,279,63,278],
[2008,-3512,2014,-3524,2015,-3628,2033,-3689,2031,-3694,2025,-3697,2019,-3692,1988,-3610,1988,-3360,1990,-3355,1994,-3352,1999,-3354,2011,-3363,2013,-3368,2013,-3498],
[-986,958,-985,977,-981,981,-973,979,-888,892,-853,869,-713,789,-708,782,-710,777,-727,771,-732,771,-813,814,-852,839,-860,851,-875,853,-905,873,-984,953],
[4006,841,4002,848,4008,858,4010,866,4004,879,4003,885,4085,1090,4109,1110,4121,1108,4132,1113,4144,1113,4168,1104,4172,1097,4170,1092,4133,1078,4126,1071,4034,836,4027,832],
[-144,-368,-153,-379,-278,-438,-283,-438,-296,-430,-296,-425,-292,-420,-149,-357,3,-285,8,-285,12,-288,12,-299,8,-303,-129,-368],
[-1942,2217,-1929,2219,-1918,2225,-1892,2221,-1887,2218,-1887,2212,-1900,2173,-1899,2162,-1776,1980,-1769,1968,-1773,1960,-1792,1961,-1796,1964,-1834,2019,-1837,2033,-1849,2041,-1873,2077,-1872,2104,-1897,2113,-1949,2189,-1953,2205],
[-2910,-1636,-2905,-1629,-2893,-1635,-2635,-1815,-2632,-1819,-2633,-1825,-2645,-1830,-2650,-1829,-2762,-1750,-2769,-1737,-2784,-1734,-2908,-1646],
[3215,-2514,3211,-2511,3211,-2503,3248,-2460,3251,-2453,3258,-2234,3260,-2229,3265,-2227,3285,-2235,3291,-2244,3283,-2397,3276,-2410,3281,-2421,3281,-2435,3273,-2464,3266,-2476,3252,-2491,3225,-2514],
[-198,-1451,-203,-1447,-202,-1439,-141,-1410,-131,-1389,-126,-1385,-98,-1375,-65,-1380,57,-1334,62,-1334,66,-1338,66,-1343,63,-1347,-17,-1391,-31,-1393,-40,-1405,-84,-1431,-90,-1432,-101,-1428,-110,-1431,-117,-1439,-119,-1453,-136,-1464,-142,-1465],
[-3144,3921,-3147,3926,-3145,3931,-3130,3936,-3118,3935,-3107,3926,-3096,3927,-3084,3921,-3057,3891,-3059,3877,-3054,3868,-3046,3863,-3032,3863,-3007,3836,-2966,3751,-2968,3737,-2960,3722,-2966,3709,-2971,3706,-2978,3710,-3046,3843],
[1984,-1898,1861,-1841,1859,-1836,1865,-1824,1867,-1812,1886,-1803,1900,-1800,1917,-1800,1950,-1808,1979,-1822,1996,-1843,2005,-1865,2004,-1880,2013,-1892,2016,-1937,2015,-1991,2013,-1996,2001,-2003,1995,-1998,1994,-1959,1987,-1932,1987,-1906],
[-538,672,-543,691,-540,695,-533,697,-465,666,-286,604,-281,600,-282,594,-288,586,-298,581,-329,586,-392,611,-403,621,-417,620,-534,668],
[3988,40,3971,59,3970,64,3973,69,3978,70,4236,23,4241,20,4242,14,4227,2,4219,1,4209,5,4196,2,4162,9,4154,22,4145,26,4136,25,4127,17,4122,16],
[-1003,-754,-1008,-754,-1015,-748,-1015,-742,-1011,-738,-888,-691,-882,-691,-878,-687,-768,-639,-760,-640,-755,-650,-755,-656,-759,-660,-863,-702,-879,-699,-889,-711],
[-3204,-1429,-3198,-1423,-3192,-1424,-2980,-1572,-2977,-1576,-2978,-1582,-2982,-1585,-2993,-1584,-3201,-1436],
[1391,-988,1392,-981,1396,-979,1610,-936,1615,-937,1618,-942,1624,-971,1623,-976,1618,-979,1592,-985,1561,-969,1472,-985,1465,-989,1455,-1011,1416,-1019,1409,-1017,1399,-1005],
[2187,-2996,2191,-2988,2187,-2977,2188,-2969,2206,-2938,2230,-2920,2248,-2913,2257,-2916,2260,-2921,2258,-2926,2199,-3008,2199,-3146,2196,-3152,2191,-3153,2185,-3151,2183,-3146,2183,-3018],
[-2471,-1955,-2467,-1939,-2459,-1939,-2331,-2028,-2274,-2027,-2261,-2022,-2256,-2025,-2255,-2033,-2270,-2056,-2278,-2064,-2295,-2068,-2316,-2066,-2326,-2061,-2468,-1959],
[2184,-2450,2190,-2440,2196,-2440,2201,-2446,2201,-2690,2199,-2695,2194,-2697,2188,-2695,2185,-2689],
[2186,-1913,2183,-1907,2183,-1676,2189,-1665,2195,-1663,2200,-1665,2202,-1670,2201,-1911,2199,-1915,2194,-1918],
[2186,-2186,2194,-2182,2198,-2184,2200,-2189,2201,-2426,2199,-2431,2194,-2433,2189,-2432,2183,-2423,2183,-2192],
[3597,-3582,3604,-3578,3610,-3583,3675,-3805,3674,-3811,3670,-3814,3664,-3814,3661,-3809,3596,-3587],
[2199,-3992,2213,-3995,2365,-4156,2367,-4161,2365,-4166,2360,-4168,2355,-4166,2199,-4007,2195,-3997],
[-1111,840,-1113,848,-1104,855,-1088,856,-1074,851,-1071,845,-1071,832,-1065,824,-1057,821,-1045,824,-1040,822,-934,736,-931,731,-932,714,-937,711,-943,713],
[2019,3772,2034,3778,2038,3775,2103,3605,2116,3593,2116,3588,2111,3583,2098,3581,2090,3585,2059,3635,2027,3707,2015,3751,2014,3763],
[-2909,3959,-2910,3965,-2903,3970,-2860,3970,-2853,3966,-2853,3960,-2866,3943,-2869,3935,-2804,3803,-2804,3798,-2807,3794,-2821,3794,-2824,3798,-2871,3885,-2872,3899,-2884,3908],
[4869,-316,4863,-311,4865,-304,4877,-295,4890,-293,4943,-303,4955,-312,4969,-309,5064,-328,5069,-332,5070,-348,5066,-354,5061,-355],
[2417,-3955,2420,-3948,2428,-3948,2581,-4067,2583,-4072,2582,-4077,2578,-4080,2572,-4079,2512,-4039,2504,-4028,2491,-4025,2421,-3965],
[1241,-555,1233,-556,1228,-549,1240,-533,1366,-409,1371,-407,1376,-409,1378,-414,1376,-419],
[-2929,3627,-2910,3636,-2900,3627,-2850,3526,-2849,3520,-2854,3510,-2853,3502,-2848,3494,-2836,3488,-2834,3484,-2838,3470,-2845,3464,-2850,3464,-2854,3467,-2929,3620],
[-1605,-2096,-1610,-2096,-1614,-2092,-1615,-2087,-1611,-2083,-1452,-2006,-1442,-2005,-1438,-2008,-1437,-2014,-1441,-2018],
[-1111,1098,-1115,1113,-1108,1117,-1095,1117,-1072,1108,-1069,1103,-1069,1084,-1066,1075,-988,994,-986,989,-988,984,-1009,982,-1015,984,-1040,1010,-1045,1024,-1059,1029,-1110,1082,-1112,1087],
[2690,58,2691,69,2695,72,2709,67,2716,69,2729,81,2736,82,2760,79,2773,72,2787,76,2866,66,2871,64,2873,58,2871,52,2866,50,2785,50,2696,54],
[-1480,2998,-1484,2995,-1490,2997,-1492,3002,-1491,3007,-1386,3130,-1374,3141,-1366,3139,-1364,3134,-1366,3129],
[2202,-3509,2209,-3504,2214,-3506,2216,-3510,2220,-3566,2251,-3677,2250,-3683,2246,-3686,2240,-3685,2237,-3681,2208,-3581,2200,-3515],
[-774,-839,-780,-840,-785,-833,-778,-813,-774,-810,-651,-752,-628,-757,-624,-761,-624,-766,-628,-771],
[-1317,3600,-1322,3606,-1317,3614,-1303,3613,-1292,3619,-1286,3619,-1251,3602,-1238,3590,-1229,3577,-1222,3553,-1227,3540,-1223,3530,-1224,3518,-1230,3501,-1242,3482,-1248,3481,-1252,3484,-1289,3587,-1297,3594],
[-2650,3434,-2651,3439,-2643,3457,-2638,3459,-2633,3458,-2560,3312,-2560,3307,-2564,3303,-2569,3302,-2592,3313],
[-2287,-4688,-2286,-4680,-2279,-4677,-2223,-4715,-2147,-4778,-2144,-4783,-2146,-4789,-2154,-4792,-2159,-4791,-2283,-4696],
[-472,-513,-480,-534,-603,-593,-626,-587,-630,-584,-631,-578,-627,-574,-479,-507,-474,-508],
[-1672,1785,-1667,1803,-1662,1805,-1655,1802,-1566,1674,-1565,1668,-1568,1664,-1589,1664,-1593,1667,-1670,1779],
[-2217,2326,-2222,2320,-2230,2322,-2320,2446,-2322,2451,-2318,2456,-2301,2462,-2288,2454,-2283,2444,-2231,2375,-2218,2357,-2215,2342],
[-1568,1632,-1565,1655,-1560,1657,-1555,1656,-1463,1527,-1462,1522,-1465,1517,-1469,1515,-1485,1517,-1489,1520],
[2068,-276,2082,-261,2087,-262,2090,-267,2123,-418,2123,-423,2119,-426,2100,-419,2097,-415,2093,-393,2095,-378,2086,-367,2067,-282],
[-1466,1489,-1461,1507,-1456,1509,-1449,1506,-1360,1379,-1359,1374,-1361,1369,-1366,1368,-1382,1369,-1386,1372,-1464,1484],
[-697,755,-700,775,-696,778,-690,777,-591,723,-554,706,-550,702,-550,697,-554,693,-568,687,-573,688,-627,715,-637,726,-651,727,-694,750],
[-1769,1945,-1764,1952,-1756,1950,-1668,1821,-1667,1816,-1669,1811,-1690,1812,-1695,1815,-1771,1928,-1773,1933],
[-2728,3596,-2729,3602,-2722,3615,-2717,3618,-2712,3616,-2642,3475,-2641,3470,-2644,3466,-2650,3465,-2665,3470,-2669,3473],
[2006,-2678,2011,-2691,2011,-2714,1998,-2726,1992,-2727,1987,-2720,1986,-2623,1986,-2566,1992,-2559,1997,-2560,2009,-2570,2011,-2575,2011,-2664],
[-2016,2389,-2006,2400,-2004,2415,-1984,2438,-1964,2459,-1957,2459,-1954,2454,-1926,2332,-1927,2326,-1932,2323,-1947,2326,-1984,2336,-1998,2343,-2008,2350,-2015,2361,-2018,2375],
[-1239,1226,-1235,1234,-1227,1232,-1118,1124,-1116,1118,-1119,1113,-1136,1110,-1141,1112,-1238,1208,-1240,1213],
[-723,-2313,-727,-2307,-726,-2302,-716,-2295,-639,-2175,-634,-2172,-629,-2173,-626,-2177,-626,-2183,-701,-2307,-711,-2315],
[87,270,83,274,83,281,98,291,103,291,144,277,155,267,170,268,232,247,236,243,240,228,236,224,231,223],
[-920,695,-923,700,-918,707,-905,710,-900,709,-858,676,-851,663,-836,660,-790,627,-787,622,-787,607,-792,603,-797,604,-842,633],
[-1362,1339,-1356,1361,-1351,1362,-1346,1359,-1327,1332,-1245,1250,-1243,1245,-1246,1240,-1264,1237,-1269,1239,-1347,1316],
[1737,-1937,1738,-1929,1834,-1835,1839,-1833,1857,-1837,1859,-1842,1857,-1847,1749,-1953,1744,-1955,1739,-1953],
[-313,-450,-317,-457,-440,-515,-446,-516,-463,-506,-463,-501,-459,-497,-321,-434,-316,-434,-312,-438],
[2187,-1154,2195,-1148,2200,-1150,2202,-1155,2202,-1309,2199,-1315,2193,-1316,2186,-1313,2184,-1308,2184,-1160],
[1944,272,1942,279,1949,284,1977,268,2007,261,2097,269,2102,268,2105,260,2097,253,2037,246,2002,245,1970,253],
[-2806,3759,-2806,3764,-2800,3774,-2795,3776,-2790,3774,-2723,3639,-2722,3633,-2727,3629,-2743,3632,-2747,3636,-2756,3654,-2756,3668,-2767,3678],
[-2617,-1842,-2614,-1835,-2606,-1836,-2488,-1919,-2485,-1924,-2486,-1929,-2498,-1935,-2504,-1934,-2552,-1899,-2559,-1887,-2574,-1884,-2615,-1855,-2618,-1850],
[89,-256,80,-270,48,-285,43,-285,34,-278,35,-272,38,-269,79,-250,87,-251,91,-244,166,-209,171,-208,176,-212,175,-224,172,-228,105,-259],
[1472,-2203,1475,-2178,1503,-2153,1517,-2148,1523,-2136,1554,-2115,1563,-2114,1582,-2130,1588,-2151,1587,-2165,1583,-2169,1577,-2169,1545,-2157,1537,-2157,1483,-2206,1478,-2208],
[3900,2009,3896,2011,3894,2016,3899,2023,3949,2020,4044,1992,4048,1988,4049,1983,4045,1977,4039,1976,3961,2002],
[-47,-503,-54,-486,-50,-482,57,-430,70,-432,81,-429,87,-433,88,-440,84,-444,-31,-497,-39,-505],
[-2230,-770,-2223,-769,-2094,-826,-2090,-830,-2090,-836,-2094,-840,-2100,-839,-2231,-783,-2235,-776],
[-2414,-4592,-2408,-4585,-2403,-4586,-2291,-4668,-2288,-4673,-2289,-4678,-2293,-4681,-2305,-4680,-2411,-4600],
[1413,1083,1409,1086,1407,1091,1415,1150,1418,1155,1423,1157,1498,1148,1505,1145,1507,1139,1497,1076,1494,1072,1488,1070],
[2195,-1662,2183,-1649,2184,-1521,2190,-1511,2195,-1510,2200,-1512,2202,-1517,2202,-1655,2200,-1660],
[681,-4465,678,-4458,709,-4326,714,-4320,719,-4319,724,-4322,724,-4328,693,-4462,687,-4467],
[2121,260,2119,267,2125,272,2208,281,2215,278,2221,283,2248,286,2259,284,2263,278,2258,268,2253,265,2227,265,2215,272,2203,262,2128,256],
[2655,-4324,2651,-4317,2653,-4312,2668,-4309,2779,-4358,2787,-4368,2787,-4374,2783,-4378,2777,-4377],
[1373,813,1375,818,1381,819,1443,812,1448,809,1452,797,1445,753,1440,742,1431,731,1410,724,1369,731,1365,734,1363,739],
[1945,-2859,1937,-2855,1939,-2847,1986,-2795,1987,-2746,1989,-2741,1996,-2739,2009,-2750,2011,-2755,2010,-2789,2002,-2817,1989,-2836,1973,-2851,1956,-2861],
[1945,3960,1945,3965,1949,3969,1961,3969,1965,3965,2010,3848,2011,3844,2007,3839,1995,3840,1983,3857],
[-2652,-442,-2655,-426,-2648,-422,-2620,-433,-2583,-484,-2554,-500,-2553,-508,-2557,-512,-2563,-512,-2640,-473,-2657,-456],
[1662,-2039,1650,-2061,1645,-2061,1638,-2053,1638,-2035,1643,-2025,1707,-1960,1712,-1958,1730,-1960,1733,-1964,1731,-1971],
[-2364,-711,-2356,-710,-2247,-759,-2242,-765,-2242,-770,-2246,-775,-2252,-775,-2365,-726,-2369,-719],
[2195,-3361,2203,-3362,2205,-3367,2214,-3490,2212,-3495,2207,-3498,2201,-3495,2197,-3488,2190,-3369],
[-1650,-1108,-1654,-1121,-1682,-1152,-1687,-1154,-1693,-1152,-1693,-1143,-1647,-1066,-1646,-1056,-1649,-1044,-1647,-1039,-1642,-1037,-1637,-1039,-1633,-1045,-1628,-1061,-1627,-1077,-1637,-1100],
[2620,-4106,2622,-4098,2630,-4096,2738,-4143,2742,-4147,2741,-4153,2734,-4158,2728,-4158,2626,-4114],
[2008,-2427,2012,-2433,2011,-2531,2009,-2536,1993,-2546,1989,-2544,1987,-2539,1987,-2485,1994,-2470,1994,-2429,1996,-2424,2001,-2422],
[-918,-2780,-927,-2769,-925,-2764,-855,-2684,-851,-2681,-846,-2682,-843,-2687,-844,-2692,-859,-2716,-878,-2741,-912,-2779],
[2129,-3882,2137,-3885,2196,-3975,2197,-3980,2194,-3985,2189,-3987,2184,-3984,2123,-3894,2123,-3885],
[4644,3289,4630,3303,4630,3308,4635,3315,4640,3316,4713,3240,4714,3235,4712,3230,4699,3228,4645,3267,4642,3271],
[4568,1951,4566,1939,4576,1910,4581,1904,4590,1903,4609,1908,4644,1920,4650,1925,4651,1934,4640,1966,4635,1972,4626,1973,4592,1962,4583,1956],
[2186,-1928,2194,-1923,2199,-1925,2201,-1930,2201,-2029,2195,-2036,2185,-2033,2183,-2028,2183,-1934],
[2189,-2174,2183,-2165,2183,-2071,2185,-2066,2194,-2062,2199,-2065,2201,-2070,2200,-2168,2195,-2175],
[3952,-2440,3952,-2424,3957,-2417,4022,-2391,4027,-2391,4031,-2395,4031,-2400,4027,-2404,3974,-2427,3967,-2455,3962,-2456,3957,-2454],
[3780,1993,3749,2008,3749,2013,3755,2018,3794,2014,3804,2015,3838,2005,3843,1998,3841,1992,3821,1976,3816,1978,3811,1991,3804,1998,3794,1999],
[608,-4767,607,-4762,627,-4676,630,-4671,636,-4670,641,-4673,641,-4679,621,-4766,615,-4771],
[640,-4641,637,-4633,658,-4547,661,-4543,666,-4542,671,-4545,672,-4551,652,-4637,645,-4643],
[2268,-3751,2274,-3744,2282,-3748,2322,-3826,2322,-3832,2318,-3836,2312,-3835,2305,-3828,2268,-3757],
[2070,-3771,2075,-3775,2113,-3849,2114,-3854,2108,-3861,2103,-3861,2099,-3858,2061,-3781,2062,-3773],
[2187,-1500,2184,-1494,2184,-1418,2190,-1408,2195,-1407,2200,-1409,2202,-1414,2202,-1498,2200,-1503,2195,-1505],
[2764,-4166,2766,-4159,2774,-4158,2846,-4190,2850,-4194,2850,-4200,2846,-4203,2834,-4205,2768,-4176],
[-2853,-1820,-2856,-1815,-2855,-1810,-2849,-1806,-2844,-1808,-2780,-1854,-2777,-1859,-2779,-1864,-2783,-1867,-2789,-1866],
[3225,2233,3212,2240,3212,2246,3244,2310,3251,2314,3259,2311,3263,2306,3263,2301,3232,2237],
[2574,-4349,2580,-4326,2604,-4310,2637,-4303,2647,-4304,2652,-4310,2649,-4318,2636,-4321,2584,-4352,2579,-4353],
[2387,-4199,2388,-4191,2396,-4189,2411,-4205,2427,-4241,2433,-4264,2429,-4271,2423,-4272,2419,-4268],
[2338,-3862,2345,-3858,2350,-3860,2398,-3919,2400,-3924,2398,-3929,2390,-3930,2379,-3919,2339,-3870],
[-2131,2549,-2136,2562,-2129,2566,-2055,2564,-2050,2562,-2048,2556,-2052,2551,-2064,2546,-2090,2543,-2122,2546],
[3391,2180,3395,2184,3400,2184,3458,2160,3462,2155,3462,2149,3453,2137,3448,2136,3424,2145,3415,2156,3402,2155,3390,2160,3386,2166],
[4736,3208,4732,3214,4734,3219,4792,3255,4797,3256,4802,3253,4802,3246,4786,3212,4780,3211,4764,3214,4747,3203],
[-2435,-2099,-2428,-2100,-2371,-2139,-2368,-2147,-2370,-2152,-2376,-2155,-2381,-2155,-2439,-2112,-2442,-2104]
];
