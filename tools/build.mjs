// Stamp each control into one file: its art and stylesheet, the core, then the scripts it is made of.
//   node tools/build.mjs          (run it after editing core.js, anything in src/, art/ or fonts/)
//   node tools/build.mjs --check  (exits 1 if any file is out of date, and changes nothing)
// Every <name>/<name>.js is written whole by this script. Edit the sources, not those files.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const check = process.argv.includes('--check');
const ARTDIR = process.env.ART || 'art';

// The scripts a control is made of, in order. Five small kits sit behind the sixteen controls.
const shared = ['src/effects.js', 'src/miniatures.js'];
const stage = (...extra) => ({ css: { 'style.css': 'src/stage/style.css' }, files: [...shared, 'src/stage/buttons.js', 'src/stage/district.js', 'src/stage/stage.js', ...extra, 'src/stage/controls.js'] });
const film = (css) => ({ css: { 'parts.css': 'src/film/' + css }, files: [...shared, 'src/film/atlas.js', 'src/film/behavior.js', 'src/film/parts.js'] });
const closeup = (name, ...extra) => ({ css: { 'scene.css': 'src/closeup/scene.css' }, files: [...shared, 'src/closeup/battle.js', ...extra, 'src/closeup/base.js', 'src/closeup/' + name + '.js'] });
const duel = ['src/duel/stage.js', 'src/duel/bridge.js', 'src/duel/flight.js', 'src/duel/close.js'];
export const CONTROLS = {
  password: closeup('password'),
  accordion: closeup('accordion'),
  progress: closeup('progress'),
  drop: closeup('drop', 'src/closeup/delivery.js'),
  checklist: closeup('checklist'),
  radio: { css: { 'control.css': 'src/showtime/control.css' }, files: [...shared, 'src/showtime/battle.js', 'src/showtime/stunts.js', 'src/showtime/art.js', 'src/showtime/controls.js'] },
  send: stage(...duel),
  agent: { css: { 'style.css': 'src/agent/style.css' }, files: [...shared, 'src/stage/buttons.js', 'src/agent/district.js', 'src/agent/stage.js', 'src/agent/controls.js'] },
  volume: stage(),
  rating: stage(),
  night: stage(),
  takes: stage(),
  trim: stage(...duel, 'src/duel/trim.js'),
  aperture: closeup('aperture'),
  weather: film('weather.css'),
  scrub: film('scrub.css'),
};
export const NAMES = Object.keys(CONTROLS);
// Names the kits hand to each other. Inside a control file they are plain variables, not page globals.
const KIT = 'KaijuEffects,KaijuProps,KaijuDistrict,KaijuStage,KaijuBattle,BlackoutStunts,EncoreArt,KaijuDelivery,KaijuCreature,kaijuAtlas,BlackoutProps,BlackoutDuels';

const text = (f) => readFileSync(join(root, f), 'utf8');
const uri = (f) => `data:${TYPES[extname(f)]};base64,${readFileSync(f).toString('base64')}`;
const walk = (dir) => readdirSync(dir, { recursive: true }).filter((f) => statSync(join(dir, f)).isFile()).sort();
const fonts = `const FONTS={anton:'${uri(join(root, 'fonts/anton.woff2'))}',archivo:'${uri(join(root, 'fonts/archivo.woff2'))}'}`;
export const core = text('core.js').replace(/(\/\/ >>> fonts[^\n]*\n)[\s\S]*?(\/\/ <<< fonts)/, (_, a, b) => a + fonts + '\n' + b).trim();

// The comment at the top of a file comes from tools/spec.mjs when it is there.
let SPEC = [];
try { SPEC = (await import('./spec.mjs')).SPEC || []; } catch {}

export function bundle(name) {
  const c = CONTROLS[name], dir = join(root, ARTDIR, name);
  const art = existsSync(dir) ? walk(dir).filter((f) => TYPES[extname(f)] && !(name === 'volume' && f === 'roar.mp3')) : [];
  const spec = SPEC.find((s) => s.id === name);
  const head = spec ? `Kaiju UI ${spec.name}: <${spec.tag}>. ${spec.sub}` : `Kaiju UI: <kaiju-${name}>`;
  return `/* ${head}
   One file, no dependencies. github.com/finktheartist/kaiju-ui (code MIT)
   SFX by elevenlabs.io. Embedded audio excluded from MIT. See SOUND-CREDITS.md.
   Built by tools/build.mjs from core.js, src/ and art/${name}/. Edit those, not this file. */
(()=>{
const TAG='kaiju-${name}'
if(customElements.get(TAG))return
const ART={
${art.map((f) => ` '${f}':'${uri(join(dir, f))}',`).join('\n')}
}
const CSS={
${Object.entries(c.css).map(([k, f]) => ` '${k}':${JSON.stringify(text(f) + (name === 'drop' ? '\n' + text('src/closeup/drop.css') : ''))},`).join('\n')}
}
// ---- core.js
${core}
// ---- Interaction sound
${text('src/sound.js')}
${text('src/sound/' + name + '.js')}
let ${KIT}
${process.env.DEV ? ';(window.__kaiju??={})[TAG]={asset,ART};\n' : ''}${c.files.map((f) => `// ---- ${f}\n;${text(f).trim()}`).join('\n')}
})()
`;
}

// Built files are plain ASCII: every other character is written as a \uXXXX escape
// (the lettering keys its glyphs by katakana). A file that is all ASCII reads the
// same whatever charset the host page declares; UTF-8 text in a page without
// <meta charset="utf-8"> is decoded as windows-1252 and stops the script parsing.
const ascii = (s) => s.replace(/[\u0080-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

let stale = 0;
const put = (rel, next) => {
  next = ascii(next);
  const file = join(root, rel);
  let was = ''; try { was = readFileSync(file, 'utf8'); } catch {}
  if (next !== was) { stale++; if (!check) { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, next); } console.log(`${check ? 'stale' : 'wrote'} ${rel} (${Math.round(next.length / 1024)} KB)`); }
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const only = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  for (const n of only.length ? only : NAMES) put(`${n}/${n}.js`, bundle(n));
  put('skills/kaiju-ui/core.js', core + '\n');
  if (check && stale) process.exit(1);
}
