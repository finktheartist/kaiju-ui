# Checklist

Four checkboxes beside an overhead model of a city: four blocks round a crossroads, with a one-eyed monster sitting in the middle, a tentacle laid along each street. Check a task and a tentacle comes down on that task's block, which burns. The eye then turns to look at the next one. Uncheck a task and its block is rebuilt. Tapping a block on the model checks its task too.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/checklist/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`checklist.js` is the whole control: one file of about 1.1 MB with its artwork inside it, and no dependencies.

```html
<script src="checklist.js"></script>
<kaiju-checklist name="steps" items="Script|Shoot|Edit|Export"></kaiju-checklist>
```

```js
const el = document.querySelector('kaiju-checklist');
el.addEventListener('change', () => console.log(el.value));   // e.g. ['Script', 'Edit']
```

| attribute | what it sets | default |
|---|---|---|
| `items` | the four task names, separated by `\|`; each is also that box's value | Script, Shoot, Edit, Export (values `script`, `shoot`, `edit`, `export`) |
| `name` | sent with its form, once per checked box, like a group of checkboxes |  |

- **Four real checkboxes** in a group, with a status line ("2 / 4 done") for screen readers.
- **Hovering or focusing a task** lights its block on the model, so you can see which is which before you commit.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| check a task | a tentacle slams that block; it collapses and burns, and the eye turns to the next unchecked block |
| uncheck a task | the block is rebuilt |
| tap a block | the same as its checkbox |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **Exactly four tasks.** The model has four blocks. `items` can rename them but not add or remove any.
- **No `value` setter.** Check the boxes, or reset the form to clear them.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
