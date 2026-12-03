// The Wordclimb trail: the twelve climbs, the rope each one allows, and what every letter pays.
// A climb is a word ladder: start at the base word and reach the summit word by changing exactly
// one letter per step, landing on a real dictionary word every time. `par` is the length of the
// shortest route the dictionary allows (proved by dictionary.js's breadth-first search), and the
// rope is par + 3 steps: run out of rope and the climb ends where you stand.

/** Points for the letter you place on a step: everyday letters pay a little, rare ones a lot. */
export const LETTER_VALUES = {
  a: 1, e: 1, i: 1, o: 1, u: 1, l: 1, n: 1, s: 1, t: 1, r: 1,
  d: 2, g: 2,
  b: 3, c: 3, m: 3, p: 3,
  f: 4, h: 4, v: 4, w: 4, y: 4,
  k: 5,
  j: 8, x: 8,
  q: 10, z: 10,
};

/** What placing `letter` on a step pays. */
export function letterValue(letter) {
  return LETTER_VALUES[letter.toLowerCase()] ?? 1;
}

/** The fee for asking the guide for the next word on a shortest route. */
export const HINT_COST = 15;

/** Points for reaching the summit, plus this much per rope step left unspent. */
export const SUMMIT_BONUS = 25;
export const UNUSED_STEP_BONUS = 10;

/** The twelve climbs, gentle first. Every par below was checked against the dictionary. */
export const CLIMBS = [
  { name: 'First Steps', from: 'hot', to: 'dog', par: 2, blurb: 'A two-step warm-up on the nursery slope.' },
  { name: 'Skyward', from: 'sun', to: 'sky', par: 3, blurb: 'Chase the sun up into the sky.' },
  { name: 'Growing Up', from: 'boy', to: 'man', par: 3, blurb: 'Three steps from boy to man.' },
  { name: 'Cat to Dog', from: 'cat', to: 'dog', par: 4, blurb: 'The classic ladder, pet to pet.' },
  { name: 'Night into Day', from: 'dark', to: 'dawn', par: 2, blurb: 'A short hop, but the letters are long.' },
  { name: 'Down on the Farm', from: 'farm', to: 'barn', par: 3, blurb: 'From the farm to the barn before chores.' },
  { name: 'Out of the Cold', from: 'cold', to: 'heat', par: 4, blurb: 'Warm up, one letter at a time.' },
  { name: 'Love and Hate', from: 'love', to: 'hate', par: 4, blurb: 'A thin line, four letters wide.' },
  { name: 'Hard to Easy', from: 'hard', to: 'easy', par: 5, blurb: 'Take the hard road to easy street.' },
  { name: 'King to Fool', from: 'king', to: 'fool', par: 5, blurb: 'Every court has both. Climb down in style.' },
  { name: 'Hand to Foot', from: 'hand', to: 'foot', par: 5, blurb: 'Head, shoulders… no. Hand to foot.' },
  { name: 'Dawn to Dusk', from: 'dawn', to: 'dusk', par: 6, blurb: 'The long ridge: a whole day in six steps.' },
];

/** How many steps the rope allows on a climb: par plus three spare. */
export function ropeFor(climb) {
  return climb.par + 3;
}

/** Stars for finishing a climb in `steps` steps: 3 at par, 2 within two over, 1 for finishing. */
export function starsFor(climb, steps) {
  if (steps <= climb.par) return 3;
  if (steps <= climb.par + 2) return 2;
  return 1;
}
