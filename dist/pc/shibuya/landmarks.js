// Each family shares sign and facade textures. Build only as it comes into
// range, and cull individual street fronts for each camera and reflection.
import * as T from './three.js';
import {buildings} from './geo.js';
import * as station from './station-front.js?roads=157';
import * as towers from './station-towers.js';
import * as hills from './sakura-hills.js';
import * as retail from './retail-fronts.js?roads=54';
import * as culture from './halls.js';
import * as gardens from './green-places.js?roads=54';
import * as park from './miyashita.js';
const families=[
 [station.stationFront,station.replace],[towers.stationTowers,towers.replace],
 [hills.sakuraHills,hills.replace],[retail.retailFronts,retail.replace],
 [culture.halls,culture.replace],[gardens.greenPlaces,gardens.replace],
 [park.miyashita,park.replace]
];
export const landmarkLots=new Set(families.flatMap(([,ids])=>ids));

// Bake static trunks, leaves and shrine joinery into one draw per garden.
// Signage retains its own paint. Vertex light also works without WebGL.
function gardenMeshes(group){
 group.updateMatrixWorld(true);
 const result=[],base=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 for(const root of group.children){
  const pos=[],rgb=[],idx=[],p=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
  root.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,m=o.material;
   if(m.map){
    const sign=new T.Mesh(g.clone().applyMatrix4(o.matrixWorld),m);
    result.push(sign);return;
   }
   const offset=pos.length/3,{position,normal}=g.attributes,{r,g:green,b}=m.color;
   nm.getNormalMatrix(o.matrixWorld);
   for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
    pos.push(p.x,p.y,p.z);
    n.fromBufferAttribute(normal,i).applyNormalMatrix(nm);
    const f=m.isMeshLambertMaterial?.69+.54*Math.max(0,.81*n.y+.47*n.x+.32*n.z):1;
    rgb.push(r*f,green*f,b*f)
   }
   if(g.index){for(const i of g.index.array)idx.push(offset+i)}
   else for(let i=0;i<position.count;i++)idx.push(offset+i)
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
  const m=new T.Mesh(g,base);m.name=root.name;result.push(m);
 }
 return result;
}
function near(b,x,z,d){
 const dx=Math.max(0,b.min.x-x,x-b.max.x),dz=Math.max(0,b.min.z-z,z-b.max.z);
 return dx*dx+dz*dz<d*d
}
export function makeLandmarks(scene){
 const pending=families.map(([build,ids])=>({build,boxes:ids.map(i=>{
  const box=new T.Box3();for(const [x,z] of buildings[i].p)box.expandByPoint(new T.Vector3(x,0,z));
  return box
 })}));
 const detail=[],meshes=[],vp=new T.Matrix4(),fr=new T.Frustum(),prior=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,sc,camera,...rest){
  prior.call(this,renderer,sc,camera,...rest);
  const {x,z}=camera.position;
  fr.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const {mesh,box} of meshes)mesh.visible=near(box,x,z,194)&&fr.intersectsBox(box);
 };
 return eye=>{
  const {x,z}=eye
  for(let i=pending.length-1;i>=0;i--){
   const {build,boxes}=pending[i];if(!boxes.some(box=>near(box,x,z,224)))continue;
   const group=new T.Group();build(group);
   const list=build===gardens.greenPlaces?gardenMeshes(group):[...group.children];
   for(const mesh of list){
    mesh.updateMatrix();mesh.matrixAutoUpdate=false;
    const box=new T.Box3().setFromObject(mesh);
    if(mesh.userData.selectDetail)detail.push(mesh.userData.selectDetail);
    meshes.push({mesh,box});scene.add(mesh)
   }
   pending.splice(i,1)
  }
  for(const select of detail)select(eye)
 }
}
