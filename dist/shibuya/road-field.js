// Shared smoothed kerb distances for driving and visible road paint.
import {cells,width as W,height as H} from './geo.js';
import {guide} from './routes.js';

// Use the same curvilinear coordinates as the traffic. Leave the main
// crossings unpainted so that the diagonal zebra stripes remain legible.
// Each triplet in a guide row is start chainage, end chainage and lanes/side.
const bands=[
 [[0,193,2],[221,351,2],[416,469.5,2],[509,855,1],[890,1022,1],[1066,1085,1]],
 [[504,718,1],[760,846,1],[874,1158,1]],
 [[121,190,2],[218,257,2],[293,384,2],[416,527,2],[551,589,2]],
 [[35,67,2],[112,250,2],[291,504,2],[552,675,2],[732,870,2]],
 [[58,208,1],[244,417,1]],
 [[28,90,2],[125,170,2]],
 [[0,132,2],[222,712,2],[744,1251,2],[1302,1587,2]],[[0,186,2],[258,783,2],[819,1310,2]]
];
const routes=bands.flatMap((row,index)=>row.map(([start,end,n])=>
  [n,...guide[index].filter(p=>p.d>=start&&p.d<=end).map(p=>[p.x,p.z])]));
let packed;
export function paintGrid(){
  if(packed)return packed;
  const n=W*H, data=packed=new Uint8Array(n*4),d=new Uint8Array(n);
  d.fill(127);
  // Chamfer transform in units of 1/16 m, initialised on both sides of the
  // kerb. Encoding a distance field lets the shader draw sub-cell markings.
  for(let y=1,k=W+1;y<H-1;y++,k+=2){
    for(let x=1;x<W-1;x++,k++){
      const t=cells[k]===1;
      d[k]=((cells[k-1]===1)!==t||(cells[k+1]===1)!==t||(cells[k-W]===1)!==t||(cells[k+W]===1)!==t)?
        4:Math.min(127,d[k-1]+8,d[k-W]+8,d[k-W-1]+11,d[k-W+1]+11);
    }
  }
  for(let y=H-2,k=n-W-2;y>=1;y--,k-=2){
    for(let x=W-2;x>=1;x--,k--){
      d[k]=Math.min(d[k],d[k+1]+8,d[k+W]+8,d[k+W-1]+11,d[k+W+1]+11);
    }
  }
  for(let i=0;i<n;i++){
    data[4*i]=128+(cells[i]===1?d[i]:-d[i]);
    data[4*i+1]=(cells[i]===2||cells[i]===3)?255:0;
    data[4*i+2]=128;
  }
  // A narrow tent filter removes raster stairs on the diagonal approach
  // roads. The same field also guides the car over diagonal kerbs.
  for(let k=W+1;k<n-W-1;k++)if(d[k]<38){
    let i=k*4;
    d[k]=(4*data[i]+data[i-4]+data[i+4]+data[i-W*4]+data[i+W*4]+4)>>3;
  }else d[k]=data[k*4];
  for(let k=2*W+2;k<n-2*W-2;k++){
    const b=d[k];
    data[k*4]=(b<88||b>168)?b:
      (4*b+2*(d[k-1]+d[k+1]+d[k-W]+d[k+W])+d[k-W-1]+d[k-W+1]+d[k+W-1]+d[k+W+1]+8)>>4;
  }
  for(const [lanes,...path] of routes){
    let sum=0;
    for(let i=1;i<path.length;i++){
      const [ax,az]=path[i-1],[bx,bz]=path[i],l=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/l,dz=(bz-az)/l;
      const x0=Math.max(1,Math.floor((Math.min(ax,bx)+1018)*2)),x1=Math.min(W-2,Math.ceil((Math.max(ax,bx)+1030)*2));
      const y0=Math.max(1,Math.floor((Math.min(az,bz)+1018)*2)),y1=Math.min(H-2,Math.ceil((Math.max(az,bz)+1030)*2));
      for(let j=y0;j<=y1;j++)for(let x=x0;x<=x1;x++){
        const X=x*.5-1023.75-ax,Z=j*.5-1023.75-az;
        const along=X*dx+Z*dz,off=Z*dx-X*dz;
        if(along<(i===1?0:-.95)||along>l+(i===path.length-1?0:.95)||Math.abs(off)>4.96)continue;
        const k=(j*W+x)*4;
        if(data[k+3]&&Math.abs(data[k+2]-128)<Math.abs(off*24))continue;
        data[k+2]=128+Math.round(off*24);
        data[k+3]=lanes===1?164:((sum+along+1.5)%10.2<4.4?255:202);
      }
      sum+=l;
    }
  }
  return data;
}

