import { readdir, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const reportDir = path.join(root, '.songa-build');
const extensions = /\\.(mp4|webm|mov|m4v)$/i;

async function collect(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) await collect(file, out);
    else if (extensions.test(entry.name)) out.push(file);
  }
  return out;
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (result.error) throw result.error;
  return result;
}

const files = (await collect(publicDir)).sort();
if (!files.length) throw new Error('Audio audit found no local video assets in public/.');

const rows = [];
let withAudio = 0, audible = 0, quiet = 0, noTrack = 0;

for (const file of files) {
  const name = path.relative(publicDir, file).replaceAll(path.sep, '/');
  const probe = run('ffprobe', ['-v','error','-select_streams','a','-show_entries','stream=codec_name','-of','json',file]);
  if (probe.status !== 0) throw new Error('ffprobe failed for ' + name + ': ' + (probe.stderr || probe.stdout));
  let streams;
  try { streams = JSON.parse(probe.stdout).streams || []; }
  catch { throw new Error('Could not parse audio stream metadata for ' + name); }

  const codec = streams[0]?.codec_name || '';
  if (!codec) {
    noTrack++;
    rows.push({ name, codec: '—', mean: '—', result: 'NO AUDIO TRACK' });
    continue;
  }

  withAudio++;
  const measured = run('ffmpeg', ['-hide_banner','-nostats','-i',file,'-map','0:a:0','-vn','-af','volumedetect','-f','null','-']);
  if (measured.status !== 0) throw new Error('Audio measurement failed for ' + name + ': ' + (measured.stderr || measured.stdout));
  const log = (measured.stderr || '') + '\\n' + (measured.stdout || '');
  const meanMatch = log.match(/mean_volume:\\s*(-?inf|-?[0-9]+(?:\\.[0-9]+)?)\\s*dB/i);
  if (!meanMatch) throw new Error('No measurable audio level was returned for ' + name);
  const mean = meanMatch[1].toLowerCase() === '-inf' ? Number.NEGATIVE_INFINITY : Number(meanMatch[1]);
  const result = mean > -60 ? 'AUDIBLE SIGNAL' : 'VERY QUIET / SILENT';
  if (mean > -60) audible++; else quiet++;
  rows.push({ name, codec, mean: Number.isFinite(mean) ? mean.toFixed(1) + ' dB' : '-inf dB', result });
}

const report = [
  '# Songa video audio audit',
  'Audited video files: ' + files.length,
  'Audio tracks found: ' + withAudio,
  'Files with measurable audible signal (> -60 dB mean): ' + audible,
  'Very quiet or silent tracks: ' + quiet,
  'Files with no audio track: ' + noTrack,
  '',
  '| Video | Audio codec | Mean level | Result |',
  '|---|---:|---:|---|',
  ...rows.map(r => '| ' + r.name.replaceAll('|','\\\\|') + ' | ' + r.codec + ' | ' + r.mean + ' | ' + r.result + ' |'),
  '',
  'Classification is based on FFmpeg volumedetect mean volume. It verifies source audio content, not browser autoplay policy.'
].join('\\n') + '\\n';

await mkdir(reportDir, { recursive: true });
await writeFile(path.join(reportDir, 'audio-audit.txt'), report);
console.log(report);
if (!audible) {
  console.error('No video contained a measurable audible signal. Fix or replace the source audio before release.');
  process.exit(1);
}
