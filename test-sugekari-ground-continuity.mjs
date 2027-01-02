import assert from 'node:assert/strict';
for(const root of ['dist','dist/pc']){
 const base='./'+root+'/shibuya/';
 const G=await import(base+'geo.js'),T=await import(base+'tamagawa-profile.js'),R=await import(base+'routes.js'),D=await import(base+'drive-path.js');
 let grade=0,cross=0,wheel=0,routeGrade=0,vehicles=0;
 for(let x=-870;x<=-700;x++){
  const [z,a]=T.rowAt(x),[zz]=T.rowAt(x+1);
  grade=Math.max(grade,Math.abs(G.ground(x+1,zz)-G.ground(x,z)));
  cross=Math.max(cross,Math.abs(G.ground(x-10*Math.cos(a),z-10*Math.sin(a))-G.ground(x+10*Math.cos(a),z+10*Math.sin(a)))/20);
 }
 function residual(p){const {x,z,a}=p,fx=Math.sin(a),fz=-Math.cos(a),rx=Math.cos(a),rz=Math.sin(a),y=G.ground(x,z),df=(G.ground(x+fx*1.5,z+fz*1.5)-G.ground(x-fx*1.5,z-fz*1.5))/3,dr=(G.ground(x+rx,z+rz)-G.ground(x-rx,z-rz))/2;let max=0;for(let f of [-1.5,1.5])for(let r of [-.85,.85])max=Math.max(max,Math.abs(G.ground(x+fx*f+rx*r,z+fz*f+rz*r)-(y+df*f+dr*r)));return max}
 for(const path of R.trafficPaths)for(const p of path)if(p.x>=-890&&p.x<=-710&&p.z>680&&p.z<800){vehicles++;wheel=Math.max(wheel,residual(p))}
 const pth=D.shibuyaApproach(),n=pth.at(-1).d;
 for(let d=280;d>=60;d--){const p=R.sample(pth,n-d),q=R.sample(pth,n-d+1);routeGrade=Math.max(routeGrade,Math.abs(G.ground(q.x,q.z)-G.ground(p.x,p.z)))}
 assert(grade<.13&&cross<.02&&routeGrade<.13&&wheel<.045&&vehicles>0);
 console.log(root,{grade,cross,wheel,routeGrade,vehicles},'PASS');
}
