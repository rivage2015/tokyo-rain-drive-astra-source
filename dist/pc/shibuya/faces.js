// Four small, original face charts for the sidewalk cast. In local head
// coordinates one chart pixel represents one millimetre. The chart stops
// at the temples; hair, ears, glasses and profile still use model geometry.
import * as T from './three.js';

export function complexion(base,style){
  if(typeof document==='undefined')return base;
  const mat=base.clone(),canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,0,256,256);
  c.translate(128,232);c.scale(1,-1);
  function shape(path,fill){
    c.fillStyle=fill;c.fill(new Path2D(path));
  }
  function shade(x,y,w,h,col,opacity=1){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col+'00');
    c.fillStyle=g;c.globalAlpha=opacity;c.fillRect(-1,-1,2,2);c.restore();
  }
  const warm=style===1||style===3;
  shade(0,19,79,23,'#6f4150',.44);
  shade(0,155,85,25,'#573941',.5);
  shade(0,32,24,8,'#ffe9d8',.43);
  shade(0,89,8,15,'#fff3d9',.48);
  shade(0,41,22,6,'#9f5e59',.56);
  shade(0,56,30,10,'#fb9b9b',.53);
  shade(0,72,17,9,'#a26b5e',.57);
  if(style===0){
    shade(0,40,58,32,'#8d908e',.36);
    // Fine beard shadow below the jaw and along each cheek. The mip chain
    // blends the flecks into a softer tint at walking distance.
    let state=173;
    const next=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    c.fillStyle='#4338454a';
    for(let i=0;i<890;i++){
      const x=136*next()-68,y=12+61*next();
      if(y<43+.4*Math.abs(x)&&(y<43||Math.abs(x)>27))
        c.fillRect(x,y,.52,.88+next()*.6);
    }
  }
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    shade(72,83,23,69,'#8c5447',.36);
    shade(39,83,32,22,'#ff8e92',warm ? .32 : .18);
    shade(30,111,31,18,'#ac6e69',.7);
    shade(35,102,20,4,'#b07578',.38);
    shade(48,95,15,6,'#ffeace',.42);
    shade(60,58,12,27,'#9b574d',.2);
    shade(19,62,5,8,'#bc7b69',.28);
    shade(11,92,9,18,'#aa6954',.46);
    shade(9,77,5.5,3,'#743e39',.83);
    shade(5,65,4,6,'#bd7d65',.35);
    // Brows taper at the temples; eyes use separate lids, iris and glint.
    c.save();c.translate(32,111+(warm?1:-1));
    c.rotate([.025,.08,-.025,.115][style]);c.scale(warm?1.03:.99,warm?1.11:.91);
    shape('M-15 14 Q-2 22 20 11 Q6 22 -14 19Z',warm?'#694138':'#382627');
    shade(0,4,18,7,'#9d6662',.6);
    shape('M-14 3 Q-1 12 16 6 Q-1 14 -14 3','#905657');
    shape('M-14 -1 Q-2 9 14 1 Q6 -7 -14 -1','#f4eae6');
    c.fillStyle='#432927';c.beginPath();c.ellipse(-1,.4,5.3,5.4,0,0,7);c.fill();
    c.fillStyle='#191728';c.beginPath();c.arc(-1,.9,3.35,0,7);c.fill();
    c.fillStyle='#ffffff';c.beginPath();c.arc(-1-side*1.7,2.1,1.28,0,7);c.fill();
    shape('M-15 -1 Q-5 10 17 3 L14 0 Q0 6 -15 -1','#3c262a');
    shape('M-12 -2 Q1 -7 14 0 Q3 -9 -12 -2','#98605b');
    c.restore();
    shape('M0 50 Q12 49 21 56 L6 60 L0 58Z',warm?'#e77581':'#cf8782');
    shape('M0 54 Q11 53 21 56 Q8 55 0 57Z','#703c42');
    shade(6,52,8,1.5,'#ffe3d5',.62);
    c.restore();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  mat.map=map;mat.shininess=13;mat.specular.setHex(0x211a24);
  return mat;
}
export function faceUV(geometry,start,end){
  const p=geometry.attributes.position,uv=new Float32Array(p.count*2);
  uv.fill(.013);
  for(let i=start;i<end;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    uv[i*2]=.5+(z<-.02?x*1000:x<0?-88:88)/256;
    uv[2*i+1]=(24+y*1000)/256;
  }
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  return geometry;
}
