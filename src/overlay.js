// overlay.js: the title and the storybook captions, drawn on the finished frame (screen space, under the paper grain).
// Captions sit high on the screen, clear of the TikTok / Shorts buttons along the bottom and the right edge.
const TITLE = { t0: .25, t1: 2.6, lines: ['ส้มฉุน', 'กับพระจันทร์ในโอ่ง'] };
const CAPS = [
  [2.6, 4.85, 'คืนหนึ่งริมคลอง|ส้มฉุนเห็นพระจันทร์ดวงโต|ลอยอยู่ในน้ำ'],
  [5.2, 9.35, 'มันอยากได้พระจันทร์|ไว้เป็นของตัวเอง|จึงเอื้อมอุ้งเท้าลงไปตัก'],
  [9.7, 13.85, 'น้ำกระเพื่อม|พระจันทร์แตกเป็นชิ้นเล็กชิ้นน้อย!'],
  [14.2, 20.85, 'ส้มฉุนเอาโอ่งมาตักน้ำ…|พระจันทร์อยู่ในโอ่งแล้ว!'],
  [21.2, 25.85, 'มันอุ้มโอ่งกลับบ้านอย่างภูมิใจ|ระวังไม่ให้น้ำหกสักหยด'],
  [26.3, 30.85, 'แต่เมฆก้อนใหญ่ลอยมาบังฟ้า|พระจันทร์ในโอ่งก็หายไป'],
  [31.3, 35.35, 'ส้มฉุนนั่งคอตก น้ำตาคลอ'],
  [35.8, 40.35, 'ลมพัดเมฆผ่านไป|แสงจันทร์ส่องลงมาเต็มคลองทั้งสาย'],
  [40.8, 44.9, 'ส้มฉุนเทน้ำคืนลงคลอง|แล้วนอนหลับใต้พระจันทร์|ที่เป็นของทุกคน'],
];
const CAP_FONT = '600 56px "Mali", sans-serif', CAP_Y = 1400, CAP_W = 880, CAP_LH = 76;
function wrapThai(c, txt, maxW) {
  // break at spaces first; Thai has no spaces inside phrases, so phrases are the units
  if (txt.includes('|')) return txt.split('|');
  const words = txt.split(' '), lines = []; let cur = '';
  for (const w of words) { const s = cur ? cur + ' ' + w : w; if (c.measureText(s).width > maxW && cur) { lines.push(cur); cur = w; } else cur = s; }
  if (cur) lines.push(cur); return lines;
}
function textBlock(c, lines, x, y, lh, alpha, lift) {
  c.save(); c.globalAlpha = alpha; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  lines.forEach((ln, i) => {
    const yy = y + i * lh - lift;
    c.lineWidth = 14; c.strokeStyle = 'rgba(14,20,44,.85)'; c.strokeText(ln, x, yy);
    c.fillStyle = '#FFF5E2'; c.fillText(ln, x, yy);
  });
  c.restore();
}
// the night darkens while the cloud hides the moon: multiplied over the frame, so colours dim instead of mixing
function shadeAt(t) {
  if (t >= 26 && t < 31) return ease(seg(t, 27.4, 28.6));
  if (t >= 31 && t < 35.5) return 1;
  if (t >= 35.5 && t < 40.5) return 1 - ease(seg(t, 36.4, 38.2));
  return 0;
}
function drawOverlay(c, t) {
  const sh = shadeAt(t);
  if (sh > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(70,80,135,${.62 * sh})`; c.fillRect(0, 0, W, H); c.restore(); }
  if (t > 45) { c.save(); c.fillStyle = `rgba(5,7,15,${ease(seg(t, 45, 46))})`; c.fillRect(0, 0, W, H); c.restore(); }
  if (window.CLEAN) return;
  if (t > TITLE.t0 && t < TITLE.t1) {
    const a = seg(t, TITLE.t0, TITLE.t0 + .5) * (1 - seg(t, TITLE.t1 - .45, TITLE.t1)), lift = (1 - easeOut(seg(t, TITLE.t0, TITLE.t0 + .6))) * 30;
    c.font = '700 150px "Mali", sans-serif'; textBlock(c, [TITLE.lines[0]], 470, 250, 0, a, lift);
    c.font = '700 74px "Mali", sans-serif'; textBlock(c, [TITLE.lines[1]], 470, 380, 0, a, lift * .7);
  }
  for (const [t0, t1, txt] of CAPS) {
    if (t < t0 || t > t1) continue;
    const a = seg(t, t0, t0 + .35) * (1 - seg(t, t1 - .3, t1)), lift = (1 - easeOut(seg(t, t0, t0 + .45))) * 18;
    c.font = CAP_FONT; const L = wrapThai(c, txt, CAP_W); textBlock(c, L, 480, CAP_Y - (L.length - 1) * CAP_LH / 2, CAP_LH, a, lift);
  }
}
