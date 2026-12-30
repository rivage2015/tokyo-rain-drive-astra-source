import {levelAt,lowEdge} from './moat-level.js?v=120'
// Shared by both renderers. Paint once per atlas, never during steering.
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const {cos,sin,PI,sqrt,min,max,floor}=Math
export function gaien(x,z){
 return z< -1820 && z> -2730 && x>4970 && x<5650-(z+2400)*.274 && (x>5150||z< -2030)
}
// Each group shares a fork. The spaces between sprays are part of the
// silhouette, still visible after filtering the atlas down to a few pixels.
// Coordinates are in the original 208 x 192 drawing space.
const streetCrowns=[
 // A tapered, upright crown with a few low branches that hang over
 // the pavement. Expose a little more sky between the upper sprays.
 [
  [77,96, [63,106,17,12],[51,84,15,11],[63,61,13,11],[78,77,14,13]],
  [138,98, [151,98,17,12],[129,111,15,10],[135,86,15,10],[158,77,13,12]],
  [88,62, [96,82,12,11],[95,57,14,13],[73,43,13,12],[84,29,11,13]],
  [124,61, [119,63,13,12],[143,53,14,11],[131,39,13,11]],
  [106,43, [117,29,12,13],[104,18,12,10],[104,43,13,10]],
  [104,105, [115,87,14,11],[97,105,13,11]]
 ],
 // Zelkova-like fan, with low, outstretched branches.
 [
  [57,98, [29,88,18,13],[48,98,18,12],[62,83,14,11],[26,69,16,13]],
  [66,75, [49,57,21,15],[70,42,19,16],[73,58,12,12],[58,65,14,13]],
  [103,69, [102,30,19,14],[94,45,15,11],[122,48,15,13],[126,29,13,12]],
  [139,78, [152,42,17,14],[139,60,18,12],[169,60,19,13]],
  [155,98, [183,81,14,12],[160,91,17,15],[136,89,14,12]],
  [93,99, [105,69,16,12],[87,89,14,10],[82,102,17,12],[119,102,12,9]]
 ],
 // Clipped, rounded crown.
 [
  [75,98, [55,95,17,15],[44,76,15,14],[65,71,14,12],[79,107,16,14]],
  [74,65, [52,53,15,14],[73,36,17,15],[83,54,16,12]],
  [107,58, [104,26,18,14],[127,34,17,15],[112,45,17,13]],
  [140,72, [149,48,15,14],[135,62,17,14],[164,69,15,14]],
  [131,104, [156,92,17,16],[131,109,17,14],[139,87,15,15]],
  [105,103, [100,65,16,12],[82,82,11,10],[123,89,13,13],[102,113,17,13]]
 ],
 // An open, asymmetric crown with a longer right-hand leader.
 [
  [67,117, [40,117,18,12],[61,123,17,11],[54,100,18,13]],
  [72,85, [39,76,14,11],[56,65,17,13],[76,82,18,16],[88,59,13,12]],
  [114,63, [102,40,16,14],[120,25,15,14],[145,23,16,12],[134,47,18,13]],
  [139,78, [163,45,15,13],[174,61,17,11],[150,68,17,12],[121,73,16,13]],
  [144,106, [169,92,18,14],[146,102,19,12],[119,112,15,11]],
  [100,102, [99,91,16,11],[92,111,15,12]]
 ]
]
// Ginza 5-chome. Move existing trees into gaps between the paired lamps
// and flags. Distances follow each one-way edge from its own start.
export function ginzaKatsura(id,side,t,software=false){
 if(side!==-1)return
 if(id===5997){
   // The software fallback uses a different two-tree grid here. Keep the
   // first tree clear of the camera and the other beyond the 72 m lamp.
   if(software)return t<66?t:78
   if(t>=30&&t<38)return 33
   if(t>=44&&t<59)return 51
   if(t>=66&&t<76)return 67.5
 }
 if(id===4014){
   if(t>=38&&t<50)return 43.5
   if(t>=69&&t<75)return 71
 }
}
// Keep the same family along a named road, independent of tile boundaries.
export function streetTreeKind(name){
 if(!name)return
 let key=0
 for(let j=0;j<name.length;j++)key=(Math.imul(key,31)+name.charCodeAt(j))|0
 return Math.imul(key,0x7feb352d)>>>30
}
// The trunk pinches in toward the first forks. Split off the boughs at
// different heights, leaving some sky visible between the leaders.
function streetSprays(g,i,limb,crowns){
 const x=[102,104,105,99][i],y=[133,135,129,136][i]
 const lean=[-3,3,-2,2][i]
 function taper(ax,ay,bx,by,cx,cy,r,R){
   const dx=cx-ax,dy=cy-ay,k=1/sqrt(dx*dx+dy*dy),nx=-dy*k,ny=dx*k
   for(const [l,h,tint] of [[-1,1,'#141c26'],[-.53,1,'#443a37'],[.47,.81,'#857057']]){
     g.fillStyle=tint;g.beginPath()
     g.moveTo(ax+nx*l*r,ay+ny*l*r)
     g.quadraticCurveTo(bx+nx*l*r,by+ny*l*r,cx+nx*l*R,cy+ny*l*R)
     g.lineTo(cx+nx*h*R,cy+ny*h*R)
     g.quadraticCurveTo(bx+nx*h*r,by+ny*h*r,ax+nx*h*r,ay+ny*h*r)
     g.closePath();g.fill()
   }
 }
 taper(104,192,104+lean,159,x,y-8,4.55,2.7)
 taper(104,192,104+lean*.28,189,104+lean*.37,178,7.7,3.5)
 let group=0
 for(const [fx,fy,...tips] of streetCrowns[i]){
   const sign=fx<x?-1:1
   const startY=y+[11,2,-5,-3,5,-1][group++]
   const mx=(x+fx)*.5+sign*2,my=startY+(fy-startY)*.62
   taper(x,startY,x+(fx-x)*.26+sign*2,my+5,mx,my,2.24,1.39)
   taper(mx,my+1,mx+(fx-mx)*.8,my+(fy-my)*.59,fx,fy,1.47,.84)
   let fork=0
   for(const [tx,ty,rx,ry] of tips){
     const flank=fork++%2===0
     const ox=flank?mx:fx,oy=flank?my:fy
     const px=tx+cos(ty)*3,py=ty+sin(tx)*3
     limb(ox,oy,ox+(px-ox)*.74+sign,oy+(py-oy)*.52,px,py,1.37)
     crowns.push([px,py,rx,ry])
   }
 }
}
const streetTones=[
 ['#131d29','#1a3031','#2c4a3d','#4f7051','#819864','#bec583'],
 ['#111e2b','#213334','#344637','#58683e','#8c9358','#d5cd8c'],
 ['#101e29','#183234','#275042','#48735c','#71916c','#b0c890'],
 ['#211e29','#382c31','#5e4034','#895539','#b77a46','#edbb72']
]
// Estimate how much sky reaches each tuft from the foliage above it.
// Applied only to the four shared street tiles, never per tree or frame.
function skyExposure(crowns,cx,cy,rx,ry){
 let cover=0
 for(const [x,y,w,h] of crowns){
   if(y>=cy)continue
   const dx=(x-cx)/(rx+w),dy=(cy-y)/(ry+h)
   cover+=max(0,1-.8*dx*dx-.45*dy*dy)
 }
 return min(.54,.82-cy*.0045+Math.abs(cx-104)/156-.86*min(1.4,cover))
}
export function treeArt(g,x,y,w,h,i,street=false){
 const pine=i>=4,r=rng(1371+i*15271)
 g.save();g.translate(x,y);g.scale(w/208,h/192)
 g.beginPath();g.rect(3,3,202,187);g.clip()
 const col=street&&!pine?streetTones[i]:[
 ['#0e1a28','#142c32','#204441','#3f6354','#829573'],
 ['#171f26','#293631','#465038','#6e7747','#b0a663'],
 ['#101c2c','#153239','#29534a','#47745e','#88ac89'],
 ['#211e2b','#392a30','#694032','#9b603b','#dda665'],
 ['#0b1520','#11292e','#1c403b','#365f4b','#729475'],
 ['#0d1824','#192e37','#284640','#50694e','#9fa670'],
 ['#121f26','#1b3635','#2f5248','#53735e','#97ad82'],
 ['#0e1c26','#162e39','#2c514c','#466956','#95a873']
 ][i]
 // Trunk and branches taper between successive forks. A thin warm edge
 // follows the same curve as the bark, as if lit from the pavement.
 function limb(ax,ay,bx,by,cx,cy,d){
   for(const [offset,width,tint] of [[0,d,'#121721'],[.12*d,d*.64,'#393436'],[.35*d,d*.16,'#96795a']]){
    g.strokeStyle=tint;g.lineCap='round';g.lineWidth=width;g.beginPath()
    g.moveTo(ax+offset,ay);g.quadraticCurveTo(bx+offset,by,cx+offset,cy);g.stroke()
   }
 }
 const crowns=[]
 const shaded=street&&!pine
 if(shaded)streetSprays(g,i,limb,crowns)
 else{
   const lean=(i%2?1:-1)*(pine?(i>5?22:11):4)
   limb(104,192,104-lean*.31,166,104+lean,132,9)
   limb(104+lean,132,104+lean*1.55,118,104,88,6)
   limb(104,88,104-lean*.97,59,104+lean*.45,24,4)
   const tiers=pine?[10,12,9,13][i-4]:26
   for(let j=0;j<tiers;j++){
     const s=j%2?1:-1,t=j/tiers,a=j*2.4+i,b=sqrt(t)
     const X=pine?104+s*(25+43*(1-t))*(.7+r()*.3)+lean*.4:104+cos(a)*b*68
     const Y=pine?(i===6?140:129)-t*(i===6?114:102)-r()*10:73+sin(a)*b*48
     const oy=min(147,Y+24+r()*24),ox=104+lean*(oy>=132?1-(oy-132)/45:oy>=88?(oy-88)/44:.45*(88-oy)/64)
     const elbow=X*.57+ox*.43
     limb(ox,oy,elbow,oy-(pine?3:14),X,Y,pine?3.6-t*2:1.8)
     limb(elbow,(oy+Y)*.5+4,X,Y+8,X+s*14,Y-5,1.1)
     crowns.push([X,Y,pine?23+r()*11:13+r()*11,pine?8+r()*5:10+r()*10])
   }
   crowns.push([104+lean*.45,22,24,12])
 }
 // Asymmetric pads of needles, dark undersides, exposed tips and gaps.
 for(const [cx,cy,rx,ry] of crowns){
  const sky=shaded?skyExposure(crowns,cx,cy,rx,ry):0
  for(let j=0;j<11;j++){
   const a=j*2.4+(shaded?cx*.11+cy*.23:0),radius=sqrt(j/11),dx=cos(a)*radius,dy=sin(a)*radius
   const X=cx+dx*rx,Y=cy+dy*ry+dx*dx*3
   const size=shaded ? .138+r()*.302 : .24+r()*.29
   // Give the underside of each spray a shared shadow, keeping its cutout intact.
   const shade=shaded?sky-.41*dy:0
   const base=shaded ? 2.21+shade*1.15-1.16*dy+.54*dx : 1.7-.96*dy+.33*dx
   g.fillStyle=col[dy>.13-shade*.44?0:1]
   // Keep only a narrow shadow at the heart of each leaf spray, so the
   // windows and the branches behind it remain visible through the gaps.
   const core=shaded ? size*.46 : size
   g.beginPath();g.ellipse(X,Y,rx*core,ry*core,dx*.31,0,2*PI);g.fill()
   for(let k=0;k<(pine?34:24);k++){
     const u=r()*PI*2,v=sqrt(r()),vx=cos(u)*v,vy=sin(u)*v
     if(shaded){
       // Wide clusters with irregular edges and a few fine, bright tips.
       const light=base-1.13*vy+1.72*(r()-.5)
       const length=i===0?.75+r()*1.32:.83+r()*1.60
       g.fillStyle=col[max(0,min(5,floor(light)))]
       g.beginPath()
       g.ellipse(X+vx*rx*size*1.55,Y+vy*ry*size*1.54,i===0?.82:.93,length,vx+dx*.54+.15,0,PI*2)
       g.fill()
       continue
     }
     const brightness=base-.93*vy+1.5*(r()-.5)
     g.fillStyle=col[max(0,min(4,floor(brightness)))]
     g.beginPath();g.ellipse(X+vx*rx*size*1.2,Y+vy*ry*size*1.18,pine?.66:1.6,1.2+r()*2.1,vx*.94+.28,0,PI*2);g.fill()
     if(pine&&k%3===0){
       const px=X+vx*rx*size*1.25,py=Y+vy*ry*size*1.2
       g.beginPath();g.moveTo(px,py);g.lineTo(px-1.3+vx*2,py-3.3);g.lineTo(px+.5,py-1.2)
       g.lineTo(px+vx*2+1.4,py-3.9);g.lineTo(px+.9,py);g.fill()
     }
   }
  }
 }
 g.restore()
}

