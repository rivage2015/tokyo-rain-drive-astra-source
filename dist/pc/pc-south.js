// Ginza 4-chome, southern pair. All distances in metres, t increases
// downwards to match the hand-painted atlases. No photo textures.
import {showroom} from './showroom.js'
const {PI,sin,cos,hypot,round}=Math
const white=0xffffff,glass='pcGlass'
const uv=(u,v,w,h)=>[[u,h],[w,h],[w,v],[u,v]]
const mix=(a,b,k)=>a+(b-a)*k
const shade=(c,f)=>[16,8,0].reduce((s,n)=>s|(Math.min(255,round(((c>>n)&255)*f))<<n),0)
function fade(g,w,h,colors,across=false){
 const grad=g.createLinearGradient(0,0,across?w:0,across?0:h)
 colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
 g.fillStyle=grad;g.fillRect(0,0,w,h)
}
export function pcSouth(api,path,y,h,id){
 if(id==='sanai')return drum(api,path,y,h)
 if(id!=='nissan')return
 const {quad,texture,glow}=api,N=path.length-1,s=[0],norm=[]
 for(let i=1;i<=N;i++){
  const x=path[i][0]-path[i-1][0],z=path[i][1]-path[i-1][1],d=hypot(x,z)
  norm.push([-z/d,x/d]);s.push(s[i-1]+d)
 }
 // Preserve the survey and the exact ground-floor gallery footprint.
 const miters=path.map((_,i)=>{
  const a=norm[i-1]||norm[0],b=norm[i]||norm[N-1],d=1+a[0]*b[0]+a[1]*b[1]
  return [(a[0]+b[0])/d,(a[1]+b[1])/d]
 })
 const at=(i,t,r)=>[path[i][0]+r*miters[i][0],h-(h-y)*t/55,path[i][1]+r*miters[i][1]]
 conceptGallery({quad,texture,glow,N,s,at})
 texture('pcFold',128,128,(g,w,h)=>{
  fade(g,w,h,['#82858b','#fafafa','#eef0f4','#d8dce4','#b5c2cc','#8796a7'])
  fade(g,w,h,['#29395140','#ffffff10','#60729720'],true)
  g.fillStyle='#12213991';g.fillRect(0,0,w,2)
  g.fillStyle='#ffffff9f';g.fillRect(0,2,w,1)
 })
 texture('pcOculus',128,128,(g,w,h)=>{
  // Rotated square mapped on the inner rim. Upper two returns catch
  // the concealed light and the underside fades to deep steel blue.
  const grad=g.createLinearGradient(0,0,w,h)
  ;['#f7ffff','#81ceff','#458bd3','#1d365a','#6786a6'].forEach((c,i)=>grad.addColorStop(i/4,c))
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  for(let i=0;i<18;i++){
   g.strokeStyle=i<4?'#fff':'#e7ffff34';g.lineWidth=2
   g.beginPath();g.moveTo(i,h);g.lineTo(i,i);g.lineTo(w,i);g.stroke()
  }
  g.fillStyle='#19263680';g.fillRect(0,116,128,12);g.fillRect(116,0,12,128)
 })
 texture('pcLantern',512,256,(g,w,h)=>{
  fade(g,w,h,['#242330','#69616a','#e3ceaf','#fff9dc','#9b8a77','#52433f'])
  for(let j=0;j<16;j++){
   g.fillStyle='#50342b4d';g.fillRect(j*32,0,3,h)
   g.fillStyle='#f7fffd68';g.fillRect(j*32+3,0,2,h)
  }
  g.fillStyle='#413935';g.fillRect(0,48,w,7);g.fillRect(0,208,w,5)
  g.shadowColor='#fff3ca';g.shadowBlur=24;g.fillStyle='#fffae8'
  for(let j=0;j<4;j++)g.fillRect(20+128*j,36,88,5)
 })
 const total=s[N]
 // The tiled veil is continuous through each mitre. Modulate row heights
 // to stretch the upper openings vertically and compress them under the lip.
 let column=0
 for(let i=1;i<=N;i++){
  const L=s[i]-s[i-1],n=Math.max(3,round(L/1.32))
  const u=x=>(s[i-1]+x*L)/total
  const p=(x,t,r)=>{
   const a=at(i-1,t,r),b=at(i,t,r)
   return [mix(a[0],b[0],x),a[1],mix(a[2],b[2],x)]
  }
  const shape=x=>{
   const c=cos((u(x)-.442)*2*PI),arc=Math.max(0,c)**3
   return [0,18.6-2.94*arc,20.95+.41*c,38.58-1.46*arc,40.6+.58*c,43.87]
  }
  for(let j=0;j<n;j++,column++){
   const a=j/n,b=(j+1)/n,A=shape(a),B=shape(b)
   const band=(a0,b0,a1,b1,r,R,col,tex,uvs)=>
     quad(p(a,a1,R),p(b,b1,R),p(b,b0,r),p(a,a0,r),col,tex,uvs)
   const strip=(t,T,r,R,col,tex,uvs)=>band(t,t,T,T,r,R,col,tex,uvs)
   const paint=(t,T,r)=>strip(t,T,r,r,white,'nissan',uv(u(a),t/55,u(b),T/55))
   for(const [l,rows] of [[0,11],[2,12],[4,3]]){
    if(l===0)strip(0,0,0,.31,0x838c96)
    if(i===1&&j===0||i===N&&j===n-1){
     const x=i===1?0:1,c=i===1?A:B
     quad(p(x,c[l],0),p(x,c[l+1],0),p(x,c[l+1],.31),p(x,c[l],.31),0x778899)
    }
    function row(f){
     const k=l===0?.54:l===2?-.16:0
     return f+k*f*(1-f)
    }
    for(let z=0;z<rows;z++){
     const t=row(z/rows),T=row((z+1)/rows)
     const cell=(x,v,r)=>p(mix(a,b,x),mix(mix(A[l],B[l],x),mix(A[l+1],B[l+1],x),mix(t,T,v)),r)
     const d=l===0&&z<3?.105:.17,w=l===0&&z<3?.23:.185
     const edge=[cell(0,0,.31),cell(1,0,.31),cell(1,1,.31),cell(0,1,.31)]
     const rim=[cell(.5,d,-.012),cell(1-w,.5,-.012),cell(.5,1-d,-.012),cell(w,.5,-.012)]
     const brightness=.87+.085*cos(.24*column+.52*z)+.07*cos(.61*column-.68*z)
     const lit=(z!==1||l!==0)&&(cos(column*.82+z*1.65)+sin(z*.71-column*.57)>.12||l===0&&z===0)
     for(let k=0;k<4;k++){
      const next=(k+1)%4
      // Split from the outside corner to the closest inner vertex.
      quad(edge[next],rim[next],rim[k],edge[k],
        shade([0x9eabc2,0xc1cbd6,0xf7faff,0xe3e6f3][k],brightness),'pcFold',[[1,0],[1,1],[0,1],[0,0]])
     }
     quad(...rim,lit?white:0x41454c,'pcOculus',[[0,0],[1,0],[1,1],[0,1]])
    }
   }
   // Two tapered loggias, with separate rear glazing, soffit, floor,
   // segmented handrail and thin fins casting alternating bands of shade.
   for(const l of [1,3]){
    const q=A[l],v=B[l],Q=A[l+1],V=B[l+1],r=-1.35-1.85*Math.max(0,cos((u(a)-.442)*2*PI))**4
    const R=-1.35-1.85*Math.max(0,cos((u(b)-.442)*2*PI))**4
    const wall=(f,F,X,Z,c,tex)=>quad(p(a,mix(q,Q,F),X),p(b,mix(v,V,F),Z),p(b,mix(v,V,f),Z),p(a,mix(q,Q,f),X),c,tex)
    wall(0,1,r,R,column%6===3?0xa6b5bb:white,'pcLantern')
    wall(0,1,r+.09,R+.09,white,glass)
    quad(p(a,q,r),p(b,v,R),p(b,v,.31),p(a,q,.31),0xede2c7)
    quad(p(a,Q,r),p(b,V,R),p(b,V,.31),p(a,Q,.31),0x453d46)
    for(const k of [.32,.66]){
     const led=(x,t,d,z)=>p(x,t+.017,mix(.31,d,k)+z)
     quad(led(a,q,r,0),led(b,v,R,0),led(b,v,R,.073),led(a,q,r,.073),0xfffcea)
    }
    if(i===1&&j===0)quad(p(a,q,r),p(a,Q,r),p(a,Q,.31),p(a,q,.31),0x514e57)
    if(i===N&&j===n-1)quad(p(b,v,R),p(b,V,R),p(b,V,.31),p(b,v,.31),0x514e57)
    quad(p(a,q,r+.08),p(a,Q,r+.08),p(a,Q,r+.36),p(a,q,r+.36),0x463d3c)
    quad(p(a,q,r+.36),p(a,Q,r+.36),p(a+.06/L,Q,r+.36),p(a+.06/L,q,r+.36),0x766755)
    band(q,v,q+.065,v+.065,.32,.32,0xfffdf3)
    band(Q-.21,V-.21,Q,V,.31,.31,0xb8c0c9)
    const rail=Math.min(.98,.6*Math.min(Q-q,V-v))
    band(Q-rail,V-rail,Q-.21,V-.21,.17,.17,white,glass)
    band(Q-rail,V-rail,Q-rail+.053,V-rail+.053,.2,.2,0xebe4cc)
    quad(p(a,Q-rail,.2),p(a,Q,.2),p(a+.038/L,Q,.2),p(a+.038/L,Q-rail,.2),0x988f81)
   }
   // Recess the display ribbon behind a second plane of curved glass.
   paint(44.35,48.53,-1.08)
   strip(44.35,48.53,.02,.02,white,glass)
   for(const [t,T,r] of [[43.87,44.35,.48],[48.53,49.76,.57]]){
    strip(t,t,-1.08,r,0x6d8296);paint(t,T,r)
    strip(T,T,r,t>45?0:-1.08,0x354c5c)
    strip(T-.054,T,r+.007,r+.007,0xdafcff)
   }
   if(i===1&&j===0||i===N&&j===n-1){
    const x=i===1?0:1
    quad(p(x,44.35,-1.08),p(x,48.53,-1.08),p(x,48.53,.02),p(x,44.35,.02),0x293246)
   }
   for(const [t,T] of [[44.35,48.53],[49.76,54.4]]){
    if(t>49&&column%2)continue
    quad(p(a,t,-.13),p(a,T,-.13),p(a,T,.096),p(a,t,.096),0x26374b)
    quad(p(a,t,.096),p(a,T,.096),p(a+.052/L,T,.096),p(a+.052/L,t,.096),0x9ebacc)
   }
  }
 }
}

