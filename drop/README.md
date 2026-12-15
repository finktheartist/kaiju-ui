# File drop

A file drop. A giant toad holds its mouth open with its tongue laid out as a road, and a small red car is parked at the end of it. Choose a file with Browse, or drag one onto the scene, and it is loaded onto the car. Drag the car up the tongue into the mouth, or press the car to send it by itself, and the toad snaps shut on it. With no file, the car is a demonstration you can feed over and over.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/drop/
```

`?embed=1` hides the heading and the hint.

## Use it

`drop.js` is the whole control: one file of about 0.7 MB with its artwork inside it, and no dependencies.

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
| drag the car toward the mouth | the jaw opens wider the closer it gets; "Release!" when it is in range |
| let go in the mouth, or press the car | the car runs up the tongue and the toad snaps shut: "Chomp!" |
| let go short of the mouth | the car rolls back to where it was parked |
| after a file is eaten | the row shows the file name as attached; × clears it and a new car arrives |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **The file is not in the form's data.** Read `el.value` and send it yourself.
- **English only.** The heading, the hints and the Browse button are fixed text.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
