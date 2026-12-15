# Weather

A three-way choice as round enamel keys: Clear, Cloud and Storm. Above them a giant owl sits among the trees of a forest town with a pagoda, and the sky behind it is the weather you chose, with rain in the storm. Each change of weather makes it shift and spread its wings; helicopters and fire trucks turn out, buildings are hit, and smoke rises from them and fades.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/weather/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`weather.js` is the whole control: one file of about 2.1 MB with its artwork inside it, and no dependencies.

```html
<script src="weather.js"></script>
<kaiju-weather value="cloud"></kaiju-weather>
```

```js
const el = document.querySelector('kaiju-weather');
el.addEventListener('change', () => setWeather(el.value));   // 'clear', 'cloud' or 'storm'
el.value = 'storm';
```

| attribute | what it sets | default |
|---|---|---|
| `value` | the choice it starts with | cloud |
| `name` | sent with its form |  |
| `disabled` | stops it taking input, as does a disabled fieldset | off |

- **Three real radio buttons** in a `radiogroup` labelled "Weather". Arrow keys move the choice.
- **It is the smallest of the set:** about 350 pixels wide at most.
- **Size.** It fills the width it is given, up to about 350 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| choose a weather | the sky cross-fades to it and the chosen key turns red |
| each change | the owl moves, helicopters fly in firing, fire trucks arrive and a building is hit; smoke and fire burn out over a few seconds |
| storm | rain falls across the scene |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **Three choices, named in English,** with fixed values.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
