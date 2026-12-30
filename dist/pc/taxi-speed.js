// Game speeds in km/h. Highway driving has one ceiling in both taxi modes.
export const expressTaxiKmh=80;
export const taxiLimitKmh=s=>s.highway?expressTaxiKmh:s.hurry&&!s.autoDrive?100:50;
