// The velocity heading stays in the road solver. Only the chassis swings
// across it. A short handbrake tap survives the thumb moving back to gas.
export function slide(s,dt,held,steer){
 const c=s.car;
 if(s.autoDrive||s.taxi&&!s.fokus||c.speed<=3||s.atEdge){
   c.slideYaw=c.slideHold=c.slideGoal=c.slideTime=0;
   return false;
 }
 const input=Math.abs(steer)>.09?steer:c.steer||0;
 const grip=Math.min(1,(c.speed-3)/4);
 if(held&&Math.abs(input)>.09){
   const dir=Math.sign(input);
   c.slideTime=(c.slideGoal*dir>0?c.slideTime||0:0)+dt;
   // Rear breakaway builds sharply after the initial handbrake flick.
   const t=Math.max(0,Math.min(1,(c.slideTime-.24)/.42));
   const snap=t*t*(3-2*t)*Math.min(1,c.speed/11);
   c.slideGoal=dir*(.26+.28*Math.sqrt(Math.abs(input))+.7*snap*Math.abs(input));
   c.slideHold=.17;
 }else {c.slideTime=0;c.slideHold=Math.max(0,(c.slideHold||0)-dt)}
 const counter=!held&&steer*(c.slideYaw||0)<-.035;
 if(counter)c.slideHold=0;
 const target=c.slideHold>0?c.slideGoal*grip:0;
 const k=target?18:counter?12:5.8;
 const a=c.slideYaw||0;
 c.slideYaw=a+(target-a)*(-Math.expm1(-dt*k));
 if(Math.abs(c.slideYaw)<.002)c.slideYaw=0;
 return Math.abs(c.slideYaw)>.025;
}
export function drawDrive(renderer,dt,s){
 const c=s.car;
 if(!c?.slideYaw||s.autoDrive||s.taxi&&!s.fokus||s.changeTime!=null||c.speed<=3)return renderer.render(dt,s);
 // Preserve object identity for the shared vehicle and reflection passes.
 const angle=c.a,cam=s.camA;
 c.a+=c.slideYaw;
 if(s.view===2||s.view===3)s.camA+=c.slideYaw;
 try{return renderer.render(dt,s)}
 finally{c.a=angle;s.camA=cam}
}
