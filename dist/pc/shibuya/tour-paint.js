import {northLinks} from './north-lines.js'
// Distances from the ends of a survey segment to the near edge of
// the zebra, measured outwards from the junction. The approach bar
// is 4.01 m farther back, matching junctions.js. Negative distances
// carry the end of a crossing across an intermediate map vertex.
const layouts=new Map([
 // Miharabashi: Harumi and Showa each split into two surface carriageways.
 // Their four short internal links share a single junction (signal group 17).
 [12,[0,0,true]],[6020,[0,0,true]],[6123,[0,0,true]],[10247,[0,0,true]],
 // Keep one crossing per side and approach-only stop bars 9.78 m from each node.
 [6019,[0,5.77]],[6031,[5.77,0]],[9959,[0,5.77]],[4993,[5.77,0]],
 [10246,[0,5.77]],[6124,[5.77,0]],[1405,[0,5.77]],[13,[5.77,0]],
 // Nihonbashi: the west slip road at 9033 is not a second intersection.
 [10381,[7.32,0]],[10382,[0,0]],[10896,[0,7.32]],
 [10829,[0,7.32]],[10828,[0,-4]],[10789,[7.32,0]],[10792,[7.32,0]],
 // Edo-dori: no markings inside the combined Showa-dori crossing.
 [10370,[0,0,true]],[10371,[0,0,true]],[10689,[0,0,true]],[10683,[0,0,true]],
 [10591,[0,0,true]],[10876,[0,8.82]],[10875,[0,-2.90]],
 [10971,[7.77,0]],[10855,[0,7.77]],[10602,[0,7.77]],
 [10941,[7.77,0]],[10369,[0,8.82]],[10297,[8.82,0]],
 [10684,[0,0,true]],[10690,[0,0,true]],
 // Marunouchi: short edges at the north and south gates.
 [4762,[13.02,0]],
 [5523,[0,13.02]],[5519,[13.02,0]],[5520,[-1.6,0]],[5211,[0,13.02]]
])
// The two connected approaches have a common drawing, including across
// intermediate segment boundaries. Suppress the generic per-link stripes.
const stationLayout=[0,0,true]
export const tourPaint=id=>layouts.get(id)??(northLinks.has(id)?stationLayout:undefined)
export const northLayout=layout=>layout===stationLayout
export function approach(e,fromStart,side){
 return e.oneway?!fromStart:fromStart?side>0:side<0
}
// Match the taxi's 11.72 m lane threshold on the station approaches.
export const stationSingle=e=>e.width<11.72&&((e.id>=4762&&e.id<=4769)||(e.id>=5206&&e.id<=5211))
