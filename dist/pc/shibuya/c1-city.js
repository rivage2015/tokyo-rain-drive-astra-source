import {paintSkyline,W,H} from './c1-skyline.js?v=c1-build107';
// C1 at night. Scenery is built in short, deterministic sections of chainage.
// Roadside architecture is illustrative and does not enter the driving surface.
import * as T from './three.js';
import {makeTower,towerWindow,roofLimit} from './c1-tower.js?v=ramp78';
import {prepareBudokan,budokanClearing} from './c1-budokan.js?v=ramp78';
import {prepareKasumi,kasumiClearing} from './c1-kasumi.js?v=ramp78';
import {at,exitAt,loopAt,tourRoad,branchStart,GINZA_START,GINZA_END,SHIBA_START,SHIBA_END,KASUMI_OPEN,CHIYODA_START,entryLength,loopLength} from './c1-path.js?v=ramp78';
import {OPPOSITE,hasOpposite} from './c1-opposite.js?v=ramp78';
const {sin,cos,abs,max,min,floor,ceil,hypot,PI}=Math;
const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const point=(p,l=0,d=0)=>[p.x+cos(p.a)*l+sin(p.a)*d,p.z+sin(p.a)*l-cos(p.a)*d];
const up=(q,y)=>[q[0],y,q[1]];
const sheen=[0x96edff,0xff6859,0xffce82,0x6ed5fa,0xef93e4,0x62fff0];

// One speculative job per approach. It never delays a direct start, and
// cancellation, timeout and unsupported contexts all leave the same fallback.
export function startSkyline(high=true){
 let worker,timer,result;
 function stop(){
   clearTimeout(timer);
   if(worker){
     worker.onmessage=worker.onerror=worker.onmessageerror=null;
     worker.terminate();worker=null;
   }
 }
 function cancel(){
   stop();result?.bitmap?.close?.();result=null;
 }
 function take(){
   if(!result){cancel();return null}
   try{
     const {bitmap,uv}=result;
     if(bitmap.width!==W||bitmap.height!==H||uv?.fronts?.length!==8||uv.signs?.length!==12||uv.crowns?.length!==6)return null;
     // Keep the CanvasTexture path, including WebGL's normal vertical flip.
     const canvas=document.createElement('canvas');
     canvas.width=W;canvas.height=H;
     canvas.getContext('2d').drawImage(bitmap,0,0);
     return {canvas,uv,high};
   }catch{return null}
   finally{cancel()}
 }
 if(typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&
    typeof OffscreenCanvas.prototype.transferToImageBitmap==='function'){
   try{
     worker=new Worker(new URL('./c1-skyline-worker.js?v=c1-build107&high='+(high?1:0),import.meta.url),{type:'module'});
     worker.onerror=worker.onmessageerror=e=>{e.preventDefault?.();cancel()};
     worker.onmessage=({data})=>{
       stop();result=data;
       // Covers a paused tour or a renderer abandoned on a title change.
       timer=setTimeout(cancel,60000);
     };
     timer=setTimeout(cancel,10000);
   }catch{cancel()}
 }
 return {cancel,take};
}

// Check an enclosing radius against the entire path, including the on-ramp
// near Tanimachi and adjacent pieces of the loop. The margin includes the
// sampling interval, the shoulder and the maximum projecting canopy.
function* reserve(){
 const buckets=new Map(),key=(i,j)=>i*65536+j;
 const sample=(x,z,R,add)=>{
   const i=floor(x/96),j=floor(z/96);
   if(add){
     const k=key(i,j);if(!buckets.has(k))buckets.set(k,[]);
     buckets.get(k).push([x,z,R]);return;
   }
   for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
     const list=buckets.get(key(a,b));if(!list)continue;
     for(const [X,Z,B] of list)if((x-X)**2+(z-Z)**2<(R+B)**2)return false;
   }
   return true;
 };
 // A shared envelope centred on the median retains the original setback
 // on both sides, including on the inside of a bend.
 for(let d=-125;d<=entryLength+loopLength+10;d+=5){
   if(d%500===0)yield;
   const mid=hasOpposite(d)?OPPOSITE*.5:0;
   const p=loopAt(d,mid);sample(p.x,p.z,11+mid,true);
 }
 // Reserve both exit corridors independently of the currently selected tour.
 for(const [start,end,shiba] of [[GINZA_START,GINZA_END,false],[SHIBA_START,SHIBA_END,true]]){
   for(let d=start;d<=end+380;d+=5){
     if((d-start)%500===0)yield;
     const p=loopAt(d,5),e=exitAt(d,0,shiba);
     sample(p.x,p.z,17,true);sample(e.x,e.z,12,true);
   }
 }
 return sample;
}

