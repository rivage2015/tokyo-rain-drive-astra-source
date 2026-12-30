// Metres, with +z pointing towards the door. Each pose uses its own forward
// axis and a common floor. All lighting and folds are baked into vertex colours.
export function cafeCast({face,animate=(_,draw)=>draw()}) {
 const {sin,cos,PI,hypot}=Math, tau=2*PI
 const cream=0xfff0d7
 const tint=(c,k)=>[16,8,0].reduce((a,b)=>a|Math.min(255,Math.round((c>>b&255)*k))<<b,0)
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
 const mul=([x,y,z],s)=>[x*s,y*s,z*s]
 const norm=v=>mul(v,1/(hypot(...v)||1))
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
 let pos=p=>p
 function at(p,yaw,pitch,draw){
  const old=pos,c=cos(yaw),s=sin(yaw),f=cos(pitch),g=sin(pitch)
  pos=([x,y,z])=>old(add(p,[x*c+(z*f+y*g)*s,y*f-z*g,(z*f+y*g)*c-x*s]))
  draw()
  pos=old
 }
 function patch(c,a,b,d,e=d){face(pos(a),pos(b),pos(d),pos(e),c)}
 // Reuse each ring between adjacent bands to prevent cracks.
 function bands(c,n,rows,point,light){
  let prev
  for(let j=0;j<rows.length;j++){
   const ring=Array.from({length:n},(_,i)=>pos(point(rows[j],i*tau/n,i,j)))
   if(prev)for(let i=0;i<n;i++){
    const k=(i+1)%n,a=tau*(i+.5)/n
    face(prev[i],prev[k],ring[k],ring[i],tint(c,light(a,j,i)))
   }
   prev=ring
  }
 }
 const key=a=>.8+.21*cos(a+.49)+.085*cos(3*a-1)
 function loft(c,profile,n=8){
  bands(c,n,profile,([y,w,d,z=0,x=0],a)=>[x+w*sin(a),y,z+d*cos(a)],
    (a,j)=>key(a)*(profile[j][5]??1))
 }
 // Sections along a local limb, including narrowed joints and rolled seams.
 function limb(c,start,end,rings,n=7){
  const delta=add(end,mul(start,-1)),v=norm(delta)
  const u=norm(cross(v,Math.abs(v[2])<.88?[0,0,1]:[0,1,0])),w=cross(u,v)
  bands(c,n,rings,([t,r,h=r],a)=>add(add(start,mul(delta,t)),add(mul(u,r*sin(a)),mul(w,h*cos(a)))),
   (a,j)=>(.84+.17*cos(a+.45)+.07*sin(a*2))*(rings[j][3]??1))
 }
 function line(c,p,q,r,n=5){limb(c,p,q,[[0,r],[1,r]],n)}
 // Same 8 by 5 ellipsoids, two dot eyes and head proportions as
 // transferGuest in chauffeur.js. Local +z looks out of the face.
 const faces=[
  [0xf4c39e,0x403a3b], // café owner
  [0xf6c49f,0x554445], // sage cardigan
  [0xecac86,0x22213d], // business suit
  [0xf6bc9b,0x342538], // plum pullover
  [0xffcead,0x2f2330], // student
  [0xeabe96,0x49434a]  // regular at the counter
 ]
 function round(c,[x,y,z],rx,ry,rz,n=8,h=5){
  bands(c,n,Array.from({length:h+1},(_,i)=>i*PI/h),
   (p,a)=>[x+rx*sin(p)*sin(a),y-ry*cos(p),z+rz*sin(p)*cos(a)],
   (a,j)=>.84+.1*cos(a+.61)-.114*cos(PI*(j-.5)/h))
 }
 function portrait(id){
  const [skin,hair]=faces[id]
  round(skin,[0,0,0],.119,.146,.120)
  round(hair,[0,id===0?.09:.075,-.025],.137,id===0?.09:.112,.146)
  round(hair,[0,.008,-.081],.13,id===1||id===3?.139:.11,.098)
  for(const s of [-1,1])round(0x15162e,[s*.046,.014,.101],.011,.012,.008)
  if(id===1||id===3){
   for(const s of [-1,1])round(hair,[s*.108,-.019,-.057],.034,id===1?.088:.149,.077,7,4)
   if(id===1)round(hair,[0,-.024,-.168],.071,.062,.054,7,4)
  }
 }
 function shoes(x,y,z,c,white=false){
  if(white)round(0xe4d7bc,[x,y+.025,z+.043],.071,.024,.137)
  round(c,[x,y+(white?.075:.055),z+.043],.07,.055,.135)
 }
 function master(){
  const linen=0xe5d4b5,apron=0x2f4845,skin=faces[0][0]
  for(const s of [-1,1])animate(s<0?'legR':'legL',()=>{
   const x=.103*s
   animate(s<0?'shoeR':'shoeL',()=>shoes(x,0,0,0x261b21))
   limb(0x25232f,[x,.057,0],[x,.91,0],[[0,.056],[1,.092]])
  })
  animate('host',()=>{
   // Everyday shirt, a single cross-back apron, rolled sleeves.
   loft(linen,[[.82,.19,.12],[1.03,.184,.124,.004],[1.335,.222,.133,.025],
    [1.398,.158,.08,.036],[1.405,0,0,.036]],12)
   line(skin,[0,1.363,.034],[0,1.543,.067],.061,7)
   loft(apron,[[.755,.213,.155,.012],[1.02,.196,.141,.011],[1.104,.204,.144,.017]],12)
   patch(apron,[-.163,1.021,.165],[.163,1.021,.165],[.122,1.32,.166],[-.122,1.32,.166])
   for(const s of [-1,1]){
    patch(apron,[s*.087,1.317,.165],[s*.122,1.317,.165],[s*.126,1.388,.133],[s*.09,1.388,.147])
    patch(apron,[s*.126,1.388,.133],[s*.09,1.388,.147],[s*.09,1.406,.019],[s*.126,1.406,.019])
    patch(apron,[s*.163,1.021,.165],[s*.174,1.108,.076],[s*.122,1.32,.166])
   }
   at([0,1.564,.074],-.2,.07,()=>portrait(0))
  })
  const shoulder=[-.195,1.324,.02],elbow=[-.334047,1.077626,.141778],grip=[-.219,1.289,.334]
  animate('upper',()=>{
   round(linen,shoulder,.075,.071,.081,7,4)
   limb(linen,shoulder,elbow,[[0,.075],[1,.059]])
  })
  animate('fore',()=>{
   round(linen,elbow,.062,.062,.062,7,4)
   limb(linen,elbow,grip,[[0,.059],[.38,.052],[.4,.061],[.51,.06]])
   limb(skin,elbow,grip,[[.47,.045],[1,.035]])
  })
  animate('hand',()=>{
   round(skin,grip,.046,.033,.043,8,5)
  })
  animate('other',()=>{
   const shoulder=[.195,1.324,.02],elbow=[.257,1.057,.062],hand=[.254,.848,.204]
   round(linen,shoulder,.075,.071,.081,7,4)
   limb(linen,shoulder,elbow,[[0,.075],[1,.059]])
   round(linen,elbow,.06,.061,.061,7,4)
   limb(linen,elbow,hand,[[0,.059],[.46,.052],[.48,.061],[.59,.06]])
   limb(skin,elbow,hand,[[.56,.044],[1,.035]])
   round(skin,hand,.048,.051,.042)
  })
 }
 function seated(id,height,coat,trousers,collar){
  const lady=id===1||id===3,counter=id===5,bench=height===.47,skin=faces[id][0]
  const forward=counter?.185:bench?.051:.106
  const up=lady?.635:id===4?.675:.699,neck=forward+.031
  const sole=bench?0:counter?.285:.151
  if(!bench&&!counter){
   for(const s of [-1,1])line(0x9a6936,[0,.137,-.10],[s*.208,.137,.231],.012)
   line(0xc58e4c,[-.208,.137,.231],[.208,.137,.231],.014,7)
  }
  for(const s of [-1,1]){
   const x=(lady?.068:.126)*s+(lady?.042:0),z=bench?.395:.217
   const shoeX=x+(lady?.047:0)
   shoes(shoeX,sole,z,id===4?0x414152:0x261c25,id===4)
   const knee=[x+(lady?.042:0),height+.068,bench?.395:.378],hip=[s*.084,height+.078,0]
   limb(trousers,hip,knee,[[-.12,.068],[0,.087],[1,.068]])
   limb(trousers,[shoeX,sole+.067,z],knee,[[0,.055],[1,.068]])
   round(trousers,knee,.067,.068,.067,7,4)
  }
  at([0,height,0],0,0,()=>{
   const width=lady?.19:.212
   loft(coat,[[.002,.148,.118],[.103,.175,.135],[.25,lady?.157:.166,.113,forward*.32],
    [up-.18,width,.127,forward],[up-.132,.142,.081,neck],[up-.124,0,0,neck]],12)
   line(skin,[0,up-.169,forward],[0,up+.018,neck+.018],.054,7)
   if(id===2||id===1){
    const end=id===2?.218:.109
    patch(collar,[-end*.24,.12,.164],[end*.24,.12,.164],[.085,up-.147,forward+.153],[-.085,up-.147,forward+.153])
    for(const s of [-1,1]){
     patch(tint(coat,1.28),[s*end*.24,.12,.167],[s*.085,up-.147,forward+.155],[s*.118,up-.159,forward+.084])
    }
    if(id===2){
     patch(0x7a3642,[-.019,.236,.206],[.019,.236,.206],[0,.198,.197])
     patch(0x7a3642,[-.018,up-.159,forward+.159],[.018,up-.159,forward+.159],[.019,.236,.206],[-.019,.236,.206])
     patch(collar,[-.097,up-.163,forward-.095],[.097,up-.163,forward-.095],[.073,up-.12,forward-.042],[-.073,up-.12,forward-.042])
    }
   }
   if(id===4){
    round(0x935d36,[0,up-.229,forward-.09],.151,.09,.092)
    loft(collar,[[up-.185,.113,.118,forward],[up-.142,.105,.095,neck]],8)
   }
   if(id===5)loft(collar,[[up-.176,.121,.122,forward],[up-.132,.114,.106,forward]],10)
   const look=()=>at([0,up+.04,neck+.03],[0,-.28,.31,.33,.22,-.56][id],[0,.065,.132,.035,.37,.018][id],()=>portrait(id))
   if(counter)animate('guest',look)
   else look()
   const arms={
    1:[[-.178,.385,.426],[.155,.169,.245]],
    2:[[-.159,.162,.332],[.072,.222,.532]],
    3:[[-.065,.50,.319],[.066,.476,.328]],
    4:[[-.108,.326,.410],[.103,.327,.413]],
    5:[[-.094,.385,.669],[.141,.163,.33]]
   }[id]
   for(const s of [-1,1]){
    const hand=arms[s<0?0:1]
    const shoulder=[s*(width-.025),up-.193,forward]
    const elbow=id===2&&s>0?[.212,.235,.254]:
     [s*(lady?.209:.241),id===3?.294:counter&&s<0?.338:up-.446,counter&&s<0?.381:id===4?.183:forward+.093]
    round(coat,shoulder,.068,.068,.068,7,4)
    limb(coat,shoulder,elbow,[[0,.071],[1,.058]])
    round(coat,elbow,.058,.059,.058,7,4)
    limb(coat,elbow,hand,[[0,.058],[.91,.045]])
    round(skin,hand,.046,.047,.049)
   }
   if(id===1||id===3){
    const [x,y,z]=id===3?[0,.484,.314]:[-.128,.33,.436]
    loft(id===3?0x9aa496:cream,[[y,0,0,z,x],[y,.044,.044,z,x],[y+.086,.055,.055,z,x],[y+.096,.056,.056,z,x,1.12],[y+.096,.049,.049,z,x]],9)
    loft(id===3?0xa64c29:0x421d1b,[[y+.092,.05,.05,z,x],[y+.092,0,0,z,x]],9)
   }
   if(id===4)line(0xc6ae81,[0,.24,.427],[0,.433,.499],.005)
   if(id===4)for(const s of [-1,1]){
    patch(0xe4d9ba,[0,.425,.499],[s*.126,.448,.498],[s*.126,.437,.483],[0,.438,.482])
    // Open paperback in the lap of the student.
    patch(0x31544b,[0,.239,.424],[s*.132,.25,.426],[s*.132,.438,.495],[0,.424,.496])
    patch(0xf6e2b9,[0,.242,.42],[s*.123,.251,.42],[s*.123,.432,.489],[0,.424,.489])
    for(let i=0;i<6;i++){
     const y=.397-i*.019,z=.477-i*.007
     patch(0x5a3125,[s*.017,y,z],[s*.102,y,z],[s*.102,y+.005,z+.001],[s*.017,y+.005,z+.001])
    }
   }
  })
 }
 // A woven market bag rests on the bench next to the woman.
 at([-4.826,.47,-3.19],1.08,0,()=>{
  loft(0xab8560,[[0,.163,.077],[.23,.21,.094],[.264,.214,.094],[.265,0,0]],10)
  for(const d of [-.057,.057]){
   let last=[-.087,.223,d]
   for(let i=0;i<=6;i++){
    const a=i*PI/6,p=[-.087*cos(a),.248+.132*sin(a),d]
    line(0x774e31,last,p,.013,5);last=p
   }
   patch(0x88603f,[-.17,.204,d*1.091],[.17,.204,d*1.091],[.17,.221,d*1.14],[-.17,.221,d*1.14])
  }
 })
 // On the work side of the table, a briefcase sits beside the stool.
 at([-2.99,0,-3.23],.24,0,()=>{
  loft(0x342729,[[0,.185,.062],[.24,.2,.061],[.29,.192,.045],[.296,0,0]],8)
  for(const sign of [-1,1])line(0x251c22,[sign*.063,.284,0],[sign*.063,.354,0],.013)
  line(0x251c22,[-.07,.348,0],[.07,.348,0],.016)
  patch(0x644538,[-.167,.166,.036],[.167,.166,.036],[.175,.278,.033],[-.175,.278,.033])
 })
 // Canvas school bag with a cream pocket and a loop by the student's seat.
 at([2.948,0,-2.035],-1.83,0,()=>{
  loft(0x344861,[[0,.131,.088],[.065,.159,.12],[.288,.155,.116],[.376,.125,.095],[.418,.078,.062],[.425,0,0]],9)
  loft(0xb48c5d,[[.04,.096,.041,.09],[.073,.121,.057,.09],[.185,.116,.054,.09],[.2,0,0,.09]],8)
  line(0xefe0ba,[-.083,.165,.144],[.083,.165,.144],.009,5)
  for(const s of [-1,1]){
   line(0x292532,[s*.055,.391,0],[s*.038,.464,0],.012)
   line(0x24364c,[s*.073,.358,-.056],[s*.105,.19,-.173],.024)
   line(0x24364c,[s*.105,.19,-.173],[s*.099,.042,-.066],.024)
  }
  line(0x292532,[-.046,.458,0],[.046,.458,0],.014)
 })
 at([.67,0,-6.644],0,0,master)
 at([-4.78,0,-3.68],PI/2,0,()=>seated(1,.47,0x65725f,0x423840,0xe6d7be))
 at([-2.97,0,-3.68],-PI/2,0,()=>seated(2,.64,0x313a51,0x282c3c,0xe8e2d7))
 at([4.78,0,-3.68],-PI/2,0,()=>seated(3,.47,0x7c4950,0x392734,0x46243a))
 at([2.97,0,-1.54],PI/2,0,()=>seated(4,.64,0xae703d,0x374258,0xe0c297))
 at([1.19,0,-4.78],PI,0,()=>seated(5,.79,0x384f61,0x212637,0xa69b89))
}