// Group panes into reflected neighboring towers. Mullions break the
// reflection and recessed rooms keep their own light and blind heights.
export function glazing(g,x,y,w,h,lit,key){
 const r=rng(Math.imul(key+103,170141))
 const bar=(a,b,u,v,c)=>{g.fillStyle=c;g.fillRect(x+a*w,y+b*h,u*w,v*h)}
 if(lit){
  bar(0,0,1,.17,'#14132d5a');bar(.07,.11,.86,.06,'#fff9daac')
  bar(0,.72,1,.28,'#09132672')
  if(r()<.49){
   const v=.12+r()*.6
   bar(0,0,1,v,'#cec6ac77')
   for(let t=.08;t<v;t+=.105)bar(0,t,1,.029,'#28273480')
  }else{
   const a=.1+r()*.43
   bar(a,.58,.29,.18,'#182036db');bar(a+.12,.74,.045,.1,'#122337')
   bar(.04,.82,.88,.056,'#100f21ba')
  }
 }else{
  const side=.13+.61*r()
  bar(0,.03,side,.94,'#679ac523')
  bar(side,.35,1-side,.65,'#070e1f80')
  for(let j=0;j<4;j++)if(r()<.6)bar(side+.03,.4+j*.139,.08,.045,r()<.5?'#e2b2848a':'#8fc4ff6d')
 }
 bar(0,0,.06,1,'#020a1e9a');bar(.94,0,.06,1,'#c5e6ff48')
 bar(0,.94,1,.06,'#02071196');bar(.025,.89,.95,.036,'#9ac9ef5e')
}

