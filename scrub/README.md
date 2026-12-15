# Scrubber

An audio player: a round play button, a waveform to scrub, and the time. Above the waveform runs a viaduct through a city of pylons and power lines, and the nose of a red-and-cream express train is the playhead: play the track and it crosses the scene, scrub and it follows your hand. A giant crab straddles the line. As the train passes, helicopters attack, fire trucks arrive and buildings along the line are hit and smoke.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/scrub/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`scrub.js` is the whole control: one file of about 1.6 MB with its artwork inside it, and no dependencies.

```html
<script src="scrub.js"></script>
<kaiju-scrub src="track.mp3"></kaiju-scrub>
```

```js
const el = document.querySelector('kaiju-scrub');
el.addEventListener('input', () => console.log(el.value));   // seconds
el.value = 0;         // seek
el.playAudio();       // the same as pressing Play
```

| attribute | what it sets | default |
|---|---|---|
| `src` | the audio file to play | a 14-second track that is inside the file |
| `duration` | its length in seconds, used until the audio has loaded | 14.25 |
| `peaks` | the waveform: comma-separated bar heights from 0 to 1 | the built-in track's |
| `value` | where the playhead starts, in seconds | 0 |
| `name` | sent with its form |  |
| `disabled` | stops it taking input, as does a disabled fieldset | off |

- **A real `<input type="range">`** labelled "Seek" lies over the waveform, and Play is a real button. Arrow keys nudge the playhead.
- **It plays sound,** only after Play is pressed. The built-in track is a short piece of monster-movie effects made for this set.
- **The waveform is not analysed for you.** For your own track, pass `peaks` (and `duration`) or the bars keep the built-in track's shape.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| press play | the track plays and the train crosses the viaduct with it; the bars behind the playhead turn red |
| scrub | the train follows your hand along the line |
| as it goes | helicopters fire, buildings along the line are hit, and smoke rises from them and drifts off |
| the end | the train stops at the far end and Play is ready to start again |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **Scrubbing writes a long decimal,** not a whole second. Round `el.value` if you show it.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
