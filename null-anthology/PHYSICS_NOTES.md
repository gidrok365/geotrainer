# NULL Ep. 1 — Moon-delay physics notes
Full numeric output: `PHYSICS_VERIFICATION_OUTPUT.txt` (script: `production/tools/verify_physics.py`, all checks OK).

- Earth–Moon one-way light time: **1.282 s mean** (1.189 s perigee – 1.357 s apogee); round trip 2.564 s. The placard's "1.3 seconds" is the rounded mean one-way delay.
- Funeral sequence (art constant `LIGHT_DELAY = 1.282` in `src/engine/Inserts.tsx`): coffin passes on Earth t = 1.2 s → astronaut sees it at +1.282 s → waves after a 0.5 s reaction → mourners see the wave +1.282 s later (total 3.064 s). Storyboard timing (wave at f+31 = 1.292 s) is within one frame.
- Lunar hop: g = 1.62 m/s² → a 1 m hop lasts 2.22 s; art uses 2.2 s.
- Stylisations (intentional): Earth drawn larger than its true ≈1.9° disc; dust puffs rather than true ballistic ejecta; delay shown on one direction of the feed only.
