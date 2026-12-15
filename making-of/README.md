# How it was made

Kaiju UI went through 27 rounds on a shared board and more than seventy versions of its sixteen controls. What is in the repo is one version of each. This page is the route from "a volume slider with a monster on it" to what shipped, including the parts that went wrong. Every image prompt that was kept is in [prompts.md](prompts.md).

## 1. Three kinds of picture

Nothing in a scene is drawn by hand, and very little of it is drawn by code.

- **The monsters are 3D models.** Each one was built by a script in Blender, given a rubber-suit material and glossy eyes, and rendered at 25 poses on a transparent background. The poses are packed into one strip, and the control picks a frame from it: the password monster's 25 frames are which way it is looking, the dial monster's are a loop it plays while it turns.

  ![The 25 poses of the stone crab](concept/crab-strip.webp)

- **The scenery and props are generated plates.** Towns, towers, doors, trains, tanks. Each is one image on a transparent background.
- **Code draws what cannot be a picture:** smoke, fire, sparks, beams, rain, the red sun, and the value itself.

Because a monster is a model and not a drawing, it could be shot again from a new angle whenever a control changed shape. The dial needed its monster from directly overhead; that was a camera move, not a new design.

## 2. Studies first, then cut them apart

The first eight controls shared one layout: a strip of town with a monster behind it and the control underneath. It worked and it was monotonous. So eleven controls were sent back for a still picture each, with one instruction: a different shape of control altogether.

![The five studies that were built: file drop, checklist, progress, password, accordion](concept/studies-built.webp)

Five were built. A study is one flat image with the label, the value and the monster painted in, which is no use as a control, so each was taken apart. The same model was asked for one piece of the study alone (the toad's head with its mouth empty, the city with its four lots clear, the doors with nothing in the gap), and the monster, the moving parts and the real text were put back by code.

![The six that were not: volume, night, rating, showtime, takes, scrubber](concept/studies-not-built.webp)

The other six kept the layout they already had.

## 3. "Bad drawings"

The first cars, trucks and trains were drawn in code, as flat shapes. Next to a rendered monster they looked like what they were, and the note that came back on the board was that they "look like bad drawings".

They were replaced with plates asked for as photographs of physical scale models: "a real photographed 1960s tokusatsu miniature, hand-built scale model, fine physical detail, dry-brushed paint". Every one of those prompts opens with the same paragraph, word for word, and that paragraph is what makes six images generated separately look like one box of models.

## 4. The dial

The Aperture dial is the newest control and the only one seen from overhead. It took three plates: six targets, the same six destroyed, and the plaza they stand on.

![Six targets and their wrecks](concept/dial-sheets.webp)

The wrecks were generated with the finished sheet of targets as their reference, so each wreck is the same size and sits where its building stood. When a target is hit, the control swaps one plate for the other in place and covers the swap with a fireball.

## 5. What went wrong

- **The smoke was cut off for a long time and nobody could see why.** Scenes fade out at the top so they sit on the page with no frame. The fade was done by filling a strip 22 units tall with `destination-in`, which keeps what is under the fill and erases *everything else on the canvas*, so smoke only ever existed as a thin band with a hard bottom edge. The fix was to fill the whole canvas with the gradient. It is now a rule in the skill.
- **Overhead plates come out grey and flat.** At the size of a dial, a grey tank on a grey plaza is nothing. The plates had their contrast raised before they were packed.
- **Earlier password designs were thrown away.** One had two monsters fighting, which was a good scene and told you nothing about your password. The one that shipped has a single idea you can read without being told: the stronger the password, the further the thing is pushed back behind the doors.
- **A monster that stares straight out is a sticker.** Every one of them now looks at something: the pointer, the next target, the thing that just changed.

## 6. What is not recorded

The prompts for the first town backdrops and the first sheet of miniature props were not kept, and neither were the ones for the Weather and Scrubber backdrops. Everything from the studies onward is in [prompts.md](prompts.md).

The roar is not a recording: it is a waveform computed from voiced pulses, breath noise and two moving resonances, then encoded as an MP3. The Scrubber's track is a sound effect generated with ElevenLabs.
