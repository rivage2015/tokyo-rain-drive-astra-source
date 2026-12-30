// The lane geometry, paint and driving path form one immutable revision.
// Load the pair once, before creating a renderer or planning the first ride.
export let pcGuide=null
let loading
export function installGuide(data,phase){
 const {north,dash,threeThrough,crossings,junctionInteriors}=data
 const {drive}=north
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
 const curve=c=>Array.isArray(c)&&c.length>=2&&c.every(point)
 const pair=p=>point(p)&&p.every(x=>x>=.1)
 const period=dash[0]+dash[1]
 if(data.schema!==2||!pair(dash)||period>30||period<2||
    !curve(north.turn.cubic)||north.turn.cubic.length!==10||
    north.turn.dash.length!==3||!north.turn.dash.every(x=>Number.isFinite(x)&&x>=.1)||
    !['approach','merge','through','pocket','return','straight'].every(k=>pair(north.intervals[k]))||
    north.outbound.length!==5||!north.outbound.every(c=>curve(c)&&(c.length>=5||c===north.outbound[4]))||
    !north.returnDividers.every(c=>curve(c)&&c.length>=3)||!curve(north.wedge)||
    north.outboundArrows.length!==4||!north.outboundArrows.every(Number.isFinite)||
    north.crossing.length!==7||!north.crossing.every(Number.isFinite)||north.crossing[5]>40||
    !Object.values(north.widths).every(w=>w>0&&w<32)||!threeThrough.every(Number.isInteger)||!curve(north.returnMargin)||!curve(north.medianMargin)||
    !curve(drive.uv)||drive.uv.length!==drive.edges.length||!drive.edges.every(Number.isInteger)||
    !(drive.left>2.5&&drive.left<3.7)||!Number.isFinite(phase[5229])||
    Object.keys(phase).length!==data.phaseCount||!Object.values(phase).every(d=>Number.isFinite(d)&&d>=0&&d<=period))
   throw Error('Inconsistent road data')
 const interiors=new Set(Object.values(junctionInteriors).flat()),blank=[0,0,true],three=new Set(threeThrough)
 pcGuide={north:{...north,exitPhase:phase[5229],dash},layout:id=>interiors.has(id)?blank:crossings[id],
   phase,three,dash,period,
   pave:e=>north.widths[e.id]?{...e,width:north.widths[e.id]}:e}
}
export function prepareRoads(){
 if(loading)return loading
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),5000)
 const read=async name=>{
   const r=await fetch(new URL('./pc-road-'+name+'.json?v=33-road1',import.meta.url),{signal:controller.signal})
   if(!r.ok)throw Error('Road guide '+r.status)
   return r.json()
 }
 return loading=Promise.all([read('guide'),read('phase')])
  .then(data=>installGuide(...data)).catch(err=>{loading=null;console.warn('Using the original route and markings',err)})
  .finally(()=>clearTimeout(timer))
}
