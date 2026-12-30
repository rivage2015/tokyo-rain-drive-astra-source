// A positive x/z winding puts the interior on the +z side of a +x edge.
// Reading left to right from outside therefore requires reversing that edge.
export function reverseWall(p){
 let area=0
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length]
  area+=x*Z-z*X
 }
 return area>0
}
export function shopWall(quad,a,b,top,height,color,id){
 const width=Math.hypot(b[0]-a[0],b[2]-a[2])
 if(width<.01)return
 // Keep the storefront centred and whole. Only repeat window rows above it.
 const span=Math.min(1,Math.max(.3,width/21)),l=.5-span/2,r=.5+span/2
 const line=(y,p)=>[p[0],y,p[2]]
 const v=Math.max(.003,1-height/38)
 const roof=top-Math.max(0,height-37.8)
 quad(a,b,line(roof,b),line(roof,a),color,id,[[l,.999],[r,.999],[r,v],[l,v]])
 for(let y=roof;y<top;){
  const end=Math.min(top,y+29.8),u=width/21
  const t=.852-(end-y)/38
  quad(line(y,a),line(y,b),line(end,b),line(end,a),color,id,[[0,.852],[u,.852],[u,t],[0,t]])
  y=end
 }
}
