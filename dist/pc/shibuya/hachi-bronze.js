import * as T from './three.js'
import {near,far} from './hachi-cast.js?v=157'

function decode(data,x,y,z){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 const n=new DataView(bytes.buffer).getUint16(0,true)
 const xyz=new Int16Array(bytes.buffer,2,n*3)
 const color=bytes.subarray(bytes.length-3*n)
 const position=Float32Array.from(xyz,(v,i)=>v*.0001+(i%3===0?x:i%3===1?y:z))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(position,3))
 g.setAttribute('color',new T.BufferAttribute(Float32Array.from(color,c=>(c/255)**2),3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,2+n*6,(bytes.length-2-n*9)/2),1))
 g.computeBoundingSphere()
 return g
}
export function bronze(scene,x,y,z,material){
 const detailed=decode(near,x,y,z),street=decode(far,x,y,z)
 const figure=new T.Mesh(detailed,material)
 figure.name='忠犬ハチ公・ブロンズ像'
 figure.userData.selectDetail=eye=>{
   const range=figure.geometry===street?24:28
   figure.geometry=Math.hypot(eye.x-x,eye.z-z)<range?detailed:street
 }
 scene.add(figure)
}