// Historical San-Ai cylinder. Keep the original fictional tenant lettering,
// but move the display, fittings and light boxes onto distinct concentric rings.
function drum({quad,texture,glow=()=>{}},path,y,h){
 const n=path.length-1,x=path.reduce((s,p,i)=>s+(i?p[0]/n:0),0),z=path.reduce((s,p,i)=>s+(i?p[1]/n:0),0)
 const radius=hypot(path[0][0]-x,path[0][1]-z),phase=Math.atan2(path[0][1]-z,path[0][0]-x)
 const pt=(i,t,r=0)=>[x+(radius+r)*cos(phase-2*PI*i/n),h-(h-y)*t/47,z+(radius+r)*sin(phase-2*PI*i/n)]
 texture('pcCrown',2048,512,(g,w,h)=>{
  fade(g,w,h,['#968e93','#656775','#525668','#555264','#454054','#7c7881'])
  fade(g,w,h,['#09133369','#ffe6c13a','#09133369','#ffe6c13a','#09133369'],true)
  for(let i=0;i<64;i++){
   g.fillStyle='#16192929';g.fillRect(32*i,0,1,h)
  }
  g.lineWidth=5;g.strokeStyle='#eeefff';g.shadowBlur=24;g.shadowColor='#f2eaff'
  for(let i=-1;i<4;i++){
   g.beginPath();g.moveTo(512*i,155);g.bezierCurveTo(512*i+96,58,512*i+330,-20,512*i+680,55);g.stroke()
  }
  g.font='600 134px sans-serif';g.textAlign='center'
  for(const u of [0,w*.5,w]){
   g.shadowColor='#fc4130';g.shadowBlur=40;g.fillStyle='#380725';g.fillText('AMENOTE',u+7,325,835)
   g.fillStyle='#ff7861';g.fillText('AMENOTE',u,318,835)
   g.fillStyle='#ffd5a7';g.fillText('AMENOTE',u,313,835)
  }
 })
 texture('pcRing',512,128,(g,w,h)=>{
  fade(g,w,h,['#392d3a','#0e0f1f','#111222','#201222','#070d16'])
  g.shadowBlur=13;g.shadowColor='#f42b54';g.fillStyle='#ffa08d'
  g.textAlign='center';g.font='italic 600 56px serif';g.fillText('Ame',125,86)
  g.font='bold 37px sans-serif';g.fillText('AMENOTE',359,79)
 })
 texture('pcSalon',512,256,(g,w,h)=>{
  fade(g,w,h,['#51404a','#b28a68','#fff5d6','#e8c397','#a77858','#4a3234'])
  for(let j=0;j<40;j++){
   g.fillStyle='#35273925';g.fillRect(13*j,0,2,h)
  }
  for(let j=0;j<4;j++){
   g.fillStyle='#322433';g.fillRect(128*j,0,7,h)
   g.fillStyle='#ffedca';g.fillRect(128*j+8,0,3,h)
   g.fillStyle='#453242';g.fillRect(128*j+24,80,88,124)
   fadePanel(128*j+29,85,j)
  }
  function fadePanel(x,y,i){
   g.save();g.beginPath();g.rect(x,y,78,114);g.clip()
   g.fillStyle=i%2?'#cc9473':'#ece0ca';g.fillRect(x,y,78,114)
   for(let j=0;j<10;j++){
    g.strokeStyle=j%3===0?'#ffedc3':'#623e3f'
    g.lineWidth=j===2?6:1
    g.beginPath();g.arc(x+24+i*13,y+50+i*6,14+7*j,0,2*PI);g.stroke()
   }
   g.restore()
  }
  g.fillStyle='#4e3234';g.fillRect(0,224,w,32)
  g.fillStyle='#ffefc2';g.fillRect(0,224,w,3)
 })
 for(let i=0;i<n;i++){
  const P=(t,r)=>pt(i,t,r),Q=(t,r)=>pt(i+1,t,r)
  const u=i/n,U=(i+1)/n
  const band=(t,T,r,R,c,tex,uvs)=>quad(P(T,R),Q(T,R),Q(t,r),P(t,r),c,tex,uvs)
  const sign=(t,T,r)=>band(t,T,r,r,white,'sanai',uv(u,t/47,U,T/47))
  const hoop=(t,R,c)=>{
   band(t,t,-.055,R,0x52525e);band(t,t+.09,R,R,c);band(t+.09,t+.09,R,-.055,0x292834)
  }
  const post=(t,T,r,R,w,col)=>{
   quad(P(t,r),P(T,r),P(T,R),P(t,R),0x21212c)
   quad(P(T,R),pt(i+w,T,R),pt(i+w,t,R),P(t,R),col)
   quad(pt(i+w,t,r),pt(i+w,T,r),pt(i+w,T,R),pt(i+w,t,R),0x3e3740)
  }
  band(0,7.4,0,0,white,'pcCrown',uv(u,0,U,1))
  const start=i<7?0:i<14?7:14+6*Math.floor((i-14)/6),count=i<14?7:6
  band(7.4,10.33,-.12,-.12,white,'pcRing',uv((i-start)/count,0,(i-start+1)/count,1))
  band(7.4,7.4,0,-.12,0x483b4c);band(10.33,10.33,-.12,.054,0x241d28)
  hoop(.1,.16,0xffeadd);hoop(7.32,.28,0xffefe4);hoop(10.24,.17,0xad9687)
  const silver=shade(0xa6a9af,.78+.19*cos(i*.72))
  for(let j=0;j<8;j++){
   const t=10.33+j*3.66,T=j===7?38.98:t+3.66
   // Projecting floor edge and setback room allow glimpses of the
   // underside of the next slab and the hanging fixtures at street level.
   const lit=j===1||j===2||j===5||j===7
   const cool=j===1||j===2
   const accent=cool?0xfff9ed:0xffd693
   const k=lit?.89+.1*cos(i*.89+j):.36
   band(t,t+.26,.054,.054,shade(silver,.63))
   band(t+.26,t+.26,.054,-2.15,lit?cool?0xcbbbaf:0x966448:0x2c232b)
   band(t+.26,T,-2.15,-2.15,shade(cool?0xd8ebff:0xffead0,k),'pcSalon',uv((i%4)/4,0,(i%4+1)/4,1))
   band(T,T,-2.15,.054,0x3b2e36)
   band(t+.26,T,0,0,white,glass)
   band(t+.08,t+.135,.078,.078,lit?accent:0x877278)
   if(!lit)continue
   band(t+.28,t+.28,-.56,-.76,accent)
   // Suspended downlights, frames and window counters in alternating bays.
   if(i%2===0){
    const span=(a,b,t,T,r,R,c)=>quad(pt(i+a,T,R),pt(i+b,T,R),pt(i+b,t,r),pt(i+a,t,r),c)
    span(.46,.49,t+.26,t+.8,-1.05,-1.05,0x3b2c34)
    span(.38,.57,t+.8,t+1.02,-1.05,-1.05,accent)
    span(.19,.78,T-.82,T-.73,-.71,-.71,0xbe9366)
    span(.19,.78,T-.82,T-.82,-1.31,-.71,0xf3d29f)
    span(.43,.53,T-.73,T,-.98,-.98,0x372739)
   }
   if(i%4===0)post(t+.27,T,-1.86,-1.59,.2,0xa28b76)
  }
  post(10.33,38.98,-.04,.106,.058,silver)
  for(const [t,T] of [[23.67,25.68],[32.31,36.41],[38.98,40.8]]){
   const r=t>38?.65:.21
   sign(t,T,r)
   band(t,t,-.12,r,0x49333a);band(t,t+.051,r+.017,r+.017,0xf3d4a8)
   band(T,T,r,t>38?-2.12:0,t>38?0x98705c:0x453139)
   band(T-.069,T,r+.017,r+.017,0xffdfaf)
  }
  sign(40.8,47,-2.12)
  band(40.8,47,-.34,-.34,white,glass)
  band(46.95,46.95,-2.12,.09,0x85767a)
  band(40.81,40.81,-.28,-.15,0xfff1c7)
  band(40.81,40.81,.43,.53,0xffdead)
  post(40.8,47,-.52,-.23,i%4===0?.18:.048,silver)
  if(i%4===0){
   glow(...P(40.86,.31),0xffdaae,1.05)
   post(41.52,45.71,-1.8,-1.48,.46,0xb98967)
  }
 }
}

