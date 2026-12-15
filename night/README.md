# Night

A switch. On, it is night over a shrine town: the pagoda windows are lit, the moon is full, and a giant moth with eyes on its wings hangs in front of it. Off, the sky is day and the town is quiet. The switch itself is a dark track with a red enamel knob.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/night/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`night.js` is the whole control: one file of about 1.3 MB with its artwork inside it, and no dependencies.

```html
<script src="night.js"></script>
<kaiju-night value="1"></kaiju-night>
```

```js
const el = document.querySelector('kaiju-night');
el.addEventListener('change', () => {
  document.documentElement.classList.toggle('dark', el.value === '1');
});
```

| attribute | what it sets | default |
|---|---|---|
| `value` | `1` starts on, `0` starts off | 1 |
| `name` | sent with its form |  |

- **It is a `<button role="switch">`** labelled "Night": Space and Enter flip it.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| switch on | the sky goes dark, the windows light and the moth arrives in front of the moon |
| switch off | day comes back and it leaves |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **The value is `"1"` or `"0"`,** a string, not a `checked` boolean.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
