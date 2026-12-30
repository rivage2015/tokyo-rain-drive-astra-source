export function makeFootTownCamera(){
  let muted=false,shot=null,owner=null,release=null;
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function frame(s,drag,reduced,portrait){
    shot=null;
    if(!s.towerRun || !s.fokus){muted=false;release=null;return null}
    const c=s.car,dx=4247-c.x,dz=113-c.z,d=Math.hypot(dx,dz);
    // The return journey crosses the same radius on another street.
    // Use position rather than time so that stops do not advance the shot.
    const far=c.x>4400&&c.x<4675&&c.z<0?ease((690-d)/165)*ease((d-310)/90):0;
    // Distance to Foot Town along the drop-off road's fixed tangent.
    const ahead=-.592*(4274.6-c.x)+.806*(130.3-c.z);
    const near=ease((217-d)/60)*ease((ahead+21)/61);
    const w=far+near;
    if(!w){muted=false;return null}
    if(!s.autoDrive || s.view!==0 || s.changeTime!=null || s.hotelExit || s.atEdge ||
       s.reduce || reduced || drag || s.orbitLeft>0 || Math.abs(s.orbit)>.002 || Math.abs(s.pitch)>.002){
      muted=true;
    }
    if(muted)return null;
    // Keep a little of the chase heading as the car turns under the tower.
    const delta=Math.atan2(dx,-dz)-(s.camA??c.a);
    const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
    const close=ease((210-d)/115);
    // Ease towards the Foot Town entrance at the drop-off. The offset keeps
    // the chase camera clear of the trees just outside the last bend.
    const entry=ease((102-d)/20);
    release=null;
    owner=s;
    return shot={
      yaw:w*(angle*.89-.43*entry),
      pitch:-w*(portrait ? .23+.13*close : .22+.14*close),
      zoom:w*(portrait ? 8+30*close : 15+30*close)
    };
  }
  function take(s,hold=1.65){
    if(!shot || owner!==s || !s.towerRun || s.view!==0)return false;
    s.orbit+=shot.yaw;s.pitch+=shot.pitch;s.orbitLeft=hold;
    release={zoom:shot.zoom,start:s.clock};
    muted=true;shot=null;
    return true;
  }
  // The drive controls take over yaw and pitch. Return just the field of
  // view to normal without a one-frame jump on drag or pilot cancellation.
  function releaseZoom(s,reduced){
    if(!release)return 0;
    const elapsed=s.clock-release.start;
    if(owner!==s || !s.towerRun || !s.fokus || s.view!==0 || s.reduce || reduced ||
       s.changeTime!=null || s.hotelExit || s.atEdge || !(elapsed>=0&&elapsed<.6)){
      release=null;return 0
    }
    return release.zoom*(1-ease(elapsed/.6));
  }
  return {frame,take,releaseZoom};
}
