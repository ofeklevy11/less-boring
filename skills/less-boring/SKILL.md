---
name: less-boring
description: בונה מצגת תלת ממד בלבד, ברמה של כנס, מכל תיאור חופשי, הקלטה או תמלול. כל שקף הוא עולם תלת ממדי אמיתי עם אור, צל וחומר, רעיון פיזי אחד שלא חוזר, וכל לחיצה היא אירוע. יוצא קובץ HTML אחד שעובד בלי אינטרנט, עם חלון הערות ושעון, גיבוי PDF וסרטון. הפעל כשהמשתמש כותב /less-boring, "מצגת תלת ממד", "מצגת less boring", "מצגת לא משעממת", "מצגת כמו בביזנס AI", "מצגת כמו בכנס", "תהפוך את ההקלטה למצגת", "מצגת ברמה הכי גבוהה", 3D presentation, 3D deck, turn this recording into a deck, "last boring slide", או מבקש תיקון, הוספה או החלפה של שקף במצגת כזו, וגם כשהמשתמש מבקש להתקין, לעדכן או לתקן את less-boring. מצגת רגילה בדו ממד לא שייכת לכאן.
---

# less-boring: 3D decks at conference level

The bar is `examples/business-ai/gold-sheet.jpg` (a real conference talk) and `examples/one-prompt/sheet.jpg` (a deck that this skill made from a short recording). Open both before you design and again when you judge your own pictures. A slide that would look weak next to them is not finished.

Talk to the user in the language they write in. These instructions and code comments are English.

## Before the first deck
1. `LB="$HOME/.less-boring/bin/lb"` in Bash, on macOS and on Linux. In PowerShell use `& "$HOME/.less-boring/bin/lb.cmd"`. Every tool below runs through it, with its own private Node, Python, browser and ffmpeg.
2. If that file is missing, only the instructions were copied and the tools are not installed yet. Tell the user in one sentence that a one time installation is needed (about 3 GB, usually around 10 minutes) and run `node setup/setup.mjs` from this folder, in the background, since it is longer than a normal command may take. Without Node on the computer follow https://raw.githubusercontent.com/ofeklevy11/less-boring/main/INSTALL.md. It ends with a test that draws real slides. `lb doctor` repeats that test, `lb setup` repairs.
3. Read `~/.less-boring/profile.md` if it exists. It holds this user's own rules (name, language, brand, delivery) and wins over the defaults here. If it does not exist, work with the defaults and add name, brand colours and logo to the one message of step 1 below. Save the answers there, short, so that they are never asked again.

## The four laws
1. **3D only.** Every slide is a real scene: a camera, light with shadow, materials, solid objects. Page text lies over the world as pure type, with no cards, panels, boxes, gradients, icons or images in the page. A flat thing (a post, a dashboard, a photo) exists only as the face of an object: a screen, a poster, a paper, a sign. The one flat looking slide, the dull opening, is itself a 3D board that breaks.
2. **One idea, one physical object, one slide.** The object acts the idea out, so a person who cannot read the text still gets it. No object stars twice in a deck. A repeated layout with other props is the failure this skill exists to prevent.
3. **Every press is an event.** Tension, then resolution: something falls, locks, opens, weighs, arrives, breaks. A press that only adds text is not a press.
4. **The speaker's words.** Text on screen is what they said or wrote, cut but not rewritten. No invented fact, number, price, client, quote or result. What is missing goes into one question to them.

## Tools
`"$LB" where` prints the decks folder. Each deck gets its own copy of the engine in `engine/`, so old decks keep building.
```bash
"$LB" new <name>                         # new deck folder, prints its path
"$LB" transcribe "<file>" --out <deck>   # recording or video to text, on this computer, silent, nothing is uploaded
"$LB" build <deck>                       # dist/Show.html. --dev for readable errors
"$LB" shot <deck> out.jpg 4 480 <specs>  # pictures of exact moments: id:press:seconds (press from 0), flow:id, exit:id:0.5, all
"$LB" gate <deck>                        # must end with 0 FAIL. takes 2 to 5 minutes, so give it a timeout of 600000. --quick while working
"$LB" film <deck> out.mp4 --only 2:3     # a film of some slides, to judge movement
"$LB" pack <deck>                        # delivery folder in Downloads
"$LB" open <deck>                        # build and show it in the user's browser
```
The heavy tools stop by themselves (exit code 3) while a Zoom meeting is live on this computer, so that the broadcast does not stutter. Use the time for the story, the board and the code, and render when it ends.
In Git Bash a double backslash shrinks to one, and a command over about 30KB is refused: write scene files with the file tool and not with a shell command.

