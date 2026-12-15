---
name: kaiju-ui
description: Build, change or wire in a UI control that is staged as a scene from a 1960s monster movie shot on miniatures (a rendered rubber-suit monster, photographed-looking model scenery, warm paper, black ink and one red, cut-paper sound words), using the Kaiju UI core. Use when asked to add one of the kaiju-* controls to an app, to change how one of its scenes plays, or to make a new control in the same style. Covers the core, how a scene is put together from renders, plates and code, the rules the set follows, and the frame-by-frame look that has to happen before calling it done.
---

# Kaiju UI

A Kaiju UI control is an ordinary control (a password field, a slider, a checklist) staged as a scene from a monster movie shot on miniatures. The control is the scene: the password field is a pair of blast doors that close as the password gets stronger, the progress bar is a tower being climbed, the dial turns the monster that is burning the city round it. A real control lies under or over every scene, so it still works with a keyboard, a screen reader and a form.

This skill is the workflow the set was made by. It comes with four things:

- `core.js`: the shared core. The paper, ink and red of the set, its two typefaces, and the cut-paper lettering.
- `starter.html` and `art/`: the smallest whole example, a like button with something behind the town. Copy it to start a new one.
- `look.mjs`: stops a control's clock, steps its scene to chosen moments and saves the frames side by side, so you can read them.

If the job is only to put an existing control into an app, skip to **Wire it in** and **Check it**.

## 1. Decide four things before building

1. **The control.** It must still be that control with the scene taken away: a real `<button>`, `<input>` or ARIA role inside, with keys, focus and a form value.
2. **The scene.** Pick the moment in a monster movie that already does the control's job, so the scene explains the control: doors closing for a password getting stronger, a climb for progress, a hold-to-confirm flown as an attack run. If you have to explain the connection, pick again.
3. **What the value moves.** One thing in the scene is the value, and it follows the hand directly: the playhead train, the tower's red, the doors' gap, the direction the monster faces. Everything else (smoke, helicopters, sound words) is a reaction and runs on the clock.
4. **What is rendered, what is a plate, what is code.** See the next section. Getting this wrong is what makes a scene look like a bad drawing.

## 2. Three kinds of picture

- **Monsters are 3D renders.** Each is a rig built and posed in Blender with a rubber-suit material, rendered as a strip of 25 frames on a transparent background (a gaze sweep, a gasp, a climb, a strike). The code picks a frame from the value or from the clock. A monster is never drawn in code and never a single still: it has to look at things.
- **Scenery and props are plates.** Buildings, vehicles, doors, towers, the dial's plaza: generated images that look like photographs of handmade miniatures, cut out on transparent backgrounds. Ask for "a handcrafted 1960s miniature effects prop, studio macro photograph, warm monochrome with one lacquer red", isolated, with no ground shadow. Anything that will be destroyed needs a second plate of the same thing destroyed, generated from the first as its reference so the two line up.
- **Code draws only what cannot be a picture:** fire, smoke, sparks, beams, tracers, rain, the red sun, the value itself (a fill, a gap, a marker) and the lettering.

Rule that came from review: **cars, trains, tanks and buildings drawn in code look like bad drawings next to a rendered monster.** If it is an object, it is a plate.

## 3. The core

Load `core.js` and it registers the two typefaces and puts these on `window.Kaiju`:

- **`ink`, `paper`, `red`:** `#181713`, `#f5f1e7`, `#dc301d`. The whole set is these three plus the greys of the renders. Red is for the one thing that matters in the scene: the sun, the selected state, the hit.
- **The typefaces:** `KaijuTall` (Anton) for labels and numbers, set italic and upper case; `KaijuWide` (Archivo Black) for small captions. Both are inside `core.js`. A shadow root cannot register a font, so the core declares them once on the page.
- **`letter(el, hero)`:** replaces an element's text with cut-paper capitals drawn one at a time, each a little off square. The text stays in the page for a screen reader. English capitals except J, Q, X and Z.
- **`burst(g, word, x, y, em, angle, age, color)`:** a sound word on a canvas. Each kana lands a fraction of a beat after the last, a size too big, then settles and lifts away after about a second. `age` is seconds since the hit. The kana it has: シ ャ ド リ バ カ タ ン チ ッ ガ ゴ ー, which make the set's words: ドン and ドーン (thud, boom), ドカン (bang), バリッ (crack), カチッ (click), ガタン (clunk), ゴゴゴ (rumble), カシャッ (shutter).
- **`stamp(el)`:** the shutter word beside an element, for a "saved" moment.

There is no shared base class. Each control is a custom element with its own canvas. What they do share is a contract, and `starter.html` shows all of it in about a hundred lines:

- `static formAssociated = true`, `attachInternals()`, and `setFormValue()` whenever the value changes; `formResetCallback()` puts it back.
- `value` (get, and set where it makes sense), and `input` and `change` events like a native control.
- A clock of its own: `play()`, `pause()`, `_advance(dt)` and `paint()`. `play()` runs it from the screen's frames, `_advance(dt)` steps it by hand. This is what lets `look.mjs` photograph a reaction one moment at a time. Stop the clock when the control is off screen.
- `prefers-reduced-motion`: go straight to each end state and hold still. Make sure the state still changes.

## 4. The rules

These are the corrections that came up most.

