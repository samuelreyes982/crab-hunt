// Pixel sprites: each sprite is a 2D array of single-char palette keys.
// '.' = transparent. Rendered scaled-up at runtime for crisp NES feel.

const PALETTE = {
  '.': null,           // transparent
  o: '#d97a5e',        // crab body (coral, matches reference)
  d: '#a8553e',        // crab shadow
  k: '#1a1a1a',        // black
  w: '#ffffff',        // white
  g: '#3a8a3a',        // bug body (green)
  G: '#1f5a1f',        // bug shadow
  r: '#cc3333',        // bug eye / accent red
  s: '#bcbcbc',        // metal silver
  S: '#7a7a7a',        // metal shadow
  y: '#ffd24a',        // yellow muzzle flash
  Y: '#ff8a1a',        // orange muzzle flash
  c: '#9adcff',        // sky highlight
  p: '#e88d6e',        // crab body (warmer/pinker shade for V4)
};

// ---------- crab style candidates (compare in showroom.html) ----------

// All four are strict faithful copies — small variations in size, corner
// rounding, eye placement, and color shade. Pick whichever reads truest.

// All four faithfully reproduce the reference silhouette:
//   - rectangular body, slightly wider than tall
//   - small black eyes near the upper sides
//   - 2 small claw bumps sticking out the LEFT and RIGHT sides
//   - 4 legs in 2 pairs at the bottom (small gap between paired legs, big gap between pairs)
// Variants only tweak size, claw prominence, and color shade.

// V1: 18×13, body 14 wide, claws stick out 2px on each side
const CRAB_V1 = [
  '..................',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..okkooooooookko..',
  '..okkooooooookko..',
  '..oooooooooooooo..',
  'oooooooooooooooooo',
  'oooooooooooooooooo',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '...oo.oo..oo.oo...',
  '...oo.oo..oo.oo...',
  '...oo.oo..oo.oo...',
];

// V2: 16×12, slightly more compact, claws stick out 1px
const CRAB_V2 = [
  '................',
  '.oooooooooooooo.',
  '.oooooooooooooo.',
  '.okkooooooookko.',
  '.okkooooooookko.',
  '.oooooooooooooo.',
  'oooooooooooooooo',
  'oooooooooooooooo',
  '.oooooooooooooo.',
  '.oooooooooooooo.',
  '..oo.oo..oo.oo..',
  '..oo.oo..oo.oo..',
];

// V3: 18×13, taller claws (3 rows) for more pronounced crab silhouette
const CRAB_V3 = [
  '..................',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..okkooooooookko..',
  '..okkooooooookko..',
  'oooooooooooooooooo',
  'oooooooooooooooooo',
  'oooooooooooooooooo',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '...oo.oo..oo.oo...',
  '...oo.oo..oo.oo...',
  '...oo.oo..oo.oo...',
];

// V4: V1 silhouette but using the warmer/pinker shade (p = #e88d6e)
const CRAB_V4 = [
  '..................',
  '..pppppppppppppp..',
  '..pppppppppppppp..',
  '..pkkppppppppkkp..',
  '..pkkppppppppkkp..',
  '..pppppppppppppp..',
  'pppppppppppppppppp',
  'pppppppppppppppppp',
  '..pppppppppppppp..',
  '..pppppppppppppp..',
  '...pp.pp..pp.pp...',
  '...pp.pp..pp.pp...',
  '...pp.pp..pp.pp...',
];

// V5: 20×13, longer claws extending 3px on each side
const CRAB_V5 = [
  '....................',
  '...oooooooooooooo...',
  '...oooooooooooooo...',
  '...okkooooooookko...',
  '...okkooooooookko...',
  '...oooooooooooooo...',
  'oooooooooooooooooooo',
  'oooooooooooooooooooo',
  '...oooooooooooooo...',
  '...oooooooooooooo...',
  '....oo.oo..oo.oo....',
  '....oo.oo..oo.oo....',
  '....oo.oo..oo.oo....',
];

// V6: V1 with tighter eye spacing (4-col gap between eyes vs V1's 8-col)
const CRAB_V6 = [
  '..................',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..oookkooookkooo..',
  '..oookkooookkooo..',
  '..oooooooooooooo..',
  'oooooooooooooooooo',
  'oooooooooooooooooo',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '...oo.oo..oo.oo...',
  '...oo.oo..oo.oo...',
  '...oo.oo..oo.oo...',
];

