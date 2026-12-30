// Local metres. Follow the diagonal from Sotobori-dori up to Sakuradamon,
// between Roppongi-dori and Iwaida-dori. Keep the palace and Hibiya Park dark.
export function kasumigaseki(x,z){
 if(z< -1973||z> -1218||x>5075)return false;
 const across=x+.49*(z+1577);
 return across>4440&&across<5100;
}

// Bake a fixed pattern for a wing, so office lights never blink on tile reload.
// Each strip is eight bays across. A few closed departments, drawn blinds and
// the occasional dark floor break up the rows of late-night fluorescent light.
export function officeWing(g,x,y,w,h,variant,rows=8){
 let s=0x971d+variant*9301;
 const rand=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
 const bar=(u,v,a,b,c)=>{g.fillStyle=c;g.fillRect(u,v,a,b)};
 g.save();g.translate(x,y);g.scale(w/256,h/(32*rows));
 bar(0,0,256,32*rows,variant%2?'#445062':'#384458');
 for(let j=0;j<rows;j++){
   const y=j*32;
   const quiet=(j+3*variant)%9===5;
   const warm=rand()<(variant%2?.47:.23);
   const strip=g.createLinearGradient(0,y+4,0,y+28);
   strip.addColorStop(0,warm?'#fff3cb':'#eaffff');
   strip.addColorStop(.29,warm?'#ffe3ae':'#d9f6ff');
   strip.addColorStop(.67,warm?'#edb977':'#99c6df');
   strip.addColorStop(1,warm?'#644f51':'#415976');
   bar(0,y,256,2,'#17263c');
   bar(0,y+3,256,26,'#0d1829');
   bar(0,y+29,256,1,'#8598ac');
   const dark=rand()<.55?Math.floor(rand()*7):-2;
   for(let k=0;k<8;k++){
     const u=32*k,lit=quiet?k===(variant+3)%8:k!==dark&&k!==dark+1;
     bar(u+1,y+4,30,24,lit?strip:'#1d324c');
     if(lit){
       bar(u+4,y+6,23,2,'#fffff6');
       if(rand()<.34){
         const end=9+Math.floor(rand()*11);
         for(let v=5;v<end;v+=2)bar(u+1,y+v,30,1,'#4a5c7869');
       }
       bar(u+1,y+23,30,5,'#17263b92');
       if(rand()<.77)bar(u+3+rand()*12,y+18+rand()*3,9,5,'#21344ec7');
     }else bar(u+2,y+5,11,21,'#41608853');
     bar(u+15,y+4,1,24,'#1c2941b0');
     bar(u,y,1,32,'#8495a7');
   }
 }
 g.restore();
}
