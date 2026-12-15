// Write every folder's README.md and index.html, registry.json and llms.txt from tools/spec.mjs.
//   node tools/docs.mjs          (run it after editing tools/spec.mjs, and after a build changes a file's size)
//   node tools/docs.mjs --check  (exits 1 if anything is out of date, and changes nothing)
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPEC, REPO, SITE, AUTHOR, COMMON_LIMITS, STILL } from './spec.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), check = process.argv.includes('--check');
let stale = 0;
const put = (rel, next) => {
  let was = ''; try { was = readFileSync(join(root, rel), 'utf8'); } catch {}
  if (next !== was) { stale++; if (!check) writeFileSync(join(root, rel), next); console.log(`${check ? 'stale' : 'wrote'} ${rel}`); }
};
// File sizes are quoted to the nearest 0.1 MB, so a rebuild that moves a few bytes does not make the docs stale.
const mb = (id) => (statSync(join(root, id, id + '.js')).size / 1048576).toFixed(1);
const table = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n` + rows.map((r) => `| ${r.join(' | ')} |`).join('\n');

for (const c of SPEC) {
  // ---- the folder's README
  put(`${c.id}/README.md`, `# ${c.name}

${c.intro.join('\n\n')}

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

\`\`\`sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/${c.id}/
\`\`\`

\`?embed=1\` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the \`silent\` attribute to this control or set \`window.Kaiju.effectsMuted = true\` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

\`${c.id}.js\` is the whole control: one file of about ${mb(c.id)} MB with its artwork inside it, and no dependencies.

\`\`\`html
${c.use}
\`\`\`

\`\`\`js
${c.js}
\`\`\`

${c.attrs.length ? table(['attribute', 'what it sets', 'default'], c.attrs) + '\n\n' : ''}${c.notes.map((n) => `- ${n}`).join('\n')}
- **Size.** It fills the width it is given, up to about ${c.id === 'weather' ? 350 : 490} pixels, and keeps its shape.

## What happens

${table(['you', 'it'], c.happens)}

${STILL}

## Limits

${[...c.limits, ...COMMON_LIMITS].map((l) => `- ${l}`).join('\n')}
`);

  // ---- the folder's demo page
  const d = c.demo;
  put(`${c.id}/index.html`, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kaiju UI: ${c.name}</title>
<style>
  :root { --ink: #181713; --paper: #f5f1e7; --red: #dc301d; --mute: #6b665b; }
  html { background: var(--paper); overflow-x: clip; }
  body { margin: 0; min-height: 100svh; display: grid; place-items: center; color: var(--ink); font: 400 15px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; overflow-x: clip; }
  main { width: min(490px, 100vw - 32px); padding: 34px 0 56px; }
  h1 { margin: 0; font: italic 400 40px/1 KaijuTall, Impact, "Arial Narrow Bold", sans-serif; text-transform: uppercase; letter-spacing: .01em; }
  .sub { margin: 6px 0 0; color: var(--mute); }
  form { display: grid; justify-items: center; margin: 22px 0 0; padding: 18px 0; border-top: 2px solid var(--ink); border-bottom: 1px solid #18171340; }
  [data-effects] { border: 0; padding: 9px 13px; color: var(--paper); background: var(--ink); font: italic 400 17px/1 KaijuTall, Impact, sans-serif; text-transform: uppercase; cursor: pointer; }
  [data-effects]:hover { background: var(--red); color: white; }
  .hint { margin: 14px 0 0; color: var(--mute); }
  .said { margin: 12px 0 0; min-height: 1.45em; font: 400 12px/1.45 KaijuWide, "Arial Black", sans-serif; text-transform: uppercase; letter-spacing: .06em; overflow-wrap: anywhere; }
  .said b { color: var(--red); font-weight: 400; }
  a { color: inherit; } :focus-visible { outline: 2px solid var(--red); outline-offset: 3px; }
  code { font: 13px/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace; padding: 1px 5px 2px; border: 1px solid #18171333; border-radius: 3px; }
  .embed body { place-items: start center; min-height: 0; } .embed h1, .embed .sub, .embed .hint, .embed .said, .embed .back { display: none; } .embed main { padding: 0; } .embed form { margin: 0; padding: 0; border: 0; }
</style>
</head>
<body>
<main>
  <h1>${c.name}</h1>
  <p class="sub">${c.sub} <code>&lt;${c.tag}&gt;</code></p>
  <form>
    ${d.html}
  </form>
  <p class="said" aria-live="polite"></p>
  <p class="hint">${d.hint}</p>
  <p class="hint"><button type="button" data-effects aria-pressed="true" aria-label="Interaction effects">Effects on</button> &nbsp; <a href="https://elevenlabs.io/">SFX by elevenlabs.io</a></p>
  <p class="hint back"><a href="../gallery/">All sixteen</a> · <a href="https://github.com/${REPO}/blob/main/${c.id}/README.md">Docs</a></p>
</main>
<script src="${c.id}.js"></script>
<script src="../gallery/effects.js"></script>
<script>
// This page's own wiring. The control is all in ${c.id}.js.
// ?embed=1 hides the heading, the hint and the readout.
const el = document.getElementById('el'), said = document.querySelector('.said');
if (new URLSearchParams(location.search).get('embed') === '1') document.documentElement.classList.add('embed');
const show = (v) => (v instanceof File ? v.name : Array.isArray(v) ? '[' + v.join(', ') + ']' : v === null || v === '' ? 'nothing' : typeof v === 'number' ? Math.round(v * 100) / 100 : v);
const say = (why) => { said.innerHTML = '<b>' + why + '</b> &nbsp;value: '; said.append(${c.id === 'password' ? "'•'.repeat(el.value.length) || 'nothing'" : 'String(show(el.value))'}); };
for (const type of ['input', 'change'${c.id === 'send' ? ", 'send'" : c.id === 'agent' ? ", 'start', 'finish'" : c.id === 'progress' ? ", 'complete'" : ''}]) el.addEventListener(type, () => say(type));
document.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
say('ready');
</script>
</body>
</html>
`);
}

// ---- gallery/items.js: what the gallery page shows and what its "Copy a prompt" button says about each control
// The height of each scene as a share of its width, so the gallery can keep its place before the file has loaded.
const SHAPE = { password: 0.686, accordion: 0.686, progress: 1.25, drop: 0.667, checklist: 0.667, radio: 0.671, send: 0.674, agent: 0.579, volume: 0.692, rating: 0.608, night: 0.579, takes: 0.579, trim: 0.659, aperture: 0.686, weather: 0.506, scrub: 0.331 };
const plain = (s) => s.replace(/\*\*/g, '').replace(/`/g, '');
put('gallery/items.js', `// Written by tools/docs.mjs from tools/spec.mjs. Edit the spec, not this file.
const REPO = ${JSON.stringify(REPO)};
const ITEMS = ${JSON.stringify(SPEC.map((c) => ({ id: c.id, name: c.name, tag: c.tag, sub: c.sub, html: c.demo.html.replace(' id="el"', ''), hint: c.demo.hint, shape: SHAPE[c.id], narrow: c.id === 'weather', mb: mb(c.id), wire: [c.docs.replace(/^then use /, 'Use '), ...c.notes.map(plain)] })), null, 1)};
`);

// ---- registry.json, for `npx shadcn add finktheartist/kaiju-ui/NAME`
put('registry.json', JSON.stringify({
  $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'kaiju-ui', homepage: SITE,
  items: SPEC.map((c) => ({
    name: c.id, type: 'registry:file', title: `Kaiju UI ${c.name}`,
    description: `${c.desc} One file of about ${mb(c.id)} MB with its artwork inside it, no dependencies, defines <${c.tag}>.`,
    author: AUTHOR, categories: c.categories,
    files: [{ path: `${c.id}/${c.id}.js`, type: 'registry:file', target: `~/public/kaiju-ui/${c.id}.js` }],
    docs: `Kaiju UI ${c.name} is a plain script that registers a custom element. Load /kaiju-ui/${c.id}.js with a script tag (not a module), ${c.docs} More: ${SITE}`,
  })),
}, null, 2) + '\n');

// ---- llms.txt
put('llms.txt', `# Kaiju UI

> Sixteen ordinary UI controls staged as scenes from a 1960s monster movie shot on miniatures: the password field is a pair of blast doors with something behind them, the progress bar is a tower being climbed, the file drop is a toad with a road for a tongue. Each is one plain script that registers a form-ready custom element, with its artwork inside it: no dependencies, no build step, no other files to fetch. MIT licensed.

Live gallery: ${SITE}
Source: https://github.com/${REPO}

## Drop-in controls

Each is one plain script that registers a custom element. Load it with a script tag, not as a module. Do not rewrite or split the file: the rendered monsters, painted scenery and sounds are inside it as data, which is why the files are 1 to 2 MB each. Load only the ones a page uses, and load them lazily if there are several.

${SPEC.map((c) => `- [${c.name}](${SITE}/${c.id}/${c.id}.js): ${c.desc} \`<${c.tag}>\`: ${c.docs.replace(/^then use /, 'Use ')} [Docs](https://github.com/${REPO}/blob/main/${c.id}/README.md)`).join('\n')}

Install any one with the shadcn CLI: \`npx shadcn add ${REPO}/NAME\`, where NAME is ${SPEC.map((c) => c.id).join(', ')}. The file lands in \`public/kaiju-ui/\`.

Each fills the width it is given up to about 490 pixels. They are made for a light, warm paper background (#f5f1e7). Most are form-associated: give one a name and it is sent with its form. They fire input and change like native controls. Volume and Scrubber make sound, only after a button is pressed. Everything holds still for prefers-reduced-motion.

## The skill

- [kaiju-ui skill](${SITE}/skills/kaiju-ui/SKILL.md): the workflow and rules these were made by. Install with \`npx skills add ${REPO}\`.
- [core.js](${SITE}/skills/kaiju-ui/core.js): the shared core (the paper, ink and red, the two typefaces, the art lookup and the cut-paper lettering).
- [starter.html](${SITE}/skills/kaiju-ui/starter.html): the smallest whole example, a like button with a monster behind a skyline.
- [look.mjs](${SITE}/skills/kaiju-ui/look.mjs): stops the clock, steps a scene to chosen moments and saves the frames side by side.

## How the art was made

- [making-of/README.md](${SITE}/making-of/README.md): how the monsters were built and rendered, how the scenery was generated, and how the two were put together.
- [making-of/prompts.md](${SITE}/making-of/prompts.md): every image prompt, in order.
`);
if (check && stale) process.exit(1);
