# makefun-wordclimb-01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kajeenonchalant/makefun-wordclimb-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kajeenonchalant/makefun-wordclimb-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**The word ladder with a score to settle.** Wordclimb is a word ladder: climb from a base
word to a summit word by changing exactly one letter per step, landing on a real word every
time — CAT to DOG, one rung at a time.

The twist: letters pay their value (common letters pay 1, a Q or Z pays 10), so on every step
you choose between the short route and the lucrative one — and the rope is only par + 3 steps,
while the summit meter always shows the true shortest distance left. Twelve climbs run from
gentle 2-step warm-ups to the 6-step Dawn to Dusk ridge. Reach the summit word before the
rope runs out — and finish at par for ★★★.

## How to play

1. Pick a climb from the trail: a base word (CAT) and a summit word (DOG).
2. Change exactly one letter per step. Click a letter tile (or move with ← →), then press a
   letter — on your keyboard or the on-screen one. Every step must land on a real word, and the
   on-screen keyboard lights up **green** for every letter that works where the lit tile stands.
3. Letters pay: the letter you place scores its value. The meter shows the steps left on a
   shortest route and the rope shows the steps you have left. Run out of rope and the climb ends.
4. Stuck? The guide's hint names the next word on a shortest route for 15 pts. Backspace (or
   Undo) takes a step back.

Twelve climbs, gentle first: First Steps (HOT → DOG), Cat to Dog, Love and Hate, King to Fool,
and the long ridge, Dawn to Dusk. Stars and best scores are kept between visits.

## Run it

The game is plain static files under `game/` — no build step, no network. Serve the folder and
open it in a desktop browser:

```sh
node serve.ts            # then open http://localhost:8080
```

Any static file server pointed at `game/` does the same job.

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` there with `buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page and its three screens: title & how-to, the climb, the summit.
- `game/style.css` — the dusk-over-the-ridge look.
- `game/src/dictionary.js` — the climbers' dictionary (~1,260 common words) and the
  breadth-first search that proves routes and pars.
- `game/src/ladders.js` — the twelve climbs, letter values, rope and star rules.
- `game/src/state.js` — a climb in progress: legal steps, scoring, hints, undo.
- `game/src/render.js` — the trail map, ladder rungs, letter tiles and the lighting keyboard.
- `game/src/input.js` — physical-keyboard controls.
- `game/src/sound.js` — small WebAudio chimes, no audio files.
- `game/src/main.js` — screens, progress, feedback messages, and the four `?shot=` scenes
  (title, climb, trail, summit) the screenshots in `screenshots/` were taken from
  (`shots.json` lists them).
- `vendor/makefun-game.ts` — the dossier library, as shipped in the bounty kit.

MIT licensed — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=w2n3ja7k&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
