---
name: less-boring
description: בונה מצגת תלת ממד בלבד ברמה של מצגת כנס Business AI של אופק (22.12.2026) מכל תיאור חופשי, הקלטה או תמלול. כל שקף הוא עולם תלת ממדי אמיתי עם אור, צל וחומר, רעיון פיזי אחד שלא חוזר, וכל לחיצה היא אירוע. יוצא קובץ HTML אחד שעובד בלי אינטרנט, עם חלון הערות ושעון, גיבוי PDF וסרטון. הפעל כשהמשתמש כותב /less-boring, "מצגת תלת ממד", "מצגת less boring", "מצגת לא משעממת", "מצגת כמו בביזנס AI", "מצגת כמו בכנס", "תהפוך את ההקלטה למצגת", "מצגת ברמה הכי גבוהה", 3D presentation, 3D deck, "last boring slide", או מבקש תיקון, הוספה או החלפה של שקף במצגת כזו. מצגת רגילה או אתר מצגת בדו ממד נשארים ב-presentation-site.
---

# less-boring: 3D decks at the Business AI level

The bar is `examples/business-ai/gold-sheet.jpg`. Open it with Read before you design and again when you judge your own pictures. A slide that would look weak next to that sheet is not finished.

Everything you say to the user is Hebrew. These instructions and code comments may be English.

Check README.md for dependencies before starting.

## The four laws
1. **3D only.** Every slide is a real scene: a camera, light with shadow, materials, solid objects. Page text lies over the world as pure type, with no cards, panels, boxes, gradients, icons or images in the page. A flat thing (a post, a dashboard, a photo) exists only as the face of an object: a screen, a poster, a paper, a sign. The one flat looking slide, the dull opening, is itself a 3D board that breaks.
2. **One idea, one physical object, one slide.** The object acts the idea out, so a person who cannot read the text still gets it. No object stars twice in a deck. A repeated layout with other props is the failure this skill exists to prevent.
3. **Every press is an event.** Tension, then resolution: something falls, locks, opens, weighs, arrives, breaks. A press that only adds text is not a press.
4. **His words.** Text on screen is what he said or wrote, cut but not rewritten. No invented fact, number, price, client, quote or result. What is missing goes into one question to him.

## Tools (S = this skill folder)
Decks live in `~/less-boring-decks/<name>/`, each with its own copy of the engine in `engine/`.
```bash
node S/engine/tools/new.mjs <name>                       # new deck folder, prints its path. installs the shared packages the first time
python -X utf8 S/engine/tools/transcribe.py "<file>"     # recording or video to text, on this computer, silent
node engine/tools/build.mjs .                            # from the deck folder: dist/Show.html. --dev for readable errors
python -X utf8 engine/tools/shot.py . out.jpg 4 480 <specs>   # pictures of exact moments: id:press:seconds (press from 0), flow:id, exit:id:0.5, all
python -X utf8 engine/tools/gate.py .                    # must end with 0 FAIL. takes 2 to 5 minutes, so give it a timeout of 600000. --quick while working
python -X utf8 engine/tools/film.py . out.mp4 --only 2:3 # a film of some slides, to judge movement
python -X utf8 engine/tools/pack.py .                    # delivery folder in Downloads
```
The heavy tools stop by themselves while a Zoom meeting is live on this computer, so that his broadcast does not stutter. Use the time for the story, the board and the code, and render when it ends.
In the shell a double backslash shrinks to one, and a command over about 30KB is refused: write scene files with the Write tool.

## The way from words to deck
**1. Take the words in.** A description, a voice note, a video, a transcript, an existing deck or a document. Transcribe a recording with `transcribe.py`, fix only obvious mishearings of names, and keep the raw text in `STORY.md`. Then find what the audience should remember, who listens, how long the talk is, and what must be there (names, brands, logo, photo, link).
   Ask only what blocks the work, in one message, and go on with defaults meanwhile: Hebrew, 8 to 14 slides (about one per 1.5 to 2 minutes), the user as speaker unless specified, his photo and link only if he gave them.

**2. Write the story.** Read `references/story.md`. Fill `STORY.md`: every slide with its exact on screen lines, and the full wording for the notes.

**3. Design the board.** Read `references/metaphors.md`. For each slide choose the hero object, what each press does to it, the world, palette, camera and the transition out. Fill the table in `STORY.md` before any code and check the whole column at once: heroes all different, neighbours in different places, light and colours. Read `examples/business-ai/DESIGN.md` for a finished board.
   When the user asked for full automation, or gave a clear description, go on without waiting. When he asked to see a plan first, show the board and stop.

**4. Build.** Read `references/craft.md` (the scene contract, the kit, recipes, the traps). Before the first scene read `examples/runnable/bridge.js`, a complete scene on this kit, and one gold scene for density: `examples/business-ai/scenes/physics.js` (billboard, fader, sundial). The gold scenes import an older kit, so learn from them and never copy one into a new deck. One file per slide in `src/scenes/`.
   Build the hero of each slide for that slide. The props in the kit are set dressing around it.
   Big decks: after the first two scenes pass your eye, independent scenes may go to parallel agents, each with the board, this skill and its own file.

**5. Look.** For every scene: `flow:<id>` at 4 columns, then the final frame of every press at 1280. Read the pictures like a strict art director, using the checklist in `craft.md`. Fix and look again, at least two rounds per scene. The last look compares the whole deck (`all`) with the gold sheet, side by side.

**6. Gate.** `gate.py` without `--quick` ends with 0 FAIL. Look at each WARN and fix it or know why it is right. The gate cannot see beauty, so it never replaces step 5.

**7. Deliver.** `pack.py`, then watch frames of `Preview.mp4`. Give the user the local output paths. The report, in Hebrew and short: what each slide shows, what he should check (facts, names), the keys (F, N, arrows), and what was not verified.

## Changes after he saw it
Edit the scene, build, look at that scene and at its neighbours' transitions, run the gate, pack again (a new version folder, the old one stays). A remark that is a general rule ("less text", "this looks fake") applies to the whole deck, and goes into `references/` in the same turn.

## Never
- Publish, upload, host or send the deck to anyone without his explicit word on it.
- Copy scenes, texts, code or assets from "The Last Boring Slide" or any other public deck. It is only a level of craft.
- Reuse the scenes, title or lines of the Business AI deck in another talk.
- Play sound on his computer, or open a visible console window.
- Write a dash in text that the audience or the user reads.
