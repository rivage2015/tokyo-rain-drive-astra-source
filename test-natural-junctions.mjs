import assert from 'node:assert/strict';
for (const root of ['dist','dist/pc']){
 const {naturalPixels,naturalWidth,naturalHeight,naturalAt}=await import('./'+root+'/shibuya/natural-junctions.js');
 const {shibuyaApproach}=await import('./'+root+'/shibuya/drive-path.js');
 const {paintGrid}=await import('./'+root+'/shibuya/road-field.js');
 const {designAt}=await import('./'+root+'/shibuya/street-design.js');
 const {visualEdge}=await import('./'+root+'/shibuya/road-visual-boundary.js');
 assert.equal(naturalPixels.length,naturalWidth*naturalHeight*4);
 assert.equal(naturalAt(-800,700,2).edge,2);
 const path=shibuyaApproach(),f=paintGrid();let n=0,min=999;
 for(const p of path){const rem=path.at(-1).d-p.d;if(rem<1330||rem>1785)continue;
 for(const off of [-.95,0,.95]){
 const x=p.x+Math.cos(p.a)*off,z=p.z+Math.sin(p.a)*off,k=((Math.floor(z*2)+2048)*4096+Math.floor(x*2)+2048)*4;
 const raw=(f[k]-128)/16,old=designAt(x,z,visualEdge(x,z,raw)).edge,next=naturalAt(x,z,old).edge;n++;min=Math.min(min,next);assert.ok(next>.3,'Taxi swept width leaves visual road at '+rem);
 }}
 console.log(root,'visual road clear for',n,'taxi swept samples',min.toFixed(2),'m');
}
