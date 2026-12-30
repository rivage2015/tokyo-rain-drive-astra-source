import {pcKoban} from "./pc-koban.js"
import {winterTree} from "./pc-tree.js"
// Only imported for the high profile. Shared by both the driving
// camera and the existing reflected scene. No recursive reflection passes.
import {pcYakou} from './pc-yakou.js'
import {pcLion} from './pc-lion.js'
import {pcSouth} from './pc-south.js'
import {pcYotsukoshi} from './pc-yotsukoshi.js'
import {RepeatWrapping} from './three.js'

export function build(api,{id,path,y,h}){
 if(id==='yakou'){winterTree(api);return pcYakou(api)}
 if(id==='sanai')pcKoban(api)
 if(id==='mitsukoshi'){pcLion(api);return pcYotsukoshi(api,path,y,h)}
 return pcSouth(api,path,y,h,id)
}
export function textures(register){
 register('pcGlass',1024,384,panorama)
}
// Authored cylindrical light field for the glass. At the street centre
// the tower is north, folded aluminium south, and the glazed drum west.
function panorama(g,w,h){
 let seed=3411
 const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
 const fade=(x,y,a,b,...stops)=>{
  const p=g.createLinearGradient(0,y,0,y+b)
  stops.forEach((v,i)=>p.addColorStop(i/(stops.length-1),v))
  box(x,y,a,b,p)
 }
 fade(0,0,w,h,'#0c1225','#3c4561','#746383','#19253b','#060d19')
 for(let x=-20;x<w;){
  const span=16+Math.floor(45*rand()),top=57+rand()*91
  fade(x,top,span,211-top,'#1d2842','#545061','#182538')
  for(let k=x+2;k<x+span-4;k+=6)for(let j=top+5;j<191;j+=8){
   if(rand()<.45)box(k,j,4,4,rand()<.5?'#7595b3':'#c19871')
  }
  x+=span
 }
 for(const [x,width,top,color] of [[0,148,66,'#ffdaa4'],[276,92,28,'#e7a490'],[512,176,57,'#c5eaff'],[768,168,72,'#fbc276'],[1024,148,66,'#ffdaa4']]){
  const start=x-width/2
  fade(start,top,width,210-top,'#4b4144',color,'#383546')
  for(let j=start;j<start+width-4;j+=8){
   box(j,top+7,4,144-top*.5,'#141e30aa')
   for(let y=top+9;y<175;y+=19)box(j,y,5,4,rand()>.6?color:'#08102295')
  }
  box(start,171,width,6,'#181827')
  box(start,178,width,2,color)
  for(let j=start+2;j<start+width-6;j+=9){
   const b=rand()>.65?'#fff1dc':color
   box(j,182,6,25,b)
   fade(j-1,212,9,40+rand()*104,color+'b0',color+'00')
  }
 }
 for(const x of [0,1024]){
  box(x-17,22,34,46,'#ac7951')
  g.fillStyle='#fef2dc';g.beginPath();g.arc(x,43,11,0,Math.PI*2);g.fill()
  box(x-1,35,2,10,'#3e2b23')
 }
 for(let i=0;i<41;i++){
  const x=rand()*w,y=143+rand()*61,r=6+rand()*18
  const p=g.createRadialGradient(x,y,.4,x,y,r)
  p.addColorStop(0,'#ffebc9');p.addColorStop(.2,'#ffd5979c');p.addColorStop(1,'#e9976700')
  box(x-r,y-r,2*r,2*r,p)
 }
}

// Position-corrected environment lookup. The sky stays infinitely far;
// reflected shops sit on a cylinder centred on the crossing. Drops are
// anchored in metre space and attenuate before they become subpixel.
const glassFragment=`
 vec3 pcV=normalize(cameraPosition-pcP);
 vec3 pcN=normalize(pcNormal);
 vec3 pcD=reflect(-pcV,pcN);
 vec3 pcL=pcP-vec3(6018.0,6.0,-1290.0);
 vec2 pcUV=vec2(dot(pcL.xz,vec2(pcN.z,-pcN.x)),pcL.y)*vec2(21.,14.);
 vec2 pcCell=floor(pcUV);
 vec3 pcR=fract(vec3(pcCell.xyx)*vec3(.1031,.11369,.13787));
 pcR+=dot(pcR,pcR.yzx+19.19);
 vec2 pcTick=fract((pcR.xx+pcR.yz)*pcR.zy);
 vec2 pcDrop=fract(pcUV)-(.17+.66*pcTick);
 float pcWet=pcRain*(1.-smoothstep(3.,19.,distance(cameraPosition,pcP)));
 float pcBead=pcWet*(1.-smoothstep(.04,.145,length(pcDrop)))*step(.52,pcTick.x);
 pcD.xy+=.72*pcDrop*pcBead;
 float pcA=max(dot(pcD.xz,pcD.xz),.001);
 float pcB=dot(pcL.xz,pcD.xz);
 float pcC=dot(pcL.xz,pcL.xz)-1600.;
 float pcLen=max(6.,(sqrt(max(pcB*pcB-pcA*pcC,0.))-pcB)/pcA);
 vec3 pcRay=normalize(mix(pcL+pcD*pcLen,pcD*40.,smoothstep(.56,.92,abs(pcD.y))));
 vec2 pcLookup=vec2(.5+atan(pcRay.x,pcRay.z)*.159155,clamp(.46+.66*pcRay.y,.01,.99));
 vec3 pcEnv=texture2D(map,pcLookup).rgb;
 float pcEdge=1.-abs(dot(pcV,pcN));
 float pcF=pcEdge*pcEdge*pcEdge;
 diffuseColor.rgb=vec3(.007,.02,.036)+pcEnv*vec3(.75,.87,1.)*(.67+.27*pcF)+pcBead*.24;
 diffuseColor.a=.215+.46*pcF+.035*pcWet+.13*pcBead;
`
// Use the existing vertex palette as baked illuminance. Grazing highlights
// and warm/cool bounce vary with orientation, not with frame count.
const stoneFragment=`
 vec3 pcV=normalize(cameraPosition-pcP);
 vec3 pcN=normalize(pcNormal);
 pcN*=sign(dot(pcN,pcV));
 float pcBase=smoothstep(3.28,5.4,pcP.y);
 float pcSky=pcN.y*.12;
 float pcEdge=1.-abs(dot(pcV,pcN));
 float pcF=pcEdge*pcEdge*pcEdge;
 vec3 pcTint=mix(vec3(.85,.88,.95),vec3(1.06,1.,.94),.5+.5*pcN.z);
 float pcLit=1.-smoothstep(.55,.95,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
 diffuseColor.rgb*=mix(vec3(1.),pcTint*(.76+.24*pcBase+pcSky),pcLit);
 diffuseColor.rgb+=vec3(.032,.042,.065)*pcRain*pcF*(.33+.67*pcBase);
`
export function finish(mat,id,rain){
 const glass=id==='pcGlass'
 mat.userData.depthGlass=true
 if(glass){
  mat.map.wrapS=RepeatWrapping
  mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true
 }
 mat.customProgramCacheKey=()=>id+'-g4-1'
 mat.onBeforeCompile=s=>{
  s.uniforms.pcRain=rain
  const vary='varying vec3 pcP,pcNormal;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   pcP=(modelMatrix*vec4(position,1.)).xyz;
   pcNormal=mat3(modelMatrix)*normal;
  `)
  s.fragmentShader=vary+'uniform float pcRain;\n'+s.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\n'+(glass?glassFragment:stoneFragment))
  if(glass)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','')
 }
}