// V7: V1 with 4 evenly-spaced legs (no pairing)
const CRAB_V7 = [
  '..................',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..okkooooooookko..',
  '..okkooooooookko..',
  '..oooooooooooooo..',
  'oooooooooooooooooo',
  'oooooooooooooooooo',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..oo..oo..oo..oo..',
  '..oo..oo..oo..oo..',
  '..oo..oo..oo..oo..',
];

// V8: V1 with 6 thin (1-col) legs in 2 groups of 3
const CRAB_V8 = [
  '..................',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..okkooooooookko..',
  '..okkooooooookko..',
  '..oooooooooooooo..',
  'oooooooooooooooooo',
  'oooooooooooooooooo',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '...o.o.o..o.o.o...',
  '...o.o.o..o.o.o...',
  '...o.o.o..o.o.o...',
];

// ---------- in-game crab animation (locked: V7 silhouette) ----------

// IDLE: V7 — 18×13.
const CRAB_IDLE = [
  '..................',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..okkooooooookko..',
  '..okkooooooookko..',
  '..oooooooooooooo..',
  'oooooooooooooooooo',
  'oooooooooooooooooo',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..oo..oo..oo..oo..',
  '..oo..oo..oo..oo..',
  '..oo..oo..oo..oo..',
];

// HOLD: V7 with squashed bug held aloft above the body. 18×20.
const CRAB_HOLD = [
  '..................',
  '..................',
  '.....s.gGGg.s.....',
  '....s.gGGGGg.s....',
  '....ssgGrgrGss....',
  '....s.gGGGGg.s....',
  '.....s.gggg.s.....',
  '..................',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..okkooooooookko..',
  '..okkooooooookko..',
  '..oooooooooooooo..',
  'oooooooooooooooooo',
  'oooooooooooooooooo',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..oo..oo..oo..oo..',
  '..oo..oo..oo..oo..',
  '..oo..oo..oo..oo..',
];

// LAUGH: V7 with open mouth + teeth (mocking dog energy). 18×13.
const CRAB_LAUGH = [
  '..................',
  '..oooooooooooooo..',
  '..oooooooooooooo..',
  '..okkooooooookko..',
  '..okkooooooookko..',
  '..oooooooooooooo..',
  'oooooooooooooooooo',
  'oooooooooooooooooo',
  '..oookkkkkkkkooo..',
  '..okwwwwwwwwwwko..',
  '..oookkkkkkkkooo..',
  '..oo..oo..oo..oo..',
  '..oo..oo..oo..oo..',
];

// Robot virus bug. 14w x 10h.
const BUG = [
  '..............',
  '...s.gGGg.s...',
  '..s.gGGGGg.s..',
  '.ssgGrggrGgss.',
  '..gGGgggGGg...',
  '..gGGGGGGGg...',
  '...gGgGgGg....',
  '....gGgGg.....',
  '....s...s.....',
  '...S.....S....',
];

// Boss bug (longer waits). 18w x 14h.
const BOSS_BUG = [
  '..................',
  '..s..gGGGGgg..s...',
  '.s.gGGGGGGGGg.s...',
  '.sgGrgggggrGgs....',
  '..gGGgggggGGg.....',
  '..gGGGGGGGGGg.....',
  '..gGgGgGgGgGg.....',
  '..gGgGgGgGgGg.....',
  '...gGgGgGgGg......',
  '....gGgGgGg.......',
  '....s.....s.......',
  '...S.......S......',
  '..S.........S.....',
  '..................',
];

// Crosshair. 11w x 11h.
const CROSSHAIR = [
  '.....k.....',
  '.....k.....',
  '...........',
  '...........',
  '...........',
  'kk.......kk',
  '...........',
  '...........',
  '...........',
  '.....k.....',
  '.....k.....',
];

// Muzzle flash. 9w x 9h.
const FLASH = [
  '....y....',
  '..y.y.y..',
  '.yyYYYyy.',
  '.yYYyYYy.',
  'yyYyyyYyy',
  '.yYYyYYy.',
  '.yyYYYyy.',
  '..y.y.y..',
  '....y....',
];

// Grass tuft (decorative). 8w x 6h.
const GRASS_TUFT = [
  '...g....',
  '..ggg.g.',
  '.ggGgggg',
  'ggGGGgGg',
  'gGGGGGGg',
  'GGGGGGGG',
];

const SPRITES = {
  CRAB_IDLE, CRAB_HOLD, CRAB_LAUGH,
  BUG, BOSS_BUG,
  CROSSHAIR, FLASH, GRASS_TUFT,
  PALETTE,
};

if (typeof module !== 'undefined') module.exports = SPRITES;
