// Static diffuse lighting only. Inputs are linear intensities, not sRGB bytes.
// Move isolated lit bays together in pairs or threes, keeping each floor's
// occupancy and interior details. No extra random draws or per-frame work.
export function linkOfficeLights(row,reverse){
 if(reverse)row.reverse();
 let first=-1;
 for(let i=0;i<row.length;i++){
   if(!row[i].lit||row[i-1]?.lit||row[i+1]?.lit)continue;
   if(first<0){first=i;continue}
   const gap=first+1;
   [row[gap],row[i]]=[row[i],row[gap]];
   first=-1;
 }
 if(first>=0){
   // A final single can share a two-bay room, but not bridge two rooms.
   let best=-1;
   for(let i=0;i<row.length-1;i++){
     if(!row[i].lit||!row[i+1].lit||row[i-1]?.lit||row[i+2]?.lit)continue;
     const gap=first<i?i-1:i+2;
     if(row[gap+(first<i?-1:1)]?.lit&&Math.abs(gap-first)>1)continue;
     if(best<0||Math.abs(gap-first)<Math.abs(best-first))best=gap;
   }
   if(best>=0)[row[best],row[first]]=[row[first],row[best]];
 }
 if(reverse)row.reverse();
}

// The height is relative to the entire facade, even for repeated window strips.
export function wallGain(t,weight,shade){
 const sky=Math.min(1,Math.max(0,t));
 return 1+weight*(.045*sky-.34*(1-sky)*(1-sky)-shade*(1-.46*sky));
}

// For atlases mapped once over the whole tower. Keep the shop row and crowns
// outside this rectangle and do not apply it to repeatedly tiled elevations.
export function skyWash(ctx,w,h){
 const g=ctx.createLinearGradient(0,0,0,h);
 g.addColorStop(0,'rgba(151,185,220,.095)');
 g.addColorStop(.31,'rgba(92,134,178,.02)');
 g.addColorStop(.52,'rgba(12,20,36,.025)');
 g.addColorStop(.84,'rgba(7,14,29,.135)');
 g.addColorStop(1,'rgba(5,10,23,.245)');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
}

// One oblique reflection per elevation. A single path masks out the slab
// edges and mullions. Keep the gradient in facade space across all bays.
export function officeReflection(g,w,h,id,{cols,rows,inset,top,bottom,split=false}){
 const drift=(id%2?1:-1)*(.28+(id*7%5)*.055);
 const slope=drift*w/h,dx=w/(1+slope*slope);
 const center=.34+(id*5%9)*.035+drift*.5;
 const x0=(center-.25)*dx,x1=(center+.25)*dx;
 const sheen=g.createLinearGradient(x0,x0*slope,x1,x1*slope);
 // Dark silhouette beside a thin silver edge and a wide, softer sky tint.
 for(const [offset,color] of [
   [-.22,'#05152c00'],[-.085,'#05152c42'],[-.023,'#05152c36'],
   [-.012,'#bcdef900'],[0,'#bcdef94c'],[.012,'#bcdef909'],
   [.028,'#81b5dd2e'],[.10,'#81b5dd1e'],[.21,'#81b5dd00']
 ])sheen.addColorStop(.5+2*offset,color);
 const bay=w/cols,storey=h/rows,glass=storey-top-bottom;
 // Skip panes entirely outside the two transparent ends of the gradient.
 const lo=-.22-(bay-2*inset+Math.max(0,slope*glass))/w;
 const hi=.21-Math.min(0,slope*glass)/w;
 g.beginPath();
 for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
   const x=k*bay+inset,y=j*storey+top;
   const t=(x+y*slope)/w-center;
   if(t<lo||t>hi)continue;
   if(split){
     const half=bay*.5-inset;
     g.rect(x,y,half-1,glass);
     g.rect(x+half+2,y,half-2,glass);
   }else g.rect(x,y,bay-2*inset,glass);
 }
 g.fillStyle=sheen;g.fill();
 g.beginPath();
}

// Bake broad reflections across adjacent panes once, before atlas filtering.
// The glass ends below the fascia so labels never pick up a second highlight.
export function streetGlass(g,x,y,w,h,id,shop=false){
 const k=(id*17%13)/13
 const across=g.createLinearGradient(x,y,x+w,y+h*.065)
 const a=.12+.22*k,b=.63+.19*k
 for(const [at,c] of [[0,'#02081865'],[a-.025,'#06102430'],[a,'#a8daff28'],[a+.06,'#9fc8ff08'],[b-.11,'#09102525'],[b,'#ffbc6a19'],[b+.018,'#ffe5c006'],[1,'#010a1c5e']])across.addColorStop(at,c)
 g.fillStyle=across;g.fillRect(x,y,w,h)
 if(!shop)return
 const depth=g.createLinearGradient(x,y,x,y+h)
 for(const [at,c] of [[0,'#130f244e'],[.12,'#fff5cf1e'],[.41,'#06102307'],[.81,'#0a112756'],[1,'#020612b0']])depth.addColorStop(at,c)
 g.fillStyle=depth;g.fillRect(x,y,w,h)
 for(let j=0;j<5;j++){
  const u=x+w*(.047+j*.2)
  g.fillStyle='#111927b5';g.fillRect(u,y,w*.008,h)
  g.fillStyle='#bddfff70';g.fillRect(u+w*.008,y,w*.004,h*.96)
  g.fillStyle='#fff9de72';g.fillRect(u+w*.025,y+h*.05,w*.115,h*.026)
 }
}
