# ส้มฉุนกับพระจันทร์ในโอ่ง

A 46-second vertical (9:16) hand-painted cartoon made entirely in code, for TikTok / YouTube Shorts / Reels.
Built on the engine of [ton-sea](https://github.com/Kreycin/ton-sea) (p5.brush in headless Chrome).

```bash
npm install                                   # or link node_modules from ton-sea
node scripts/audio.mjs                        # soundtrack -> out/audio/mix.wav
rm -rf out/frames && node render.mjs --frames --workers=2
node render.mjs --encode --out=out/video_noaudio.mp4
ffmpeg -y -i out/video_noaudio.mp4 -i out/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -shortest -movflags +faststart out/som-chun.mp4
```

Look at frames: `node render.mjs --sheet=3.4,20.9,38.5 --cols=3 --w=360 --out=out/check/a.jpg`.
Model sheet: `node render.mjs --loop=model --sheet=0.5,1.5,2.5 --cols=3 --out=out/check/model.jpg`.

| file | what |
|---|---|
| `src/cat.js` | Som Chun's rig (poses, walk, face) and the jar |
| `src/world.js` | the canal, moon, clouds, reflections, pier |
| `src/scenes/film.js` | the nine shots |
| `src/overlay.js` | title, Thai captions, night shading |
| `scripts/audio.mjs` | the whole soundtrack, synthesized |
