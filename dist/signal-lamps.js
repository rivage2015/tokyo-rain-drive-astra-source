// All vehicle models face -Z. One positive-X lens pair per model is
// mirrored for a left turn, independently of the brake and running lamps.
import * as T from './three.js';
import {Skin} from './coachwork.js';

const fittings=new Map(),cars=new WeakMap();
let halo;

export function fitSignals(root,key,glow,build){
  if(!fittings.has(key)){
    const skin=new Skin('lamp'),{front,rear}=build(skin);
    const lamp=skin.mesh(new T.Group());
    lamp.name='Turn indicators';
    lamp.material.toneMapped=false;
    if(!halo){halo=glow(0xff880c);halo.opacity=.76}
    for(const [x,y,z] of [front,rear]){
      const flare=new T.Sprite(halo);
      flare.position.set(x,y+.006,z+Math.sign(z)*.036);
      flare.scale.set(.74,.48,1);lamp.add(flare);
    }
    const left=([x,y,z])=>[-x,y,z];
    fittings.set(key,{lamp,right:{front,rear},left:{front:left(front),rear:left(rear)}});
  }
  const {lamp,left,right}=fittings.get(key);
  // The touring cab replaces the stock saloon body and its lamp positions.
  cars.get(root)?.mesh.removeFromParent();
  const mesh=lamp.clone();
  mesh.visible=false;root.add(mesh);
  cars.set(root,{mesh,left,right});root.userData.signalLights=null;
}

export function fitStrips(root,key,glow,front,rear){
  fitSignals(root,key,glow,skin=>{
    function lens([x,y,z,w,h]){
      // Fluted amber covers with a brighter centre and darker moulded rim.
      skin.sheet(4,4,(u,v)=>[x+w*(u-.5),y+h*(v-.5),z+Math.sign(z)*.004*Math.sin(Math.PI*v)],
        (u,v)=>u===0||u===1||v===0||v===1?0xff7000:v===.5?0xffe777:0xffad0c);
      return [x,y,z];
    }
    return {front:lens(front),rear:lens(rear)};
  });
}

// The caller owns timing. Both renderers can use the returned local centres
// for reflections. A dark phase hides only these lenses and their halos.
export function setSignals(vehicleMesh,side,lit=true){
  const kit=cars.get(vehicleMesh);
  if(!kit)return null;
  const active=lit&&(side===-1||side===1);
  kit.mesh.visible=!!active;
  if(active)kit.mesh.scale.x=side;
  return vehicleMesh.userData.signalLights=active?(side<0?kit.left:kit.right):null;
}
