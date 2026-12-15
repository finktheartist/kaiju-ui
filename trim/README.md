# Trim

A two-handled range slider on a strip of film, for trimming a 30-second clip. Above it two monsters face each other across a railway bridge in front of a red sun: a sea serpent on the left and Breaker, a stone crab, on the right. The left handle belongs to the serpent and the right to the crab. Move either handle and that side strikes. The readout shows both times and the length kept.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/trim/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`trim.js` is the whole control: one file of about 1.7 MB with its artwork inside it, and no dependencies.

```html
<script src="trim.js"></script>
<kaiju-trim value="6,24"></kaiju-trim>
```

```js
const el = document.querySelector('kaiju-trim');
el.addEventListener('change', () => {
  const [start, end] = el.value.split(',').map(Number);   // seconds
  cut(start, end);
});
```

| attribute | what it sets | default |
|---|---|---|
| `value` | start and end in seconds, as `start,end` | 6,24 |
| `name` | sent with its form |  |

- **Two real `<input type="range">`s,** "Trim start" and "Trim end". Each stops one second short of the other, so the handles cannot cross.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| move the left handle | the serpent lunges across the bridge at the crab |
| move the right handle | the crab strikes back with its claw |
| either handle | the dark part of the filmstrip is what is kept; the readout shows start, end and length |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **30 seconds, whole seconds.** The length of the clip is fixed in this version.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
