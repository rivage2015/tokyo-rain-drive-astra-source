// A low-resolution glint field for the software rasterizers. Reproject
// bright visible shop and signal pixels across a horizontal plane using
// their own inverse depth, then stretch in the direction of the wet road.
const {min,max,ceil}=Math;
export class WetLights{
 constructor(noise){
   this.strength=1;this.over=0;this.under=0;this.lean=false;
   const water=this.water=new Float32Array(65536);
   for(let z=0;z<256;z++)for(let x=0;x<256;x++){
     const a=(x>>4)+16*(z>>4),b=(a&240)+((a+1)&15),u=(x&15)/16,v=(z&15)/16;
     const l0=noise[a]*(1-u)+noise[b]*u,l1=noise[(a+16)&255]*(1-u)+noise[(b+16)&255]*u;
     water[x+z*256]=(1-v)*l0+v*l1;
   }
 }
 // Optional light streaks only. Keep the base reflection and direct
 // lights at full rate. Ignore single spikes and give recovery headroom.
 adapt(cost){
   this.over=cost>56?min(4,this.over+1):max(0,this.over-1);
   this.under=cost<36?min(24,this.under+1):0;
   if(this.over===4)this.lean=true;
   if(this.under===24)this.lean=false;
   this.strength=this.lean?max(0,this.strength-.25):min(1,this.strength+.125);
 }
 build(w,h,f,m,height,rgba,depth,strength=1){
   // Keep source samples every other pixel so signal lenses do not blink.
   // Stretch and filter them in a smaller buffer, with a softer bright end.
   const step=w*h>260000?6:5,W=this.width=ceil(w/step)+4,H=ceil(h/step)+4;
   const n=W*H*3,dy=W*3,cx=w*.5,cy=h*.5;
   if(this.pixels?.length!==n)this.pixels=new Float32Array(n);
   const field=this.pixels;field.fill(0);
   this.inv=1/step;
   for(let y=1;y<h;y+=2){
     const ray=(cy-y)*m[5]/f-m[9];
     for(let x=1,i=y*w+1;x<w;x+=2,i+=2){
       const iz=depth[i];if(!iz)continue;
       const k=4*i,r=rgba[k],g=rgba[k+1],b=rgba[k+2],hot=max(r,g,b)-98;
       if(hot<=0)continue;
       const up=2*(height*iz+ray);
       if(up<.012)continue;
       const den=1+m[9]*up;if(den<=.01)continue;
       const scale=1/den;
       const v=(cy+(y-cy+f*m[5]*up)*scale)/step+2;
       if(v<0||v>=H-1)continue;
       const u=(cx+(x-cx)*scale)/step+2;
       if(u<0||u>=W-1)continue;
       const j=3*((u|0)+(v|0)*W);
       // Give signal lenses and glowing red signage a little extra reach.
       const signal=min(1,max(0,(g-max(r*1.65,b*.91))*.015));
       const neon=min(1,max(0,(r-max(g,b)*1.38)*.007));
       const a=hot*4/(157*step*step)*(1+7.2*signal+1.6*neon),du=u-(u|0),dv=v-(v|0);
       const x0=a*(1-du),x1=a*du;
       for(let c=0;c<3;c++){
         const p=rgba[k+c],t=p*(.32+.68*p/255);
         field[j+c]+=t*x0*(1-dv);field[j+c+3]+=t*x1*(1-dv);
         field[j+c+dy]+=t*x0*dv;field[j+c+dy+3]+=t*x1*dv;
       }
     }
   }
   // A wide vertical lobe, with a short transverse shoulder. All passes
   // are linear in screen size and run on the reused miniature image.
   const a=max(.07,min(.27,step*35/h));
   for(let i=dy;i<n;i++)field[i]=field[i-dy]+a*(field[i]-field[i-dy]);
   for(let i=n-dy-1;i>=0;i--)field[i]=field[i+dy]+a*(field[i]-field[i+dy]);
   for(let start=0;start<n;start+=dy){
     for(let i=start+3;i<start+dy;i++)field[i]+=.36*(field[i-3]-field[i]);
     for(let i=start+dy-4;i>=start;i--)field[i]+=.36*(field[i+3]-field[i]);
   }
   // The vertical scatter travels much further than one cell. Store the
   // high-intensity shoulder in the atlas, not in each per-pixel lookup.
   for(let i=0;i<n;i+=3){
     const k=(.84*strength)/(1+.00235*max(field[i],field[i+1],field[i+2]));
     field[i]*=k;field[i+1]*=k;field[i+2]*=k;
   }
 }
 sample(x,y){
   const u=x*this.inv+2,v=y*this.inv+2.5,p=this.pixels;
   const i=3*((u|0)+(v|0)*this.width),a=u-(u|0);
   this.r=p[i]+a*(p[i+3]-p[i]);
   this.g=p[i+1]+a*(p[i+4]-p[i+1]);
   this.b=p[i+2]+a*(p[i+5]-p[i+2]);
 }
}
