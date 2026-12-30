// Each finger owns one input. A captured drag may switch within its own axis.
export function bindDriveButtons(buttons,held,attr,pressed){
 const opposite={ArrowUp:'ArrowDown',ArrowDown:'ArrowUp',ArrowLeft:'ArrowRight',ArrowRight:'ArrowLeft'};
 const byKey=new Map(Array.from(buttons,b=>[b.dataset[attr],b]));
 function paint(){
   const keys=new Set(held.values());
   for(const [key,b] of byKey)b.classList.toggle(pressed,keys.has(key));
 }
 for(const [key,b] of byKey){
   const other=byKey.get(opposite[key]);
   b.onpointerdown=e=>{
     e.preventDefault();
     b.setPointerCapture(e.pointerId);
     held.set(e.pointerId,key);paint();
   };
   b.onpointermove=e=>{
     if(!other||!held.has(e.pointerId)||!b.closest('.manual-drive'))return;
     let next='';
     for(const target of [b,other]){
       const r=target.getBoundingClientRect();
       if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)next=target.dataset[attr];
     }
     if(next!==held.get(e.pointerId)){held.set(e.pointerId,next);paint()}
   };
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
     if(held.delete(e.pointerId))paint();
   };
 }
}
