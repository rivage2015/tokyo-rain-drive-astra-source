// An original night-shift driver. Dimensions in metres, seated at the
// right-hand wheel. Two baked-colour meshes keep the cabin inexpensive.
import * as T from './three.js';
const {cos,sin,sqrt,PI,max,min}=Math;
const ink=0x15162e,hair=0x22213d,teal=0x125359,sea=0x157478,
  navy=0x0c3442,gold=0xffca62,ivory=0xfff8eb,coral=0xec474b,
  skin=0xffcead;
const fabric=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
let uniform,head;
function shapes(){
 const xyz=[],colors=[],index=[],c=new T.Color();
 function add(g,col){
   const {position:p,normal:n}=g.attributes,o=xyz.length/3;
   c.setHex(col);
   for(let i=0;i<p.count;i++){
     const x=n.getX(i),y=n.getY(i),z=n.getZ(i);
     const m=.74+.18*y-.1*z+.06*x,rim=max(0,.62*x+.2*y+.76*z)**3;
     xyz.push(p.getX(i),p.getY(i),p.getZ(i));
     colors.push(c.r*m+.016*rim,c.g*m+.05*rim,c.b*(m+.12)+.106*rim);
   }
   for(const i of g.index.array)index.push(i+o);
   g.dispose();
 }
 function oval(col,x,y,z,rx,ry,rz,roll=0,n=8,h=5){
   add(new T.SphereGeometry(1,n,h).scale(rx,ry,rz).rotateZ(roll).translate(x,y,z),col);
 }
 function pipe(col,p,q,r,v=r,n=7){
   const a=new T.Vector3(...p),b=new T.Vector3(...q),d=b.clone().sub(a),m=a.lerp(b,.5);
   const g=new T.CylinderGeometry(v,r,d.length(),n,1,true);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
   add(g.translate(m.x,m.y,m.z),col);
 }
 function stripe(col,pts,r){
   for(let i=1;i<pts.length;i++)pipe(col,pts[i-1],pts[i],r,r,5);
 }
 function loft(col,rows,n=18){
   const p=[],ix=[];
   for(const [y,rx,rz,z] of rows){
     const k=p.length/3;
     for(let i=0;i<n;i++){
       const a=i*2*PI/n;
       p.push(rx*sin(a),y,z-rz*cos(a));
       const u=k+i,v=k+(i+1)%n;
       if(k)ix.push(u-n,u,v-n,v-n,u,v);
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
   g.computeVertexNormals();add(g,col);
 }
 function finish(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 return {oval,pipe,stripe,loft,finish};
}
function blazer(){
 const {oval,pipe,stripe,loft,finish}=shapes();
 loft(teal,[[.56,.17,.118,.006],[.75,.133,.108,-.002],[.94,.176,.128,-.016],
     [1.003,.189,.113,-.026],[1.056,.14,.074,-.035],[1.085,.055,.065,-.046]],16);
 oval(ivory,0,.989,-.140,.081,.105,.021,0,10);
 pipe(skin,[0,1.025,-.052],[0,1.169,-.059],.054,.049,10);
 for(const side of [-1,1]){
   const s=side;
   oval(sea,.084*s,.973,-.132,.038,.109,.015,-s*.56);
   oval(ivory,.054*s,1.052,-.119,.039,.055,.033,-s*.54);
   const arm=[s*.18,.984,-.026],el=[s*.226,.79,-.244];
   const hand=[s*.157,.948+.077*cos(.36),-.53-.077*sin(.36)];
   const wrist=[s*.172,.984,-.51];
   oval(teal,...arm,.079,.08,.087);
   oval(sea,s*.169,1.046,-.022,.077,.022,.041,-s*.18);
   oval(gold,s*.152,1.065,-.019,.012,.006,.012);
   pipe(teal,arm,el,.079,.058,8);oval(teal,...el,.061,.061,.061);
   pipe(navy,el,wrist,.062,.041,8);
   const v=t=>el.map((a,k)=>a+(wrist[k]-a)*t);
   pipe(gold,v(.79),v(.835),.048,.047);
   pipe(ivory,v(.96),v(1.05),.043,.042);
   oval(ivory,...hand,.043,.051,.038,s*.35);
   oval(ivory,s*.134,1.004,-.535,.018,.036,.019,-s*.47);
   for(let j=0;j<3;j++)oval(ivory,s*(.16-.009*j),1.013+j*.014,-.584,.021,.011,.013);
   // Thigh visible just above the cushion.
   pipe(navy,[s*.09,.628,.02],[s*.116,.618,-.424],.092,.082);
 }
 stripe(ink,[[.183,1.037,.055],[.145,1.026,-.12],[.041,.9,-.154],[-.132,.65,-.101]],.018);
 oval(coral,0,1.079,-.059,.113,.042,.109,.084,14,6);
 oval(0xff7265,.092,1.046,-.158,.036,.061,.021,-.97);
 oval(coral,.074,1.017,-.159,.026,.057,.019,.4);
 oval(0xff6e61,.04,1.054,-.165,.042,.034,.026,.2);
 oval(gold,.041,1.054,-.189,.014,.014,.006);
 return finish();
}
function portrait(){
 const {oval,pipe,stripe,loft,finish}=shapes();
 // Akari's face is shared by the cab, Elise and walking model.
 const chestnut=0x563938,dark=0x30212a,tips=0x40313b,glint=0x98675a;
 oval(tips,0,.005,.049,.151,.137,.118,0,20,12);
 loft(0xffe1c8,[[-.147,.009,.016,-.056],[-.132,.046,.06,-.049],[-.103,.085,.088,-.031],
   [-.064,.115,.114,-.015],[.009,.124,.127,-.009],[.087,.114,.108,-.008],[.132,.062,.064,0]],28);
 oval(chestnut,0,.079,.016,.145,.097,.159,0,18,9);
 for(const s of [-1,1]){
   // Different lengths at the nape keep the ends of the bob curled inward.
   oval(dark,s*.119,-.021,.018,.049,.13,.123,s*.07,12,8);
   oval(tips,s*.142,-.043,.029,.033,.096,.089,s*.16,12,8);
   oval(chestnut,s*.124,.016,-.06,.036,.098,.061,s*.16,12,8);
   oval(0xffccb1,s*.122,-.05,-.064,.017,.037,.019);
   oval(gold,s*.127,-.078,-.08,.006,.007,.006);
   oval(0xffc8b1,s*.072,-.047,-.106,.016,.004,.003,s*.18);
   const x=s*.052;
   oval(0x34191d,x,-.005,-.121,.035,.024,.013,s*.09,14,8);
   oval(0xfff7ef,x,-.009,-.124,.033,.022,.012,s*.08,14,8);
   oval(0x43252c,x,-.008,-.133,.02,.022,.008,0,14);
   oval(0xae7563,x,-.015,-.136,.017,.014,.006);
   oval(0x311b22,x,-.004,-.139,.012,.014,.005);
   oval(0xfffcf8,x+.004,.004,-.145,.0045,.0045,.002);
   oval(0xffebcf,x-.011,-.018,-.142,.0028,.0028,.002);
   stripe(0x321921,[[s*.023,.001,-.137],[s*.038,.013,-.14],[s*.057,.016,-.139],[s*.075,.01,-.132],[s*.091,.004,-.119]],.0029);
   stripe(0x563334,[[s*.032,.043,-.13],[s*.05,.047,-.127],[s*.071,.045,-.116],[s*.09,.037,-.099]],.0018);
   oval(chestnut,s*.087,.067,-.096,.033,.073,.041,s*.46,14,8);
   oval(chestnut,s*.107,-.008,-.079,.018,.055,.036,-s*.21,12);
   stripe(chestnut,[[s*.117,-.02,-.103],[s*.104,-.041,-.105],[s*.087,-.055,-.101]],.0036);
   oval(glint,s*.084,.064,-.135,.011,.002,.002,s*.12);
 }
 oval(0xf2bb9c,0,-.046,-.133,.004,.006,.004);
 stripe(0xa95045,[[-.017,-.078,-.125],[-.01,-.081,-.126],[0,-.082,-.127],[.01,-.081,-.126],[.017,-.078,-.125]],.0015);
 // Tapered central fringe under the existing cap.
 loft(chestnut,[[.004,.001,.001,-.142],[.011,.012,.008,-.141],[.027,.024,.014,-.14],
   [.052,.033,.021,-.133],[.087,.035,.027,-.121],[.112,.028,.024,-.115]],14);
 stripe(0x41272c,[[.022,.084,-.144],[.018,.05,-.152],[.009,.024,-.152],[0,.006,-.144]],.0012);
 for(const x of [-.019,-.009,.004,.014])oval(glint,x,.063,-.153,.003,.005,.002);
 loft(navy,[[.092,.149,.146,.001],[.114,.15,.15,0]],24);
 loft(teal,[[.112,.148,.15,0],[.146,.167,.171,-.004],[.167,.151,.15,-.009],[.184,.088,.083,-.01],[.189,0,0,0]],24);
 oval(ink,0,.094,-.111,.145,.016,.109,0,22,5);
 loft(gold,[[.102,.152,.153,0],[.111,.152,.154,0]],24);
 for(const s of [-1,1]){
   oval(gold,s*.15,.109,0,.007,.012,.012);
   oval(gold,s*.036,.137,-.169,.036,.007,.004,.25*s);
   oval(0xebad54,s*.03,.126,-.166,.024,.004,.006,.28*s);
 }
 oval(gold,0,.139,-.17,.026,.025,.007,0,12);
 oval(navy,0,.139,-.176,.021,.021,.005,0,12);
 for(let i=0;i<5;i++){
   const t=PI*2*i/5;
   pipe(gold,[0,.139,-.182],[sin(t)*.018,.139+cos(t)*.018,-.182],.008,.0006,5);
 }
 return finish();
}
export function makeChauffeur(){
 uniform??=blazer();head??=portrait();
 const group=new T.Group(),body=new T.Mesh(uniform,fabric),face=new T.Mesh(head,fabric);
 group.name='雨景交通｜乗務員';group.position.x=.423;
 face.position.set(0,1.255,-.06);group.add(body,face);
 group.userData.drive=(speed,steer,brake,dt=.016)=>{
   const response=1-Math.exp(-6*dt);
   face.rotation.y+=(-.17*(steer||0)-face.rotation.y)*response;
   face.rotation.x+=((brake&&speed>1?-.046:0)-face.rotation.x)*response;
 };
 return group;
}

// The same cap, face and scarf as the seated chauffeur for the transfer shot.
export function transferGuest(host){
 const root=new T.Group(),body=shapes(),coat=host?teal:0x364562;
 body.loft(coat,[[.75,.18,.12,0],[.95,.15,.11,0],[1.19,.207,.122,0],[1.24,.15,.074,0]],12);
 body.pipe(skin,[0,1.2,0],[0,1.37,0],.056);
 if(host){
  head??=portrait();
  const face=new T.Mesh(head,fabric);face.position.set(0,1.435,-.012);root.add(face);
  body.oval(coral,0,1.24,-.084,.112,.042,.067);
 }else{
  body.oval(skin,0,1.405,-.025,.119,.146,.12);
  body.oval(hair,0,1.48,0,.137,.112,.146);
  body.oval(hair,0,1.413,.056,.13,.11,.098);
  for(const i of [-1,1])body.oval(ink,i*.046,1.419,-.135,.011,.012,.008);
  root.scale.setScalar(1.08);
 }
 root.add(new T.Mesh(body.finish(),fabric));
 const limbs=[];
 for(const i of [-1,1]){
  const leg=shapes(),arm=shapes();
  leg.pipe(host?ink:0x243049,[0,0,0],[0,-.726,.012],.088,.052);
  leg.oval(0x171628,0,-.748,-.049,.07,.056,.135);
  arm.pipe(coat,[0,0,0],[.038*i,-.48,-.055],.071,.044);
  arm.oval(host?ivory:skin,i*.037,-.518,-.069,.048,.079,.048);
  const foot=new T.Mesh(leg.finish(),fabric),hand=new T.Mesh(arm.finish(),fabric);
  foot.position.set(i*.09,.8,0);hand.position.set(i*.187,1.18,0);
  root.add(foot,hand);limbs.push({i,foot,hand});
 }
 root.userData.seated=f=>{
  for(const {foot,hand} of limbs){
   foot.rotation.x=1.14*f;foot.scale.y=1-.46*f;
   hand.rotation.x=.62*f;
  }
 };
 root.userData.step=a=>{for(const {i,foot,hand} of limbs){foot.rotation.x=i*a;hand.rotation.x=-i*a*.9}};
 return root;
}
