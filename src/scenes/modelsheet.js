// modelsheet.js: ส้มฉุน's model sheet, one pose per loop second, every pose the storyboard needs.
// node render.mjs --loop=model --sheet=0.5,1.5,...,11.5 --crop=90,560,900,900 --cols=4 --w=360 --out=out/check/model.jpg

const SHEET_X = 470, SHEET_GY = 1300, SHEET_U = 125;
function sheetBg(t) {
  boilSeed('msbg'); paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#1E2A55', ink: null });
  boilSeed('msdeck'); paint([[-40, SHEET_GY - 10], [W + 40, SHEET_GY - 10], [W + 40, SHEET_GY + 60], [-40, SHEET_GY + 60]], { wash: '#7A5340', ink: '#2B2233', sw: 1 });
}
const JAR_H = 2.3;                     // jar height in cat units
const MODEL = [
  // 0 sit, looking down at the water (shot 1)
  t => catR(SHEET_X, SHEET_GY, SHEET_U, P_('sit', { lookX: .6, lookY: .8 })),
  // 1 walk (shot 1 arrival)
  t => catR(SHEET_X - 60, SHEET_GY, SHEET_U, walkOn(P_('stand', { lookX: .6, lookY: .2 }), .2)),
  // 2 crouch, butt wiggle (shot 2)
  t => catR(SHEET_X - 80, SHEET_GY, SHEET_U, P_('crouch', { lookX: 1, lookY: .7, pup: 1.25, open: 1.1 })),
  // 3 reach a paw down past the deck edge (shot 2)
  t => catR(SHEET_X - 150, SHEET_GY, SHEET_U, P_('crouch', { sh: [1.3, -.9], head: [2.15, -1.25], tilt: .35, pFN: [3.0, .75], lookX: .6, lookY: 1, open: 1.1 })),
  // 4 startled leap back, fur puffed (shot 3)
  t => catR(SHEET_X - 40, SHEET_GY - 1.0 * SHEET_U, SHEET_U, P_('stand', { hip: [-1.0, -2.3], sh: [1.0, -2.5], head: [1.7, -3.6], pFB: [.8, .35], pFN: [1.25, .45], pHB: [-1.15, .3], pHN: [-.75, .4], puff: 1, earDown: .75, tailA: 1.35, tailC: .02, open: 1.3, pup: .45, mouth: 'o', shadow: false })),
  // 5 push the jar with the head (shot 4)
  t => { jar(SHEET_X + 2.95 * SHEET_U, SHEET_GY, JAR_H * SHEET_U, { rot: .06 }); catR(SHEET_X - 120, SHEET_GY, SHEET_U, P_('stand', { head: [2.15, -2.05], tilt: .55, hip: [-1.35, -2.0], sh: [1.05, -1.85], pFN: [1.5, 0], pHB: [-1.8, 0], open: .15, happy: false })); },
  // 6 walk upright hugging the jar, proud (shot 5)
  t => catR(SHEET_X - 60, SHEET_GY, SHEET_U, P_('biped', { mid: u => jar(1.1 * u, -.55 * u, 2.0 * u, { water: 1, moon: 1 }), pFB: [.45, -2.0], pFN: [1.75, -1.9], tilt: -.18, open: .1, happy: true, mouth: 'smile' })),
  // 7 sad: ears down, a tear (shot 7)
  t => catR(SHEET_X, SHEET_GY, SHEET_U, P_('sit', { head: [.85, -3.55], tilt: .22, earDown: .85, sad: .8, shine: 1, tear: .5, lookY: .9, lookX: .3, mouth: 'frown', tailA: -.3, tailC: .04 })),
  // 8 look up in wonder (shot 8)
  t => catR(SHEET_X, SHEET_GY, SHEET_U, P_('sit', { head: [.55, -4.0], tilt: -.38, lookY: -1, lookX: .3, open: 1.2, shine: .7, mouth: 'o' })),
  // 9 pour the water back (shot 9)
  t => catR(SHEET_X - 120, SHEET_GY, SHEET_U, P_('biped', { mid: u => jar(1.15 * u, -1.0 * u, 2.0 * u, { rot: 1.15, water: 1 }), pFB: [.7, -2.45], pFN: [1.75, -1.5], sh: [.25, -3.25], head: [.6, -4.3], lookX: .8, lookY: .7, mouth: 'w' })),
  // 10 curled up asleep (shot 9 end)
  t => catR(SHEET_X - 20, SHEET_GY, SHEET_U, P_('curl', { open: 0, mouth: 'w' })),
  // 11 turnaround: sitting facing left
  t => catR(SHEET_X + 100, SHEET_GY, SHEET_U, P_('sit', { flip: true, lookX: .3 }))
];
LOOPS.model = t => { sheetBg(t); MODEL[Math.min(MODEL.length - 1, Math.floor(t))](t); };
LOOPS.model.len = MODEL.length;
// walk cycle, for --strip
LOOPS.walk = t => { sheetBg(t); catR(SHEET_X - 60, SHEET_GY, SHEET_U, walkOn(P_('stand', { lookX: .6 }), t * 1.4)); };
LOOPS.walk.len = 1 / 1.4;