## The way from words to deck
**1. Take the words in.** A description, a voice note, a video, a transcript, an existing deck or a document. Transcribe a recording with `lb transcribe`, fix only obvious mishearings of names, and keep the raw text in `STORY.md`. Then find what the audience should remember, who listens, how long the talk is, and what must be there (names, brands, logo, photo, link).
   Ask only what blocks the work, in one message, and go on with defaults meanwhile: the language of their words, 8 to 14 slides (about one per 1.5 to 2 minutes), the user as the speaker, a photo and a link only if they gave them. Set `title`, `lang`, `minutes` and the speaker's name (`hero.name`) in `src/deck.js`.

**2. Write the story.** Read `references/story.md`. Fill `STORY.md`: every slide with its exact on screen lines, and the full wording for the notes.

**3. Design the board.** Read `references/metaphors.md`. For each slide choose the hero object, what each press does to it, the world, palette, camera and the transition out. Fill the table in `STORY.md` before any code and check the whole column at once: heroes all different, neighbours in different places, light and colours. Read `examples/business-ai/DESIGN.md` for a finished board.
   When the user asked for full automation, or gave a clear description, go on without waiting. When they asked to see a plan first, show the board and stop.

**4. Build.** Read `references/craft.md` (the scene contract, the kit, recipes, the traps). Before the first scene read `examples/runnable/bridge.js`, a complete scene on this kit, and one scene of a finished deck for density and movement: `examples/one-prompt/src/scenes/06-bottle.js` or `05-rails.js`. Only when you need more ideas look at `examples/business-ai/scenes/`. Those import an older kit, so they do not run here. Learn from the examples and never copy a scene into a new deck. One file per slide in `src/scenes/`.
   Build the hero of each slide for that slide. The props in the kit are set dressing around it.
   Big decks: after the first two scenes pass your eye, independent scenes may go to parallel agents, each with the board, this skill and its own file.

**5. Look.** For every scene: `flow:<id>` at 4 columns, then the final frame of every press at 1280. Read the pictures like a strict art director, using the checklist in `craft.md`. Fix and look again, at least two rounds per scene. The last look compares the whole deck (`all`) with the gold sheet, side by side.

**6. Gate.** `lb gate` without `--quick` ends with 0 FAIL. Look at each WARN and fix it or know why it is right. The gate cannot see beauty, so it never replaces step 5.

**7. Deliver.** `lb pack`, then watch frames of `Preview.mp4`. Give the user the folder path and open the deck with `lb open`. When your app can send files (a SendUserFile tool, attachments), send `Preview-phone.mp4` and the contact sheet too. The report, short and in their language: what each slide shows, what to check (facts, names), the keys (F, N, arrows), and what was not verified.

## Changes after the user saw it
Edit the scene, build, look at that scene and at its neighbours' transitions, run the gate, pack again (a new version folder, the old one stays). A remark that is a general rule ("less text", "this looks fake") applies to the whole deck. When it is a lasting preference of this user, add it to `~/.less-boring/profile.md` in the same turn, since an update of the skill replaces the files here.

## Never
- Publish, upload, host or send the deck to anyone without the user's explicit word on it.
- Copy scenes, texts, code or assets from "The Last Boring Slide" or any other public deck. It is only a level of craft.
- Reuse the scenes, titles or lines of the example decks in another talk.
- Play sound on the user's computer, or open a visible console window.
- Write a dash in Hebrew text that the audience reads.
