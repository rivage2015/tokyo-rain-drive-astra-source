// Game speeds in km/h. Highway driving has one ceiling in both taxi modes.
export const expressTaxiKmh=80;
// Brisk sightseeing is a game-only setting, confined to the scheduled
// Shibuya approach. The actual path's corner and braking limits still apply.
export const briskApproachKmh=60;
export const briskApproach=s=>!!(s.nightRun&&s.taxi&&!s.fokus&&!s.highway&&s.autoDrive&&s.hurry&&s.destination?.fixedApproach&&s.destination?.toExpress);
export const taxiLimitKmh=s=>s.highway?expressTaxiKmh:briskApproach(s)?briskApproachKmh:s.hurry&&!s.autoDrive?100:50;
