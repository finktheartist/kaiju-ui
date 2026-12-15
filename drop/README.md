# File drop

A red car waits on the right and the toad keeps its mouth shut. Choose a file with Browse to load the car. Start dragging and the toad sticks out its tongue. Drop the car there to attach the file. You can also press the car or drop a file directly on the tongue. The empty car lets you try the whole sequence.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/drop/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`drop.js` is the whole control: one file of about 1.3 MB with its artwork inside it, and no dependencies.

```html
<script src="drop.js"></script>
<kaiju-drop></kaiju-drop>
```

```js
const el = document.querySelector('kaiju-drop');
el.addEventListener('change', () => {
  if (el.value) upload(el.value);   // a File, once the toad has eaten it; null before
});
```

- **Nothing is uploaded.** The element never sends the file anywhere. It hands you a `File` in `el.value` and what happens next is your code.
- **One file, up to 25 MB.** More than one file, or a bigger one, is refused with a message.
- **A real `<input type="file">`** is behind the Browse button. The car is a button, so Space and Enter feed it without dragging. After a file is eaten, pressing its name downloads it back, and × clears it.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| start dragging the car | the mouth opens and the tongue rolls out toward the car |
| let go on the tongue, or press the car | the tongue pulls the car in and the toad snaps its jaws shut |
| miss the tongue | the car rolls back to the right and the mouth closes |
| after a file is eaten | the row shows the file name as attached; × clears it and a new car arrives |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **The file is not in the form's data.** Read `el.value` and send it yourself.
- **English only.** The heading, the hints and the Browse button are fixed text.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
