# Showtime

A radio group of three showtimes: 2:00 PM, 6:30 PM and 9:45 PM. Above them is a rooftop skyline with a row of marquee lights and three spiky hatchlings, one over each choice. Pick a showing and its hatchling wakes, rises in front of a red sun and makes its own attack on the street below; the other two stay low.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/radio/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`radio.js` is the whole control: one file of about 1.8 MB with its artwork inside it, and no dependencies.

```html
<script src="radio.js"></script>
<kaiju-radio name="show" value="18:30"></kaiju-radio>
```

```js
const el = document.querySelector('kaiju-radio');
el.addEventListener('change', () => book(el.value));   // '14:00', '18:30' or '21:45'
```

| attribute | what it sets | default |
|---|---|---|
| `value` | which showing starts chosen: `14:00`, `18:30` or `21:45` | 18:30 |
| `name` | sent with its form |  |

- **Three real radio buttons** in a `radiogroup`: arrow keys move the choice, as in any radio group.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| pick a showing | its hatchling rises in front of the red sun and attacks; the one that was up sinks back |
| the same choice again | nothing; it is already up |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **The three times are fixed,** as are their values. It is a showpiece for a radio group of three.
- **No `value` setter.** Use the attribute for the starting choice.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
