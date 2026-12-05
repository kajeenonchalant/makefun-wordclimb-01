// Wordclimb's drawing: the trail map on the title screen, the ladder of rungs a climb builds,
// the big letter tiles the player edits, and an on-screen keyboard that lights up every letter
// which would make a real word where the lit tile stands — the game's feedback, visible before
// the player commits to a letter. Everything is plain DOM, rebuilt on each change of state.

import { isWord } from './dictionary.js';
import { HINT_COST, letterValue } from './ladders.js';
import { candidateWord, currentWord, distanceToSummit, finishStars, ropeLeft, stepsTaken } from './state.js';

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** '★★☆' for two stars of three. */
export function starString(count) {
  return '★★★'.slice(0, count) + '☆☆☆'.slice(0, 3 - count);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** The trail map: one button per climb, with its par, the stars it has earned and its best score. */
export function drawTrail(container, climbs, progress, onPick) {
  container.textContent = '';
  climbs.forEach((climb, index) => {
    const done = progress.stars[index] !== undefined;
    const button = el('button', 'trail-climb' + (done ? ' done' : ''));
    button.type = 'button';
    const head = el('span', 'trail-head', `${index + 1}. ${climb.name}`);
    const route = el('span', 'trail-route', `${climb.from.toUpperCase()} → ${climb.to.toUpperCase()} · par ${climb.par}`);
    const foot = el('span', 'trail-foot', done
      ? `${starString(progress.stars[index])} · best ${progress.scores[index]} pts`
      : climb.blurb);
    button.append(head, route, foot);
    button.addEventListener('click', () => onPick(index));
    container.append(button);
  });
}

/** The ladder so far: one rung per word stood on, the changed letter of each step picked out. */
function drawLadder(container, state) {
  container.textContent = '';
  state.path.forEach((word, index) => {
    const rung = el('li', 'rung' + (index === state.path.length - 1 ? ' current' : ''));
    const changed = index === 0 ? -1 : [...word].findIndex((ch, i) => ch !== state.path[index - 1][i]);
    [...word].forEach((ch, i) => {
      const chip = el('span', 'chip' + (i === changed ? ' changed' : ''), ch.toUpperCase());
      rung.append(chip);
    });
    const note = index === 0
      ? 'base camp'
      : index === state.path.length - 1 && state.summited
        ? 'summit!'
        : `+${state.earned[index - 1]}`;
    rung.append(el('span', 'rung-note', note));
    container.append(rung);
  });
}

/** The current word as big tiles; the lit tile is the one a letter press will change. */
function drawTiles(container, state, selected, onSelect) {
  container.textContent = '';
  [...currentWord(state)].forEach((ch, i) => {
    const tile = el('button', 'tile' + (i === selected ? ' lit' : ''), '');
    tile.type = 'button';
    tile.append(el('span', 'tile-letter', ch.toUpperCase()));
    tile.append(el('span', 'tile-value', `${letterValue(ch)} pt`));
    tile.setAttribute('aria-label', `letter ${i + 1}, ${ch}`);
    tile.addEventListener('click', () => onSelect(i));
    container.append(tile);
  });
}

/**
 * The on-screen keyboard. A key is lit green when placing its letter on the lit tile makes a
 * dictionary word, dimmed when it would not, so the player can always see their real choices.
 */
function drawKeyboard(container, state, selected, onKey) {
  container.textContent = '';
  for (const row of KEY_ROWS) {
    const line = el('div', 'key-row');
    for (const letter of row) {
      const candidate = candidateWord(state, selected, letter);
      const works = candidate !== currentWord(state) && isWord(candidate);
      const key = el('button', 'key' + (works ? ' works' : ' blocked'), letter.toUpperCase());
      key.type = 'button';
      key.append(el('sup', 'key-value', `${letterValue(letter)}`));
      key.addEventListener('click', () => onKey(letter));
      line.append(key);
    }
    container.append(line);
  }
}

/** Rope as pips: one knot per step, spent ones faded. */
function drawRope(container, state) {
  container.textContent = '';
  const total = state.climb.par + 3;
  for (let i = 0; i < total; i += 1) {
    container.append(el('span', 'knot' + (i < stepsTaken(state) ? ' spent' : ''), '●'));
  }
}

/** Redraw the whole climb screen from state. `view` is the element bundle main.js collected. */
export function drawClimb(view, state, selected) {
  const climb = state.climb;
  view.name.textContent = climb.name;
  view.blurb.textContent = climb.blurb;
  view.route.textContent = `${climb.from.toUpperCase()} → ${climb.to.toUpperCase()}`;
  view.par.textContent = `par ${climb.par} · best route ${climb.par} steps`;
  view.score.textContent = `${state.score} pts`;
  const distance = distanceToSummit(state);
  view.meter.textContent = state.summited
    ? 'You are standing on the summit.'
    : distance === null
      ? 'Off the map — undo a step to find the route again.'
      : `${distance} step${distance === 1 ? '' : 's'} from the summit on a shortest route · ${ropeLeft(state)} of rope left`;
  drawRope(view.rope, state);
  drawLadder(view.ladder, state);
  drawTiles(view.tiles, state, selected, view.onSelect);
  drawKeyboard(view.keyboard, state, selected, view.onKey);
  view.hint.textContent = `Hint (−${HINT_COST} pts)`;
}

/** A one-line verdict for the summit screen, derived from how the climb actually ended. */
function summitVerdict(state) {
  const taken = stepsTaken(state);
  const par = state.climb.par;
  if (state.summited && taken <= par) {
    return `Perfect line — you matched par ${par} exactly and earned all three stars.`;
  }
  if (state.summited) {
    return `Summit reached the long way round — ${taken} steps against par ${par}, but the top is the top.`;
  }
  return `The rope ran out — you end standing on ${currentWord(state).toUpperCase()}, short of the summit.`;
}

/** The summit screen: stars, the score's story, and your route beside a shortest one. */
export function drawSummit(view, state, bestRoute, isLastClimb) {
  const climb = state.climb;
  view.title.textContent = state.summited ? `⛰ ${climb.name} — summit!` : `Out of rope on ${climb.name}`;
  view.stars.textContent = starString(finishStars(state));
  const letterPoints = state.earned.reduce((a, b) => a + b, 0);
  const lines = [
    `You climbed ${climb.from.toUpperCase()} → ${climb.to.toUpperCase()} in ${stepsTaken(state)} steps (par ${climb.par}).`,
    `Letter points: ${letterPoints} · hints used: ${state.hintsUsed}`,
  ];
  if (state.summited) lines.push(`Summit and spare-rope bonus: ${state.score - letterPoints} · Final score: ${state.score} pts.`);
  else lines.push(`You stand on ${currentWord(state).toUpperCase()}, ${distanceToSummit(state)} steps short. Final score: ${state.score} pts.`);
  view.lines.textContent = '';
  lines.forEach((line) => view.lines.append(el('p', '', line)));
  view.yours.textContent = state.path.map((w) => w.toUpperCase()).join(' › ');
  view.best.textContent = bestRoute === null ? '—' : bestRoute.map((w) => w.toUpperCase()).join(' › ');
  // The climbed route as a ladder of rungs, reusing the climb screen's chip style:
  // the changed letter of each step is highlighted and its points ride alongside as +N.
  if (view.ladder) drawLadder(view.ladder, state);
  if (view.verdict) {
    view.verdict.textContent = summitVerdict(state);
    view.verdict.className = state.summited ? 'summit-verdict good' : 'summit-verdict bad';
  }
  view.next.style.display = state.summited && !isLastClimb ? '' : 'none';
}