// Takebashi has two oppositely directed one-way decks. Clip the bank to
// their OUTER edges so no remnant floats between the carriageways. The
// western shoreline meets the approach roads just beyond the deck ends.
function takebashiBank(net,A,B,west,emit){
 for(const id of west?[2823,8265]:[3848,3849]){
  const e=net.edge(id),dx=e.X-e.x,dz=e.Z-e.z
  const limit=(e.width*.5+.6)*Math.hypot(dx,dz) // clear the parapet too
  const outside=([x,z])=>dz*(x-e.x)-dx*(z-e.z)-limit
  const a=outside(A),b=outside(B)
  if(a<=0&&b<=0)continue
  if(a>=0&&b>=0){emit(A,B);return}
  const t=a/(a-b),p=[A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1])]
  if(a>0)emit(A,p)
  else emit(p,B)
 }
}

// Sample the game's 4 m water mask on a continuous grid. Shared endpoints
// keep the moat edges joined across chunks. Leave bridges and roads open.
export function banks(net,x0,z0,size,emit,width=size){
 if(!net.land||x0>5840||x0+width<4100||z0> -1710||z0+size< -3900)return
 for(let x=x0;x<x0+width;x+=8)for(let z=z0;z<z0+size;z+=8){
  if(x<4100||x>5840||z< -3900||z> -1710)continue
  const a=!!levelAt(x,z),b=!!levelAt(x+8,z),c=!!levelAt(x+8,z+8),d=!!levelAt(x,z+8)
  if(a===b&&a===c&&a===d)continue
  const pts=[]
  if(a!==b)pts.push([x+4,z])
  if(b!==c)pts.push([x+8,z+4])
  if(c!==d)pts.push([x+4,z+8])
  if(a!==d)pts.push([x,z+4])
  for(let j=0;j<pts.length;j+=2){
   const A=pts[j],B=pts[j+1],mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2
   if(mx>=5164&&mx<=5224&&mz>=-3456&&mz<=-3408){
    takebashiBank(net,A,B,mx<5196,emit)
    continue
   }
   const road=net.nearest(mx,mz,24)
   if(road&&!road.seg.bridge&&road.d<road.seg.width*.5)continue
   emit(A,B)
  }
 }
}
export function masonry(g,x,y,w,h){
 const r=rng(7283)
 g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
 g.fillStyle='#111624';g.fillRect(0,0,w,h)
 for(let j=0;j<5;j++){
  const a=h/5,Y=j*a
  for(let X=-r()*w*.2;X<w;){
   const b=w*(.077+r()*.09)
   g.fillStyle=['#3e4854','#52575c','#343e48','#596069','#434f56'][floor(r()*5)]
   g.beginPath();g.moveTo(X+1,Y+1);g.lineTo(X+b-2,Y+1);g.lineTo(X+b,Y+a-2);g.lineTo(X+3,Y+a-1);g.fill()
   g.fillStyle='#9aa9aa88';g.fillRect(X+1,Y+1,b-4,1.1)
   X+=b
  }
 }
 const shade=g.createLinearGradient(0,0,0,h)
 shade.addColorStop(0,'#aec8df33');shade.addColorStop(.52,'#16273533');shade.addColorStop(1,'#081624db')
 g.fillStyle=shade;g.fillRect(0,0,w,h);g.restore()
}
