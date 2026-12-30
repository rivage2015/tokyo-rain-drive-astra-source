// Atlas coordinates are measured down from the top edge of the artwork.
// Only the pane can move. Lettering, frames and stone stay on the facade.
import {lightProbe} from './finish.js';
const kinds={granite:1,routeGlass:2,galleries:3,showcases:4,office:5,
  six:7,wako:8,mitsukoshi:9,nissan:10,sanai:11,crossingGlass:12};
export function depthGlass(mat,id){
 const type=kinds[id]||(/^street[0-7]$/.test(id)?6:0);
 if(!type)return;
 mat.userData.depthGlass=true;
 mat.customProgramCacheKey=()=>'facade83';
 mat.onBeforeCompile=s=>{
   s.uniforms.shopSky={value:lightProbe};
   s.uniforms.glassType={value:type};
   const vary='varying vec3 vEyeD; varying vec3 vFacadeN;\n';
   s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vEyeD=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
    vFacadeN=mat3(modelMatrix)*normal;
   `);
   s.fragmentShader=vary+'uniform sampler2D shopSky;uniform int glassType;\n'+
   s.fragmentShader.replace('#include <map_fragment>',glass);
 };
}
const glass=`
#include <map_fragment>
{
 float rangeD=length(vEyeD);
 if(rangeD<122. && dot(vFacadeN.xz,vFacadeN.xz)>.8){
   vec2 art=vec2(vMapUv.x,1.-vMapUv.y);
   vec2 cells=vec2(1.);
   vec2 tile=art;
   vec4 box=vec4(.06,.10,.95,.91);
   float relief=.18, gloss=.30;
   vec2 atlas=vec2(1.);
   if(glassType==12){
     // The display behind this pane has real depth. Reflect the street
     // without reprojecting its interior as a flat atlas.
     relief=0.;gloss=0.;
     vec3 normalD=normalize(vFacadeN),sightD=vEyeD/rangeD;
     vec3 rayD=reflect(-sightD,normalD);
     float grazing=1.-abs(dot(sightD,normalD));
     vec2 uvG=vec2(.5+atan(rayD.x,rayD.z)*.159155,clamp(.49+.48*rayD.y,.02,.98));
     vec3 shine=texture2D(shopSky,uvG,.25).rgb;
     diffuseColor.rgb=mix(shine,vec3(.28,.57,.9),.09);
     diffuseColor.a=min(.36,diffuseColor.a+.045+.18*grazing*grazing);
   }else if(glassType==1){
     cells=vec2(9.,7.);box=vec4(.136,.35,.976,.98);
   }else if(glassType==2){
     if(art.y<.5){
       if(max(art.x,art.y)<.007)gloss=0.;
       float bank=floor(art.x*4.)+4.*floor(art.y*4.);
       bool stone=bank==1.||bank==3.||bank==6.;
       bool home=bank==4.||bank==5.;
       cells=vec2(32.);
       box=stone?vec4(.21,.22,.79,.78):home?vec4(.14,.18,.86,.59):vec4(.06,.11,.94,.89);
     }else{
       atlas=vec2(4.,8.);tile=fract(art*atlas);
       float door=floor(art.x*4.)+4.*floor((art.y-.5)*8.);
       if((door>=9.&&door<=11.)||door==15.)gloss=0.;
       if(door==12.){
         // Two 8x8 Kasumigaseki office wings occupy this atlas slot.
         cells=vec2(16.,8.);box=vec4(.04,.13,.96,.87);relief=.09;gloss=.21;
       }else{
         tile.x=(tile.x*512.-8.)/496.;cells=vec2(8.,1.);
         box=vec4(.11,.236,.98,.90);relief=.06;
         if(tile.x<.05||tile.x>.95)gloss=0.;
         if(tile.x>.375&&tile.x<.625)relief=0.;
       }
     }
   }else if(glassType==3||glassType==4){
     atlas=vec2(4.);tile=fract(art*atlas);
     float n=floor(art.x*4.)+4.*floor(art.y*4.);
     if(glassType==3){
       if(n==0.||((n==3.||n==15.||n==11.)&&tile.y<.67)||
         (n==7.&&tile.y<.29&&abs(tile.x-.5)<.134))gloss=0.;
       cells=vec2(n==7.?5.:3.+mod(n,3.),n==7.?11.:n==15.||n==11.?9.:n==4.?5.:6.);
       relief=n==6.||n==12.||n==2.?0.:.095;
       box=vec4(.03,.06,.97,.92);
     }else{
       cells=vec2(5.,1.);box=vec4(.04,.268,.96,.88);
       relief=0.;gloss=.36;
     }
   }else if(glassType==5){
     cells=vec2(72.,7.);box=vec4(.08,.04,.93,.79);
   }else if(glassType==6){
     tile=fract(art);
     if(tile.y*768.<670.){
       cells=vec2(10.,768./67.);box=vec4(.065,.155,.94,.87);
     }else{
       cells=vec2(6.,1.);box=vec4(.11,.902,.96,.99);relief=.045;
     }
   }else{
     // Landmark plates wrap around corners. Keep their exhibits in place.
     relief=0.;gloss=.27;
     if(glassType==7)box=vec4(0.,.849,1.,.98);
     if(glassType==8)box=vec4(0.,.858,1.,.988);
     if(glassType==9){cells.x=18.;box=vec4(.075,.875,.956,.986);}
     if(glassType==10)box=vec4(0.,.807,1.,.99);
     if(glassType==11){
       float y=art.y*47.;
       if(y>40.8){cells.x=10.;box=vec4(.06,.87,.955,.995);}
       else{
         if(y<10.33||y>39.|| (y>23.65&&y<25.7)||(y>32.3&&y<36.42))gloss=0.;
         tile.y=(y-10.33)/3.66;cells.x=32.;box=vec4(.055,.15,.95,.975);
       }
     }
   }
   vec2 sizeD=box.zw-box.xy;
   vec2 p=(fract(tile*cells)-box.xy)/sizeD;
   vec2 edgeD=min(p,1.-p);
   float edge=min(edgeD.x,edgeD.y);
   if(gloss>0. && edge>0.){
     vec3 eye=vEyeD/rangeD,N=normalize(vFacadeN);
     float facing=abs(dot(eye,N));
     float nearD=1.-smoothstep(48.,122.,rangeD);
     float mixD=nearD*smoothstep(0.,.036,edge);
     vec3 baseD=diffuseColor.rgb;
     if(relief>0.){
       // Project through a shallow box and stop at the first return or back wall.
       vec2 stepD=vec2(-dot(eye,vec3(N.z,0.,-N.x)),eye.y*.72)*relief/max(.27,facing);
       vec2 hit=(.5-(p-.5)*sign(stepD))/max(abs(stepD),vec2(.0001));
       float t=min(1.,min(hit.x,hit.y));
       vec2 q=clamp(p+t*stepD,.035,.965);
       vec2 uvD=vMapUv+(q-p)*sizeD/(atlas*cells)*vec2(1.,-1.);
       vec3 room=texture2D(map,uvD).rgb;
       vec3 sideD=baseD*vec3(.39,.43,.51)+vec3(.008,.009,.016);
       baseD=mix(sideD,room,smoothstep(.88,1.,t));
     }
     vec3 ray=reflect(-eye,N);
     vec3 worldD=cameraPosition-vEyeD;
     vec2 probe=vec2(.5+atan(ray.x,ray.z)*.159155+dot(worldD.xz,vec2(.003,.004)),clamp(.5+.48*ray.y,.025,.975));
     vec3 cityD=texture2D(shopSky,probe,.4).rgb;
     float rim=1.-facing;
     float f=gloss*(.27+rim*rim*1.25);
     float shade=.61+.39*smoothstep(.0,.15,edge);
     diffuseColor.rgb=mix(diffuseColor.rgb,baseD*shade*(1.-f*.62)+cityD*f,mixD);
   }
 }
}
`;
