# Vertical R&G Pinball — capacitor cycle

Route: `/web-development/arcade/games/rg-pinball/`. Uses the existing 600×1000 fixed-step engine, original launch lane, rails, wooden slingshots, independent flippers and three-ball rules. Two additional small resistor-light bumpers fill the upper field, for eight physical resistor bumpers total. The upper-right new bumper is staggered below the launch approach so a medium-strength launch can still reach the upper field.

## Capacitor

C1 is a larger, radial electrolytic-style body centered high in the playfield at (300,165). Metal top, polarity stripe and two bottom leads correspond to the actual schematic terminals. Its negative terminal has one direct conductor to the common ground at the drain. The artwork is a nonblocking gauge; it does not introduce a new collision wall or trap.

Charging requires 120 seconds of active play. Pause, between-ball waiting and game over stop charge accumulation. On reaching full charge, a one-second discharge follows the actual ground conductor, with reduced-motion alternatives and optional game sound. Completing discharge activates a 2× scoring multiplier for the rest of the run and restarts the charge cycle at zero. Further cycles retain 2× rather than compounding it. Score, meter progress and multiplier carry between balls; Restart clears all three. An already-started discharge can finish between balls without adding charging time.

The score multiplier applies to the actual awarded hit points and event feedback. The discharge itself invents no flat point award.

## Schematic and magnets

Only gameplay-backed components are drawn: resistor-light branches R1–R8, C1, B1 at the plunger, the common drain ground and the two physical rail magnets. Detached top inductors, relays, switches, diodes and unrelated component symbols have been removed from the rendered schematic. Existing named V+ nets connect the resistor inputs to the battery; charge and grounded-return conductors remain separate.

The standalone page enables two flush rail magnets with `data-magnets="true"`. Their 85-unit fields provide bounded radial repulsion with quadratic falloff. The launch lane is excluded. They add no rigid collision bodies or score awards; the original engine velocity cap still applies.

## Viewport fitting

The standalone page opts into measured viewport fitting with `data-fit-viewport="true"`. A layout observer measures available height, frame trim and essential controls, then sets frame width while preserving the 3:5 logical aspect ratio. Desktop readings move beside the playfield; compact layouts put them above. Input targets are not CSS-scaled. The main game remains contained at tested 320×740, 390×844, 768×1024, 1024×768 and 1440×900 viewports.

## Verification

- `node scripts/check-pinball.mjs`: 21 mechanics/input checks.
- `node scripts/check-pinball-port.mjs`: 6 charge/magnet checks.
- `node scripts/check-pinball-capacitor.mjs`: 7 cycle, multiplier, repeat/reset and pause checks, including exact fixed-step two-minute timing.
- Existing schematic, slingshot, generation, site, SEO and Arcade assembly checks.

Full-cycle timing and scoring are verified deterministically in Node. Browser review covers the live artwork, layout fitting, input and absence of console errors; physical phone hardware was not available.
