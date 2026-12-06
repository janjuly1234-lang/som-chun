// audio.mjs: the whole soundtrack, synthesized from noise and tones (no samples): canal ambience, crickets, steps,
// splashes, the jar, wind, the pour, chimes for the moon, and a plucked lullaby in the pentatonic scale.
// node scripts/audio.mjs  ->  out/audio/mix.wav (46 s, 44.1 kHz stereo)
import { writeFileSync, mkdirSync } from 'node:fs';

const SR = 44100, DUR = 46, N = SR * DUR;
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const add = (i, v, pan = 0) => { if (i < 0 || i >= N) return; L[i] += v * (1 - Math.max(0, pan)); R[i] += v * (1 + Math.min(0, pan)); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// one-pole filters
const lp = (k) => { let y = 0; return x => (y += k * (x - y)); };
const hp = (k) => { let y = 0, px = 0; return x => { y = k * (y + x - px); px = x; return y; }; };

// ---------- ambience: water lapping on the posts ----------
{
  const f1 = lp(.004), f2 = lp(.02);
  for (let i = 0; i < N; i++) {
    const t = i / SR, wave = .55 + .45 * Math.sin(t * 1.3) * Math.sin(t * .47 + 1);
    const n = f2(f1(rnd() * 2 - 1) * 12) * wave;
    const night = t > 27.5 && t < 37.5 ? .7 : 1;
    add(i, n * .22 * night * Math.min(1, t / 1.5), Math.sin(t * .3) * .3);
  }
}
// ---------- crickets ----------
for (let c = 0; c < 3; c++) {
  const f = 4300 + c * 520, pan = [-.6, .5, .1][c], rate = 2.4 + c * .7;
  for (let k = 0; k < DUR * rate; k++) {
    const t0 = k / rate + rnd() * .2; if (t0 > DUR - 1.2) break;
    const loud = (t0 > 27 && t0 < 38 ? 1.4 : 1) * .028;
    for (let p = 0; p < 3; p++) {
      const s0 = Math.floor((t0 + p * .045) * SR), len = Math.floor(.03 * SR);
      for (let j = 0; j < len; j++) add(s0 + j, Math.sin(j / SR * f * 2 * Math.PI) * Math.sin(j / len * Math.PI) * loud, pan);
    }
  }
}
// ---------- sound helpers ----------
function noiseBurst(t0, dur, gain, lpk, hpk = 0, pan = 0, env = x => Math.exp(-x * 6)) {
  const f = lp(lpk), h = hpk ? hp(hpk) : x => x, s0 = Math.floor(t0 * SR), n = Math.floor(dur * SR);
  for (let j = 0; j < n; j++) add(s0 + j, h(f(rnd() * 2 - 1)) * gain * env(j / n), pan);
}
function tone(t0, dur, freq, gain, pan = 0, dec = 3, glide = 0) {
  const s0 = Math.floor(t0 * SR), n = Math.floor(dur * SR); let ph = 0;
  for (let j = 0; j < n; j++) { const x = j / n, f = freq * (1 + glide * x); ph += f / SR * 2 * Math.PI; add(s0 + j, Math.sin(ph) * gain * Math.exp(-x * dec) * Math.min(1, j / 200), pan); }
}
const step = (t, g = .25, pan = 0) => { tone(t, .09, 95, g, pan, 8); noiseBurst(t, .05, g * .4, .15, 0, pan); };
const plip = (t, g = .3, f = 900, pan = 0) => { tone(t, .18, f, g, pan, 9, .9); noiseBurst(t, .12, g * .5, .3, .9, pan); };
const splash = (t, g = .5, dur = .7, pan = 0) => { noiseBurst(t, dur, g, .35, .6, pan, x => Math.exp(-x * 4) * Math.min(1, x * 30)); for (let k = 0; k < 5; k++) plip(t + .05 + rnd() * .4, g * .3, 700 + rnd() * 900, pan); };
function bell(t, f, g = .18, pan = 0, dec = 2.2) { tone(t, 2.2, f, g, pan, dec); tone(t, 2.0, f * 2.76, g * .35, pan, dec * 1.8); tone(t, 1.6, f * 5.4, g * .12, pan, dec * 2.6); }

// ---------- events, by shot ----------
for (let t = .3; t < 2.8; t += .23) step(t, .12, -.2);                   // 1 soft paws on the boards
tone(3.6, .5, 660, .05, 0, 5, .3);                                         //   a tiny wonder "ping"
for (let t = 5.65; t < 7.0; t += .14) noiseBurst(t, .06, .05, .2, .5);     // 2 wiggle rustle
plip(9.0, .35, 1100, .3); splash(9.05, .18, .5, .3);                       //   the paw touches the water
noiseBurst(11.75, .45, .25, .08, 0, -.1, x => Math.sin(x * Math.PI));      // 3 whoosh of the leap
noiseBurst(11.8, .35, .12, .6, .95, 0, x => Math.sin(x * Math.PI));        //   hiss of the puffed fur
step(12.55, .3); step(12.6, .25);                                          //   landing
for (let t = 14.4; t < 15.55; t += .16) step(t, .1, -.3);                  // 4 trot
{ const f = lp(.03); for (let i = Math.floor(15.85 * SR); i < 17.55 * SR; i++) { const t = i / SR; add(i, f(rnd() * 2 - 1) * (.6 + .4 * Math.sin(t * 40)) * .35, .2); } }  // jar scraping
noiseBurst(18.7, .25, .2, .2, .5, .4); splash(18.72, .35, .9, .4);         //   dunk
for (let k = 0; k < 6; k++) plip(19.35 + k * .1 + rnd() * .05, .12, 1200 + rnd() * 700, .4);
[0, 1, 2, 3].forEach(k => bell(20.3 + k * .09, [1568, 1760, 2093, 2637][k], .09, .2));   //   the moon in the jar
for (let t = 21.3; t < 26; t += .36) step(t, .09, .1 - (t - 21) * .08);    // 5 upright steps
plip(24.3, .22, 1300, -.2);                                                //   the slosh
{ const f = lp(.002); for (let i = Math.floor(26.2 * SR); i < 31 * SR; i++) { const t = i / SR, e = ease(seg(t, 26.3, 28.5)) * (1 - seg(t, 30, 31)); add(i, f(rnd() * 2 - 1) * 10 * e * .25); } }  // 6 cloud rumble
for (let k = 0; k < 8; k++) { const t = 29.35 + k * .11; noiseBurst(t, .08, .12, .4, .6, -.2); }   //   shaking the empty jar
bell(34.35, 1046, .12, -.1, 3);                                            // 7 the tear in the jar
{ const f = lp(.015), h = hp(.97); for (let i = Math.floor(35.6 * SR); i < 39.5 * SR; i++) { const t = i / SR, e = Math.sin(seg(t, 35.6, 39.5) * Math.PI); add(i, h(f(rnd() * 2 - 1)) * e * 1.2, Math.sin(t * .8) * .6); } }  // 8 wind
[0, 1, 2, 3, 4, 5].forEach(k => bell(37.9 + k * .12, [784, 988, 1175, 1568, 1976, 2349][k], .08, -.3 + k * .12, 1.6));  //   the moon returns
{ const f = lp(.25), h = hp(.8); for (let i = Math.floor(41.4 * SR); i < 42.75 * SR; i++) { const t = i / SR, e = seg(t, 41.4, 41.6) * (1 - seg(t, 42.4, 42.75)); add(i, h(f(rnd() * 2 - 1)) * e * .3, -.2); } }  // 9 pour
splash(41.75, .15, 1.2, -.2);
tone(44.4, 1.2, 180, .05, 0, 2, -.1);                                      //   a sleepy sigh (soft purr-ish hum)
for (let k = 0; k < 10; k++) tone(44.6 + k * .11, .1, 60 + (k % 2) * 6, .05, 0, 4);

// ---------- music: a plucked lullaby (Karplus-Strong), pentatonic, 72 bpm ----------
const BEAT = 60 / 72;
function pluck(t0, freq, g = .22, pan = 0, dec = .996) {
  const n = Math.round(SR / freq), buf = new Float32Array(n); for (let i = 0; i < n; i++) buf[i] = rnd() * 2 - 1;
  const s0 = Math.floor(t0 * SR), len = Math.floor(2.5 * SR); let p = 0;
  for (let j = 0; j < len; j++) { const a = buf[p], b = buf[(p + 1) % n]; buf[p] = (a + b) * .5 * dec; add(s0 + j, a * g * (j < 30 ? j / 30 : 1), pan); p = (p + 1) % n; }
}
const NOTE = { C4: 261.6, D4: 293.7, E4: 329.6, G4: 392, A4: 440, C5: 523.3, D5: 587.3, E5: 659.3, G5: 784, A5: 880, A3: 220, G3: 196, E3: 164.8, C3: 130.8, D3: 146.8 };
// [beat, note, length-ish] per phrase; bright for 1-5, sparse low for 6-7, warm return for 8-9
const bright = [['E5', 0], ['G5', 1], ['A5', 1.5], ['G5', 2], ['E5', 3], ['D5', 4], ['E5', 4.5], ['C5', 5], ['D5', 6], ['E5', 7]];
const low = [['A4', 0], ['E4', 2], ['G4', 3], ['A4', 4], ['C5', 6]];
function phrase(t0, notes, g, pan) { for (const [n, b] of notes) pluck(t0 + b * BEAT, NOTE[n], g, pan); }
for (let k = 0; k < 4; k++) { const t0 = .6 + k * 8 * BEAT; if (t0 < 26) phrase(t0, bright, .11, .25); }
for (let k = 0; k < 4; k++) { const t0 = .6 + k * 8 * BEAT; if (t0 < 26) for (let b = 0; b < 8; b += 2) pluck(t0 + b * BEAT, NOTE[['C3', 'G3', 'A3', 'G3'][b / 2]], .12, -.3); }
phrase(26.6, low, .09, .2); phrase(31.2, low.slice(0, 3), .08, .2);
for (let b = 0; b < 10; b += 2) pluck(26.6 + b * BEAT, NOTE[['A3', 'E3', 'A3', 'D3', 'E3'][b / 2]], .1, -.3);
for (let k = 0; k < 2; k++) { const t0 = 38.0 + k * 8 * BEAT; phrase(t0, bright, .12, .25); for (let b = 0; b < 8; b += 2) pluck(t0 + b * BEAT, NOTE[['C3', 'G3', 'A3', 'C3'][b / 2]], .12, -.3); }
pluck(44.8, NOTE.C5, .1, .2); pluck(45.0, NOTE.E4, .08, -.2); pluck(45.2, NOTE.C4, .08, 0);

// ---------- master: gentle fade in/out, peak-normalize, 16-bit WAV ----------
let peak = 0;
for (let i = 0; i < N; i++) { const t = i / SR, g = Math.min(1, t / .4) * (1 - seg(t, 45, 46)); L[i] *= g; R[i] *= g; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
const norm = .89 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(clamp(L[i] * norm, -1, 1) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(clamp(R[i] * norm, -1, 1) * 32767), 46 + i * 4); }
mkdirSync('out/audio', { recursive: true }); writeFileSync('out/audio/mix.wav', buf);
console.log(`out/audio/mix.wav  ${DUR}s  peak ${peak.toFixed(3)} → normalized`);
