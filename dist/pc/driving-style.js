// Passenger preference from 0 (brisk) to 1 (smooth). Independent of
// the sightseeing speed selector. Replan the line at route selection.
export function comfort(s){
 return Number.isFinite(s?.passengerComfort)?Math.max(0,Math.min(1,s.passengerComfort)):.9
}
