# Kaiju UI

Sixteen ordinary UI controls, each staged as a scene from a monster movie shot on miniatures. The password field is a pair of blast doors with something behind them. The progress bar is a tower being climbed. The file drop is a toad with a road for a tongue. Under every scene is a real control, so they work with a keyboard and inside a form.

Each one is a single file that defines a custom element, with its monster, scenery and sound inside it, so there is nothing else to fetch. No dependencies, no build step for you. The code is MIT licensed. See [sound credits](SOUND-CREDITS.md) for the embedded audio.

![Kaiju UI: the password doors, the accordion, the tower and the toad](gallery/poster.jpg)

By [Justin Finkelman](https://finktheartist.tech) · [@crtvTeknologist on X](https://x.com/crtvTeknologist) · [@finktheartist on Instagram](https://www.instagram.com/finktheartist/) · [@finktheartist on GitHub](https://github.com/finktheartist)

## The sixteen

| | element | the scene |
|---|---|---|
| [Password](password/) | `<kaiju-password>` | Steel blast doors with a monster in the doorway. Helicopters shoot at it as you type. The stronger the password, the further it is driven back; a strong one shuts the doors and three clasps lock. |
| [Accordion](accordion/) | `<kaiju-accordion>` | Story, Cast, Credits. Opening a row tears the paper, and a different monster looks out of each. |
| [Progress](progress/) | `<kaiju-progress>` | A lattice tower that turns red from the ground up while a small monster climbs it and a helicopter circles the top. |
| [File drop](drop/) | `<kaiju-drop>` | Drag the red car onto a giant toad’s tongue to attach a file. |
| [Checklist](checklist/) | `<kaiju-checklist>` | Four checkboxes beside an overhead model of four city blocks. Check a task and a tentacle comes down on its block; uncheck it and the block is rebuilt. |
| [Showtime](radio/) | `<kaiju-radio>` | A radio group of three showings. The hatchling for the one you pick wakes up in front of a red sun. |
| [Send](send/) | `<kaiju-send>` | Hold to confirm, from a cockpit. Hold and you fly at the monster; let go early and you pull away. |
| [Agent](agent/) | `<kaiju-agent>` | A status display for an AI agent. A giant cicada acts out eight states: idle, loading, thinking, working, writing, paused, done, error. |
| [Volume](volume/) | `<kaiju-volume>` | A slider that aims a roar. The louder it is set, the wider the mouth and the harder the buildings are hit. |
| [Rating](rating/) | `<kaiju-rating>` | Five paper lanterns under a shrine-town skyline, lit red for the ones you have given. |
| [Night](night/) | `<kaiju-night>` | A switch that turns the night on: lit windows, a full moon and a moth. |
| [Takes](takes/) | `<kaiju-takes>` | A number stepper from 0 to 5, counted in hatchlings standing on the rooftops. |
| [Trim](trim/) | `<kaiju-trim>` | A two-handled range on a strip of film. A sea serpent holds the start and a stone crab holds the end. |
| [Aperture](aperture/) | `<kaiju-aperture>` | A dial seen from overhead. The monster in the middle turns with it and burns one tank or building for every stop. |
| [Weather](weather/) | `<kaiju-weather>` | Clear, cloud or storm on three enamel keys, under a giant owl whose sky changes to match. |
| [Scrubber](scrub/) | `<kaiju-scrub>` | An audio player whose playhead is an express train, running past a crab that straddles the line. |

## The look

Black-and-white rubber-suit monsters with glossy eyes, grey scale-model scenery, warm paper, and one red (`#dc301d`) for whatever the control is telling you: the bolts, the lit lanterns, the climbed part of the tower. Lettering is cut-paper capitals in two heavy faces.

The monsters are 3D models, built and rendered in Blender at 25 poses each. The scenery and props are generated plates, asked for as photographs of physical miniatures. Code does the rest: it puts the monster in the doorway, breaks the buildings into pieces, and draws the smoke, fire, beams and water.

## Try them

Live: https://kaiju-ui.vercel.app

Or run it yourself:

```sh
python3 -m http.server 8000     # from this folder
# open http://localhost:8000/
```

That opens the gallery with all sixteen live. Each folder also has its own demo page.

## Use one

Each is a single file that defines an element. Install it with the shadcn CLI, which puts the file in `public/kaiju-ui/`:

```sh
npx shadcn add finktheartist/kaiju-ui/password
npx shadcn add finktheartist/kaiju-ui/progress
npx shadcn add finktheartist/kaiju-ui/aperture
# ...accordion, drop, checklist, radio, send, agent, volume, rating, night, takes, trim, weather, scrub
```

Or copy the file into your project by hand. Then load it with a plain script tag (not `type="module"`) and use its element:

```html
<script src="progress.js"></script>
<kaiju-progress value="35"></kaiju-progress>   <!-- then el.value = 80 -->

<script src="rating.js"></script>
<kaiju-rating name="stars" value="3"></kaiju-rating>

<script src="send.js"></script>
<kaiju-send></kaiju-send>                       <!-- listen for "send" -->
```

Each folder's README lists the attributes, properties and events. They all have a `value` and fire `input` and `change`, and the ones that hold a value take a `name` and submit with a form.

- **Size.** A control fills the width it is given, up to about 490 pixels (350 for the tall ones), and keeps its shape.
- **Weight.** The files are between 0.8 and 2.2 MB because the pictures are inside them. Load only the ones a page uses, and add the script when the control is about to be shown. The gallery does this.
- **How the files share.** Each file carries a small core (the palette, the two typefaces and the cut-paper lettering). The first one loaded sets `window.Kaiju` and the others reuse it.
- **Sound.** Effects start with a gesture and follow the action. Set the `silent` attribute on an element, or set `window.Kaiju.effectsMuted = true` after loading a script to mute effects across the page. Volume’s roar and the Scrubber track use their own play buttons. The demo remembers your effects preference on this device.

For agents, [llms.txt](llms.txt) lists every file and what it is. In the gallery each control has its install line and a "Copy a prompt" button; the prompt points a coding agent at the real file and tells it to wire it in, not redraw it.

## Make your own

`skills/kaiju-ui/` is the workflow these were made by, written as a skill for a coding agent. Install it with:

```sh
npx skills add finktheartist/kaiju-ui
```

Or copy the folder into your agent's skills folder by hand (for Claude Code, `~/.claude/skills/`). It has:

- `SKILL.md`, the workflow and the rules: how to ask for a plate that reads as a photographed miniature, how a monster is posed, where the red goes, and the mistakes that cost the most time.
- `core.js`, the core every control is built on.
- `starter.html` and `art/`, the smallest whole example: a like button with an urchin behind a town.
- `look.mjs`, which stops a control's clock, steps it to chosen moments and saves the frames side by side.

[making-of/](making-of/) is how the set was made: the eleven design studies, every image prompt that was kept, and what went wrong on the way.

## Working on this repo

- `src/` is the source: the shared effects and miniature code, and one folder per family of controls. `art/` holds the plates at the size they ship. `node tools/build.mjs` stamps both into every control file and into the skill. `node tools/build.mjs --check` exits 1 if any file is out of date.
- `tools/spec.mjs` says what each control is. `node tools/docs.mjs` writes every folder's `README.md` and `index.html`, `gallery/items.js`, `registry.json` and `llms.txt` from it, so edit the spec and not those files.
- `node tools/test.mjs http://localhost:8000/` drives every control with real touch and key events at phone width, checks values, form data, reset, sideways scroll and reduced motion, and exits 1 on a failure. It needs Chrome or Chromium (`CHROME=...` if it is somewhere unusual).
- `node tools/sound-test.mjs` uses Playwright with Chromium to check decoded effects, sync, cancellation, mute and teardown. Set `BASE` to test a hosted checkout.
- `tools/art.sh RAWDIR` rebuilds `art/` from full-quality plates, which are not in the repo.

## Limits

- **Checked in headless Chromium,** with real touch and key events and frame-by-frame sheets. Not yet tried in Safari or Firefox, on a real phone, or with a screen reader.
- **Made for a light page.** The scenes fade into warm paper (`#f5f1e7`). On a dark or coloured background their soft edges show as a pale box.
- **The miniature is the control.** The words, the monster and the scenery are fixed. There is no theme and no slot. The accordion's three rows and the checklist's four tasks are part of the picture.
- **English lettering,** and the cut letters have no J, Q, X or Z.
- **The password field is a demo of a strength meter.** Its score is length and variety of characters, nothing more, and its text stays out of form data.
- **Heavy.** A page with all sixteen is about 24 MB of script.
- **Reduced motion** goes straight to each end state and holds still.

## License

[MIT](LICENSE) for code. [SFX by elevenlabs.io](https://elevenlabs.io/). Embedded audio is excluded from MIT. Keep the credit with your implementation and see [sound credits](SOUND-CREDITS.md) for sources and usage.

The monsters are original designs, modelled for this project; no film's or game's characters are used. The scenery, props and design studies were generated with OpenAI's GPT Image models for this project, and [making-of/prompts.md](making-of/prompts.md) has the prompts. The typefaces are [Anton](https://fonts.google.com/specimen/Anton) by Vernon Adams and [Archivo Black](https://fonts.google.com/specimen/Archivo+Black) by Omnibus-Type, both under the SIL Open Font License; the licences are in `fonts/` and the faces are embedded in the core.
