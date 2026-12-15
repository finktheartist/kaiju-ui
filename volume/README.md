# Volume

A volume slider. A monster stands over a street in front of a red sun, and the slider under it is a ruled track with a round brass knob. Slide it up and the mouth opens wider and the roar lines grow; slide it down to nothing and it shuts up. The round button beside the percentage plays the roar out loud at that volume.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/volume/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`volume.js` is the whole control: one file of about 1.3 MB with its artwork inside it, and no dependencies.

```html
<script src="volume.js"></script>
<kaiju-volume value="62"></kaiju-volume>
```

```js
const el = document.querySelector('kaiju-volume');
el.addEventListener('input', () => player.volume = el.value / 100);
el.value = 20;
```

| attribute | what it sets | default |
|---|---|---|
| `value` | where it starts, 0 to 100 | 62 |
| `name` | sent with its form |  |

- **A real `<input type="range">`** labelled "Volume": arrow keys, Home and End.
- **Listen** plays a layered roar at the selected volume. The slider ticks softly when the roar is stopped.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| slide up | the mouth opens wider, more roar lines fly out and the street shakes harder |
| slide to 0 | the mouth shuts |
| the round button | plays the roar |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
