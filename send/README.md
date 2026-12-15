# Send

A hold-to-confirm button. The scene is the view from a cockpit: instrument panel, canopy struts, the city below and Cinder ahead in front of a red sun. Hold the button, or hold anywhere on the scene, and you fly straight at it for a little over a second and a half. Let go early and you pull away with nothing sent. Hold to the end and it sends.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/send/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`send.js` is the whole control: one file of about 1.7 MB with its artwork inside it, and no dependencies.

```html
<script src="send.js"></script>
<kaiju-send></kaiju-send>
```

```js
const el = document.querySelector('kaiju-send');
el.addEventListener('send', () => sendMessage());   // once, at the end of a full hold
```

| attribute | what it sets | default |
|---|---|---|
| `name` | sent with its form: `1` for the moment after a send, otherwise `0` |  |

- **It is a real `<button>`.** Holding Space or Enter works the same as holding the pointer.
- **`send` fires once, at the end of a full hold,** along with `input` and `change`. A cancelled hold fires nothing.
- **It arms itself again.** The button says "Sent" and `el.value` is `"1"` for about two and a half seconds, then both go back.
- **The `disabled` attribute, or a disabled fieldset, disables it.**
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| hold | the city rushes up, the dials swing and the monster grows in the canopy for 1.65 s |
| let go early | you pull up and away; nothing is sent |
| hold to the end | the strike lands and `send` fires; a couple of seconds later it is ready again |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **Hold only.** There is no click-to-send; a tap does nothing but start and cancel the approach.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
