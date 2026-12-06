// styles.js: one frame (shot 1, the cat on the pier sees the moon in the water) in three looks, for the user to pick.
// node render.mjs --loop=styles --sheet=0.5,1.5,2.5 --cols=3 --w=540 --out=out/check/styles.jpg

const STYLES = {
  // A: gouache night: rich watercolour washes, ink outlines that boil
  gouache: {
    cat: { ink: '#2B2233', br: 'ink', sw: 1.1 },
    bg(t) {
      boilSeed('sky'); paint(rectPts(-40, -40, W + 80, 1100), { wash: '#1E2A55', ink: null });
      boilSeed('sky2'); paint(ellPts(540, 1000, 900, 380, 24, 30), { fill: '#46598F', fillOp: 150, bleed: .25, tex: .5, ink: null });
      for (let i = 0; i < 14; i++) { boilSeed('st' + i); const sx = hash(i) * W, sy = 80 + hash(i + 40) * 700; if (Math.hypot(sx - 790, sy - 360) > 230) paint(starPts(sx, sy, 7 + hash(i + 9) * 8, .3, 4), { wash: '#FFF2C8', ink: null }); }
      glow(790, 360, 420, '#FFE7A8', .9);
      boilSeed('moon'); paint(ellPts(790, 360, 120, 120, 36), { wash: '#FFF3D2', ink: '#C9B48A', sw: .8 });
      boilSeed('moon-s'); paint(ellPts(750, 330, 30, 22, 12), { wash: '#EFDDB0', ink: null });
      boilSeed('bank'); paint([[-40, 1010], [120, 975], [260, 990], [400, 965], [560, 985], [720, 960], [900, 985], [1120, 970], [1120, 1040], [-40, 1040]], { wash: '#141A33', ink: null, curv: .4 });
      for (const [hx, hw] of [[170, 120], [640, 150]]) { boilSeed('house' + hx); paint([[hx, 960], [hx + hw / 2, 905], [hx + hw, 960], [hx + hw, 1020], [hx, 1020]], { wash: '#141A33', ink: null }); boilSeed('win' + hx); paint(rectPts(hx + hw * .35, 970, 26, 22), { wash: '#F2C46B', ink: null }); glow(hx + hw * .35 + 13, 981, 60, '#F2B04B', .7); }
      boilSeed('palm'); inkLine([[930, 1000], [945, 900], [970, 820]], 3, '#141A33', 'ink', .5);
      for (let k = 0; k < 6; k++) { const a = -2.6 + k * .55; boilSeed('frond' + k); paint(ribbon([[970, 820], [970 + Math.cos(a) * 60, 820 + Math.sin(a) * 40 - 10], [970 + Math.cos(a) * 120, 820 + Math.sin(a) * 75 + 20]], 22, 4), { wash: '#141A33', ink: null }); }
      boilSeed('water'); paint(rectPts(-40, 1030, W + 80, H - 990), { wash: '#18234A', ink: null });
      for (let i = 0; i < 9; i++) { boilSeed('wv' + i); const y = 1080 + i * 95, x0 = hash(i + 3) * 600; paint(ribbon([[x0, y], [x0 + 200, y - 6], [x0 + 420, y + 4]], 6, 2), { fill: '#3C5290', fillOp: 120, bleed: .1, ink: null }); }
      glow(790, 1590, 300, '#FFE7A8', .55);
      for (let i = 0; i < 8; i++) { boilSeed('refl' + i); const y = 1490 + i * 26, w = 125 * Math.sin((i + .5) / 8 * Math.PI) + 15, x0 = 790 - w + (hash(i) - .5) * 40;
        paint(ribbon([[x0, y], [x0 + w * .7, y - 4], [x0 + w * 1.3, y + 3], [x0 + 2 * w, y - 1]], 13 - Math.abs(i - 3.5), 4), { wash: '#FFF0C8', washOp: 220, fill: '#FFE7A8', fillOp: 90, bleed: .15, ink: null }); }
      boilSeed('posts'); for (const px of [70, 300, 540]) { paint(rectPts(px, 1300, 46, 460), { wash: '#3A2A2A', ink: '#2B2233', sw: .9 }); paint(rrPts(px - 20, 1755, 86, 26, 12), { fill: '#3C5290', fillOp: 140, bleed: .2, ink: null }); }
      boilSeed('deck'); paint([[-40, 1270], [640, 1270], [660, 1340], [-40, 1340]], { wash: '#7A5340', ink: '#2B2233', sw: 1 });
      boilSeed('deck-f'); paint([[-40, 1340], [660, 1340], [650, 1372], [-40, 1372]], { wash: '#4E3428', ink: '#2B2233', sw: .9 });
      for (const lx of [110, 260, 420, 560]) { boilSeed('plank' + lx); inkLine([[lx, 1272], [lx + 10, 1338]], .7, '#4E3428', 'ink', .2); }
    }
  },
  // B: black-and-gold lacquer (in the spirit of Thai lai rot nam): flat black ground, gold line, one orange cat
  lacquer: {
    cat: { ink: '#D9AE55', br: 'inkfine', sw: 1.5, eyeInk: '#D9AE55', whisk: '#E8C77A' },
    bg(t) {
      const G = '#D9AE55', B = '#120E0C';
      boilSeed('sky'); paint(rectPts(-40, -40, W + 80, H + 80), { wash: B, ink: null });
      for (let i = 0; i < 22; i++) { boilSeed('st' + i); const sx = hash(i) * W, sy = 80 + hash(i + 40) * 760; if (Math.hypot(sx - 790, sy - 360) > 200) paint(starPts(sx, sy, 8 + hash(i + 9) * 10, .25, 4), { wash: G, ink: null }); }
      boilSeed('moon'); paint(ellPts(790, 360, 120, 120, 36), { wash: G, ink: null });
      for (const r of [95, 70]) { boilSeed('mr' + r); paint(ellPts(790, 360, r, r, 30), { ink: B, br: 'inkfine', sw: 1 }); }
      boilSeed('bank'); inkLine([[-40, 1010], [120, 975], [260, 990], [400, 965], [560, 985], [720, 960], [900, 985], [1120, 970]], 1.6, G, 'inkfine', .4);
      for (const [hx, hw] of [[170, 120], [640, 150]]) { boilSeed('house' + hx); paint([[hx, 960], [hx + hw / 2, 905], [hx + hw, 960], [hx + hw, 1020], [hx, 1020]], { ink: G, br: 'inkfine', sw: 1.3 }); }
      boilSeed('palm'); inkLine([[930, 1000], [945, 900], [970, 820]], 1.6, G, 'inkfine', .5);
      for (let k = 0; k < 6; k++) { const a = -2.6 + k * .55; boilSeed('frond' + k); paint(ribbon([[970, 820], [970 + Math.cos(a) * 60, 820 + Math.sin(a) * 40 - 10], [970 + Math.cos(a) * 120, 820 + Math.sin(a) * 75 + 20]], 22, 4), { ink: G, br: 'inkfine', sw: 1.1 }); }
      // scalloped waves, row by row
      for (let r = 0; r < 9; r++) {
        const y = 1080 + r * 95, off = (r % 2) * 60;
        for (let c = -1; c < 10; c++) { const cx = c * 120 + off; if (Math.hypot(cx - 790, y - 1590) < 170) continue; boilSeed('wv' + r + '-' + c); inkLine([[cx - 55, y], [cx - 30, y - 30], [cx, y - 38], [cx + 30, y - 30], [cx + 55, y]], 1.1, G, 'inkfine', .6); }
      }
      for (let i = 0; i < 8; i++) { boilSeed('refl' + i); const y = 1490 + i * 26, w = 125 * Math.sin((i + .5) / 8 * Math.PI) + 15, x0 = 790 - w + (hash(i) - .5) * 40;
        paint(ribbon([[x0, y], [x0 + w * .5, y - 7], [x0 + w, y], [x0 + w * 1.5, y - 7], [x0 + 2 * w, y]], 11 - Math.abs(i - 3.5), 3), { wash: G, ink: null }); }
      boilSeed('posts'); for (const px of [70, 300, 540]) paint(rectPts(px, 1300, 46, 460), { wash: B, ink: G, br: 'inkfine', sw: 1.2 });
      boilSeed('deck'); paint([[-40, 1270], [640, 1270], [660, 1372], [-40, 1372]], { wash: '#2A1A12', ink: G, br: 'inkfine', sw: 1.4 });
      for (const lx of [110, 260, 420, 560]) { boilSeed('plank' + lx); inkLine([[lx, 1272], [lx + 10, 1370]], .8, G, 'inkfine', .2); }
      // a kranok flame border along the top and bottom
      for (let i = 0; i < 9; i++) { boilSeed('kr' + i); const x = 60 + i * 120; inkLine([[x - 40, 60], [x - 10, 30], [x + 10, 50], [x + 40, 20]], 1.1, G, 'inkfine', .7); inkLine([[x - 40, H - 60], [x - 10, H - 30], [x + 10, H - 50], [x + 40, H - 20]], 1.1, G, 'inkfine', .7); }
    }
  },
  // C: coloured-pencil storybook: paper shows through, soft hatching, pencil outlines
  crayon: {
    cat: { ink: '#4A3A33', br: '2B', sw: 1.4, op: 205, hatch: c => ({ d: 9, a: .9, o: { rand: .4 }, b: 'cpencil', c, w: .9 }), whisk: '#4A3A33' },
    bg(t) {
      const hat = (c, a = .7, d = 10) => ({ d, a, o: { rand: .45 }, b: 'cpencil', c, w: 1 });
      boilSeed('sky'); paint(rectPts(-40, -40, W + 80, 1080), { wash: '#AEB9E6', washOp: 170, hatch: hat('#8A95C8', .2, 22), ink: null });
      for (let i = 0; i < 12; i++) { boilSeed('st' + i); const sx = hash(i) * W, sy = 80 + hash(i + 40) * 700; if (Math.hypot(sx - 790, sy - 360) > 220) paint(starPts(sx, sy, 10 + hash(i + 9) * 8, .35, 5), { wash: '#FFE38A', ink: '#B38E3A', br: '2B', sw: .6 }); }
      boilSeed('moon'); paint(ellPts(790, 360, 120, 120, 36, 3), { wash: '#FFEBA6', hatch: hat('#E8C25A', -.6, 9), ink: '#A8873E', br: '2B', sw: 1.1 });
      boilSeed('bank'); paint([[-40, 1010], [120, 975], [260, 990], [400, 965], [560, 985], [720, 960], [900, 985], [1120, 970], [1120, 1040], [-40, 1040]], { wash: '#55608F', washOp: 200, hatch: hat('#2F3866', .5, 8), ink: null, curv: .4 });
      for (const [hx, hw] of [[170, 120], [640, 150]]) { boilSeed('house' + hx); paint([[hx, 960], [hx + hw / 2, 905], [hx + hw, 960], [hx + hw, 1020], [hx, 1020]], { wash: '#8F6C88', washOp: 210, ink: '#4A3A33', br: '2B', sw: .8 }); boilSeed('win' + hx); paint(rectPts(hx + hw * .35, 970, 26, 22), { wash: '#FFD66B', ink: '#4A3A33', br: '2B', sw: .5 }); }
      boilSeed('palm'); inkLine([[930, 1000], [945, 900], [970, 820]], 2.4, '#5B6E4A', '2B', .5);
      for (let k = 0; k < 6; k++) { const a = -2.6 + k * .55; boilSeed('frond' + k); paint(ribbon([[970, 820], [970 + Math.cos(a) * 60, 820 + Math.sin(a) * 40 - 10], [970 + Math.cos(a) * 120, 820 + Math.sin(a) * 75 + 20]], 22, 4), { wash: '#7FA36A', washOp: 200, ink: '#4A3A33', br: '2B', sw: .6 }); }
      boilSeed('water'); paint(rectPts(-40, 1030, W + 80, H - 990), { wash: '#8FA6D6', washOp: 150, hatch: hat('#4F68A8', 0, 11), ink: null });
      for (let i = 0; i < 7; i++) { boilSeed('refl' + i); const y = 1500 + i * 28, w = 120 * Math.sin((i + .5) / 7 * Math.PI) + 20; inkLine([[790 - w, y], [790 - w * .3, y - 5], [790 + w * .4, y + 4], [790 + w, y]], 2.6, '#F7CF57', '2B', .6); }
      boilSeed('posts'); for (const px of [70, 300, 540]) paint(rectPts(px, 1300, 46, 460, 3), { wash: '#8A6A55', washOp: 200, hatch: hat('#5A4030', 1.4, 8), ink: '#4A3A33', br: '2B', sw: .8 });
      boilSeed('deck'); paint([[-40, 1270], [640, 1270], [660, 1372], [-40, 1372]], { wash: '#C2946E', washOp: 210, hatch: hat('#8A5E40', 0, 9), ink: '#4A3A33', br: '2B', sw: 1 });
      for (const lx of [110, 260, 420, 560]) { boilSeed('plank' + lx); inkLine([[lx, 1272], [lx + 10, 1370]], .8, '#4A3A33', '2B', .2); }
    }
  }
};

function styleFrame(name, t) {
  const st = STYLES[name];
  st.bg(t);
  jar(150, 1300, 290, { ...st.cat, shine: name === 'lacquer' ? '#D9AE55' : undefined, band: name === 'lacquer' ? '#D9AE55' : undefined }, name === 'lacquer' ? '#3A1F14' : '#6E3B26');
  cat(470, 1300, 125, { S: st.cat, lookX: .7, lookY: .8 });
}

LOOPS.styles = t => styleFrame(['gouache', 'lacquer', 'crayon'][Math.min(2, Math.floor(t))], t);
LOOPS.styles.len = 3;
