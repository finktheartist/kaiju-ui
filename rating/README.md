# Rating

A five-step rating made of paper lanterns hung in a row under a shrine-town skyline. The lanterns up to your rating are lit red and the rest are plain paper. Behind the rooftops a shaggy monster in front of a red sun reacts to the score, and each newly lit lantern swings.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/rating/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`rating.js` is the whole control: one file of about 1.3 MB with its artwork inside it, and no dependencies.

```html
<script src="rating.js"></script>
<kaiju-rating value="3"></kaiju-rating>
```

```js
const el = document.querySelector('kaiju-rating');
el.addEventListener('change', () => save(el.value));   // '1' to '5'
```

| attribute | what it sets | default |
|---|---|---|
| `value` | the rating it starts with, 1 to 5 | 3 |
| `name` | sent with its form |  |

- **Five real radio buttons** in a `radiogroup` labelled "Rating", each named "1 out of 5" and so on. Arrow keys move the rating.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| pick a lantern | that lantern and the ones before it light red and swing; the readout shows 4/5 |
| a higher or lower score | the monster reacts to where the score now is |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **Five, always.** There is no half step and no way to clear it back to none.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
