// Wordclimb's rules, kept apart from the drawing: a climb in progress, what a step may do, and
// how steps turn into points. Every word the player stands on is checked against the dictionary,
// and the distance still to climb is always the true shortest distance, so the summit meter
// never lies to the player.

import { isWord, shortestPath } from './dictionary.js';
import { HINT_COST, SUMMIT_BONUS, UNUSED_STEP_BONUS, letterValue, ropeFor, starsFor } from './ladders.js';

/**
 * A fresh climb: the player stands on the base word with a full rope and no points yet.
 * `path` holds every word stood on, base first; `earned` holds the points each step paid.
 */
export function startClimb(climb) {
  return {
    climb,
    path: [climb.from],
    earned: [],
    score: 0,
    hintsUsed: 0,
    over: false,
    summited: false,
  };
}

/** The word the player stands on now. */
export function currentWord(state) {
  return state.path[state.path.length - 1];
}

/** Steps taken so far, and steps of rope left. */
export function stepsTaken(state) {
  return state.path.length - 1;
}
export function ropeLeft(state) {
  return ropeFor(state.climb) - stepsTaken(state);
}

/** The one position where `a` and `b` differ, or -1 when they differ in any other count. */
export function changedPosition(a, b) {
  if (a.length !== b.length) return -1;
  let at = -1;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) {
      if (at !== -1) return -1;
      at = i;
    }
  }
  return at;
}

/**
 * The word that changing position `at` of the current word to `letter` would make, whether or not
 * it is a word: the input layer's candidate, and the thing the tiles preview while a tile is lit.
 */
export function candidateWord(state, at, letter) {
  const word = currentWord(state);
  return word.slice(0, at) + letter.toLowerCase() + word.slice(at + 1);
}

/**
 * Try to step to `next`. A step is legal when it changes exactly one letter of the current word
 * and lands on a dictionary word. Returns { ok: true, gained } with the points the placed letter
 * paid, or { ok: false, reason } with a message the player can act on. Reaching the summit word
 * ends the climb and pays the summit and spare-rope bonuses into `state.score`.
 */
export function tryStep(state, next) {
  if (state.over) return { ok: false, reason: 'This climb is over. Start it again from the trail.' };
  const word = next.toLowerCase();
  const from = currentWord(state);
  if (word === from) return { ok: false, reason: 'That is the word you are standing on. Change one letter.' };
  if (changedPosition(from, word) === -1) {
    return { ok: false, reason: 'One letter per step: change exactly one letter of ' + from.toUpperCase() + '.' };
  }
  if (!isWord(word)) {
    return { ok: false, reason: '“' + word.toUpperCase() + '” is not in the climbers’ dictionary.' };
  }
  const at = changedPosition(from, word);
  const gained = letterValue(word[at]);
  state.path.push(word);
  state.earned.push(gained);
  state.score += gained;
  if (word === state.climb.to) {
    state.over = true;
    state.summited = true;
    state.score += SUMMIT_BONUS + UNUSED_STEP_BONUS * ropeLeft(state);
  } else if (ropeLeft(state) <= 0) {
    state.over = true;
  }
  return { ok: true, gained };
}

/** Take back the last step and the points it paid. The base word cannot be undone. */
export function undoStep(state) {
  if (state.path.length <= 1 || state.over) return false;
  state.path.pop();
  state.score -= state.earned.pop();
  return true;
}

/**
 * The next word on a shortest route from here to the summit, for the price of HINT_COST points
 * (never below zero). Returns null when the dictionary holds no route — which the trail's pars
 * promise cannot happen from the base, but a wandering climber can step off every route's graph
 * only by leaving the dictionary, and steps never do.
 */
export function hintWord(state) {
  const route = shortestPath(currentWord(state), state.climb.to);
  if (route === null || route.length < 2) return null;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  return route[1];
}

/** Steps on a shortest route from the current word to the summit: the summit meter's number. */
export function distanceToSummit(state) {
  const route = shortestPath(currentWord(state), state.climb.to);
  return route === null ? null : route.length - 1;
}

/** A shortest route from the base word, for the summit screen's comparison. */
export function shortestRoute(climb) {
  return shortestPath(climb.from, climb.to);
}

/** The stars this climb's finish earns, or 0 when it did not finish. */
export function finishStars(state) {
  return state.summited ? starsFor(state.climb, stepsTaken(state)) : 0;
}
