// Three Sakuragaoka landmarks. Local coordinates follow the street-facing
// edges of the PLATEAU outlines. Each building gets one static textured mesh.
import * as T from './three.js';
import {ground} from './geo.js';
export const replace=[1609,1634,2528,2580];
const {sin,cos,PI,min,max,hypot}=Math;
function atlas(){
  const can=document.createElement('canvas'),w=can.width=1536,h=can.height=1280;
  const c=can.getContext('2d',{alpha:false}),tiles={};
  let seed=821;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const tile=(key,x,y,W,H,paint)=>{
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,W,H);c.clip();paint(W,H);c.restore();
    tiles[key]=[(x+1)/w,1-(y+H-1)/h,(x+W-1)/w,1-(y+1)/h];
  };
  const grad=(x,y,X,Y,...colors)=>{
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  };
  // Reflected night sky, unevenly lit rooms, blinds, floor plates and fins.
  function elevation(cols,rows,kind){
    return (W,H)=>{
      const cw=W/cols,ch=H/rows,hotel=kind===1,museum=kind===2,lobby=kind===3;
      fill(0,0,W,H,grad(0,0,W,H*.24,'#192138','#456079','#20293d','#365373','#18283b'));
      for(let j=0;j<rows;j++){
        const y=j*ch,night=rand(),warm=hotel||lobby||rand()<.4;
        let a=0;
        for(let i=0;i<cols;i++){
          let x=i*cw;
          if(rand()<.26||!i||hotel)a=rand();
          const lit=lobby||a+night*.42>(hotel?.81:.76);
          const col=lit?warm?['#b7876d','#fff0c6','#d29770','#70586a']:['#a3c5e1','#e3f9ff','#99c3dd','#49566c']:['#364762','#1c253e','#233957','#4f4f6a'];
          c.globalAlpha=lit?.67+.33*rand():.29+.48*rand();
          fill(x,y,cw+.4,ch,grad(0,y,0,y+ch,...col));
          c.globalAlpha=1;
          if(lit){
            fill(x+cw*.11,y+ch*.23,cw*.74,1.6,'#fffbe5');
            if(rand()<.34)fill(x,y,cw,ch*(.18+.36*rand()),'#39436682');
            if(rand()<.64)fill(x+rand()*cw*.6,y+ch*.52,cw*.37,ch*.29,'#1d223e8c');
            if(lobby){
              for(let k=0;k<17;k++)fill(x+rand()*cw,y+ch*(.63+.13*rand()),2+rand()*6,rand()*18,'#251c32b0');
              fill(x+cw*.12,y+ch*.06,cw*.8,2.4,'#fff0c6');
            }
          }
          if(hotel||museum)fill(x,y,cw*.17,ch,'#7d7984');
          if(museum&&i%7===1)fill(x,y,cw*.82,ch,'#656b81');
          fill(x,y,1.3,ch,'#111d2e');fill(x+1.4,y,.9,ch,'#afbad2');
        }
        fill(0,y+ch*.78,W,ch*.25,hotel?'#827c81':museum?'#737989':'#172437');
        fill(0,y+ch*.77,W,1.5,'#0c1020');fill(0,y+ch*.92,W,1,'#b9c4d5');
      }
      if(!hotel&&!museum)for(let k=0;k<6;k++)fill(rand()*W,0,rand()*W*.07,H,'#8ecbff1c');
    };
  }
  tile('blue',0,0,512,768,elevation(26,34,0));
  tile('stone',512,0,512,768,elevation(21,36,1));
  tile('owada',1024,0,512,384,elevation(19,10,2));
  tile('lobby',1024,384,512,192,elevation(9,1,3));
  tile('deck',1024,576,512,192,elevation(13,3,0));
  tile('pink',0,768,640,320,(W,H)=>{
    elevation(20,4,0)(W,H);
    fill(0,0,W,H,grad(0,0,W,H,'#38167bab','#f335939a','#9519dc75','#7613a298'));
    for(let i=0;i<180;i++){
      const x=rand()*W,y=H*.5+sin(x*.013)*63+(rand()-.5)*240,r=rand()*6+1;
      c.save();c.translate(x,y);c.rotate(rand()*PI);
      c.fillStyle=rand()<.5?'#fff5f0dc':'#ff90d3ce';c.beginPath();
      c.moveTo(0,r);c.bezierCurveTo(-2*r,-r,-.5*r,-1.5*r,0,-r);
      c.bezierCurveTo(.8*r,-1.7*r,1.6*r,-r,0,r);c.fill();c.restore()
    }
    for(let y=0;y<H;y+=4)fill(0,y,W,1,'#46122480');
  });
  const type=(s,x,y,f,col,W,face='Arial,sans-serif')=>{
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=f+'px '+face;c.fillText(s,x,y,W);
  };
  function sign(key,x,y,W,H,title,bg,ink,font='Arial,sans-serif'){
    tile(key,x,y,W,H,()=>{
      fill(0,0,W,H,bg);fill(0,0,W,3,ink);fill(0,H-3,W,3,'#171423');
      c.shadowBlur=8;c.shadowColor=ink;type(title,W/2,H*.52,H*.55,ink,W*.94,font);
    })
  }
  sign('ss',640,768,896,96,'Shibuya Sakura Stage','#631053','#fff3f4');
  sign('hotel',640,864,896,96,'SKY BLUE TOWER HOTEL','#302939','#ffdda4','Georgia,serif');
  sign('center',640,960,896,96,'渋谷区文化総合センター大和田','#464954','#ffefd1','sans-serif');
  sign('planet',640,1056,576,96,'コスモプラネタリウム渋谷','#1c2250','#d1e9ff','sans-serif');
  sign('ct',640,1152,576,128,'CERULEAN TOWER','#46414c','#ffe2a8','Georgia,serif');
  tile('night',1216,1056,320,224,(W,H)=>{
    fill(0,0,W,H,grad(0,0,W,H,'#03091f','#25307e','#5555a3','#140e27'));
    for(let i=0;i<240;i++)fill(rand()*W,rand()*H,rand()*3,2,'#fffddd');
    const g=c.createRadialGradient(100,66,3,145,120,78);
    g.addColorStop(0,'#fdebcc');g.addColorStop(.48,'#ffb45b');g.addColorStop(1,'#492d5a');
    c.fillStyle=g;c.beginPath();c.arc(145,120,71,0,PI*2);c.fill();
    c.strokeStyle='#f4d792';c.lineWidth=9;c.beginPath();c.ellipse(145,120,136,24,-.38,0,PI*2);c.stroke();
    type('COSMO   PLANETARIUM',W/2,25,20,'#fff6ce',W-22);
  });
  tile('metal',0,1088,576,192,(W,H)=>{
    fill(0,0,W,H,grad(0,0,W,0,'#2f435e','#a2aec3','#626b87','#d3dfe9','#394462','#6a7891','#27384e'));
    fill(0,0,W,H,grad(0,0,0,H,'#22447699','#ffffff1a','#0e162fd9'));
    for(let j=0;j<16;j++)fill(0,j*H/16,W,1,'#10192e70');
    for(let i=0;i<44;i++)fill(i*W/44,0,1,H,'#13254266')
  });
  fill(576,1088,64,192,'white');
  const map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return {tiles,material:new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})}
}
function block(scene,atlas,name,X,Z,angle){
  const ax=cos(angle),az=sin(angle),p=[],uv=[],tint=[],idx=[],cl=new T.Color();
  function quad(a,b,c,d,col=0xffffff,key,from=0,to=1){
    const start=p.length/3;
    for(const [x,y,z] of [a,b,c,d])p.push(X+ax*x-az*z,y,Z+az*x+ax*z);
    const [l,bm,r,tp]=atlas.tiles[key]||[.397,.063,.397,.063],u=l+(r-l)*from,U=l+(r-l)*to;
    uv.push(u,bm,U,bm,U,tp,u,tp);
    cl.set(col);for(let i=0;i<4;i++)tint.push(cl.r,cl.g,cl.b);
    idx.push(start,start+1,start+2,start,start+2,start+3);
  }
  function wall(x,z,X,Z,y,Y,col,key,from=0,to=1){
    quad([x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z],col,key,from,to)
  }
  function box(x,z,X,Z,y,Y,col,key){
    const shade=new T.Color(col).multiplyScalar(.66);
    wall(X,z,x,z,y,Y,col,key);wall(x,Z,X,Z,y,Y,col,key);
    wall(x,z,x,Z,y,Y,shade,key);wall(X,Z,X,z,y,Y,shade,key);
    quad([x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z],col);
    quad([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],shade);
  }
  function drum(x,z,r,y,Y,color,n=16,key){
    for(let i=0;i<n;i++){
      const a=2*i*PI/n,b=a+2*PI/n,l=x+r*cos(a),L=x+r*cos(b),t=z+r*sin(a),Tz=z+r*sin(b);
      wall(L,Tz,l,t,y,Y,new T.Color(color).multiplyScalar(.61+.36*cos(a+2.3)),key,(n-i-1)/n,(n-i)/n);
      quad([x,Y,z],[L,Y,Tz],[l,Y,t],[x,Y,z],color);
    }
  }
  function deck(x,z,X,Z,y,Y,col){
    quad([x,y,z],[X,y,z],[X,Y,Z],[x,Y,Z],col);
  }
  function height(x,z){return ground(X+ax*x-az*z,Z+az*x+ax*z)}
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
    g.setIndex(idx);g.computeVertexNormals();
    const obj=new T.Mesh(g,atlas.material);obj.name=name;scene.add(obj);
  }
  return {quad,wall,box,drum,deck,height,finish}
}
// Rounded north corner on Route 246, and the sweeping pink ramp along
// the sloping street from Sakurazaka. The rail-side wing is elevated.
function stage(scene,atlas){
  const {box,wall,quad,drum,height,finish}=block(scene,atlas,'渋谷さくら坂・SHIBUYAタワー',242.7,271,-.392);
  const H=height(36,26),roof=H+172.4;
  // Main tower behind the podium. Upper technical floors are slightly recessed.
  box(21,1,71,39,34,roof-10,0xdedff7,'blue');
  box(22,2,70,38,roof-10,roof,0x52607c);
  for(let y=0;y<8;y++)box(21.75,1.75,70.25,38.25,roof-9+y,roof-8.84+y,0x28344d);
  box(21,1,71,39,roof-.32,roof,0xcadfff);
  for(let x=21;x<71.1;x+=2.5)box(x-.09,.82,x+.09,1.05,34,roof-9,0x8492aa);
  for(let z=2;z<=39;z+=2)box(20.75,z-.1,21.04,z+.1,34,roof-10,0x667695);
  for(const x of [21.05,70.95])for(const z of [1,39]){
    box(x-.14,z-.15,x+.14,z+.15,34,roof-1,0xbdc6ff);
    box(x-.28,z-.28,x+.28,z+.28,roof,roof+.4,0xff303b);
  }
  box(47,39.2,75,60,25,61,0xc7d7ea,'deck');
  box(48,40,73,59,61,64,0x525f78);
  // Lower mass follows the chamfer, leaving room for the narrow road below.
  const contour=[[0,3],[.4,1.4],[1.5,.2],[3,-.75],[7,-1],[71,-1],[77,38],[81,63],[56,78],[41,60],[26,41],[22,37],[18,32],[13,27],[7,20],[2,15],[.5,12],[0,9]];
  function shell(y,Y,mat,col,scale=1){
    const p=contour.map(([u,v])=>[38+(u-38)*scale,24+(v-24)*scale]);
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],len=hypot(X-x,Z-z);
      const strips=Math.ceil(len/20);
      for(let k=0;k<strips;k++){
        const dx=(X-x)/strips,dz=(Z-z)/strips;
        wall(x+(k+1)*dx,z+(k+1)*dz,x+k*dx,z+k*dz,y,Y,col,mat,0,min(1,len/strips/18));
      }
      quad([39,Y,24],[x,Y,z],[X,Y,Z],[39,Y,24],0x47516c);
      quad([39,y,24],[x,y,z],[X,y,Z],[39,y,24],0x352e49);
    }
  }
  shell(10,21.4,'lobby',0xf0cbcc,.953);
  shell(21.4,22,null,0xafa7b3,1.01);
  shell(22,35.5,'deck',0xd6c8ff);
  shell(35.5,36.2,null,0x76738a,1.012);
  shell(36.2,36.4,null,0xff96e0,1.013);
  // Cherry-petal media wall wraps around the corner.
  const curves=[[47,-1.14],[25,-1.14],[6,-1.14],[2.8,-.87],[1.31,.09],[.28,1.27],[-.12,2.9],[-.12,9],[.4,12.2],[1.9,15.1],[6.9,20.15],[13,27.18],[17.9,32.18],[22,37.2],[26,41.22],[39,57.6]];
  let len=0;
  for(let i=1;i<curves.length;i++){
    const [x,z]=curves[i-1],[X,Z]=curves[i],d=hypot(x-X,z-Z);
    wall(x,z,X,Z,22.4,32.7,0xffedff,'pink',len/110,(len+d)/110);
    wall(x*1.001-.01,z,X*1.001-.01,Z,22.13,22.35,0xff6cc2);
    len+=d;
  }
  // Continuous stainless-steel ribs over the pavement.
  for(let i=0;i<12;i++){
    const f=i/11,x=1+25*f,z=13+28*f;
    drum(x+.42,z-1.2,.27,11.2,21.4,0xb9bed3,7);
    wall(x-.03,z,x+.12,z-.09,22.4,35.5,0xe1c6f3);
  }
  for(let x=6;x<71;x+=5.25)drum(x,.58,.32,10,21.4,0x8d8d9c,8);
  drum(4.7,4,4.2,33,66,0x762fb4,24);
  for(let i=0;i<26;i++){
    const a=PI*2*i/26;
    drum(4.7+4.24*cos(a),4+4.24*sin(a),.063,33,65.9,i%3?0xdb74ff:0xffcedd,4);
  }
  drum(4.7,4,4.35,65.7,66.2,0xffb0ff,24);
  wall(40,-1.29,8,-1.29,24.25,27.53,0xffffff,'ss');
  wall(2.5,16.8,20,36.8,22.2,25.2,0xffffff,'ss');
  wall(25,41,37,57,18.5,20.6,0xffffff,'ss');
  // Ascending curved deck, built as separate deck, rail and light ribbons.
  const arc=t=>[8+17*t-3.1*sin(PI*t),18+13*t+6.0*sin(PI*t),25+4.6*t];
  for(let i=0;i<30;i++){
    const [x,z,y]=arc(i/30),[X,Z,Y]=arc((i+1)/30);
    for(const [a,b,c] of [[-.7,0,0x9897b2],[0,.1,0xffb7f3],[.1,1.03,0x784e8e],[1.03,1.17,0xff93d3]]){
      quad([x,y+a,z],[X,Y+a,Z],[X,Y+b,Z],[x,y+b,z],c)
    }
    quad([x,y,z],[X,Y,Z],[X+3,Y,Z-2.2],[x+3,y,z-2.2],0x8d7085)
  }
  // The central block runs parallel to the rail line.
  for(const [y,Y,key,col] of [[29,36,'deck',0xc9cfee],[36,37,null,0x9da7ba],[37,54,'deck',0xb9cee4]]){
    wall(81,62,111,196,y,Y,col,key);wall(96,181,56,78,y,Y,col,key);
    wall(111,196,96,181,y,Y,col,key);
    quad([56,Y,78],[81,Y,62],[111,Y,196],[96,Y,181],0x515b74);
    quad([56,y,78],[81,y,62],[111,y,196],[96,y,181],0x413f56);
  }
  finish();
  const s=block(scene,atlas,'渋谷さくら坂・SAKURAタワー',328.4,408.2,.255);
  s.box(1,1,54,38,26,46,0xffddf3,'deck');
  s.box(1,1,54,38,46,47,0xffbfda);
  s.box(5,4,51,34,47,144,0xedcfae,'blue');
  for(let i=0;i<18;i++)s.box(4.9+i*2.7,3.75,5.17+i*2.7,34.25,47,144,0x918c93);
  s.box(6,5,50,33,144,146,0x8f8e97);
  s.wall(41,.85,12,.85,35,38,0xffffff,'ss');
  s.finish();
}
function cerulean(scene,atlas){
  const {box,wall,quad,drum,deck,height,finish}=block(scene,atlas,'青空タワー東急ホテル',66.7,340.3,-.376);
  const y=height(15,2)+2.8,H=y+160.5;
  // Tower in a pale stone grid. The hotel rooms above the middle recessed
  // services band have taller jambs and a warmer colour temperature.
  box(3,4,46,41,y+13,H-7,0xdad6e9,'stone');
  box(4,5,45,40,H-7,H,0x938a8e);
  box(8,8,43,37,H,H+2,0x657187);
  for(const z of [3.72,41])for(const [x,X] of [[2.9,4.25],[14.2,14.8],[33.3,33.9],[44.2,46.1]]){
    box(x,z,X,z+.33,y+13,H-6,0x8e8894);
  }
  for(const x of [2.8,45.9]){
    for(let i=0;i<3;i++)box(x,16+i*4,x+.5,18+i*4,y+13,H,0x8e8894);
    box(x,30,x+.5,39,y+13,H-7,0x91888e);
  }
  for(const Y of [y+14,y+74,H-11,H-7]){
    box(2.75,3.65,46.25,41.25,Y,Y+1.46,0x28364b);
    box(2.64,3.54,46.36,41.36,Y+1.46,Y+1.89,0xc0b4ab);
  }
  for(const x of [4.5,44.5])for(const z of [5.5,39.5])drum(x,z,.28,H,H+.62,0xff6764,6);
  // Recessed glass lobby behind the portico, with a central revolving door.
  box(.5,4,52,27,22,y+.1,0x565465);
  box(1,27,41,46,22,y+13,0xa9a9bd,'deck');
  box(1,5,51.6,26,y,y+9.4,0xffe8c2,'lobby');
  box(0,.25,56,28,y+9.4,y+15,0x95949f);
  box(.28,-.04,55.75,28,y+13.3,y+14.43,0x283341);
  for(let i=0;i<27;i++)box(.4+i*2.1,.08,.51+i*2.1,.4,y+9.4,y+13.3,0x565569);
  drum(18,4.9,2.1,y,y+4.6,0xb3b2ac,18,'lobby');
  drum(18,4.9,2.24,y+4.6,y+4.93,0xfbd795,18);
  for(const x of [1.5,7.2,29.2,36,42,49,55])box(x-.76,.5,x+.76,5.1,23,y+9.41,0x777584);
  for(let i=0;i<6;i++)box(.6,.22,55.75,.36,y+9.6+i*.64,y+9.62+i*.64,0x575867);
  wall(32,.02,4,.02,y+9.8,y+12.8,0xffffff,'hotel');
  // Curved porte-cochère and polished brass edge.
  const arc=t=>[18+13.3*sin(t),3.15-7.95*cos(t)];
  for(let i=0;i<30;i++){
    const [x,z]=arc(-PI/2+i*PI/30),[X,Z]=arc(-PI/2+(i+1)*PI/30);
    for(const [a,b,col] of [[4.9,5.08,0xffde93],[5.08,6.52,0x756b72],[6.52,6.68,0xffce8a]]){
      wall(X,Z,x,z,y+a,y+b,col);
    }
    for(const h of [4.9,6.68])quad([x,y+h,z],[X,y+h,Z],[X,y+h,5.1],[x,y+h,5.1],h>6?0x616775:0x9a7360);
    if(i%2===0)drum(x*.9+1.8,z*.8+.7,.14,y+4.84,y+4.91,0xffe6c6,6);
  }
  for(const x of [7.4,28.6])drum(x,-.76,.43,24,y+5,0xb39b82,10);
  // Broad staircase and two escalators climb from sloping 246 to the lobby.
  box(5.5,2,33,5.2,24,y+.09,0x81797b);
  for(let i=0;i<19;i++){
    const z=-6+i*.43,top=y+.1-(18-i)*.164;
    box(8.45,z,21,z+.43,25.6,top,i%2?0x8a8391:0x756f7d);
    box(21.2,z,26.8,z+.43,25.3,top,0x454857);
    if(i%4===3)wall(20.9,z-.01,8.55,z-.01,top-.08,top-.027,0xffce92);
  }
  for(const x of [8.26,21,24,26.94]){
    for(const [a,b,col] of [[-.22,.83,0x394357],[.83,.94,0xe4b77c],[.94,1.04,0x161b27]]){
      for(const u of [x-.1,x+.1])quad([u,y-3+a,-6],[u,y+a,2.2],[u,y+b,2.2],[u,y-3+b,-6],col)
      deck(x-.1,-6,x+.1,2.2,y-3+b,y+b,col)
    }
  }
  for(const [x,X] of [[0,7],[28,37],[38,55]]){
    const g=height((x+X)/2,-2);
    box(x,-3,X,3,g-1.3,g+.68,0x514957);
    for(let i=x+.4;i<X;i+=.78)drum(i,-2.36,.56,g+.5,g+1.38+.12*sin(i*3),i%3>1.5?0x315652:0x344742,7);
    box(x,-3.2,X,-3,g+.1,g+.18,0xffcf94);
  }
  for(const x of [1.7,6,29,34,40,51]){
    const g=height(x,-4.6);
    drum(x,-4.6,.12,g-.25,g+2.8,0x434552,7);drum(x,-4.6,.2,g+2.8,g+3.37,0xffe8b3,8);
    drum(x,-4.6,.21,g+3.37,g+3.48,0x454252,8);
  }
  box(.18,-3.3,6.1,-2.77,27.63,29.34,0x474249);
  wall(6.1,-3.34,.18,-3.34,27.8,29.15,0xffffff,'ct');
  wall(.14,-3.3,.14,3,27.8,29.15,0xffffff,'ct');
  wall(47,.05,34,.05,y+10,y+12.7,0xffffff,'ct');
  finish()
}

