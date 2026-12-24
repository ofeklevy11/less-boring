# The board: turning an idea into an object that acts

## Why the gold deck worked
| Idea in words | The object | What the press does |
|---|---|---|
| "I don't need you that much anymore" | A night office, an empty chair | The chair rolls away. The screen keeps working |
| Meet my team of agents | A cutaway building | A floor lights up for each department |
| Agents that build agents | A crane on that building | It adds a seventh room. The light goes on only after approval |
| How many ads in one campaign | A wall of poster frames | By hand one frame turns. Then a wave turns the whole wall |
| The campaign would not go live | A desert billboard | It rises, wobbles and falls in dust. Then it is braced, stands, and evening lights go on |
| Who decides about the budget | A giant mixer fader | The agent pushes and hits a red pin. The speaker clicks, the pin sinks, the light climbs |
| How long it takes | A sundial, 15 degrees an hour | The shadow sweeps a wide slice, then a sliver, at true scale |
| Agents that work together | A marble run | Two marbles stop at one approval gate |
| The agency in my hand | The building stands on a phone by the sea | It rises out of the screen at sunset |

What they share: the thing is a real mechanism with weight. It behaves the way the idea behaves. There is a moment where it can go wrong. The speaker's decision moves it.

## How to find the object
For each slide write the verb of the idea (waits, blocks, grows, leaks, repeats, connects, chooses, hides, speeds up). Then list five physical things that do this verb in the real world, from five different places: kitchen, workshop, street, nature, factory, playground, theatre, sea, kitchen table, train station. Throw away the first one, everybody thinks of it. Keep the one that:
1. tells the idea with the sound off and the text hidden,
2. has a before, a moment of tension and an after,
3. can show the real quantity at true scale (length, weight, count, angle),
4. holds one large shape on its half of the frame,
5. comes from his world when possible. The best object is one that he mentioned himself.

Weak answers: a robot that waves, gears that turn, a glowing brain, floating icons, a network of dots, a light bulb for an idea, a target with a dart, a rocket for growth, people shaking hands, a 3D bar chart. They decorate a topic and act nothing. The props library contains some of them on purpose, for backgrounds.

Seeds, to start thinking, not to copy: a vending machine that swallows the coin, dominoes with one missing, a zip that closes two sides, a kite that needs a hand, a leaking bucket, a lock with two keys, a dam and a valve, a train that switches rails, a conveyor with a quality gate, a tower of cups, a seesaw, a letter that comes back, a printing press, a lighthouse, a boat that is towed, a puzzle table, an elevator, a drawbridge, a market scale, a paper plane factory, a snow globe, a jack in the box, a sieve, a stage curtain, a chess clock.

## The speaker is the main character
His cursor (mint) or his hand decides. The helper (blue) prepares, pushes, suggests, and waits. In talks that are not about AI drop the cursors (`thread: 'none'`) and give his decision another body: a stamp, a key, a switch, a figure.

## The board table
Fill all columns before coding, then read them vertically.
- **Hero**: all different, also not two containers or two machines in a row.
- **World**: neighbours differ in place (studio, room, street, sea, desert, night, macro), light direction and time of day.
- **Palette**: three colours per slide, the background is strong and chosen. Over the deck go dark, light, saturated, dark. Never two pastel studios in a row.
- **Camera**: change the height, lens and distance. One macro, one wide view, one from above in every deck.
- **Text side**: usually the right side in Hebrew, with the object on the left. Once or twice break it: text above, centred, or on the object itself.
- **Transition**: `in` (the next scene lives inside a frame, screen or window of this one and grows), `out` (this scene shrinks to a place in the next one), `iris` (opens from a point), `fade` (change of time). Mix them. The place comes from `gate()`.
- **Presses**: 1 to 3 per slide. More than 3 means two slides.
- **Callback**: one object may return at the end, changed, as a payoff (the building on the phone). That is the only repetition, and it is a deliberate one with a new hero around it.

Numbers become geometry. 10 minutes against 3 hours is one slice against eighteen. 96 ads are 96 frames. If the true scale does not fit the frame, that is the slide: let the camera travel.
