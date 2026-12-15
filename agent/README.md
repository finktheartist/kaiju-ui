# Agent

A status display for an AI agent. A giant one-eyed cicada sits over a town in front of a red sun and acts out whatever the agent is doing: idle, loading, thinking, working, writing, paused, done or error, each with its own pose and wing gesture. A menu shows the state by name, and the Run button plays a pretend run through them in order.

One of sixteen files in this repo. Same idea in each (an ordinary control staged as a scene from a monster movie shot on miniatures), different control.

## Run it

```sh
python3 -m http.server 8000     # from the repo folder
# open http://localhost:8000/agent/
```

`?embed=1` hides the heading and the hint.

## Sound

Interaction effects start with a gesture. Add the `silent` attribute to this control or set `window.Kaiju.effectsMuted = true` to mute effects across the page. Explicit media playback has separate controls. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. See [sound credits](../SOUND-CREDITS.md).

## Use it

`agent.js` is the whole control: one file of about 2.2 MB with its artwork inside it, and no dependencies.

```html
<script src="agent.js"></script>
<kaiju-agent value="idle"></kaiju-agent>
```

```js
const el = document.querySelector('kaiju-agent');
el.value = 'thinking';   // idle, loading, thinking, working, writing, paused, done, error
agent.on('done', () => { el.value = 'done'; });
```

| attribute | what it sets | default |
|---|---|---|
| `value` | the state it starts in | idle |
| `name` | sent with its form |  |

- **The state menu is a real `<select>`** labelled "Agent state", and the current state is also in an `<output>`.
- **Run is a demonstration.** It steps through loading, thinking, working and writing to done on a timer, firing `start` and then `finish`. Your own code sets `el.value`.
- **Size.** It fills the width it is given, up to about 490 pixels, and keeps its shape.

## What happens

| you | it |
|---|---|
| set a state | the cicada moves to that state's pose and holds it, with its own wing gesture |
| press Run | a pretend run plays through the working states and ends on done |
| error | it recoils; the readout turns red |

With `prefers-reduced-motion` the scene goes straight to each end state and holds still.

## Limits

- **Eight states, named in English.** Any other value falls back to idle.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed; there is no theme or slot. To change them, edit `src/` and run `node tools/build.mjs`.
- **`input` can fire twice for one change** (once from the native control inside, once from the element). Use `change` when you want one event per change.
- **Checked in headless Chromium** with real pointer and key events. Not tried in Safari or Firefox, on a real phone, or with a screen reader.
