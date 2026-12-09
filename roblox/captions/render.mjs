// node render.mjs IN.mp4 captions.json OUT.mp4  -> burns viral-style captions onto IN with Remotion
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const [input, capsFile, out] = process.argv.slice(2);
fs.copyFileSync(input, path.join(here, 'public', 'video.mp4'));
const caps = JSON.parse(fs.readFileSync(capsFile, 'utf8'));
const inputProps = { video: 'video.mp4', captions: caps.captions, durationSec: caps.durationSec, combineMs: caps.combineMs ?? 650, highlight: '#FFE14D', y: 1190, centerX: 455, endCardSec: caps.endCardSec, locationTag: caps.locationTag };
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.ts'), publicDir: path.join(here, 'public') });
const browserExecutable = '/usr/bin/google-chrome';
const composition = await selectComposition({ serveUrl, id: 'CaptionedVideo', inputProps, browserExecutable });
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: out, inputProps, browserExecutable, crf: 18, chromiumOptions: { gl: 'swiftshader' },
  onProgress: ({ progress }) => { if (Math.round(progress * 100) % 20 === 0) process.stdout.write(`\r${Math.round(progress * 100)}%`); } });
console.log('\ncaptioned ->', out);
