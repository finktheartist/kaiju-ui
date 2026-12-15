// node tools/test.mjs [BASE]   drives every control's own page with real touch and key events at phone width,
// checks values, events, form data, form reset, reduced motion and sideways scroll, and exits 1 on a failure.
// Needs Node 22+, Chrome or Chromium (CHROME=... if it is somewhere unusual) and the repo being served:
// python3 -m http.server 8000 from the repo folder, then the default BASE works. Name controls to run only those:
//   node tools/test.mjs http://localhost:8000/ password scrub
import { spawn } from 'node:child_process';
import { rmSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const args = process.argv.slice(2);
const BASE = (args.find((a) => /^https?:/.test(a)) || 'http://localhost:8000/').replace(/\/?$/, '/');
const only = args.filter((a) => !/^https?:/.test(a));
const PORT = await new Promise((res) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const PROFILE = mkdtempSync(join(tmpdir(), 'kaiju-'));
const chrome = spawn(process.env.CHROME || 'chromium', ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (Array.isArray(targets) && targets.length) break; } catch {} await sleep(200); }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); let logs = [];
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]); });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) logs.push('EVAL ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setTouchEmulationEnabled', { enabled: true });
// count the events the element fires, so a check can ask whether change really reached the page
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__n = {}; for (const t of ['input', 'change', 'send', 'start', 'finish', 'complete']) addEventListener(t, (e) => { if (e.target.id === 'el') __n[t] = (__n[t] || 0) + 1; }, true);` });

const EL = `document.getElementById('el')`;
const size = (w) => send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 2, mobile: true });
const open = async (name, { still = false, width = 390 } = {}) => {
  await size(width);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: still ? 'reduce' : 'no-preference' }] });
  await send('Page.navigate', { url: BASE + name + '/' }); await sleep(1700);
};
// a point inside the control: a selector in its shadow root, and fractions of that part's box
const at = async (sel, fx = 0.5, fy = 0.5) => JSON.parse(await ev(`(() => { const e = ${EL}.shadowRoot.querySelector(${JSON.stringify(sel)}); e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return JSON.stringify([b.left + b.width * ${fx}, b.top + b.height * ${fy}]); })()`));
const touch = (type, x, y) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const tap = async (sel, fx, fy) => { const [x, y] = await at(sel, fx, fy); await sleep(150); await touch('touchStart', x, y); await touch('touchEnd', x, y); await sleep(350); };
const hold = async (sel, ms) => { const [x, y] = await at(sel); await sleep(150); await touch('touchStart', x, y); await sleep(ms); await touch('touchEnd', x, y); await sleep(350); };
const swipe = async (x0, y0, x1, y1) => { await touch('touchStart', x0, y0); for (let i = 1; i <= 8; i++) { await touch('touchMove', x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await sleep(30); } await touch('touchEnd', x1, y1); await sleep(350); };
const CODES = { ArrowRight: 39, ArrowLeft: 37, ArrowUp: 38, ArrowDown: 40, Home: 36, End: 35, ' ': 32, Enter: 13 };
const key = async (k) => { const p = { key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: CODES[k], ...(k === 'Enter' ? { text: '\r' } : k === ' ' ? { text: ' ' } : {}) }; await send('Input.dispatchKeyEvent', { type: 'keyDown', ...p }); await send('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await sleep(300); };
const focus = (sel) => ev(`${EL}.shadowRoot.querySelector(${JSON.stringify(sel)}).focus()`);
const type = async (text) => { await send('Input.insertText', { text }); await sleep(300); };
const value = () => ev(`(() => { const v = ${EL}.value; return v instanceof File ? 'File:' + v.name : Array.isArray(v) ? v.join('+') : v === null ? 'null' : String(v); })()`);
const form = () => ev(`[...new FormData(document.querySelector('form'))].map(([k, v]) => k + '=' + v).join('&')`);
const fired = (t) => ev(`__n[${JSON.stringify(t)}] || 0`);
const text = (sel) => ev(`${EL}.shadowRoot.querySelector(${JSON.stringify(sel)})?.textContent.trim()`);
let fails = 0;
const check = (name, ok, got) => { if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${got !== undefined ? `  ->  ${got}` : ''}`); };