export function makeExpressCity(scene){
 const work=prepareExpressCity(scene);
 let next;do{next=work.next()}while(!next.done);
 return next.value;
}

// Keep a single scene, atlas and seeded generator across frames. A direct
// motorway start can finish the same work without painting a partial city.
export function* prepareExpressCity(scene,job=null,high=true){
 const cached=job?.take(),ready=cached?.high===high?cached:null;
 const canvas=ready?.canvas??document.createElement('canvas');
 const A=ready?.uv??(yield* paintSkyline(canvas,high));
 A.map=new T.CanvasTexture(canvas);
 A.map.colorSpace=T.SRGBColorSpace;A.map.anisotropy=2;
 yield;
 const clear=yield* reserve();
 const material=new T.MeshBasicMaterial({map:A.map,alphaTest:.36,vertexColors:true,side:T.DoubleSide});
 const group=new T.Group();group.name='首都高 ｜ 都心の街灯り';scene.add(group);
 const tileCount=ceil(loopLength/100),step=loopLength/tileCount,waterline=-10.6;
 const live=new Map(),color=new T.Color();
 yield;
 const landmark=makeTower(scene);
 yield;
 const budokan=yield* prepareBudokan(scene,A);
 yield;
 const kasumi=yield* prepareKasumi(scene);
 yield;
 function* build(index){
   const i=index<0?index:index%tileCount, d0=entryLength+i*step;
   const r=seed(Math.imul(i,349873)+569219),pick=a=>a[floor(r()*a.length)];
   const pos=[],uv=[],rgb=[],indices=[];
   const quad=(a,b,c,d,col=0xffffff,t=A.white)=>{
     const n=pos.length/3;pos.push(...a,...b,...c,...d);
     const [u,v,U,V]=t;uv.push(u,v,U,v,U,V,u,V);
     color.setHex(col);
     for(let j=0;j<4;j++)rgb.push(color.r,color.g,color.b);
     indices.push(n,n+1,n+2,n,n+2,n+3);
   };
   const panel=(a,b,y,Y,c,t)=>quad(up(a,y),up(b,y),up(b,Y),up(a,Y),c,t);
   const ring=(p,w,l)=>[point(p,-w,-l),point(p,w,-l),point(p,w,l),point(p,-w,l)];
   function box(p,w,l,y,Y,col,cap=col){
     const q=ring(p,w,l);
     for(let k=0;k<4;k++)panel(q[k],q[(k+1)%4],y,Y,col);
     quad(...q.map(t=>up(t,Y)),cap);
   }
   function tower(p,w,l,y,Y,bank,base=y,roof=Y){
     const q=ring(p,w,l),floors=max(1,Math.round((Y-y)/3.44)),bands=ceil(floors/12);
     for(let k=0;k<4;k++){
       const a=q[k],b=q[(k+1)%4],shade=k%2===0?0xfff5ed:0xa6bcd8;
       for(let j=0;j<bands;j++){
         const [x,z,X,Z]=A.fronts[(bank+4*(j%2))%8];
         const v=(Z-z)*min(1,floors/(12*bands)),u=(X-x)*min(1,(k%2?l:w)/15);
         const ox=x+(X-x-u)*r();
         const bottom=y+(Y-y)*j/bands,top=y+(Y-y)*(j+1)/bands;
         panel(a,b,bottom,top,shade,[ox,z,ox+u,z+v]);
         if(high){
           // Shadow at street level, sky fill above; one gradient over the whole
           // building, including setback segments. No AO camera or geometry.
           const start=rgb.length-12,side=[1,.90,.80,.96][k];
           for(let v=0;v<4;v++){
             const h=max(0,min(1,((v<2?bottom:top)-base)/max(1,roof-base)));
             const q=.69+.31*Math.sqrt(h),idx=start+v*3;
             rgb[idx]*=q*side*(.96+.04*h);
             rgb[idx+1]*=q*side;
             rgb[idx+2]*=q*side*(1+.045*h);
           }
         }
       }
     }
     quad(...q.map(t=>up(t,Y)),0x28293c);
   }
   function cityBlock(p,w,l,Y,near){
     const variant=floor(8*r()),neon=pick(sheen),top=Y>65;
     const office=/神田橋|霞が関|竹橋|日本橋|汐留/.test(name);
     const housing=/高樹町|西麻布|飯倉|一ノ橋/.test(name);
     const bank=office?[0,2,3,5,7][variant%5]:housing&&near?[1,6,3][variant%3]:variant;
     const accent=office?0xb6cddd:housing?0xcab297:neon;
     const base=waterline-.8;
     const stepped=top&&r()<.58;
     const y=stepped?Y*.73:Y;
     tower(p,w,l,base,y,bank,base,Y);
     if(stepped){
       box(p,w+.07,l+.07,y-.42,y,accent);
       tower(p,w*.82,l*.86,y,Y,bank,base,Y);
       w*=.82;l*=.86;
     }
     if(near||top){
       box(p,w*.55,l*.45,Y-.12,Y+1.2+r()*2.6,0x161e33,0x41445b);
       if(near){
         // Machine-room louvres, maintenance rails and service cores facing the viaduct.
         const side=p.x*cos(p.a)+p.z*sin(p.a)>here.x*cos(p.a)+here.z*sin(p.a)?-1:1;
         const edge=side*(w+.025),bay=side*(w*.55+.025);
         panel(point(p,bay,-l*.32),point(p,bay,l*.32),Y+.22,Y+1.15,0xccdada,A.vent);
         panel(point(p,edge,-l),point(p,edge,l),Y-.84,Y-.53,0x525f74);
         panel(point(p,edge,-l),point(p,edge,l),Y-.53,Y-.44,0xa1aaba);
         if(variant%2===0){
           const h=min(Y-.9,here.y+7);
           panel(point(p,edge,l*.5),point(p,edge,l*.5+1.8),base,h,0x364055);
           for(let j=h-1;j>max(base,here.y-10);j-=3.44)
             panel(point(p,edge+side*.04,l*.5+.35),point(p,edge+side*.04,l*.5+1.46),j-.7,j,0xffcd86);
         }
       }
       if(top){
         const q=ring(p,w+.08,l+.08);
         for(let k=0;k<4;k++)panel(q[k],q[(k+1)%4],Y-.38,Y,accent);
         for(let k=0;k<4;k+=2){
           const [x,z]=q[k];box({x,z,a:0},.30,.30,Y,Y+.75,0xff3d29);
         }
         if(r()<.36)box(p,.29,.29,Y,Y+13,0x8e9fb6);
       }
       if(near&&r()<.58){
         const id=floor(r()*A.signs.length),b=min(w-.5,8.8),h=b*.60;
         const B=Y+.51;
         for(const k of [-.78,.78]){
           panel(point(p,b*k-.09,-l+.5),point(p,b*k+.09,-l+.5),Y,B+h,0x636882);
         }
         panel(point(p,-b,-l+.4),point(p,b,-l+.4),B,B+h,0xffffff,A.signs[id]);
       }
     }
   }
   function tree(p,h,w){
     const k=absIndex(p.x*13+p.z*77),i=moat&&k%3===0?4+k%2:k%4;
     const height=max(6.5,w*2.74),base=h-height;
     box(p,.14,.14,waterline,base+height*.4,0x242133);
     panel(point(p,-w),point(p,w),base,h,0xc2d9ed,A.crowns[i]);
     panel(point(p,0,-w),point(p,0,w),base,h,0xaabfce,A.crowns[i]);
   }
   const absIndex=x=>Math.abs(floor(x));
   const here=at(d0+step*.5),name=here.name||'';
   const river=/江戸橋|神田橋|日本橋|汐留|浜崎橋|芝浦/.test(name);
   const moat=/千鳥|代官|霞が関|霞ヶ関|三宅坂|竹橋|北の丸/.test(name);
   const park=/芝公園|飯倉|赤坂/.test(name);
   // A short sunken section between the two portals. Close off the tops
   // of both bores and put the planting beds behind the retaining walls.
   // Keep their random stream independent of the surrounding city tiles.
   const first=max(d0,KASUMI_OPEN-36),last=min(d0+step,CHIYODA_START+36);
   if(first<last){
     const foliage=seed(i+7321);
     for(let d=first;d<last;d+=4){
       const a=at(d),b=at(d+4),roof=d<KASUMI_OPEN||d>=CHIYODA_START;
       const top=(p,x,h)=>up(point(p,x),p.y+h);
       const strip=(x,h,X,H,col)=>quad(top(a,x,h),top(b,x,h),top(b,X,H),top(a,X,H),col);
       if(roof)strip(-5.35,7.27,OPPOSITE+5.35,7.27,0x18251f);
       for(const side of [-1,1]){
         const edge=side<0?0:OPPOSITE;
         const rim=side<0?4.58:3.48;
         const x=edge+side*5.12;
         strip(x,rim,edge+side*24,rim+1.3,0x1c3029);
         if(roof)strip(edge+side*5.35,rim,edge+side*5.35,7.27,0x38413c);
         if((d/4+Number(side>0))%2)continue;
         const p=at(d+1+foliage()*2);
         const [X,Z]=point(p,edge+side*(10+foliage()*5));
         tree({x:X,z:Z,a:p.a},p.y+rim+7.4+foliage()*3.8,3.2+foliage()*.95);
       }
     }
   }
   // The view from an elevated deck used to expose the featureless, widely
   // stretched ground atlas between the deck and the first row of buildings.
   // Dress only the lower city, using the same tile mesh/atlas (no extra
   // draw calls, texture, light, shadow map or collision shape).
   const raised=!here.tunnel&&here.y>waterline+20&&first>=last;
   const emptyLotSeed=seed(Math.imul(i,9127)+41831);
   for(const s of [-1,1]){
     const water=(moat&&s===1)||(river&&s===-1);
     const vista=s===1&&towerWindow(d0);
     const green=moat&&s===1||park&&s===1||vista;
     const shibaBranchSurface=s<0&&tourRoad&&branchStart===SHIBA_START&&first>=last&&!water&&!green;
     const shibaFrontage=shibaBranchSurface&&d0>=SHIBA_START+270&&d0<SHIBA_END;
     const fade=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
     const lift=(p,d,l)=>shibaBranchSurface?max(0,min(12.3,p.y-waterline-4.2))*fade((d-SHIBA_START-170)/170)*fade((SHIBA_END+140-d)/180)*max(0,1-l/92):0;
     // Measure the riverside, greenery and first row of buildings from
     // the outermost carriageway, so the wider bridge keeps its frontage.
     const span=(water?49:12)+(s>0&&hasOpposite(d0)?OPPOSITE:0);
     const streetEdge=s>0&&hasOpposite(d0)?OPPOSITE:0;
     for(let k=0;k<5;k++){
       const da=d0+k*step/5,db=d0+(k+1)*step/5,p=at(da),q=at(db);
       const band=(l,L,y,t,c)=>{
         quad(up(point(p,s*l),y+lift(p,da,l)),up(point(p,s*L),y+lift(p,da,L)),up(point(q,s*L),y+lift(q,db,L)),up(point(q,s*l),y+lift(q,db,l)),c,t);
       };
       band(0,92,waterline,A.land,0xbfc9e7);
       band(92,320,waterline-.08,A.land,0x8d9db9);
       if((raised||shibaFrontage)&&!water&&!green){
          // A continuous dark local access lane with its lit curb and
          // pavement. Keep the actual river/park and tunnel terrain intact.
          // The narrow ribbon is below the driveable deck, not another route.
          if(shibaFrontage){
            // One road-and-sidewalk ribbon quad instead of three; pavement,
            // kerb and lighting are all in the existing atlas.
            // Visual scenery only, not a surveyed new driving road.
            band(14.0,23.0,waterline+.035,A.street,0xe7e1d6);
          }else{
            band(streetEdge+5.8,streetEdge+10.1,waterline+.035,A.white,0x151c2b);
            band(streetEdge+10.1,streetEdge+10.48,waterline+.045,A.white,0x46505b);
            band(streetEdge+10.48,streetEdge+11.7,waterline+.04,A.white,0x29323e);
          }
       }
       if(water){
          band(1.8,span,waterline+.08,A.water,0xffffff);
          band(span,span+.61,waterline+.16,A.white,0x83859d);
          const a=point(p,span*s),b=point(q,span*s);
          panel(a,b,waterline+.1,waterline+2.6,moat?0xbbc3ba:0x354158,moat?A.stone:A.white);
          panel(a,b,waterline+2.6,waterline+2.82,moat?0x66726b:k%2?0xffde98:0x89c9ec);
       }
     }
     if(water&&i%3===0&&here.y>4){
       const p=at(d0+29),Y=waterline+3.1;
       const a=point(p,0),b=point(p,(span+5)*s);
       panel(a,b,Y-.9,Y+.54,0x35445a);panel(a,b,Y+.54,Y+.79,0xd4caad);
       quad(up(a,Y+.5),up(b,Y+.5),up(point(p,(span+5)*s,9),Y+.5),up(point(p,0,9),Y+.5),0x515672);
     }
     if(green){
       for(let j=0;j<23;j++){
         const p=at(d0+step*r()),[x,z]=point(p,s*(span+4+28*r()));
         if(clear(x,z,7))tree({x,z,a:p.a},-.7+14*r(),3+1.45*r());
       }
     }
     const offset=span+(green?36:0);
     // Some front lots are deliberately empty because a large tower would
     // infringe a reserve envelope, or variation skips it. A small low roof
     // creates continuity without inventing a detailed new landmark.
     // Use independent random numbers so all pre-existing buildings stay put.
     function fillLot(j,count){
       if(!raised||water||green)return;
       const p=at(d0+step*(j+.5)/count);
       const w=2.8+emptyLotSeed()*1.2,l=min(4.2,step/count*.17);
       const [x,z]=point(p,s*(offset+w+3.5+(shibaFrontage?10.5:0)));
       const radius=hypot(w+.7,l+.7)+.6;
       if(!clear(x,z,radius)||budokanClearing(x,z,radius)||kasumiClearing(x,z,radius))return;
       const pad={x,z,a:p.a};
       const base=waterline+.05+lift(p,d0+step*(j+.5)/count,offset+w+3.5+(shibaFrontage?10.5:0)),Y=min(base+3.4+emptyLotSeed()*4.5,roofLimit(pad,radius));
       if(Y<base+1.5)return;
       quad(...ring(pad,w+.65,l+.65).map(t=>up(t,base)),0x424754);
       box(pad,w,l,base,Y,0x252d3b,0x3c4656);
       // One lit fascia on the side facing the expressway, not a point light.
       panel(point(pad,-s*(w+.025),-l*.72),point(pad,-s*(w+.025),l*.72),
         base+1.0,min(Y-.24,base+2.3),0x8b8d80,A.fronts[(i+j+800)%8]);
     }
     for(let row=0;row<4;row++){
       yield;
       const count=[4,3,2,2][row];
       for(let j=0;j<count;j++){
         if(row===0&&r()<(green?.46:.13)){fillLot(j,count);continue}
         const p=at(d0+step*(j+.42+.16*r())/count);
         const w=6.4+row*1.5+r()*(row?7:4.6),l=step/(2*count)*(.53+.37*r());
         const side=offset+w+[0,36,91,160][row]+r()*(row*5+4.4);
         const [x,z]=point(p,s*side);
         const radius=hypot(w,l)+1.3;
         if(!clear(x,z,radius)||budokanClearing(x,z,radius)||kasumiClearing(x,z,radius)){
           if(row===0)fillLot(j,count);
           continue;
         }
         const h0=max(2,p.y),H=h0+5+(row*14+47)*r()**1.8;
         const high=row>0&&r()<(green?.14:.26);
         const Y=min(high?H+46+65*r():H,roofLimit({x,z},hypot(w,l)));
         const begin=pos.length;
         cityBlock({x,z,a:p.a+(r()-.5)*row*.19},w,l,Y,row<2);
         // Lower a selection of the first row modestly after construction;
         // preserves seed, footprints, building and face count exactly.
         if(shibaFrontage&&row===0){
           const dx=s*cos(p.a)*11,dz=s*sin(p.a)*11;
           const moved=clear(x+dx,z+dz,radius)&&!budokanClearing(x+dx,z+dz,radius)&&!kasumiClearing(x+dx,z+dz,radius);
           const base=waterline-.8,scale=(j+i)%3===1?1:.78+((j+i)%3)*.07;
           for(let k=begin;k<pos.length;k+=3){
             if(moved){pos[k]+=dx;pos[k+2]+=dz}
             pos[k+1]=base+(pos[k+1]-base)*scale;
           }
         }
       }
     }
   }
   const geometry=new T.BufferGeometry();
   for(const [name,v,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])
     geometry.setAttribute(name,new T.Float32BufferAttribute(v,n));
   geometry.setIndex(indices);geometry.computeBoundingSphere();
   const mesh=new T.Mesh(geometry,material);mesh.name='C1 skyline '+i;return mesh;
 }
 // Prepare just the next 100 m block, one row per frame. Attach at
 // the original visibility boundary, including after a jump or restart.
 let activeBranch,warm;
 function cancel(){
   if(warm?.mesh)warm.mesh.geometry.dispose();
   warm=null;
 }
 function take(k){
   const job=warm?.key===k?warm.job:build(k);
   let mesh=warm?.key===k?warm.mesh:null;
   while(!mesh)mesh=job.next().value;
   if(warm?.key===k)warm=null;
   group.add(mesh);return mesh;
 }
 function update(s){
   const branch=tourRoad?branchStart:0;
   if(activeBranch!==branch){
     for(const mesh of live.values()){group.remove(mesh);mesh.geometry.dispose()}
     cancel();live.clear();activeBranch=branch;
   }
   landmark(s);budokan(s);kasumi(s);
   const d=s.highway.d-entryLength;
   const a=floor((d-80)/step),b=floor((d+550)/step);
   for(const [k,mesh] of live)if(k<a||k>b){
     live.delete(k);group.remove(mesh);mesh.geometry.dispose()
   }
   for(let k=a;k<=b;k++)if(!live.has(k))live.set(k,take(k));
   if(warm&&warm.key!==b+1)cancel();
   if((b+1)*step-(d+550)<45){
     warm??={key:b+1,job:build(b+1)};
     if(!warm.mesh)warm.mesh=warm.job.next().value;
   }
 }
 // Use the same live map and geometry builders as the moving window.
 // No duplicate geometry is retained when the car reaches the ramp.
 update.prepareEntry=function*(){
   activeBranch=tourRoad?branchStart:0;
   const a=floor((-entryLength-80)/step),b=floor((550-entryLength)/step);
   for(let k=a;k<=b;k++){
     const mesh=yield* build(k);
     group.add(mesh);live.set(k,mesh);yield;
   }
 };
 update.dispose=()=>{
   cancel();landmark.dispose();budokan.dispose();kasumi.dispose();
   for(const mesh of live.values())mesh.geometry.dispose();
   live.clear();group.clear();scene.remove(group);material.dispose();A.map.dispose();
 };
 return update
}
