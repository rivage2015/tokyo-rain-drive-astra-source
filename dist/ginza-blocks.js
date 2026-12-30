import {slicedPaint} from './facade-jobs.js';
// The four landmark corners are separate models. Dress every remaining lot
// around the opening with its own footprint, roof and street-facing bays.
import {ShapeUtils,Vector2} from './three.js'
const {min,max,round,hypot,abs}=Math
const sheet='yonchome', W=1536,H=1024
const finishes=[0xc9b5a0,0x807477,0x53647a,0xacb9c9,0xaf966b,0x948580,0x6a7886,0xe0d5ba]
const leds=[0xffdea3,0xffedcd,0xc4e4fe,0xd8f6ff,0xffb679,0xffda94,0xaee5ff,0xffeabd]
function* paint(g){
 let seed=15811
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function shade(x,y,w,h,...cols){
  const v=g.createLinearGradient(0,y,0,y+h)
  cols.forEach((c,i)=>v.addColorStop(i/(cols.length-1),c));fill(x,y,w,h,v)
 }
 const names=['菓 子','CAFE','銀 座','時計','SALON','画 廊','BAR','宝 飾']
 for(let i=0;i<8;i++){
  g.save();g.translate(i%4*384,(i>>2)*512)
  const stone=['#918177','#4a3d40','#35425c','#777b81','#635451','#6b6361','#434c64','#ac9e8c'][i]
  const cool=(i===2||i===3||i===6)
  const trim=cool?'#d2ebff':'#ffdfaa'
  const n=[4,5,7,6,3,4,6,5][i],pitch=384/n
  fill(0,0,384,512,stone)
  for(let j=0;j<8;j++){
   if(j%3===0)yield;
   const y=j*42,lit=rand()<.43
   shade(0,y,384,42,'#1b1c2c',stone,stone,'#151522')
   for(let k=0;k<n;k++){
    const x=k*pitch+(i%2?4:1),w=pitch-(i%2?8:2),d=i%3?34:27
    const on=lit?rand()<.86:rand()<.12
    shade(x,y+3,w,d,...(on?['#665144',trim,cool?'#90a8bd':'#cd9360','#433332']:['#111420','#242539','#384560','#141626']))
    if(on){
     fill(x+2,y+6,w-4,2,'#fff8d2')
     for(let q=0;q<4;q++)fill(x+rand()*(w-9),y+d*(.57+rand()*.26),8,6,'#17162a9a')
     if(rand()<.51)for(let a=0;a<rand()*7;a++)fill(x,y+5+a*3,w,1.8,'#7463579e')
    }else fill(x+3,y+3,w*.42,d,'#8bb6ed14')
    fill(x+w*.5,y+3,1.6,d,'#151b2b');fill(x,y,1.5,42,'#ffedc94f')
   }
   fill(0,y+39,384,1.2,'#f6e4d173')
  }
  shade(0,336,384,139,'#191720','#674b44',cool?'#777e94':'#e7b775','#684b43','#161824')
  for(let j=0;j<6;j++){
   const x=j*64
   fill(x,340,2.6,133,'#251f26');fill(x+4,344,1,119,trim)
   fill(x+25,345,13,3,'#fff3ca')
   for(let k=0;k<3;k++){
    const X=x+7+16*k,Y=400+rand()*29
    shade(X,Y,13,454-Y,'#f7eac6','#997555','#3a2d33')
    fill(X+3,Y-11,7,11,rand()<.5?'#202335':trim)
   }
   fill(x+5,453,54,1.5,trim);fill(x+15,351,14,102,'#d4f3ff1b')
  }
  fill(0,475,384,37,'#171623')
  g.fillStyle=trim;g.font='600 23px serif';g.textAlign='center';g.fillText(names[i],192,502)
  g.restore()
 }
}
export function crossingBlocks(quad,texture,ground,net){
 texture(sheet,W,H,slicedPaint(paint))
 return (id,p,y,top)=>{
  if(!p.some(([x,z])=>hypot(x-6020,z+1290)<=115))return false
  const type=(id^(id>>>7))&7,trim=finishes[type],lit=leds[type]
  const warm=type%3,high=top-y,base=y+min(4.8,high*.32)
  const pts=p.map(([x,z])=>new Vector2(x,z))
  const orient=ShapeUtils.isClockWise(pts)?1:-1
  const uv=(l,t,r,b)=>[[l,b],[r,b],[r,t],[l,t]].map(([a,v])=>[(type%4*384+a)/W,((type>>2)*512+v)/H])
  const roof=i=>[p[i][0],top,p[i][1]]
  for(const [a,b,c] of ShapeUtils.triangulateShape(pts,[]))quad(roof(a),roof(b),roof(c),roof(c),0x34303c)
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],w=hypot(X-x,Z-z)
   if(w<.08)continue
   const dx=(X-x)/w,dz=(Z-z)/w,nx=-dz*orient,nz=dx*orient
   const pt=(u,h,r=0)=>[x+u*dx+r*nx,h,z+u*dz+r*nz]
   const face=(a,b,l,h,d,r,c,t)=>quad(pt(a,l,d),pt(b,l,d),pt(b,h,r),pt(a,h,r),c,t?sheet:null,t)
   const back=(u,a,b,d,r,c)=>quad(pt(u,a,d),pt(u,b,d),pt(u,b,r),pt(u,a,r),c)
   const mx=(x+X)/2,mz=(z+Z)/2,road=net.nearest(mx,mz,32)
   const front=w>3.7&&((road&&(road.x-mx)*nx+(road.z-mz)*nz>road.d*.48)||
     (6020-mx)*nx+(-1290-mz)*nz>hypot(6020-mx,1290+mz)*.64)
   const floor=min(ground(x,z),ground(X,Z),y)-.55
   const n=max(1,round(w/12.2)),rows=min(8,max(1,round((top-base)/3.75)))
   const color=front?0xffffff:0x9ba4bc
   for(let j=0;j<n;j++){
    const a=w*j/n,b=w*(j+1)/n
    face(a,b,base,top,0,0,color,uv(1,336-42*rows+1,383,335))
    face(a,b,floor,base,front?-.72:0,front?-.72:0,color,uv(1,337,383,474))
   }
   face(0,w,top-.47,top,.12,.12,trim)
   face(0,w,top,top,.12,-.09,0x8f8a87)
   if(!front)continue
   // A deep soffit, a slender lip of light and cut stone or folded metal piers.
   face(0,w,base-.31,base-.31,-.73,.52,0x49353a)
   face(0,w,base-.31,base-.23,.52,.52,lit)
   face(0,w,base-.23,base+.22,.52,.52,trim)
   face(0,w,base+.22,base+.22,.52,0,0x414252)
   face(0,w,y+.08,y+.08,-.74,.21,0x898183)
   face(0,w,floor,y+.08,.21,.21,0x302b39)
   const count=max(1,round(w/(type%2?3.8:5.2)))
   for(let j=0;j<=count;j++){
    const a=(w-.24)*j/count,b=a+.24
    for(const u of [a,b])back(u,floor,base-.31,-.72,.18,0x46404a)
    face(a,b,floor,base-.31,.18,.18,trim)
    if(j%2===0||j===count){
     face(a,b,base+.22,top-.47,.23,.23,trim)
     back(a,base+.22,top-.47,0,.23,0x272433)
     back(b,base+.22,top-.47,0,.23,0x59515a)
    }
   }
   if(!warm||id%5===0)for(let k=1;k<rows;k++){
    const Y=base+(top-base)*k/rows
    face(0,w,Y-.12,Y+.07,.31,.31,trim)
    face(0,w,Y-.12,Y-.12,0,.31,0x292939)
   }
   const span=min(7.4,w-.38),start=(w-span)*.5
   face(start,start+span,base-.18,base+.49,.535,.535,0xffffff,uv(1,476,383,511))
   if(id%3===1&&w>5.8){
    for(const t of [.14,.34])back(t,base+1,base+5.5,.05,.83,0x312d3a)
    face(.14,.34,base+1,base+5.5,.83,.83,lit)
   }
   if(w>7.8){
    // Rooftop mechanical screen, set back from the parapet.
    const a=w*.25,b=w*.75,r=1.26+id%4*.44
    face(a,b,top,top+r,-1.65,-1.65,0x323344)
    face(a,b,top,top+r,-3.55,-3.55,0x242838)
    for(const u of [a,b])back(u,top,top+r,-1.65,-3.55,0x252435)
    face(a,b,top+r,top+r,-1.65,-3.55,0x716c72)
    face(0,w,top-.58,top-.47,.14,.14,lit)
   }
  }
  return true
 }
}
