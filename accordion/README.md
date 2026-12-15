# Accordion

A three-row accordion: Story, Cast and Credits. Opening a row tears the paper open and a different monster looks out of each one. Story has Breaker, a stone crab; Cast has Cinder, the harbor hatchling; Credits has a spiny urchin. Each follows the pointer with its eyes and grips the torn edge. Only one row is open at a time, and choosing the open row closes it.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/accordion/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`accordion.js` is the whole control: one file of about 1.7 MB with its artwork inside it, and no dependencies.

```html
<script src="accordion.js"></script>
<kaiju-accordion></kaiju-accordion>
```

```js
const el = document.querySelector('kaiju-accordion');
el.addEventListener('change', () => console.log(el.value));   // 'story', 'cast', 'credits' or ''
```

- **The headings are real buttons** with `aria-expanded`, each controlling a `role="region"` panel. Up, Down, Home and End move between headings; Space and Enter open and close.
- **It starts with Cast open,** and a form reset returns it there.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| open a row | the rows slide apart, the paper tears and that row's monster rises into the gap |
| move the pointer | the monster's eyes follow it |
| open another row | the first one folds shut as the next one tears open |
| choose the open row | it closes; all three are shut |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **The three rows and their text are fixed.** It is a showpiece, not a general accordion: the row names, captions and monsters are in `src/closeup/accordion.js`.
- **Nothing is sent with a form.** Which row is open is a view state, so it is left out of form data.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
