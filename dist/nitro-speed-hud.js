// Read-only driving HUD: show the actual speed for an active taxi boost.
export function syncNitroSpeed(panel,digits,n,s,blocked=false){
 const speed=s.car?.speed;
 const visible=!!(n.active&&n.visible&&s.highway&&s.taxi&&!s.fokus&&!s.virtualC1&&!blocked&&Number.isFinite(speed));
 panel.hidden=!visible;
 if(visible){
   const value=String(Math.round(Math.abs(speed)*3.6));
   if(digits.textContent!==value)digits.textContent=value;
 }
}
