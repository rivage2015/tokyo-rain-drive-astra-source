import {active,NITRO_KMH} from './shibuya/taxi-nitro.js';
// Game speeds in km/h. Start normal highway taxi rides at 60; hurry allows 100.
export const expressTaxiKmh=60;
// Brisk sightseeing is a game-only setting, confined to the scheduled
// Shibuya approach. The actual path's corner and braking limits still apply.
export const briskApproachKmh=60;
export const briskApproach=s=>!!(s.nightRun&&s.taxi&&!s.fokus&&!s.highway&&s.autoDrive&&s.hurry&&s.destination?.fixedApproach&&s.destination?.toExpress);
export const taxiLimitKmh=s=>s.highway?(active(s)?NITRO_KMH:s.hurry?100:expressTaxiKmh):briskApproach(s)?briskApproachKmh:s.hurry&&!s.autoDrive?100:50;