// The middle turntable is the only one facing tail-first toward the crossing.
// Its contact shadow is painted in stage-local space, so turn the disk too.
function conceptGallery({quad,...gallery}){
 const X=6020.55,Z=-1260.12,Y=3.54+.205,a=.55,C=cos(a),S=sin(a)
 const point=([x,y,z])=>[X+x*C-z*S,Y+y,Z+x*S+z*C]
 function rotate([x,y,z]){
  const c=cos(a+.88),s=sin(a+.88)
  return [X+(x-X)*c-(z-Z)*s,y,Z+(x-X)*s+(z-Z)*c]
 }
 const inCar=([x,y,z])=>y>=Y-1e-5&&y<Y+1.48&&(x-X)**2+(z-Z)**2<2.58**2
 showroom({...gallery,quad(p,q,r,t,col,tex,uv){
  if(tex==='crossingStage1')return quad(rotate(p),rotate(q),rotate(r),rotate(t),col,tex,uv)
  // Never touch the fluted backdrop, the suspended canopy, the stands
  // or the other two cars. Keep the narrow rim just above deck level.
  if(!tex&&inCar(p)&&inCar(q)&&inCar(r)&&inCar(t)&&Math.max(p[1],q[1],r[1],t[1])>Y+.012)return
  quad(p,q,r,t,col,tex,uv)
 }})
 // Per-vertex lacquer shaded with the overhead strips and floor bounce.
 function panel(a,b,c,d,A,B=A,D=A,E=B){
  quad(point(a),point(b),point(c),point(d),A,null,[[0,1,1,A],[1,1,1,B],[1,0,1,E],[0,0,1,D]])
 }
 const black=0x090c15,lip=0x202632,scarlet=0xe31332
 // x, half-track at shoulder, deck height, greenhouse crest, lamp streak
 const stations=[
  [-2.29,.91,.89,.83,.58],[-2.19,1.01,.95,.88,.86],[-2.02,1.052,.97,.91,1],
  [-1.75,1.067,.99,.96,1.09],[-1.49,1.07,1,.99,1.04],[-1.2,1.056,.991,1.06,.92],
  [-.98,1.031,.96,1.126,.83],[-.72,1.005,.924,1.186,.78],[-.46,.982,.905,1.206,.8],
  [-.19,.968,.895,1.21,.84],[.16,.973,.9,1.198,.92],[.5,.988,.91,1.102,1],
  [.93,1.01,.933,.913,1.05],[1.14,1.031,.948,.862,1.08],[1.46,1.04,.953,.815,1],
  [1.73,1.025,.912,.765,.86],[1.95,.984,.795,.696,.82],[2.14,.92,.648,.594,.94],
  [2.29,.807,.503,.505,.81],[2.36,.608,.375,.432,.71]]
 for(const side of [-1,1]){
  const v=([x,y,z])=>[x,y,z*side]
  const f=(p,q,r,t,...c)=>panel(v(p),v(q),v(r),v(t),...c)
  const sections=stations.map(([x,w,h,r,k])=>{
   const arch=Math.abs(Math.abs(x)-1.49)
   const low=arch<.5?.427+Math.sqrt(.49**2-Math.min(.49,arch)**2):.114
   const waist=mix(low,h,.48),cabin=x>-.97&&x<.9
   return [[x,low,.91*w],[x,low+.021,w],[x,waist,w*(arch<.5?.992:.913)],
    [x,mix(low,h,.78),w*.993],[x,h-.014,w],[x,h,w*.972],[x,h+.012,w*.866],
    [x,h-.019,.74*w],[x,r-.026,(cabin?.55:.66)*w],[x,r,.49*w],[x,r+.018,0]]
  })
  for(let i=1;i<sections.length;i++){
   const p=sections[i-1],q=sections[i],cabin=i>=8&&i<=12
   const palette=[black,0x8a091b,0x530b1c,0xad0e2c,0xec2340,0xff8594,0xff3652,0xc21937,0xde2334,0xff5063,0xb20e27]
   if(cabin)palette.splice(7,2,0x0a101d,0x202c3b)
   if(i===11||i===12||i>=5&&i<=7)palette.splice(8,3,0x0c1524,0x26303d,0x52606c)
   for(let k=0;k<p.length-1;k++){
    const color=(j,l)=>shade(palette[l],stations[j][4])
    f(p[k],q[k],q[k+1],p[k+1],color(i-1,k),color(i,k),color(i-1,k+1),color(i,k+1))
   }
  }
  for(const n of [0,sections.length-1]){
   const p=sections[n],mid=([x,y])=>[x,y,0]
   for(let k=0;k<9;k++)f(p[k],p[k+1],mid(p[k+1]),mid(p[k]),k<3?black:0x8f1026,k<3?lip:0xe82a3c)
  }
  f([-1.07,.103,.92],[1.09,.103,.94],[1,.158,.997],[-.986,.158,1.029],black,black,0x48505b)
  // Two distinct cutouts frame the long bright return below the door.
  f([-.991,.168,1.047],[1.012,.16,1.027],[.947,.553,1.023],[-.91,.424,1.034],0xf82a40,0x9f0a24,0x4c0818,0xa90721)
  f([-.98,.185,1.052],[.476,.297,1.022],[.705,.53,1.032],[-.976,.44,1.051],0xff3040,0x9b0e21,0xef1c38,0x4b0818)
  f([-1.02,.183,1.057],[-.622,.405,1.057],[-.647,.479,1.057],[-1.223,.826,1.057],black,0x2a242f,0x100c14,black)
  f([-1.051,.168,1.05],[-.627,.408,1.065],[-.594,.416,1.061],[-1.019,.173,1.054],0x641124,0xf92642)
  f([.364,.327,1.038],[.541,.269,1.048],[.953,.618,1.047],[.415,.43,1.041],black,0x150e16,0x351621,0x170c16)
  f([.535,.27,1.049],[.58,.264,1.049],[.961,.605,1.049],[.948,.623,1.049],0x72172b,0xea2939)
  f([-.628,.425,1.012],[-.59,.418,1.012],[-.838,.962,1.034],[-.845,.965,1.034],0x920b22,0x6a0b1a)
  f([-2.263,.116,0],[2.285,.12,0],[2.197,.114,.876],[-2.228,.114,.877],0x141620,black)
  f([.54,.91,.77],[.615,.905,.82],[.646,1.009,1.03],[.55,1.022,1.018],black)
  f([.49,1.013,.97],[.694,1.01,1.08],[.683,1.071,1.068],[.495,1.062,.976],black,lip,0x687987)
  f([2.353,.25,.04],[2.31,.23,.79],[2.246,.478,.863],[2.376,.35,.22],black)
  f([2.37,.099,0],[2.205,.088,.929],[2.186,.139,.934],[2.37,.143,0],black,lip)
  f([2.368,.396,.45],[2.274,.555,.847],[1.965,.788,.97],[2.212,.574,.8],0xfffaff,0xbcfaff)
  // Recessed rear beam, independent twin ring lenses and a venturi tunnel.
  f([-2.301,.36,0],[-2.303,.45,.91],[-2.303,.83,.91],[-2.301,.79,0],0x340614,0x67091c,0x97051c,scarlet)
  f([-2.359,.112,.033],[-2.342,.104,.906],[-2.304,.426,.9],[-2.361,.528,.102],black,0x161825,0x282f36,black)
  for(const z of [.12,.33,.53,.76]){
   f([-2.385,.075,z],[-1.953,.058,z],[-2.236,.442,z],[-2.385,.376,z],black,lip)
   f([-2.386,.072,z],[-2.386,.072,z+.025],[-2.386,.376,z+.025],[-2.386,.376,z],0x212733)
  }
  for(const [z,R] of [[.742,.153],[.47,.106]]){
   const lens=(j,r,x)=>[x,.628+R*r*sin(j*PI/12),z+R*r*cos(j*PI/12)]
   for(let j=0;j<24;j++){
    const strip=(x,u,X,U,c,d=c)=>f(lens(j,u,x),lens(j+1,u,x),lens(j+1,U,X),lens(j,U,X),c,c,d,d)
    strip(-2.298,1.14,-2.331,1.046,0x3d0615,0x18101a)
    strip(-2.331,1.046,-2.345,.96,0xba0722,0xff1429)
    strip(-2.345,.96,-2.345,.747,0xff5849,0xff0017)
    strip(-2.345,.747,-2.313,.62,0xcb001b,0x54111c)
    strip(-2.313,.62,-2.312,0,0x33081a,black)
   }
  }
  // Rear aerofoil, turned endplates and two separate pylons.
  f([-2.021,.894,.46],[-1.903,.924,.46],[-2.132,1.087,.46],[-2.25,1.071,.46],0x171824)
  f([-2.32,1.078,0],[-2.285,1.124,.998],[-2.003,1.093,.991],[-2.06,1.047,0],lip,0x333941,black)
  f([-2.32,1.078,0],[-2.285,1.124,.998],[-2.288,1.076,.998],[-2.32,1.026,0],0x39404a,0x383847,black,black)
  f([-2.305,1.057,.993],[-1.92,1.005,.998],[-2.074,1.145,1.014],[-2.314,1.169,1.004],black,0x200f1c,0x4b2431)
  // Large wheels with a black bevel, dark rotors and five swept spokes.
  for(const x of [-1.49,1.49]){
   const Z=x<0?1.059:1.037
   const wheel=(j,r,z)=>[x+r*cos(j*PI/16),.435+r*sin(j*PI/16),Z+z]
   for(let j=0;j<32;j++){
    function band(r,z,R,z2,c,d=c){
     f(wheel(j,r,z),wheel(j+1,r,z),wheel(j+1,R,z2),wheel(j,R,z2),c,c,d,d)
    }
    const lit=.65+.34*sin(j*PI/16)
    band(.435,-.3,.435,-.025,0x090b0e,0x17191d)
    band(.435,-.025,.394,.002,shade(0x363c45,lit),black)
    band(.394,.002,.354,.009,black,lip)
    band(.354,.009,.332,.006,shade(0x808993,lit),0x161820)
    band(.332,.006,.311,-.073,0x0b0d13)
    band(.311,-.073,0,-.077,shade(0x656971,lit),black)
    band(.065,.015,0,.018,0x696c79,black)
    if(j<16){
     band(.465,-.009,.439,.009,0x3b0b17,0x0e1015)
     band(.484,-.023,.465,-.009,0xf22b38,0x790921)
    }
   }
   // Bronze caliper behind the five turbine blades.
   f(wheel(29,.272,-.047),wheel(2,.272,-.047),wheel(2,.171,-.044),wheel(29,.171,-.044),0x873910,0xc2682e)
   for(let j=0;j<32;j+=6.4){
    const w=(i,r,z)=>wheel(j+i,r,z)
    f(w(0,.05,.019),w(-.4,.331,.006),w(2.4,.337,.008),w(4,.05,.018),0x121419,0x0b0b10,0x373944,0x232632)
    f(w(0,.06,.02),w(-.4,.331,.009),w(.2,.331,.013),w(1,.06,.023),0x797e86,0xb6c2cc,lip,0x3c4350)
    f(w(1,.298,.003),w(2.34,.33,.01),w(4,.259,-.022),w(2.1,.245,-.006),0x30313a,0x636a77,black)
   }
  }
 }
}
