# Progress

A vertical progress bar. The bar is a steel lattice tower that turns red from the ground up, and a small monster climbs it to wherever the value is while a helicopter circles the top. A ruler and a red marker beside the tower show the value, with the percentage in large type. At 100% it reaches the top for the finale.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/progress/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`progress.js` is the whole control: one file of about 1.2 MB with its artwork inside it, and no dependencies.

```html
<script src="progress.js"></script>
<kaiju-progress value="35"></kaiju-progress>
```

```js
const el = document.querySelector('kaiju-progress');
el.value = 80;                 // 0 to 100: drive it from your own upload or task
el.addEventListener('change', () => console.log(el.value));
```

| attribute | what it sets | default |
|---|---|---|
| `value` | where it starts, 0 to 100 | 35 |
| `name` | sent with its form |  |

- **A real `<input type="range">`** lies over the tower for the keyboard and the screen reader, so the value can also be set by hand: drag vertically or use the arrow keys.
- **The Load button is a demonstration.** It runs a built-in timer from the current value to 100, and can be paused and resumed. Your own code sets `el.value` instead.
- **`complete` fires** when the value reaches 100.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| the value rises | the red climbs the tower and the monster climbs with it, hand over hand |
| press Load | a pretend load runs to 100%; press again to pause |
| 100% | it reaches the top of the tower for the finale; Load becomes a replay |
| the value falls | the monster climbs back down to it |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **It is tall.** The scene is taller than it is wide (about 4:5), so it wants a column of its own.
- **Whole numbers.** The value is rounded to a whole percent.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
