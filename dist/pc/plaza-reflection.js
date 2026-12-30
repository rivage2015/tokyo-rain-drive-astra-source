// Orthographic night elevation of the station, built from its existing
// masonry triangles. The filtered return is cached across streaming cells.
// No scene capture, mirrored meshes or extra passes on the GPU.
import * as T from './three.js'

const w=804,h=120,scale=3
let image
export function stationPlate(cells,base){
 if(image)return image
 const data=new Uint8Array(w*h*4),z=new Float32Array(w*h)
 const {min,max,ceil,floor}=Math
 const X=p=>((p[2]+2415)*.966-(p[0]-6109)*.258+134)*scale-.5
 const Y=p=>(p[1]-base)*scale-.5
 const D=p=>-(p[0]-6109)*.966-(p[2]+2415)*.258
 function triangle(a,b,c,color){
   const x=X(a),y=Y(a),p=X(b),q=Y(b),r=X(c),s=Y(c)
   const x0=max(0,ceil(min(x,p,r))),x1=min(w-1,floor(max(x,p,r)))
   const y0=max(0,ceil(min(y,q,s))),y1=min(h-1,floor(max(y,q,s)))
   if(x0>x1||y0>y1)return
   const area=(p-x)*(s-y)-(q-y)*(r-x)
   if(Math.abs(area)<1e-5)return
   const di=(s-y)/area,dj=(x-r)/area,ei=(y-q)/area,ej=(p-x)/area
   const d=D(a),dd=D(b)-d,de=D(c)-d
   for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
     const u=(i-x)*di+(j-y)*dj,v=(i-x)*ei+(j-y)*ej
     if(u<-.00001||v<-.00001||u+v>1.00001)continue
     const k=j*w+i,front=d+dd*u+de*v
     if(front<z[k])continue
     z[k]=front
     data[4*k]=color>>16;data[4*k+1]=color>>8&255
     data[4*k+2]=color&255;data[4*k+3]=255
   }
 }
 for(const cell of cells){
   if(cell.stationFirst===undefined)continue
   for(let i=cell.stationFirst;i<cell.stationEnd;i++){
     const [p,col,id]=cell.q[i]
     // Low-frequency material colours; small horizontal joints and mortar
     // are intentionally removed to prevent shimmering at arm's length.
     const rgb=id==='maruWindow'?0xffe4ae:id==='maruSlate'?0x3b4b65:
       id==='maruBrick'?(col>>16>192?0xa45535:0x6f3624):col
     triangle(p[0],p[1],p[2],rgb)
     triangle(p[2],p[3],p[0],rgb)
   }
 }
 // Soften subpixel horizontal details once, not at each fragment.
 for(let i=0;i<w;i++)for(let c=0;c<3;c++){
   let prev=data[4*i+c]
   for(let j=1;j<h-1;j++){
     const k=4*(j*w+i)+c,now=data[k]
     data[k]=(prev+2*now+data[k+4*w]+2)>>2
     prev=now
   }
 }
 return image={data,w,h}
}

export function plazaMaterial(mat,rain,cells,base){
 const plate=stationPlate(cells,base)
 const map=new T.DataTexture(plate.data,w,h)
 map.colorSpace=T.SRGBColorSpace
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 mat.addEventListener('dispose',()=>map.dispose())
 mat.customProgramCacheKey=()=>'marunouchi-wet-granite'
 mat.onBeforeCompile=s=>{
   s.uniforms.plazaRain=rain
   s.uniforms.plazaFacade={value:map}
   const vary='varying vec3 plazaPoint;\n'
   s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    plazaPoint=(modelMatrix*vec4(position,1.)).xyz;
   `)
   s.fragmentShader=vary+`
    uniform float plazaRain;
    uniform sampler2D plazaFacade;
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(plazaRain>0.){
      vec2 normalM=vec2(.966,.258),alongM=vec2(-.258,.966);
      vec2 relM=plazaPoint.xz-vec2(6109.,-2415.);
      vec3 deltaM=plazaPoint-cameraPosition;
      float dM=-dot(relM,normalM),uM=dot(relM,alongM);
      float facingM=dot(deltaM.xz,normalM);
      // Project the upward reflected ray from this point on the wet stone.
      // The average face of the station stands 10.5 m in front of its axis.
      if(facingM>.01 && deltaM.y<0. && dM>10.5 && dM<120.){
        float tM=(dM-10.5)/facingM;
        float atM=uM+tM*dot(deltaM.xz,alongM);
        float riseM=plazaPoint.y-${base.toFixed(5)}-tM*deltaM.y;
        vec2 ripM=abs(fract(vec2(.15*uM+3.9*dM,.33*uM-7.2*dM))-.5)-.25;
        float poolM=smoothstep(.11,.8,abs(fract(.19*uM+.13*dM)-.5)+abs(fract(.38*dM-.03*uM)-.5));
        float wobbleM=(1.-.71*poolM)*(.62+.09*max(0.,riseM));
        vec2 locM=vec2((atM+134.+ripM.x*.68)/268.,(riseM+wobbleM*(ripM.y+2.*ripM.x))/40.);
        vec4 echoM=texture2D(plazaFacade,locM);
        float borderM=smoothstep(0.,5.,134.-abs(atM))*(1.-smoothstep(35.,40.,riseM));
        float weightM=borderM*echoM.a*(.16+.30*poolM+.12*ripM.x);
        diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.),vec3(.62,.66,.77),borderM),echoM.rgb,weightM);
      }
    }
   `)
 }
}
