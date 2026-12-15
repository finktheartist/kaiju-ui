# Password

A password field set in a pair of steel blast doors. Cinder, a horned harbor monster, fills the doorway. Start typing and two helicopters open fire: every stronger password drives it further back into the dark and pulls the doors closer together. At a strong password the doors shut, three clasps drop across the seam one after another, and something knocks from the other side. Delete a few characters and the doors open again.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/password/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`password.js` is the whole control: one file of about 1.6 MB with its artwork inside it, and no dependencies.

```html
<script src="password.js"></script>
<kaiju-password></kaiju-password>
```

```js
const el = document.querySelector('kaiju-password');
el.addEventListener('input', () => check(el.value));   // el.value is the text typed
```

- **It is a real `<input type="password">`** in the shadow root, with a show/hide button beside it.
- **The text is not submitted.** The element keeps the text out of its form's data on purpose, so a demo page never posts a password. Read `el.value` and send it yourself.
- **The strength is a simple score** from length and how many kinds of character are used (lower case, upper case, digits, symbols). It drives the scene; it is not a security check.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| type the first characters | two helicopters open fire and the monster flinches back from the doorway |
| a stronger password | it is driven further into the dark and the doors close in; near the end only an eye and its claws on the door edges show |
| a strong password | the doors shut and three clasps lock across the seam, each with sparks; after that a knock from inside every few seconds |
| delete characters | the clasps release and the doors open to where that strength puts them |
| the eye button | shows or hides the text |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **English only.** The heading says PASSWORD and the placeholder says "Try a made-up password".
- **No `value` setter.** The field starts empty and is filled by typing.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
