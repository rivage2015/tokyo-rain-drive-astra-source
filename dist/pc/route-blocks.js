import {zojoLot} from './zojo-front.js'
import {wallGain} from './building-light.js';
import {kasumigaseki,officeWing} from './kasumi-office.js';
// The two renderers share the same surveyed outlines and street-level detail.
// Keep only the footprints resident. Expand the visible lots in district tiles.
import {ShapeUtils,Vector2} from './three.js';
import {ground} from './altitude.js';
import {parcels,plantings} from './route-survey.js';
import {stationPodium} from './station-skyline.js';
import {fronts} from './route-fronts.js';

const {abs,max,min,hypot,floor,ceil,round}=Math;
const textureId='routeGlass';
const uv=(x,y,w,h)=>[[x+2,y+h-2],[x+w-2,y+h-2],[x+w-2,y+2],[x+2,y+2]].map(([a,b])=>[a/2048,b/2048]);
const white=uv(1,1,12,12);
const doors=Array.from({length:16},(_,i)=>uv(i%4*512,1024+floor(i/4)*256,512,256));
const trees=new Map();
export function plantTree(x,z,h){
 const k=floor(x/112)*65536+floor(z/112);
 if(!trees.has(k))trees.set(k,[]);
 trees.get(k).push([x,z,h]);
}
export function avenueTrees(x,z){
 return trees.get(floor(x/112)*65536+floor(z/112))||[];
}
export function survey(batch,addPoly,texture){
 texture(textureId,2048,2048,c=>{
   fronts(c);c.fillStyle='white';c.fillRect(0,0,14,14);
   // Entrance slot 12 is unused. Reuse it without introducing another draw call.
   for(let k=0;k<2;k++)officeWing(c,k*256,1792,256,256,k);
 });
 for(const [id,row] of parcels.entries()){
   if(zojoLot(id,row))continue
   const [dm,use,n,d]=row,p=[];
   let x=0,z=0,y=0;
   for(let k=4;k<row.length;k+=2){
     const a=row[k]*.1,b=row[k+1]*.1;
     p.push([a,b]);x+=a;z+=b;y+=ground(a,b);
   }
   x/=p.length;z/=p.length;y/=p.length;
   // Recess the old plain facade behind the new Shimbashi platform.
   if(Math.abs(x-5401.87)<.1&&Math.abs(z+746.28)<.1){
     for(const pt of p)if(pt[0]>5410)pt[0]-=9;
     x=p.reduce((sum,pt)=>sum+pt[0],0)/p.length
   }
   if(Math.abs(x-5437)<3&&Math.abs(z+789)<3)continue;
   const base=stationPodium(id),top=y+(base??dm*.1);
   addPoly(p,y+dm*.1);
   const cell=batch(x,z);
   (cell.lots??=[]).push({id,p,top,y,x,z,use,n:base?0:n,d});
   for(const [a,b] of p)cell.r=max(cell.r,hypot(a-cell.x,b-cell.z));
 }
 for(const [a,b,h] of plantings)plantTree(a*.1,b*.1,h*.1||5.6);

}
export function elevations(cell,net){
 return elevationSteps(cell,net,false).next().value;
}
export function* elevationSteps(cell,net,slice=true){
 let countLots=0;
 const out=[];
 function face(a,b,c,d,tint,map=white){
   // Keep fixed-size tuples for the many unshaded details.
   out.push([[a,b,c,d].map((v,k)=>[v[0],v[1],v[2],map[k][0],map[k][1]]),tint,textureId]);
 }
 for(const {id,p,top,y,x,z,use,n,d} of cell.lots){
   if(slice&&++countLots%5===0)yield;
   const seed=abs(Math.imul(round(x*10),733)^Math.imul(round(z*10),317));
   const residential=use===411||use===412||use===413||use===414;
   const retail=use===402||use===404||use===413||use===414;
   const civic=use===421||use===422,hotel=use===403;
   const maru=x>5480&&x<6230&&z < -1770&&z> -3240;
   const palace=maru||x>4110&&x<5700&&z< -1760&&z> -3800;
   const late=(civic||use===401)&&kasumigaseki(x,z);
   const stoneHall=id===2216||id===2208;
   const shore=stoneHall||[2200,2213,2449,2580,2332,2650,2620,2652,2204].includes(id);
   const ginza=z< -990&&z> -1780&&x>5680;
   const h=top-y;
   const mass=late||stoneHall?0:.9*min(1,max(0,(h-10)/22));
   const style=stoneHall?6:shore?[0,1,7,2][id%4]:maru?1:residential?4+seed%2:civic?6:hotel?3:[0,1,2,3,7][seed%5];
   const floors=n>0&&h/n>=2.35&&h/n<=6?n:max(1,round(h/(residential?3.08:3.82)));
   const crown=maru&&h>38?y+31:top;
   const base=min(top,y+min(5.6,max(3.3,h/floors*1.12)));
   // Low service enclosures under the north rail approach. Keep the
   // parcel footprints but omit the generic upstairs offices and shops.
   const railRoom=id===2272||id===2366||id===2386||id===2464;
   const utility=use===454&&!n;
   const triangles=ShapeUtils.triangulateShape(p.map(([a,b])=>new Vector2(a,b)),[]);
   const roomTop=railRoom?min(top,y+4.12):top;
   const roof=p.map(([a,b])=>[a,roomTop,b]);
   for(const [a,b,c] of triangles)face(roof[a],roof[b],roof[c],roof[c],0x273346);
   for(let i=0;i<p.length;i++){
     const [a,b]=p[i],[A,B]=p[(i+1)%p.length],w=hypot(A-a,B-b);
     if(w<.05)continue;
     const u=(A-a)/w,v=(B-b)/w;
     const at=(s,t,r=0)=>[a+u*s-v*r,t,b+v*s+u*r];
     const strip=(l,r,Y,H,col,map,offset=0)=>{
       if(H>Y)face(at(l,Y,offset),at(r,Y,offset),at(r,H,offset),at(l,H,offset),col,map);
     };
     const tint=u+v>.65?0xfff6e8:u+v<-.65?0x94aec8:0xc9d4ed;
     const edge=min(ground(a,b),ground(A,B),ground((a+A)/2,(b+B)/2));
     // Small structures without a recorded use or floor count should not
     // acquire a retail entrance on each segment of a rounded outline.
     if(railRoom){
       strip(0,w,edge-1,roomTop,0x454958);
       strip(0,w,roomTop-.45,roomTop,0x8d928c,white,.05);
       if(w>5)strip(.28,w-.28,edge,roomTop-.5,0x868989,doors[0],.04);
       continue;
     }
     if(utility){
       strip(0,w,edge-1.5,top,0x444252);
       strip(0,w,top-.68,top-.16,0x1a2234,white,.05);
       strip(0,w,top-.16,top,0x958e86,white,.06);
       if(h>7)strip(0,w,top-2.2,top-.74,0x495568,doors[10],.04);
       continue;
     }
     const near=(d<58||palace)&&w>3.5?net.nearest((a+A)/2,(b+B)/2,palace?57:28):null;
     const front=shore&&v>.55&&w>8||near&&(near.z-(b+B)/2)*u-(near.x-(a+A)/2)*v>0;
     const sill=min(base-.5,max(y-1.2,edge-.06));
     strip(0,w,edge-1.5,sill,0x282835);
     // Keep the surveyed outer wall at the sidewalk. Place glass behind
     // the stone reveals and close the threshold on sloping streets.
     const reveal=front&&(d<40||palace)&&w>4?(palace?.86:ginza&&retail?.41:.23):0;
     if(reveal){
       for(const x of [0,w])face(at(x,sill),at(x,sill,-reveal),at(x,base,-reveal),at(x,base),0x35323b);
       for(const t of [sill,base])face(at(0,t),at(w,t),at(w,t,-reveal),at(0,t,-reveal),t===sill?0x887971:0x191725);
     }
     const count=max(1,round(w/(retail?9:13)));
     for(let j=0;j<count;j++){
       const variant=(seed+j*3+i)%4;
       const entry=!front||w<3.1?[9,10,15,10][variant]:hotel?14:retail?
         (ginza?[2,3,7,6]:[4,5,13,6])[variant]:residential?(j===0?8:10):
         civic?0:maru?(j===floor(count/2)?1:0):[0,1,11,0][variant];
       strip(w*j/count,w*(j+1)/count,sill,base,front?0xfff7ef:0x8799b3,doors[entry],-reveal);
     }
     // Road-facing elevations have an open sky. Use a softer fill for
     // side walls. No adjacency search or shadow map during the drive.
     const shade=front?.015:near?.145:.085;
     function windows(lo,hi,bank){
       if(hi-lo<.01)return;
       const ny=max(1,round((hi-lo)*(floors-1)/max(.5,top-base))),nx=max(1,round(w/2.48));
       // Window strips at the same height share one exposure calculation.
       for(let j=0;j<ny;j+=8){
         const m=min(8,ny-j),low=lo+(hi-lo)*j/ny,high=lo+(hi-lo)*(j+m)/ny;
         let color=tint,bottom=1,upper=1;
         if(mass>=.005){
           bottom=wallGain((low-base)/(top-base),mass,shade);
           upper=wallGain((high-base)/(top-base),mass,shade);
           // Shared sRGB tint for raster, residual linear gain for WebGL.
           const gain=(bottom+upper)*.5,kMid=Math.sqrt(gain);
           color=(min(255,round((tint>>16)*kMid))<<16)|
            (min(255,round(((tint>>8)&255)*kMid))<<8)|min(255,round((tint&255)*kMid));
           bottom/=gain;upper/=gain;
         }
         for(let k=0;k<nx;k+=8){
           const l=min(8,nx-k),left=k*w/nx,right=(k+l)*w/nx;
           if(late){
             const x0=(seed+i+3*(k/8)+5*(j/8))%(17-l);
             const y0=(seed+j/8)%(9-m);
             const light=u+v>.65?0xfffcf3:u+v<-.65?0xd4e3f7:0xebf1ff;
             strip(left,right,low,high,light,uv(32*x0,1792+32*y0,l*32,m*32));
             continue;
           }
           const X=(bank%4)*512+64*((i+seed+j)%(9-l)),Y=floor(bank/4)*512+64*((k+seed)%(9-m));
           const map=uv(X,Y,l*64,m*64);
           if(mass<.005){strip(left,right,low,high,tint,map);continue}
           const corners=[at(left,low),at(right,low),at(right,high),at(left,high)];
           out.push([corners.map((p,j)=>[p[0],p[1],p[2],map[j][0],map[j][1],j<2?bottom:upper]),color,textureId]);
         }
       }
     }
     windows(base,crown,style);windows(crown,top,seed%2?2:0);
     if(palace&&h>10&&w>5){
       // Horizontal reveals at the parapet, with a deeper return on the water.
       const cap=shore?.72:.33;
       strip(0,w,top-.9,top-.18,0x887f74,white,cap);
       strip(0,w,top-.18,top,0xd6c8af,white,cap+.06);
       for(const t of [top-.9,top])face(at(0,t),at(w,t),at(w,t,cap),at(0,t,cap),t===top?0x766e68:0x353241)
       if(front&&w>9){
         const count=min(16,max(2,round(w/(shore?5.7:8)))),span=w/count;
         const classic=stoneHall&&v>.6;
         const upper=min(top-1.45,y+(classic?26:31));
         const lip=classic?1.04:shore?.51:.28;
         if(classic){
           strip(0,w,upper-1,upper,0xe4c69b,white,lip);
           strip(0,w,base-.5,base+.25,0xd2b389,white,lip);
         }
         for(let j=0;j<count;j++){
           const t=(j+.5)*span;
           if(classic){
            // Fluted limestone columns and stepped capitals.
            for(let k=0;k<8;k++){
              const pt=(k,h)=>at(t+.81*Math.cos(k*Math.PI/8),h,.29+.81*Math.sin(k*Math.PI/8))
              face(pt(k,base),pt(k+1,base),pt(k+1,upper-1),pt(k,upper-1),[0x675e54,0xba9f7d,0xd9c59f,0xffe6b1,0xf9d59a,0xc5ae8f,0xa38c78,0x63564c][k])
            }
            strip(t-1.02,t+1.02,upper-1.6,upper-.9,0xffe2ad,white,1.16)
            strip(t-1,t+1,base,base+.68,0xc8ad86,white,1.18)
           }else{
            const a=t-.23,b=t+.23;
            strip(a,b,base,upper,shore?(id%2?0xa0654e:0x918376):0x84837e,white,lip);
            for(const u of [a,b])face(at(u,base),at(u,base,lip),at(u,upper,lip),at(u,upper),0x323342);
           }
         }
         // Separate the lobby canopy from the glass and cast a dark soffit.
         const l=w*.5-min(8,w*.31),r=w-l;
         face(at(l,base-.68),at(r,base-.68),at(r,base-.68,1.82),at(l,base-.68,1.82),0x584936)
         strip(l,r,base-.68,base-.38,0xfce2ae,white,1.82)
         for(const u of [l,r])face(at(u,base-.68),at(u,base-.68,1.82),at(u,base-.38,1.82),at(u,base-.38),0x746e63)
       }
     }
     if(!front)continue;
     const trim=maru||civic?0xa09483:residential?0x686272:0x4a5c71;
     strip(0,w,base-.27,base-.04,0x172134,white,.36);
     face(at(0,base-.27),at(w,base-.27),at(w,base-.27,.36),at(0,base-.27,.36),0x45404a);
     strip(0,w,base-.09,base-.045,retail?0xffdaa2:0xb0bdc8,white,.37);
     if(d<30&&w>6){
       // Recessed soffit, individual downlights and the door sill.
       strip(0,w,sill,sill+.125,0x4c515b,white,.08);
       for(let j=0;j<count;j++){
         const t=w*(j+.5)/count;
         strip(t-.35,t+.35,base-.26,base-.19,0xffe8bd,white,.365);
       }
     }
     if(maru&&crown<top)strip(0,w,crown-.65,crown,0xae9e8e,white,.18);
     if(d<32){
       const bays=max(1,round(w/(maru?4.8:6.9)));
       for(let j=0;j<=bays;j++){
         const t=(w-.26)*j/bays;
         if(reveal)for(const x of [t,t+.25]){
           face(at(x,sill,-reveal),at(x,sill,.095),at(x,base,.095),at(x,base,-reveal),0x2c2931);
           if(crown>base)face(at(x,base),at(x,base,.095),at(x,crown,.095),at(x,crown),0x252b37);
         }
         strip(t,t+.25,sill,crown,trim,white,.095);
         strip(t,t+.046,sill,crown,0xc2bbad,white,.102);
       }
       if(residential)for(let j=base;j<top-.8;j+=max(2.9,(top-base)/max(1,floors-1))){
         strip(0,w,j,j+.16,0x747c89,white,.29);
         strip(0,w,j+.87,j+.93,0x9a9ca9,white,.29);
       }
     }
   }
 }
 return out;
}