// What every control must do: its default value, and what a form reset returns it to.
const START = { password: '', accordion: 'cast', progress: '35', drop: 'null', checklist: '', radio: '18:30', send: '0', agent: 'idle', volume: '62', rating: '3', night: '1', takes: '3', trim: '6,24', aperture: '4', weather: 'cloud', scrub: '7.6' };
// Whether a named control is sent with its form (the three that are not say why in their READMEs).
const IN_FORM = (n) => !['password', 'accordion', 'drop'].includes(n);

const DRIVE = {
  async password() {
    await focus('input'); await type('pw'); const weak = await text('output');
    check('password: typing reaches el.value and fires input', (await value()) === 'pw' && (await fired('input')) > 0, await value());
    await type('-Tr0ub4dor&3-horse'); await sleep(2600);
    check('password: a long mixed password reads as strong', /strong/i.test(await text('output')) && !/strong/i.test(weak), `${weak} -> ${await text('output')}`);
    check('password: the text is not in the form data', !(await form()).includes('Tr0ub'), (await form()) || '(empty)');
    await tap('button'); check('password: the eye button shows the text', (await ev(`${EL}.shadowRoot.querySelector('input').type`)) === 'text');
  },
  async accordion() {
    await tap('button:nth-of-type(1)'); const first = await value();
    const names = JSON.parse(await ev(`JSON.stringify([...${EL}.shadowRoot.querySelectorAll('button[aria-expanded]')].map((b) => b.getAttribute('aria-expanded')))`));
    check('accordion: tapping Story opens it and fires change', first === 'story' && names[0] === 'true' && names[1] === 'false' && (await fired('change')) === 1, `${first} ${names}`);
    await focus('button[aria-expanded="true"]'); await key('Enter');
    check('accordion: Enter on the open row closes it', (await value()) === '', await value() || '(none open)');
    await key('End'); await key(' '); check('accordion: End then Space opens Credits', (await value()) === 'credits', await value());
  },
  async progress() {
    await ev(`${EL}.value = 80`); await sleep(300);
    check('progress: el.value = 80 sets it and the form value', (await value()) === '80' && (await form()) === 'progress=80', await form());
    await focus('input'); await key('ArrowUp'); check('progress: Arrow Up adds one', (await value()) === '81', await value());
    await tap('button'); for (let i = 0; i < 40 && (await value()) !== '100'; i++) await sleep(300);
    check('progress: Load runs to 100 and fires complete', (await value()) === '100' && (await fired('complete')) >= 1, `${await value()}, complete x${await fired('complete')}`);
  },
  async drop() {
    await tap('.haul'); await sleep(3600);
    check('drop: the demo car can be fed, and leaves no file', (await value()) === 'null' && /fed|eaten/i.test((await text('.hint')) + (await text('[role=status]'))), await text('.hint'));
    const file = join(PROFILE, 'reel.txt'); writeFileSync(file, 'one small file');
    const { result } = await send('Runtime.evaluate', { expression: `${EL}.shadowRoot.querySelector('input[type=file]')` });
    await send('DOM.setFileInputFiles', { files: [file], objectId: result.objectId }); await sleep(600);
    check('drop: a chosen file is loaded on the car, not yet attached', /reel\.txt/.test(await text('.filename')), await text('.filename'));
    await tap('.haul'); await sleep(3600);
    check('drop: after the toad eats it, el.value is the File and change fired', (await value()) === 'File:reel.txt' && (await fired('change')) >= 1, await value());
    await tap('.remove'); check('drop: × clears it', (await value()) === 'null', await value());
  },
  async checklist() {
    await tap('label:nth-of-type(2)');
    check('checklist: tapping a task checks it', (await value()) === 'shoot' && (await form()) === 'checklist=shoot' && (await fired('change')) === 1, await form());
    await tap('label:nth-of-type(4)'); check('checklist: two checked are two form entries', (await form()) === 'checklist=shoot&checklist=export', await form());
    await focus('label:nth-of-type(2) input'); await key(' '); check('checklist: Space unchecks', (await value()) === 'export', await value());
    await ev(`${EL}.remove(); document.querySelector('form').insertAdjacentHTML('afterbegin', '<kaiju-checklist id="el" name="steps" items="Draft|Review|Ship|Rest"></kaiju-checklist>')`); await sleep(900);
    await tap('label:nth-of-type(3)'); check('checklist: items renames the tasks and their values', (await form()) === 'steps=Ship', await form());
  },
  async radio() {
    await tap('label:nth-of-type(1)'); check('radio: tapping 2:00 PM chooses it', (await value()) === '14:00' && (await form()) === 'radio=14:00' && (await fired('change')) === 1, await form());
    await focus('input:checked'); await key('ArrowRight'); check('radio: Arrow Right moves to the next showing', (await value()) === '18:30', await value());
  },
  async send() {
    await hold('button', 500); check('send: letting go early sends nothing', (await fired('send')) === 0 && (await value()) === '0', `send x${await fired('send')}`);
    await hold('button', 2300); check('send: a full hold fires send once', (await fired('send')) === 1 && (await fired('change')) === 1, `send x${await fired('send')}, change x${await fired('change')}`);
    await sleep(3200); check('send: it arms itself again', (await value()) === '0' && /hold/i.test(await text('button')), await text('button'));
  },
  async agent() {
    await ev(`${EL}.value = 'thinking'`); await sleep(300); check('agent: el.value = "thinking" sets the state', (await value()) === 'thinking' && (await form()) === 'agent=thinking' && /thinking/i.test(await text('output')), await text('output'));
    await ev(`${EL}.value = 'nonsense'`); await sleep(200); check('agent: an unknown state falls back to idle', (await value()) === 'idle', await value());
    await tap('button'); check('agent: Run starts a run', (await fired('start')) === 1 && (await value()) === 'loading', await value());
  },
  async volume() {
    await focus('input'); await key('ArrowRight'); check('volume: Arrow Right adds one', (await value()) === '63' && (await form()) === 'volume=63' && (await fired('change')) === 1, await form());
    const [x0, y] = await at('input', 0.3), [x1] = await at('input', 0.9); await swipe(x0, y, x1, y);
    check('volume: a sideways drag raises it', Number(await value()) > 80, await value());
    await ev(`${EL}.value = 20`); await sleep(200); check('volume: el.value = 20 sets it', (await value()) === '20' && /20/.test(await text('output')), await text('output'));
  },
  async rating() {
    await tap('label:nth-of-type(5)'); check('rating: tapping the fifth lantern gives 5', (await value()) === '5' && (await form()) === 'rating=5' && (await fired('change')) === 1, await form());
    await focus('input:checked'); await key('ArrowLeft'); check('rating: Arrow Left takes one off', (await value()) === '4', await value());
  },
  async night() {
    await tap('button'); check('night: a tap switches it off', (await value()) === '0' && (await form()) === 'night=0' && (await fired('change')) === 1, await form());
    await focus('button'); await key(' '); check('night: Space switches it back on', (await value()) === '1' && (await ev(`${EL}.shadowRoot.querySelector('button').getAttribute('aria-checked')`)) === 'true', await value());
  },
  async takes() {
    await tap('.more'); check('takes: plus adds one', (await value()) === '4' && (await form()) === 'takes=4' && (await fired('change')) === 1, await form());
    await tap('.more'); check('takes: plus stops at 5', (await value()) === '5' && (await ev(`${EL}.shadowRoot.querySelector('.more').disabled`)) === true, await value());
    await tap('.less'); check('takes: minus takes one away', (await value()) === '4', await value());
  },
  async trim() {
    await focus('input:nth-of-type(1)'); await key('ArrowRight'); check('trim: Arrow Right on the start handle', (await value()) === '7,24' && (await form()) === 'trim=7,24', await form());
    await focus('input:nth-of-type(2)'); await key('Home'); check('trim: the end handle stops one second after the start', (await value()) === '7,8', await value());
  },
  async aperture() {
    await focus('[role=slider]'); await key('ArrowRight'); check('aperture: Arrow Right moves one stop', (await value()) === '4.5' && (await form()) === 'aperture=4.5' && (await fired('change')) === 1, await form());
    await key('End'); check('aperture: End goes to f/16 with every target down', (await value()) === '16' && /21\s*\/\s*21/.test(await text('.count')), await text('.count'));
    await tap('.keys button:first-child'); const stepped = await value();
    check('aperture: a button steps it', stepped !== '16', stepped);
    const [cx, cy] = await at('[role=slider]'), [rx] = await at('[role=slider]', 0.86); await swipe(rx, cy, cx, cy - (rx - cx));
    check('aperture: dragging round the plaza turns it', (await value()) !== stepped, await value());
  },
  async weather() {
    await tap('label:nth-of-type(3)'); check('weather: tapping Storm chooses it', (await value()) === 'storm' && (await form()) === 'weather=storm' && (await fired('change')) === 1, await form());
    await ev(`${EL}.value = 'clear'`); await sleep(200); check('weather: el.value = "clear" sets it', (await value()) === 'clear' && (await ev(`${EL}.shadowRoot.querySelector('input:checked').value`)) === 'clear', await value());
  },
  async scrub() {
    await focus('input'); await key('ArrowRight'); const nudged = Number(await value());
    check('scrub: Arrow Right nudges the playhead', nudged > 7.6 && (await fired('change')) === 1, nudged);
    await ev(`${EL}.value = 2`); await sleep(200); check('scrub: el.value = 2 seeks', Number(await value()) === 2 && (await form()) === 'scrub=2', await form());
    await tap('button'); await sleep(1200); const played = Number(await value());
    check('scrub: Play moves the playhead (this needs the browser to decode MP3)', played > 2.3, played);
    await tap('button');
  },
};