function owada(scene,atlas){
  const {box,wall,quad,drum,height,finish}=block(scene,atlas,'渋谷区文化総合センター大和田',110.5,448.1,.245);
  const g=height(1,10)+.16;
  // Lower auditorium and glazed north wing.
  box(16,-39,39,.7,28,g+28,0xe1e5fb,'owada');
  box(16.8,-38.2,38,-1,g+28,g+30,0x596782);
  for(let i=0;i<12;i++)box(15.7,-38+i*3,16.3,-37.75+i*3,30,g+27.9,0x9396a7);
  box(11,-9,16,1,29,g+23,0x9297a6);
  box(3.25,.5,43,39,29,g+6.9,0xfbe6d7,'lobby');
  box(0,.1,44,40,g+6.9,g+8,0x686d81);
  box(0,.6,43.7,39.5,g+8,g+41.6,0xf1f1ff,'owada');
  box(1,2,42,38,g+41.6,g+42,0xafbdd0);
  box(25,3,39,34,g+42,g+47,0x687688);
  for(let i=0;i<12;i++){
    const z=1.1+3.4*i;
    if(i%2===0)drum(.75,z,.44,31,g+6.95,0xb2adab,12);
    box(-.19,z,.07,z+.21,g+8,g+41.74,0xabb1c0);
    box(43.7,z,43.91,z+.21,g+8,g+41.74,0xabb1c0);
    if(i%2===0)box(-.85,z+.55,2.85,z+.68,g+6.56,g+6.74,0xffdfa9);
  }
  for(let i=0;i<5;i++){
    const x=3+i*9.4;
    box(x,0,x+.28,1,g+8,g+41.7,0x9fa7b7);
    box(x,39,x+.28,40.1,g+8,g+41.7,0x9fa7b7);
  }
  // Seamed stainless steel planetarium sphere above a stepped silver drum.
  const xx=14.7,zz=15.5,r=10.9,cy=g+41.9;
  drum(xx,zz,11.35,g+39.6,g+42.3,0x667a9c,32);
  drum(xx,zz,11.45,g+42.3,g+42.52,0xbbe7ff,32);
  const point=(u,v)=>[xx+r*cos(u)*cos(v),cy+r*sin(v),zz+r*sin(u)*cos(v)];
  for(let i=0;i<32;i++)for(let j=0;j<9;j++){
    const u=2*PI*i/32,U=2*PI*(i+1)/32,v=j*PI/18,V=(j+1)*PI/18;
    quad(point(U,v),point(u,v),point(u,V),point(U,V),0xffffff,'metal',1-(i+1)/32,1-i/32);
  }
  // Entrance canopy with soft linear lights, sign band, digital display.
  box(-2.2,1,3.65,23.1,g+4.23,g+4.86,0x464c64);
  box(-2.25,1,3.65,23.1,g+4.21,g+4.33,0xffdfb7);
  wall(-2.24,1,-2.24,23.1,g+4.31,g+6.64,0xffffff,'center');
  wall(-.26,4,-.26,21,g+8.01,g+10.84,0xffffff,'planet');
  wall(42,-.04,24,-.04,g+8,g+10.68,0xffffff,'planet');
  wall(21,40.2,39,40.2,g+8,g+10.68,0xffffff,'planet');
  for(const z of [1,5.5,10,14.5,19,23]){
    box(3.0,z,3.35,z+.12,g,g+4.25,0x8c7f7a);
    box(3.0,z,3.28,z+4.55,g+3.9,g+4.09,0xcedce2);
    box(-3.1,z,-2.84,z+.26,g-.5,g+.84,0x596576);
    box(-3.1,z,-2.84,z+.26,g+.69,g+.85,0xffe5c5);
  }
  for(const z of [1.8,27.2]){
    box(-1.87,z,.5,z+5,g-.4,g+3.95,0x26273d);
    wall(-1.9,z+.12,-1.9,z+4.88,g+.48,g+3.84,0xffffff,'night');
    wall(-1.9,z+5.02,.45,z+5.02,g+.48,g+3.84,0xffffff,'night');
    wall(.45,z-.03,-1.9,z-.03,g+.48,g+3.84,0xffffff,'night');
  }
  box(-4.5,.5,-3.75,1.2,g-.5,g+5.6,0x4b5267);
  wall(-4.55,.5,-4.55,1.2,g+2.38,g+5.6,0xffffff,'night');
  wall(-4.5,1.24,-.2,1.24,g+4,g+5.6,0xffffff,'planet');
  wall(-.2,.46,-4.5,.46,g+4,g+5.6,0xffffff,'planet');
  finish();
}
export function sakuraHills(scene){
  const materials=atlas();
  stage(scene,materials);cerulean(scene,materials);owada(scene,materials);
}