- **The paper is the sky.** Scenes sit on the page's own paper with soft edges and no frame, so a scene fades out at the top and the sides. Never end smoke, haze or a plate in a straight line. If something reaches the edge of the canvas, fade it there.
- **A mask must cover the whole canvas.** Fading an edge with `globalCompositeOperation = 'destination-in'` erases everything outside the rectangle you fill, not only what is under the gradient. Fill the whole canvas with a gradient that is opaque past the fade. (A 22-pixel-high fill once erased all the smoke below it, and what was left looked like a cropped strip.)
- **The monster is behind something.** It reads as huge only when something small is in front of it: a skyline, a doorway, a torn edge, a tower it is holding. Draw the plate over the render, or clip the render to the opening.
- **Something small for scale, always:** a helicopter, a fire truck, a pylon, a row of windows.
- **Eyes follow.** A monster looks at the pointer, the next target or the thing that just changed. A monster staring straight out is a sticker.
- **Hands hold edges.** Claws that grip a door or a torn edge are a separate render drawn over that edge, so the fingers wrap it.
- **Things break where they stand.** A destroyed prop is swapped for its wreck plate in the same place at the same scale, with a fireball first and then small steady flames and smoke. Do not let the fire hide the wreck.
- **One sound word per hit,** in red, clear of anything the user reads.
- **Contrast at thumbnail size.** Overhead and distant plates come out grey and flat. Raise their contrast and give every prop a contact shadow, or the scene is mud at 300 pixels.
- **Words are the control's, not the scene's.** The label, the value and the buttons are real text in the two typefaces, outside the picture or on quiet paper.
- **Sound follows the hand.** Keep idle scenes silent. Start interaction effects only with a gesture, respect `silent` and `window.Kaiju.effectsMuted`, and stop on reset or removal. Keep music and roar playback behind an explicit play button. Credit SFX by elevenlabs.io and keep the audio outside the code license.
- **Original monsters only.** Design your own. Do not model, prompt for or name an existing film's creature, and do not use a film still or poster as a reference image.

## 5. Making the pictures

- **Monsters:** build the rig in Blender (a script per monster, so it can be shot again), light it from high on one side with a soft key, and render 25 poses at 512 pixels on a transparent background. Pack them into one WebP strip. Keep the first frames a gaze sweep from left to right and the last ones the reaction; that order lets one strip serve both "look at the pointer" and "gasp".
- **Plates:** generate at high quality with a transparent background. Start every prompt with the same paragraph describing the miniature-photograph look so the plates match each other. For a sheet of several props, ask for "a tidy grid with wide empty gaps" and cut the cells apart afterwards.
- **Shrink them.** Re-encode plates and strips as WebP at about quality 80 with the alpha at 92. Art is stamped into the control's file as data, so every 100 KB of art is 133 KB of JavaScript.
- The repo's [making-of](https://github.com/finktheartist/kaiju-ui/tree/main/making-of) has the prompts and the steps.

## 6. Look before you say it is done

A control that runs without errors has told you nothing about how its scene reads.

1. Serve the folder and run `look.mjs` on the page, with `--act` to press, type or set a value at the right moment (`EL` is the element):

   ```sh
   node look.mjs "http://localhost:8000/starter.html" --select kaiju-like --act "0.1:EL.shadowRoot.querySelector('button').click()" --times 0,0.15,0.25,0.4,0.7,1.2,2
   ```

2. Open the sheet and read each frame. Is the hit frame clear? Does the sound word cover anything? Is any smoke, plate or monster cut off in a straight line? Is the resting frame, before anyone touches it, already a good picture?
3. Run it again with `--zoom 2` on a busy frame and check every place a render meets a plate.
4. Run it with `--still` and check the scene shows its end state and nothing moves.
5. Fix what you see and look again. Expect several rounds.

## 7. Wire it in

- **One file per control.** Each file carries the core, its stylesheet and its art, so it works on its own. In the repo, edit `core.js`, `src/` or `art/` and run `node tools/build.mjs`; the built files are not edited by hand.
- **Load it with a plain script tag,** not as a module, and do not split or rewrite it. The files are 1 to 2 MB because the art is inside, so on a page with several, add each script when its control is about to be shown.
- **Attributes for the starting state, `value` and events for the rest:** `input` while it changes and `change` when it settles. `input` can arrive twice for one change (the native control inside and the element both fire it), so count on `change`. A few have their own event for the moment that matters: `send`, `complete`, `start` and `finish`.
- **Give it a `name`** and it is sent with its form. Three are deliberately left out of form data: the password (so a demo never posts one), the accordion (which row is open is not data) and the file drop (it hands you a `File` and never uploads).
- **Size it with its container.** A control fills the width it is given up to about 490 pixels and keeps its shape.
- **It is made for a light page,** paper `#f5f1e7` or close to it.
- **Do not edit the scene to restyle someone else's control.** Say what needs to look different.

## 8. Check it

Use it the way a person would, in a real browser, and report each separately.

- **Pointer and touch:** real presses and drags sent through the DevTools protocol (`Input.dispatchTouchEvent`), not calls into the code. `tools/test.mjs` in the repo does this for every control.
- **Keyboard:** Tab to it, then the keys that should work it.
- **Two widths:** a desktop width and 390 pixels, with no sideways scroll, and 320 with reduced motion.
- **Forms:** `new FormData(form)` should contain its value, and `form.reset()` should put it back.

## 9. Say what is true

- **What it does now.**
- **What you checked, and how.** "Stepped frame by frame with look.mjs" is not "watched it at real speed". Say which.
- **What is still weak.** Name the frames or joins that do not read.
