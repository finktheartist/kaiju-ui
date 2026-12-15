# Takes

A number stepper from 0 to 5, with round red enamel minus and plus buttons. Above it, many-eyed hatchlings stand on the rooftops in front of a red sun, one for each count: press plus and another one climbs up, press minus and one drops out of sight.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/takes/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`takes.js` is the whole control: one file of about 1.3 MB with its artwork inside it, and no dependencies.

```html
<script src="takes.js"></script>
<kaiju-takes value="3"></kaiju-takes>
```

```js
const el = document.querySelector('kaiju-takes');
el.addEventListener('change', () => setCount(Number(el.value)));
```

| attribute | what it sets | default |
|---|---|---|
| `value` | the count it starts with, 0 to 5 | 3 |
| `name` | sent with its form |  |

- **Two real buttons,** "Remove a take" and "Add a take", with the count in an `<output>` between them. Each disables itself at its end of the range.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| plus | another hatchling climbs onto the rooftops |
| minus | one drops away |
| at 0 or 5 | that button is disabled |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **0 to 5 only.** The range is the number of hatchlings there is room for.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
