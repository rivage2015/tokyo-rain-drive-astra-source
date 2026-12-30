// Shared painted medallion for the two fictional YOSTUKOSHI storefronts.
export function paintMoonCrest(g,x,y,radius){
 const ink='#152c49',gold='#ffdc91'
 g.save()
 g.translate(x,y);g.scale(radius,radius)
 function disk(x,y,r,color){
  g.fillStyle=color
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 disk(0,0,1,ink)
 disk(0,0,.945,gold)
 disk(0,0,.888,ink)
 disk(-.11,.07,.615,gold)
 disk(.116,-.126,.575,ink)
 g.fillStyle='#fff2c9'
 g.beginPath();g.moveTo(.28,-.61)
 g.lineTo(.35,-.36);g.lineTo(.57,-.285);g.lineTo(.35,-.21)
 g.lineTo(.28,.04);g.lineTo(.21,-.21);g.lineTo(-.01,-.285)
 g.lineTo(.21,-.36);g.closePath();g.fill()
 g.restore()
}
