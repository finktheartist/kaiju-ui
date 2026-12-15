# Aperture

A rotary dial seen from directly overhead. A monster stands in the middle of a round plaza, ringed by a road with tanks and rocket trucks on it and a circle of buildings beyond. Turn the dial and the monster turns with it, firing two beams from its eyes: every stop it passes destroys one more target, which burns and smokes where it stood. Turn it back and they are rebuilt. The reading is a camera f-number, from f/1.4 to f/16, with a count of how many targets are down.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/aperture/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`aperture.js` is the whole control: one file of about 0.8 MB with its artwork inside it, and no dependencies.

```html
<script src="aperture.js"></script>
<kaiju-aperture value="4"></kaiju-aperture>
```

```js
const el = document.querySelector('kaiju-aperture');
el.addEventListener('input', () => camera.setAperture(el.value));   // 1.4 ... 16
el.value = 8;
```

| attribute | what it sets | default |
|---|---|---|
| `value` | the f-number it starts at; the nearest of the 22 stops is used | 4 |
| `name` | sent with its form |  |

- **The plaza is a `role="slider"`** with `aria-valuetext` such as "f/4". Arrow keys move one stop, Page Up and Page Down three, Home and End go to the ends.
- **Two buttons,** "Open aperture" and "Close aperture", step it without dragging.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| turn it up | the monster turns to face each stop in turn and both eye beams hit the target there: a fireball, then a wreck that keeps burning |
| turn it down | it turns back and the targets it passes are rebuilt |
| all the way | all 21 targets are down and the plaza is ringed with smoke |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **The stops are f-numbers.** The 22 values are 1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16. For a plain 0 to 21 dial, use the stop's position in that list.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