for (const name of Object.keys(DRIVE)) {
  if (only.length && !only.includes(name)) continue;
  logs = []; await open(name);
  const tag = 'kaiju-' + name;
  check(`${name}: <${tag}> is defined and starts at its default`, (await ev(`!!customElements.get('${tag}')`)) && (await value()) === START[name], `value ${JSON.stringify(await value())}`);
  check(`${name}: a named one ${IN_FORM(name) ? 'is in' : 'stays out of'} its form's data`, IN_FORM(name) ? (await form()).startsWith(name + '=') || name === 'checklist' : (await form()) === '', (await form()) || '(empty)');
  await DRIVE[name]();
  await ev(`document.querySelector('form').reset()`); await sleep(400);
  check(`${name}: a form reset returns it to the default`, (await value()) === START[name], JSON.stringify(await value()));
  const wide = await ev(`document.documentElement.scrollWidth - innerWidth`);
  check(`${name}: no sideways scroll at 390`, wide <= 0, `${wide}px`);
  check(`${name}: no script errors`, logs.length === 0, logs.join(' | ') || undefined);
  // narrow, and with reduced motion: it must still load, fit and hold a value
  logs = []; await open(name, { still: true, width: 320 });
  const box = JSON.parse(await ev(`JSON.stringify([${EL}.getBoundingClientRect().width, document.documentElement.scrollWidth - innerWidth])`));
  check(`${name}: reduced motion at 320 loads, fits and has its value`, (await value()) === START[name] && box[0] <= 320 && box[1] <= 0 && logs.length === 0, `${Math.round(box[0])}px wide${logs.length ? ' ' + logs.join(' | ') : ''}`);
}
console.log(fails ? `\n${fails} failed` : '\nall passed');
ws.close(); chrome.kill(); await sleep(300); rmSync(PROFILE, { recursive: true, force: true });
process.exit(fails ? 1 : 0);
